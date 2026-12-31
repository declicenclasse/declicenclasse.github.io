/* Rendu réaliste (Three.js). La machine se redessine à chaque image avec ob(nom, matrice, couleur, [rugosité, métal, paramètre], options). */
import * as T from 'three';
import { PAS, mul, persp, voir, appl, norme } from './formes.js';

export const cam = { c: [0, 0, 0], larg: 12 }, DEC = { x: 0 }, geo = {};
let rd, sc, cm, so, sac, amb, env; const pool = {}, mats = {}, ABS = {};
let ord = 0;

const BRUIT = `
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.5+n3(p*2.1)*.3+n3(p*4.3)*.2;}`;
/* morceaux de shader : couleur, rugosité, relief */
const GL = {
  bois: { c: `vec3 q=vP*vec3(.55,4.2,4.2)+floor(vG.x*.5)*3.1;float w=fb(q);float an=sin((vP.y*3.+vP.z*2.+w*2.4)*16.);float fi=n3(vP*vec3(3.,60.,60.));diffuseColor.rgb*=mix(.62,1.12,smoothstep(-.9,.9,an)*.45+w*.55)*(.86+.24*fi);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.08,.9,.7),w*.5);`, r: `roughnessFactor*=.85+.3*fi;` },
  etabli: { c: `vec3 u=vG.xzy;float pl=floor(u.y/.72);vec3 q=u*vec3(.32,3.,3.)+pl*7.3;float w=fb(q);float an=sin((u.y*2.4+w*3.+pl)*13.);float fi=n3(u*vec3(2.,46.,46.));diffuseColor.rgb*=mix(.6,1.12,smoothstep(-.9,.9,an)*.4+w*.6)*(.85+.25*fi);diffuseColor.rgb*=.92+.14*h3(vec3(pl,2.,1.));float jo=abs(fract(u.y/.72)-.5)*.72;diffuseColor.rgb*=1.-.55*smoothstep(.345,.358,jo);float us=smoothstep(.55,.8,fb(u*vec3(.7,.7,1.)+9.));diffuseColor.rgb*=1.-.22*us;`, r: `roughnessFactor*=.8+.4*fi+.3*us;` },
  mur: { c: `vec2 hq=fract(vG.xy)-.5;float hd=length(hq);float tr=smoothstep(.083,.07,hd);float sal=fb(vec3(vG.xy*.45,2.));float gr=n3(vec3(vG.xy*38.,1.));diffuseColor.rgb*=.84+.2*sal+.07*gr;float ec=smoothstep(.83,.88,fb(vec3(vG.xy*2.6,5.)))*.3;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.22,.13),ec*.5);float omb=smoothstep(.02,.0,hd-.083)*step(.083,hd);diffuseColor.rgb*=1.-.25*omb;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.006,.012,.012),tr);`, r: `roughnessFactor=mix(roughnessFactor*(.85+.3*gr),1.,tr);`, n: `float an2=smoothstep(.03,.0,abs(hd-.09));normal=normalize(normal+vec3(hq/max(hd,.01),0.)*an2*.55+vec3(n3(vec3(vG.xy*30.,3.))-.5,n3(vec3(vG.xy*30.,8.))-.5,0.)*.07);` },
  metal: { c: `float bs=n3(vP*vec3(26.,3.,26.));float tac=fb(vP*3.1+vG*.0);diffuseColor.rgb*=.93+.1*tac;`, r: `roughnessFactor=clamp(roughnessFactor*(.85+.35*bs+.12*tac),.05,1.);` },
  peinture: { c: `float ta=fb(vP*2.7);diffuseColor.rgb*=.9+.15*ta;float ecl=smoothstep(.85,.88,fb(vP*6.3+3.))*uE;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.2,.21),ecl);`, r: `roughnessFactor*=.8+.45*ta;` },
  courroie: { c: `float st=smoothstep(.40,.45,abs(fract(vU.y*uK-uTt)-.5));diffuseColor.rgb=mix(diffuseColor.rgb,uD,st*.85);` },
  bande: { c: `float st=smoothstep(.02,.0,abs(vP.x+vP.y)-uK);diffuseColor.rgb=mix(diffuseColor.rgb,uD,st);` },
  corde: { c: `float st=sin((vP.y*uK+atan(vP.x,vP.z)*.5)*12.56);diffuseColor.rgb*=.78+.26*smoothstep(-.8,.8,st);` }
};
function mat(c, k, o) {
  const metal = k[1] >= .5, z = o.z || 0, type = o.m || (z === 1 ? 'bois' : z === 5 ? 'etabli' : z === 2 ? 'mur' : z === 3 ? 'courroie' : z === 4 ? 'bande' : z === 6 ? 'corde' : metal ? 'metal' : k[0] >= .85 ? null : 'peinture');
  const e = Math.round((o.e || 0) * 10) / 10, a = o.a == null ? 1 : Math.round(o.a * 20) / 20, cle = [c, k[0], metal, k[2] || 0, type, e, a, o.d || ''].join('|'); if (mats[cle] && type !== 'courroie') return mats[cle];
  if (type === 'courroie' && mats[cle + ord]) return mats[cle + ord];
  const C = metal || (type !== 'peinture') ? T.MeshStandardMaterial : T.MeshPhysicalMaterial, m = new C({ color: c, roughness: k[0], metalness: metal ? 1 : 0, side: o.deux ? T.DoubleSide : T.FrontSide });
  if (C === T.MeshPhysicalMaterial) { m.clearcoat = .55; m.clearcoatRoughness = .18; }
  if (e) { m.emissive = new T.Color(c); m.emissiveIntensity = e; } if (a < 1) { m.transparent = true; m.opacity = a; m.depthWrite = false; }
  const g = type && GL[type]; if (g) { const u = { uK: { value: k[2] || 0 }, uTt: { value: 0 }, uD: { value: new T.Color(o.d || '#000') }, uE: { value: o.use ? 1 : 0 } }; m.userData.u = u;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aU;varying vec3 vP,vG,vU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;vU=aU;vG=(modelMatrix*vec4(position,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP,vG,vU;uniform float uK,uTt,uE;uniform vec3 uD;' + BRUIT).replace('#include <color_fragment>', '#include <color_fragment>\n' + g.c)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (g.r || '')).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (g.n || '')); };
    m.customProgramCacheKey = () => type; }
  return mats[type === 'courroie' ? cle + ord : cle] = m;
}
export function charger(n, m, abs) { // {v, i} ou BufferGeometry
  let g = m; if (!m.isBufferGeometry) { const N = m.v.length / PAS, p = new Float32Array(N * 3), q = new Float32Array(N * 3), u = new Float32Array(N * 3); for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { p[i*3+j] = m.v[i*PAS+j]; q[i*3+j] = m.v[i*PAS+3+j]; u[i*3+j] = m.v[i*PAS+6+j]; }
    g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(q, 3)); g.setAttribute('aU', new T.BufferAttribute(u, 3)); g.setIndex(m.i); }
  else if (!g.attributes.aU) g.setAttribute('aU', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
  g.computeBoundingSphere(); if (geo[n]) { geo[n].dispose(); if (pool[n]) pool[n].l.forEach(x => { x.geometry = g; }); } geo[n] = g; if (abs) ABS[n] = 1;
}
export const existe = n => !!geo[n];
/* lisse les arêtes douces d'une géométrie extrudée (angle en radians) */
export function adoucir(g, ang = .6) { if (g.index) g = g.toNonIndexed(); g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, H = new Map(), c = Math.cos(ang), key = i => Math.round(p.getX(i) * 2e3) + ',' + Math.round(p.getY(i) * 2e3) + ',' + Math.round(p.getZ(i) * 2e3); for (let i = 0; i < p.count; i++) { const k = key(i); (H.get(k) || H.set(k, []).get(k)).push(i); }
  const o = new Float32Array(p.count * 3); for (const l of H.values()) for (const i of l) { let x = 0, y = 0, z = 0; for (const j of l) { const d = n.getX(i) * n.getX(j) + n.getY(i) * n.getY(j) + n.getZ(i) * n.getZ(j); if (d > c) { x += n.getX(j); y += n.getY(j); z += n.getZ(j); } } const q = Math.hypot(x, y, z) || 1; o[i*3] = x / q; o[i*3+1] = y / q; o[i*3+2] = z / q; } g.setAttribute('normal', new T.BufferAttribute(o, 3)); return g; }
export function ob(n, M, c, k, o) {
  o = o || {}; if (!geo[n]) return; const x = (ABS[n] ? geo[n].boundingSphere.center.x : M[12]) + DEC.x; if (Math.abs(x - cam.c[0]) > cam.larg * .62 + 7) return;
  const P = pool[n] || (pool[n] = { l: [], u: 0 }); let m = P.l[P.u]; if (!m) { m = new T.Mesh(geo[n]); m.matrixAutoUpdate = false; m.frustumCulled = false; P.l.push(m); sc.add(m); } ord = P.u; P.u++;
  m.material = mat(c, k || [.4, 0], o); if (o.z === 3 && m.material.userData.u) m.material.userData.u.uTt.value = o.t || 0; m.visible = true; m.castShadow = o.a == null && !o.so; m.receiveShadow = !o.lum; m.matrix.fromArray(M); if (DEC.x) m.matrix.elements[12] += DEC.x; m.matrixWorldNeedsUpdate = true;
}
export function camera(x, y, larg, haut, w, h, dy) { const f = .5, a = w / h, ht = Math.max(haut, larg / a), d = ht / 2 / Math.tan(f / 2); cam.w = w; cam.h = h; cam.larg = ht * a; cam.haut = ht; cam.c = [x, y, .4]; cam.o = [x + .6 + (dy || 0), y + 1.7, d + .4]; cam.VP = mul(persp(f, a, 1, 160), voir(cam.o, cam.c)); }
export function projette(p) { const s = appl(cam.VP, p); return [s[0] * .5 + .5, .5 - s[1] * .5]; }
export function image() {
  cm.aspect = cam.w / cam.h; cm.updateProjectionMatrix(); cm.position.set(...cam.o); cm.lookAt(...cam.c); const L = norme([-.5, .86, .9]), cx = cam.c[0], cy = cam.c[1]; so.position.set(cx + L[0] * 22, cy + L[1] * 22, L[2] * 22); so.target.position.set(cx, cy, .5); so.target.updateMatrixWorld();
  const r = Math.min(cam.larg * .62 + 2.5, 14), q = so.shadow.camera; if (Math.abs(q.right - r) > .05) { q.left = -r; q.right = r; q.top = Math.max(7.5, cam.haut * .7); q.bottom = -q.top; q.updateProjectionMatrix(); } sac.position.set(cx + 4, cy + 3, 7);
  rd.render(sc, cm); for (const n in pool) { const P = pool[n]; for (let i = P.u; i < P.l.length; i++) P.l[i].visible = false; }
}
export function ambiance(k) { so.intensity = 2.6 * k; amb.intensity = .5 * k; sac.intensity = 26 * k; sc.environmentIntensity = k; if (rd) rd.toneMappingExposure = 1.12 * (.35 + .65 * k); }
export function debut() { for (const n in pool) pool[n].u = 0; }
export function finListe() { for (const n in pool) { const P = pool[n]; for (let i = P.u; i < P.l.length; i++) P.l[i].visible = false; } }
export function taille(w, h, d) { rd.setPixelRatio(d); rd.setSize(w, h, false); }
export function demarrer(cv, film) {
  try { rd = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!film }); } catch (e) { return false; }
  rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFSoftShadowMap; rd.toneMapping = T.ACESFilmicToneMapping; rd.toneMappingExposure = 1.12; sc = new T.Scene(); sc.background = new T.Color('#16322f'); cm = new T.PerspectiveCamera(.5 * 180 / Math.PI, 1, 1, 160);
  /* un petit studio pour les reflets : grande fenêtre à gauche, néons au plafond, établi chaud en bas */
  const s = new T.Scene(); s.background = new T.Color('#5d696d'); const pan = (w, h, x, y, z, i, c) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c || '#fff').multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  pan(4, 6, -8, 5, 5, 6, '#eef7ff'); pan(3.4, 6, -3.6, 5.6, 7.5, 4.5, '#eef7ff'); pan(10, .8, 1, 9, 2, 5, '#fff3dc'); pan(10, .8, 1, 9, 5, 5, '#fff3dc'); pan(1.2, 7, 9, 3, 3, 3, '#ffe9c6'); pan(7, 3.4, 3.5, 2.6, 11, 1.25, '#f3f1ea'); pan(18, 5, 0, -2.5, 11, .55, '#b98c5c'); pan(26, 26, 0, -8, 0, .28, '#9b6a38'); pan(20, 14, 0, 2, -9, .22, '#2f7a70');
  const g = new T.PMREMGenerator(rd); env = g.fromScene(s, .025).texture; sc.environment = env; g.dispose();
  so = new T.DirectionalLight('#fff0d8', 2.6); so.castShadow = true; so.shadow.mapSize.set(2048, 2048); so.shadow.camera.near = 4; so.shadow.camera.far = 46; so.shadow.bias = -.0005; so.shadow.normalBias = .03; so.shadow.radius = 4; sac = new T.PointLight('#bfe4ff', 26, 26, 1.7); amb = new T.HemisphereLight('#dff1ff', '#7a5230', .5); sc.add(so, so.target, sac, amb); return true;
}
/* ---------- formes taillées avec Three.js ---------- */
const cercleT = (r, x = 0, y = 0, Cl = T.Path) => { const p = new Cl(); p.absarc(x, y, r, 0, Math.PI * 2, Cl === T.Path); return p; };
const extrude = (s, e, b, seg = 2) => { const g = new T.ExtrudeGeometry(s, { depth: e - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: seg, curveSegments: 40 }); g.translate(0, 0, -(e - 2 * b) / 2); return adoucir(g); };
export const fusion = L => { let n = 0; L = L.map(g => g.index ? g.toNonIndexed() : g); L.forEach(g => n += g.attributes.position.count); const p = new Float32Array(n * 3), q = new Float32Array(n * 3); let o = 0; L.forEach(g => { p.set(g.attributes.position.array, o); q.set(g.attributes.normal.array, o); o += g.attributes.position.count * 3; }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(q, 3)); return g; };
/* contour d'une dent : pied arrondi, flanc bombé, sommet adouci */
const DENT = [[-.5,-.178],[-.39,-.176],[-.325,-.155],[-.29,-.105],[-.262,-.05],[-.235,0],[-.2,.055],[-.155,.1],[-.115,.128],[-.08,.137],[.08,.137],[.115,.128],[.155,.1],[.2,.055],[.235,0],[.262,-.05],[.29,-.105],[.325,-.155],[.39,-.176]];
export function contour(N, r) { const a = Math.PI * 2 / N, C = []; for (let i = 0; i < N; i++) DENT.forEach(([d, h]) => { const R = r + h, t = (i + d) * a; C.push([Math.cos(t) * R, Math.sin(t) * R]); }); return C; }
export function engrenage(n, N, r) { // nm : couronne de métal; n : voile peint avec moyeu
  const sh = new T.Shape(contour(N, r).map(p => new T.Vector2(...p))), gr = r > .8, ri = gr ? r - .34 : r * .5; sh.holes.push(cercleT(ri)); charger(n + 'm', extrude(sh, .32, .022));
  const L = [], w = cercleT(ri + .02, 0, 0, T.Shape), hub = Math.max(.2, r * .24); w.holes.push(cercleT(.085)); if (gr) { const k = r > 1.5 ? 6 : 5, rm = (ri + hub) / 2, rt = Math.min((ri - hub) / 2 - .07, rm * Math.sin(Math.PI / k) - .07); for (let i = 0; i < k; i++) w.holes.push(cercleT(rt, Math.cos((i + .5) / k * Math.PI * 2) * rm, Math.sin((i + .5) / k * Math.PI * 2) * rm)); }
  L.push(extrude(w, gr ? .15 : .26, .02)); const hb = cercleT(hub, 0, 0, T.Shape); hb.holes.push(cercleT(.085)); L.push(extrude(hb, .4, .03)); charger(n, fusion(L)); }
export function poulie(n, r, t = 1) { const R = r + .09, pr = [[.085,-.17],[R-.02,-.17],[R,-.15],[R,-.125],[r+.01,-.045],[r-.02,-.02],[r-.02,.02],[r+.01,.045],[R,.125],[R,.15],[R-.02,.17],[.085,.17]].map(p => new T.Vector2(...p)); const g = adoucir(new T.LatheGeometry(pr, 72), .5); g.rotateX(Math.PI / 2); const L = [g], hb = cercleT(Math.max(.15, r * .26), 0, 0, T.Shape); hb.holes.push(cercleT(.085)); L.push(extrude(hb, .42, .03)); charger(n, fusion(L)); }
/* roues coniques justes : les deux sommets se rejoignent au même point */
export function conique(n, r1, r2, N) { const e = .32, k = (r2 - e) / r2, C = contour(N, r1), v = [], q = e / 2; const P = [], tri = (a, b, c) => P.push(...a, ...b, ...c), A = C.map(p => [p[0], p[1], -q]), B = C.map(p => [p[0] * k, p[1] * k, q]), O = [0, 0, -q], Z = [0, 0, q]; for (let i = 0; i < C.length; i++) { const j = (i + 1) % C.length; tri(A[i], A[j], B[j]); tri(A[i], B[j], B[i]); tri(O, A[j], A[i]); tri(Z, B[i], B[j]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.translate(0, 0, q); const d = adoucir(g, .45); charger(n + 'm', d); const hb = extrude(cercleT(r1 * .42, 0, 0, T.Shape), e + .2, .03); hb.translate(0, 0, q); charger(n, hb); }
export function lettre3d(n, d, s) { const p = new T.ShapePath(); let i = 0; while (i < d.length) { const c = d[i++]; if (c === 'M') p.moveTo(d[i++] * s, d[i++] * s); else if (c === 'L') p.lineTo(d[i++] * s, d[i++] * s); else if (c === 'Q') p.quadraticCurveTo(d[i++] * s, d[i++] * s, d[i++] * s, d[i++] * s); else if (c === 'C') p.bezierCurveTo(d[i++] * s, d[i++] * s, d[i++] * s, d[i++] * s, d[i++] * s, d[i++] * s); else if (c === 'Z') p.currentPath.closePath(); }
  const sh = p.toShapes(false); if (!sh.length) return; const f = (e, b) => { const g = new T.ExtrudeGeometry(sh, { depth: e, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 10 }); return adoucir(g, .5); }; charger(n + 'b', f(.16, .055)); const g2 = new T.ExtrudeGeometry(sh, { depth: .06, bevelEnabled: true, bevelSize: -.012, bevelOffset: -.012, bevelThickness: .03, bevelSegments: 3, curveSegments: 10 }); g2.translate(0, 0, .19); charger(n, adoucir(g2, .5)); }
export function caisse(n, x, y, z, b) { const s = new T.Shape(), r = Math.min(b * 2.2, x * .6, y * .6); s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, 2 * z - 2 * b), bevelEnabled: true, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -(z - b)); charger(n, adoucir(g, .5)); }
export function helice(n, r, pas, L, ep) { const P = [], N = Math.round(L / pas * 28); class H extends T.Curve { getPoint(t, o = new T.Vector3()) { const a = t * L / pas * Math.PI * 2; return o.set(Math.cos(a) * r, -L / 2 + t * L, Math.sin(a) * r); } } charger(n, new T.TubeGeometry(new H(), N, ep, 7)); }
export function forme(n, pts, e, b, trous) { const s = new T.Shape(pts.map(p => new T.Vector2(...p))); (trous || []).forEach(t => s.holes.push(cercleT(t[2], t[0], t[1]))); charger(n, extrude(s, e, b)); }

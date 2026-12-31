/* Le labo des atomes : la table de laboratoire (ce qu'on voit à l'œil nu).
   Chaque expérience est une fonction de p (0 à 1) : on peut avancer, reculer et rejouer. */
import * as T from 'three';

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sm = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const h = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const BRUIT = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.5+n3(p*2.1)*.3+n3(p*4.3)*.2;}`;

const CELL = `
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float bul(vec3 x){vec3 i=floor(x-.5),f=x-i;float d=9.;for(int a=0;a<8;a++){vec3 g=vec3(float(a&1),float((a>>1)&1),float(a>>2));vec3 o=g+h33(i+g)*.9+.05-f;d=min(d,dot(o,o));}return sqrt(d);}`;

/* une matière standard dont la couleur est retouchée par un petit bout de shader (vP = position locale) */
function matiere(par, uni, glsl, Cls = T.MeshPhysicalMaterial) {
  const m = new Cls(par); m.userData.u = uni;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;\n' + Object.entries(uni).map(([k, v]) => `uniform ${v.value.isColor ? 'vec3' : 'float'} ${k};`).join('') + BRUIT)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + glsl); };
  m.customProgramCacheKey = () => glsl;
  return m;
}
/* verre : presque invisible de face, brillant sur les bords */
function verreMat(cote, teinte = '#dff3fa') {
  const m = new T.MeshPhysicalMaterial({ color: teinte, roughness: .04, metalness: 0, envMapIntensity: 1.5, transparent: true, depthWrite: false, side: cote });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>',
    `float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.4);
     float br=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
     diffuseColor.a=clamp(.05+.62*fr+smoothstep(.9,2.2,br)*.7,0.,.95);
     #include <opaque_fragment>`); };
  return m;
}
const vMatD = verreMat(T.BackSide), vMatF = verreMat(T.FrontSide);
const V2 = a => a.map(p => new T.Vector2(p[0], p[1]));
function verre(prof, bord = .035) {
  const g = new T.Group(), geo = new T.LatheGeometry(V2(prof), 72);
  const a = new T.Mesh(geo, vMatD), b = new T.Mesh(geo, vMatF); a.renderOrder = 5; b.renderOrder = 8; g.add(a, b);
  const [r, y] = prof[prof.length - 1], t = new T.Mesh(new T.TorusGeometry(r, bord, 10, 72), vMatF); t.rotation.x = Math.PI / 2; t.position.y = y; t.renderOrder = 9; g.add(t);
  return g;
}
const rayon = (prof, y) => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) { const [r0, y0] = prof[i-1], [r1, y1] = prof[i]; return lerp(r0, r1, y1 === y0 ? 1 : (y - y0) / (y1 - y0)); } return prof[prof.length-1][0]; };
/* liquide : le profil intérieur, coupé au niveau voulu, avec sa surface */
function liquide(prof, coul, opa = .8) {
  const uni = { uC2: { value: new T.Color(coul) }, uM: { value: 0 } };
  const plan = new T.Plane(new T.Vector3(0, -1, 0), 1);
  const glsl = `float q=clamp(uM*1.7-(1.-fb(vP*2.6+vec3(0.,uM*2.,0.)))*.7,0.,1.); diffuseColor.rgb=mix(diffuseColor.rgb,uC2,smoothstep(0.,.35,q));`;
  const inner = prof.map(([r, y]) => [Math.max(0, r - .045), y + .04]);
  const m = matiere({ color: coul, roughness: .12, transparent: opa < 1, opacity: opa, envMapIntensity: .8, clippingPlanes: [plan], clearcoat: .6 }, uni, glsl);
  const d = matiere({ color: coul, roughness: .1, transparent: opa < 1, opacity: Math.min(1, opa + .1), envMapIntensity: 1 }, uni, glsl);
  const g = new T.Group(), c = new T.Mesh(new T.LatheGeometry(V2(inner), 64), m), s = new T.Mesh(new T.CircleGeometry(1, 64), d);
  s.rotation.x = -Math.PI / 2; c.renderOrder = 6; s.renderOrder = 7; g.add(c, s);
  g.userData = { m, d, niveau(y) { const w = new T.Vector3(); g.getWorldPosition(w); plan.constant = w.y + y; s.position.y = y; s.scale.setScalar(Math.max(.001, rayon(inner, y))); g.visible = y > .05; }, melange(c2, k) { uni.uC2.value.set(c2); uni.uM.value = k; } };
  return g;
}
const D = new T.Object3D(), Q = new T.Color();
class Grains { // sphères en grand nombre (mousse, bulles)
  constructor(n, mat, seg = 12) { this.m = new T.InstancedMesh(new T.SphereGeometry(1, seg, Math.round(seg * .7)), mat, n); this.m.frustumCulled = false; this.m.castShadow = mat.opacity === 1; this.m.receiveShadow = true; this.n = 0; }
  vide() { this.n = 0; } add(x, y, z, r) { if (r <= .001) return; D.position.set(x, y, z); D.scale.setScalar(r); D.rotation.set(0, 0, 0); D.updateMatrix(); this.m.setMatrixAt(this.n++, D.matrix); }
  coul(i, c) { this.m.setColorAt(i, Q.set(c)); } fin() { this.m.count = this.n; this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; }
}
const mousseMat = c => { const m = new T.MeshStandardMaterial({ color: c, roughness: .62 }); // normales adoucies : les grains se fondent en une seule mousse
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', `#include <begin_vertex>
   vec4 wq=vec4(position,1.);
   #ifdef USE_INSTANCING
   wq=instanceMatrix*wq;
   #endif
   vW=wq.xyz;`);
   s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;' + CELL).replace('#include <color_fragment>', `#include <color_fragment>
   float b1=bul(vW*15.),b2=bul(vW*34.);float cr=smoothstep(.2,.72,b1)*.6+smoothstep(.25,.75,b2)*.4;diffuseColor.rgb*=mix(vec3(1.),vec3(.7,.68,.66),cr*.75);`)
   .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(mix(normal,normalize(vec3(-.25,.55,.8)),.62));'); }; return m; };
/* coulée de mousse : une peau continue qui descend le long d'un profil */
function coulee(prof, c) {
  const pts = new T.CatmullRomCurve3(prof.map(([r, y]) => new T.Vector3(r, y, 0)), false, 'centripetal').getSpacedPoints(170).map(p => new T.Vector2(Math.max(0, p.x), p.y)).reverse(), uF = { value: 0 }, uT = { value: 0 };
  const m = new T.MeshStandardMaterial({ color: c, roughness: .6 });
  m.onBeforeCompile = s => { s.uniforms.uF = uF; s.uniforms.uT = uT;
    const lobe = 'float a6=uv.x*6.28318;float lo=uF*(1.+.09*sin(a6*4.+.7)+.05*sin(a6*7.+2.))-(1.-uv.y);float ep=sqrt(clamp(lo/.07,0.,1.));';
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uF,uT;varying vec3 vW;varying float vLo;varying vec3 vNo;' + BRUIT).replace('#include <begin_vertex>', `vec3 transformed=position;${lobe}
      float gr=n3(position*3.6+vec3(0.,uT*.25,0.))*.17+n3(position*7.5)*.075;transformed+=normal*(ep*(.03+gr)-.03*(1.-ep));vLo=lo;vW=transformed;vNo=normal;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying float vLo;varying vec3 vNo;' + CELL).replace('#include <color_fragment>', `#include <color_fragment>
      if(vLo<.004)discard;float b1=bul(vW*11.),b2=bul(vW*24.);float cr=smoothstep(.3,.8,b1)*.65+smoothstep(.3,.8,b2)*.35;diffuseColor.rgb*=mix(vec3(1.08),vec3(.72,.71,.69),cr*.8);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec3 fd=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));if(dot(fd,normal)<0.)fd=-fd;normal=normalize(mix(normal,fd,.42));`); };
  m.defines = { USE_UV: '' };
  const g = ombre(new T.Mesh(new T.LatheGeometry(pts, 220), m)); g.castShadow = false; g.frustumCulled = false; return { m: g, uF, uT };
}
const bulleMat = new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: .05, transparent: true, opacity: .55, envMapIntensity: 1.6, depthWrite: false });

function etiquette(t, bg = '#fff', fg = '#1D2B7D', w = 512, hh = 200, taille = 74) {
  const c = document.createElement('canvas'); c.width = w; c.height = hh; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, w, hh);
  x.fillStyle = fg; x.font = `700 ${taille}px Outfit, Nunito, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const l = t.split('|'); l.forEach((s, i) => x.fillText(s, w / 2, hh / 2 + (i - (l.length - 1) / 2) * taille * 1.05));
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; return tx;
}
const ombre = m => { m.castShadow = m.receiveShadow = true; return m; };
/* contenant qui se lève, verse et revient. levre = point de versement dans le contenant */
function verseur(obj, levre, repos, cible, angle, jet) {
  const f = new T.Mesh(new T.CylinderGeometry(1, .8, 1, 12), new T.MeshPhysicalMaterial({ color: jet, roughness: .1, transparent: true, opacity: .85 }));
  f.visible = false; const L = new T.Vector3(...levre), R = new T.Vector3(...repos), C = new T.Vector3(...cible), rot = new T.Vector3();
  return { f, pose(k, yFin) { // k de 0 à 1 : aller, verser, retour
    const a = k <= 0 || k >= 1 ? 0 : sm(k, 0, .28) * (1 - sm(k, .74, 1)), v = sm(k, .2, .36) * (1 - sm(k, .66, .78));
    const lx = lerp(R.x + L.x, C.x, a), ly = lerp(R.y + L.y, C.y, sm(a, 0, .7)), lz = lerp(R.z, C.z, a), th = angle * v;
    rot.copy(L).applyAxisAngle(new T.Vector3(0, 0, 1), th); obj.position.set(lx - rot.x, ly - rot.y, lz); obj.rotation.z = th;
    f.visible = v > .75; if (f.visible) { const hh = Math.max(.05, ly - yFin); f.position.set(lx, ly - hh / 2, lz); f.scale.set(.045, hh, .045); }
  } };
}
function bouteille(coul, txt, cap = '#d63a2f') {
  const g = new T.Group(), p = [[0,0],[.33,0],[.36,.05],[.36,.95],[.3,1.14],[.14,1.32],[.12,1.5],[.14,1.52]];
  const c = ombre(new T.Mesh(new T.LatheGeometry(V2(p), 48), new T.MeshPhysicalMaterial({ color: coul, roughness: .12, clearcoat: 1, transparent: true, opacity: .9, side: T.DoubleSide }))); g.add(c);
  const e = new T.Mesh(new T.CylinderGeometry(.366, .366, .5, 40, 1, true, -1.15, 2.3), new T.MeshStandardMaterial({ map: etiquette(txt, '#ffffff', '#1D2B7D', 512, 300, 92), roughness: .7 })); e.position.y = .52; g.add(e);
  return g;
}
function gobelet(coul, txt) {
  const g = new T.Group(); g.add(ombre(new T.Mesh(new T.LatheGeometry(V2([[0,0],[.24,0],[.33,.62],[.3,.62],[.22,.05]]), 40), new T.MeshStandardMaterial({ color: coul, roughness: .45, side: T.DoubleSide }))));
  const e = new T.Mesh(new T.CylinderGeometry(.312, .272, .28, 40, 1, true, -1.1, 2.2), new T.MeshStandardMaterial({ map: etiquette(txt, '#ffffff', '#1D2B7D', 512, 200, 88), roughness: .7 })); e.position.y = .33; g.add(e); return g;
}
function plateau(rx, rz, c = '#c9d3da') { const s = new T.Shape(); const r = .3; s.moveTo(-rx + r, -rz); s.lineTo(rx - r, -rz); s.quadraticCurveTo(rx, -rz, rx, -rz + r); s.lineTo(rx, rz - r); s.quadraticCurveTo(rx, rz, rx - r, rz); s.lineTo(-rx + r, rz); s.quadraticCurveTo(-rx, rz, -rx, rz - r); s.lineTo(-rx, -rz + r); s.quadraticCurveTo(-rx, -rz, -rx + r, -rz);
  const m = ombre(new T.Mesh(new T.ExtrudeGeometry(s, { depth: .05, bevelEnabled: true, bevelSize: .04, bevelThickness: .03, bevelSegments: 3 }), new T.MeshStandardMaterial({ color: c, metalness: .75, roughness: .32 }))); m.rotation.x = -Math.PI / 2; m.position.y = .03; return m; }

/* ================= les expériences ================= */
export const TABLE = {
  /* ---- flacon conique qui déborde comme un volcan ---- */
  bica() {
    const g = new T.Group(), P = [[0,0],[1.08,0],[1.17,.05],[1.16,.17],[.42,1.72],[.35,1.88],[.35,2.28],[.4,2.34]];
    const fl = verre(P); fl.position.y = .1; const liq = liquide(P, '#eef4ea', .72); liq.position.y = .1; g.add(plateau(2.3, 1.55), fl, liq);
    const poudre = ombre(new T.Mesh(new T.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }))); poudre.position.y = .13; g.add(poudre);
    const bo = bouteille('#e9f2d8', 'Vinaigre'), v = verseur(bo, [-.13, 1.52, 0], [2.75, 0, .35], [.02, 2.95, 0], 1.95, '#eef4da'); g.add(bo, v.f);
    const N = 2600, mo = new Grains(N, mousseMat('#f6f1e4'), 9), bu = new Grains(90, bulleMat, 14); g.add(mo.m, bu.m); mo.m.renderOrder = 4;
    const one = new Grains(1, bulleMat, 24); g.add(one.m);
    const cou = coulee([[0,2.78],[.16,2.77],[.33,2.7],[.46,2.56],[.49,2.4],[.45,2.2],[.47,1.95],[.6,1.65],[.83,1.15],[1.05,.68],[1.24,.32],[1.42,.17],[1.6,.13],[1.8,.12]], '#f8f3e6'); cou.m.scale.z = .97; g.add(cou.m);
    const dat = Array.from({ length: N }, (_, i) => { const a = h(i) * 6.283, b = h(i + 5e3), z = h(i + 9e3), n = .12 + .52 * Math.pow(i / N, .9);
      const fin = b < .72 ? .15 + z * .85 : b < .86 ? 1.5 + z * 1.45 : 3 + z * .9; return { a, n, fin, k: Math.sqrt(h(i + 3e3)), r: b < .72 ? .055 + z * .05 : .022 + h(i + 7e3) * .03, w: h(i + 1e4) }; });
    let extra = -1;
    return { g, w: 5.8, h: 4.1, cy: 1.6, f: [0, .5, 0, 2.5], pDive: .205, dur: 13, mesure: p => `${Math.round(21 - 4 * sm(p, .12, .6))} °C`, bulle() { extra = 0; },
      maj(p, t, dt) {
        v.pose(p / .2, .3); const lv = .75 * sm(p, .06, .15); liq.userData.niveau(lv);
        const pd = 1 - sm(p, .08, .4); poudre.scale.set(.75 * lerp(.6, 1, pd), .24 * pd + .001, .75 * lerp(.6, 1, pd)); poudre.visible = pd > .02;
        cou.uF.value = 1.02 * Math.pow(clamp((p - .3) / .5), .8); cou.uT.value = t; cou.m.visible = p > .3;
        mo.vide(); for (const d of dat) { let s = Math.min(d.fin, (p - d.n) * 9.5); if (s <= 0) continue; const gros = d.r * sm(s, 0, .25) * (1 - .12 * sm(p, .8, 1)); let r, y;
          if (s < 1) { y = lerp(lv, 2.42, s); r = Math.max(.04, rayon(P, y) - .1 - d.r) * d.k; }
          else if (s < 1.5) { const u = (s - 1) * 2; y = 2.42 + Math.sin(u * 2.2) * .3 * (1 - d.k * d.k * .85); r = lerp(.27 * d.k, .47, u * u); }
          else if (s < 3) { const u = (s - 1.5) / 1.5; y = lerp(2.55, .16, u); r = Math.max(.46, rayon(P, y - .05) + .05 + d.w * .07) + .09; }
          else { const u = s - 3; y = .14 + d.w * .06 * (1 - u); r = 1.25 + u * .7; }
          const lob = s > 1.5 ? .16 * Math.sin(d.a * 5) : 0; const a = d.a - lob; const x = Math.cos(a) * r, z = Math.sin(a) * r * (s > 3 ? .84 : 1);
          mo.add(x, y + .1 + Math.sin(t * 2 + d.w * 40) * .004, z, gros); } mo.fin();
        const act = sm(p, .1, .16) * (1 - .75 * sm(p, .7, 1)); bu.vide(); for (let i = 0; i < 90; i++) { if (h(i + 50) > act) continue; const y = .12 + ((t * (.25 + h(i) * .4) + h(i + 9)) % 1) * lv, a = h(i + 2) * 6.28, r = (rayon(P, y) - .15) * Math.sqrt(h(i + 3)); bu.add(Math.cos(a) * r, y + .1, Math.sin(a) * r, .018 + h(i + 4) * .035); } bu.fin();
        one.vide(); if (extra >= 0) { extra += dt * .5; one.add(Math.sin(extra * 9) * .05, .35 + extra * 2.4, .1, .13 + extra * .04); if (extra > 1) extra = -1; } one.fin();
      } };
  },
  /* ---- trois béchers de jus de chou ---- */
  chou() {
    const g = new T.Group(), P = [[0,0],[.7,0],[.77,.05],[.78,1.62],[.82,1.68]], X = [-2.05, 0, 2.05], but = ['#e2306f', '#7a3fae', '#138f8d'], ids = ['acide', 'eau', 'base'];
    const q = { acide: 0, eau: 0, base: 0 };
    const L = X.map((x, i) => { const b = verre(P); b.position.set(x, 0, 0); const l = liquide(P, '#5b2790', .93); l.position.set(x, 0, 0);
      const go = gobelet(['#ffe08a', '#9fd4f5', '#ffb27a'][i], ['Vinaigre', 'Eau', 'Bicarbonate'][i]), v = verseur(go, [-.31, .62, 0], [x + .95, 0, 1.35], [x + .1, 2.15, 0], 1.75, ['#f7f1d0', '#dff1fa', '#f4f6f6'][i]); g.add(b, l, go, v.f); return { l, v }; });
    return { g, w: 7, h: 3.7, cy: 1, f: [-2.05, .6, 0, 2.4], dur: 6, q, ids, mesure: () => '',
      ajoute(id) { q[id] = .001; }, reset() { ids.forEach(i => q[i] = 0); }, focus(id) { this.f[0] = X[ids.indexOf(id)]; },
      maj(p, t, dt) { L.forEach(({ l, v }, i) => { const id = ids[i]; if (q[id] > 0) q[id] = Math.min(1, q[id] + dt / 6); const k = q[id]; v.pose(k / .55, .95); l.userData.niveau(lerp(.95, 1.12, sm(k, .12, .42)) + Math.sin(t * 6) * .006 * (k > 0 && k < .6 ? 1 : 0)); l.userData.melange(but[i], i === 1 ? .55 * sm(k, .2, 1) : sm(k, .2, .95)); }); } };
  },
  /* ---- cylindre gradué et long serpent de mousse ---- */
  dent() {
    const g = new T.Group(), P = [[0,0],[.42,0],[.45,.05],[.45,2.45],[.5,2.52]]; const cy = verre(P); cy.position.y = .16; g.add(plateau(2.5, 1.7, '#7fa9c4'), cy);
    const pied = ombre(new T.Mesh(new T.CylinderGeometry(.72, .78, .1, 48), new T.MeshPhysicalMaterial({ color: '#cfe4ee', roughness: .15, clearcoat: 1 }))); pied.position.y = .12; g.add(pied);
    const trait = new T.MeshBasicMaterial({ color: '#ffffff' }); for (let i = 1; i < 9; i++) { const m = new T.Mesh(new T.TorusGeometry(.458, .006, 4, 24, i % 2 ? .6 : 1), trait); m.rotation.x = Math.PI / 2; m.rotation.z = -.9; m.position.y = .16 + i * .27; g.add(m); m.rotation.z = -Math.PI + 1.1 + .3; }
    const liq = liquide(P, '#f3b6cf', .8); liq.position.y = .16; g.add(liq);
    const go = gobelet('#f1d9a6', 'Levure'), v = verseur(go, [-.31, .62, 0], [2.6, 0, .9], [.02, 3.15, 0], 1.8, '#d9b77c'); g.add(go, v.f);
    const N = 4200, mo = new Grains(N, mousseMat('#ffffff'), 9); g.add(mo.m); const one = new Grains(1, bulleMat, 24); g.add(one.m); let extra = -1;
    const vap = Array.from({ length: 7 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: fumee(), transparent: true, opacity: 0, depthWrite: false })); g.add(s); return s; });
    const dat = Array.from({ length: N }, (_, i) => { const n = i / N, a = h(i) * 6.283, k = Math.sqrt(h(i + 4e3)); const dir = .9 + Math.sin(n * 7) * 1.15 + n * 5.2; const br = Math.floor((a / 6.283 * 4)) % 2;
      const D0 = .8 + h(Math.floor(n * 60)) * .55, tas = h(i + 8e3); mo.coul(i, br ? '#f27fa3' : '#f3ebe4');
      return { n: .13 + n * .62, a, k, dir, D0, tas, r: .1 + h(i + 6e3) * .05, w: h(i + 2e3) }; });
    return { g, w: 5.8, h: 5, cy: 2, f: [0, .75, 0, 1.9], pDive: .205, dur: 13, mesure: p => `${Math.round(21 + 9 * sm(p, .15, .8))} °C`, bulle() { extra = 0; },
      maj(p, t, dt) { v.pose(p / .2, .9); const lv = .85 - .45 * sm(p, .15, .8); liq.userData.niveau(lv);
        mo.vide(); const O = new T.Vector3(); for (const d of dat) { const age = (p - d.n) * 11; let x = 0, y = -9, z = 0, r = d.r;
          if (age > 0) { const cx = Math.cos(d.dir), cz = Math.sin(d.dir) * .8;
            if (age < 1) { y = .16 + lerp(lv, 2.5, age); x = Math.cos(d.a) * d.k * .3; z = Math.sin(d.a) * d.k * .3; r *= sm(age, 0, .2) * .9; }
            else { const u = age - 1, mont = 1.05 * sm(p, .15, .4), T0 = 1.35; const f = Math.min(1, u / T0), par = f * f; // monte, se courbe, tombe
              const px = lerp(0, d.D0 * 1.05, Math.pow(f, 1.6)), py = 2.66 + mont * Math.sin(Math.min(1, f * 1.7) * Math.PI * .5) * (1 - par) - par * 2.4;
              const sol = .2 + d.tas * d.tas * .75 * sm(p, .3, 1); const ec = .34 + .5 * sm(f, .8, 1);
              x = cx * px + Math.cos(d.a) * d.k * ec; z = cz * px + Math.sin(d.a) * d.k * ec; y = Math.max(sol * (1 - .35 * d.k), py + Math.sin(d.a * 2) * d.k * .14); const rr = Math.hypot(x, z); if (y < 2.5 && rr < .62) { x *= .62 / rr; z *= .62 / rr; } } }
          mo.add(x, y, z, Math.max(.0011, r)); } mo.fin(); mo.m.visible = p > .13;
        vap.forEach((s, i) => { const q = (t * .22 + i / 7) % 1; s.position.set(Math.sin(i * 4 + t * .4) * .3, 3.2 + q * 1.3, .2); s.scale.setScalar(.5 + q * .9); s.material.opacity = .22 * sm(p, .25, .5) * (1 - sm(p, .85, 1) * .6) * Math.sin(q * Math.PI); });
        one.vide(); if (extra >= 0) { extra += dt * .5; one.add(Math.sin(extra * 9) * .04, .3 + extra * 2.4, .05, .12); if (extra > 1) extra = -1; } one.fin(); } };
  },
  /* ---- deux bocaux, deux clous ---- */
  clou() {
    const g = new T.Group(), P = [[0,0],[.82,0],[.9,.06],[.9,1.5],[.72,1.72],[.72,1.9],[.76,1.93]], X = [-1.25, 1.25];
    X.forEach(x => { const b = verre(P); b.position.x = x; g.add(b); });
    const bou = ombre(new T.Mesh(new T.CylinderGeometry(.74, .66, .3, 40), new T.MeshStandardMaterial({ color: '#b98a55', roughness: .9 }))); bou.position.set(1.25, 2, 0); g.add(bou);
    const eau = liquide(P, '#bfe3ee', .42); eau.position.x = -1.25; g.add(eau);
    const cl = [[0,-1.35],[.02,-1.3],[.075,-1.08],[.075,.92],[.085,.95],[.22,.97],[.23,1.01],[.2,1.04],[0,1.05]], geo = new T.LatheGeometry(V2(cl), 28);
    const faire = x => { const u = { uR: { value: 0 } }; const m = ombre(new T.Mesh(geo, matiere({ color: '#a9b4bd', metalness: .8, roughness: .32 }, u, `float n=fb(vP*vec3(9.,5.,9.));float k=smoothstep(1.-uR*1.15,1.12-uR*1.05,n+.25);vec3 ro=mix(vec3(.16,.04,.01),vec3(.44,.13,.02),fb(vP*22.));diffuseColor.rgb=mix(diffuseColor.rgb,ro,k);`)));
      m.material.onBeforeCompile = (o => s => { o(s); s.fragmentShader = s.fragmentShader.replace('#include <metalnessmap_fragment>', 'float metalnessFactor=metalness*(1.-k);').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,.95,k);'); })(m.material.onBeforeCompile);
      m.position.set(x + .05, .78, .1); m.rotation.set(.12, 0, -.62); m.scale.setScalar(.86); g.add(m); return u.uR; };
    const r1 = faire(-1.25), r2 = faire(1.25); const de = new Grains(90, new T.MeshStandardMaterial({ color: '#a34b14', roughness: 1 }), 6); g.add(de.m);
    return { g, w: 5.4, h: 3.6, cy: .95, f: [-1.25, .75, 0, 2], pDive: .45, dur: 11, tags: [['Dans l’eau', -1.25, -.02, 1.1], ['À l’air sec', 1.25, -.02, 1.1]], mesure: p => `Jour ${Math.round(p * 14)}`,
      maj(p) { r1.value = sm(p, .02, 1) * .95; r2.value = p * .06; eau.userData.niveau(1.38 - p * .06); eau.userData.melange('#d9a45f', sm(p, .15, 1) * .5); de.vide(); for (let i = 0; i < 90; i++) { if (h(i) > sm(p, .3, 1)) continue; const a = h(i + 1) * 6.28, r = Math.sqrt(h(i + 2)) * .68; de.add(-1.25 + Math.cos(a) * r, .07, Math.sin(a) * r, .012 + h(i + 3) * .022); } de.fin(); } };
  },
  /* ---- deux moitiés de pomme ---- */
  pomme() {
    const g = new T.Group(); const pr = [[0,-.78],[.18,-.86],[.42,-.88],[.68,-.74],[.9,-.42],[1.03,0],[1.04,.32],[.92,.62],[.68,.8],[.42,.84],[.2,.76],[.06,.6],[0,.54]];
    const cr = new T.SplineCurve(V2(pr)).getPoints(60); cr.forEach(p => { if (p.x < 0) p.x = 0; });
    const pe = new T.LatheGeometry(cr, 48, Math.PI / 2, Math.PI); const sh = new T.Shape(cr.concat(cr.slice().reverse().map(p => new T.Vector2(-p.x, p.y)))); const ch = new T.ShapeGeometry(sh, 2);
    const moitie = (x, ry) => { const m = new T.Group(), u = { uB: { value: 0 } };
      const peau = ombre(new T.Mesh(pe, matiere({ color: '#b81f22', roughness: .28, clearcoat: .7, side: T.DoubleSide }, {}, `float a=atan(vP.x,vP.z);float st=fb(vec3(a*9.,vP.y*1.2,3.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.62,.2),smoothstep(.55,.85,st)*.7+smoothstep(.55,.9,vP.y)*.35);`)));
      const chair = new T.Mesh(ch, matiere({ color: '#ecdba6', roughness: .42, clearcoat: .35 }, u, `vec2 q=vP.xy-vec2(0.,-.06);float r=length(q*vec2(1.,.92));float an=atan(q.x,q.y);
        float fib=fb(vec3(an*14.,r*2.,0.));diffuseColor.rgb*=.95+.08*fib;
        float co=(1.-smoothstep(0.,.03,abs(length(q*vec2(1.5,.95))-.52-.03*sin(an*5.))))*.35;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.68,.35),co);
        float nz=fb(vec3(vP.xy*3.2,1.))+.35*fb(vec3(vP.xy*11.,4.));float k=clamp(uB*2.1-nz*1.15+.25*(1.-smoothstep(.1,.9,r)),0.,1.);
        vec3 br=mix(vec3(.36,.17,.05),vec3(.15,.06,.018),fb(vec3(vP.xy*7.,8.)));diffuseColor.rgb=mix(diffuseColor.rgb,br,k*.92*step(.001,uB));`));
      chair.position.z = .006; chair.scale.set(.962, .962, 1); chair.receiveShadow = true; const lis = new T.Mesh(ch, new T.MeshPhysicalMaterial({ color: '#9c1518', roughness: .4 })); m.add(peau, lis, chair);
      const gm = new T.MeshPhysicalMaterial({ color: '#3a1d0c', roughness: .3, clearcoat: 1 }), lg = new T.MeshStandardMaterial({ color: '#e6d59a', roughness: .8 });
      [-1, 1].forEach(s => { const l = new T.Mesh(new T.SphereGeometry(1, 20, 14), lg); l.scale.set(.12, .24, .03); l.position.set(s * .17, -.04, .0); l.rotation.z = s * .22; m.add(l); const p = new T.Mesh(new T.SphereGeometry(1, 18, 14), gm); p.scale.set(.06, .125, .045); p.position.set(s * .165, -.06, .025); p.rotation.z = s * .22; m.add(p); });
      const q = ombre(new T.Mesh(new T.CylinderGeometry(.03, .045, .5, 10), new T.MeshStandardMaterial({ color: '#5b3a1e', roughness: .9 }))); q.position.set(.03, .78, -.03); q.rotation.z = -.16; m.add(q);
      m.position.set(x, 1.0, .1); m.rotation.set(-.3, ry, 0); m.scale.setScalar(1.08); g.add(m); return u.uB; };
    const b1 = moitie(-1.32, .34), b2 = moitie(1.32, .2);
    const as = ombre(new T.Mesh(new T.LatheGeometry(V2([[0,.04],[1.6,.04],[2.5,.16],[2.75,.24],[2.72,.27],[2.45,.2],[1.6,.09],[0,.09]]), 80), new T.MeshPhysicalMaterial({ color: '#f3f5f7', roughness: .15, clearcoat: 1, side: T.DoubleSide }))); as.scale.z = .62; g.add(as);
    const ci = new T.Group(); ci.add(ombre(new T.Mesh(new T.SphereGeometry(.42, 32, 20, Math.PI, Math.PI), new T.MeshPhysicalMaterial({ color: '#f6cf1c', roughness: .45, side: T.DoubleSide }))));
    ci.add(new T.Mesh(new T.CircleGeometry(.42, 48), matiere({ color: '#fff7c9', roughness: .25, clearcoat: .6 }, {}, `float r=length(vP.xy)/.42;float a=atan(vP.x,vP.y);float s=abs(fract(a/6.2832*9.)-.5)*2.;float pu=smoothstep(.1,.22,1.-s)*(1.-smoothstep(.8,.86,r))*smoothstep(.08,.16,r);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.98,.82,.18)*(.9+.2*fb(vP*30.)),pu*(1.-smoothstep(.86,.95,s)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.78,.1),smoothstep(.93,.97,r));`)));
    ci.position.set(2.5, .5, 1.05); ci.rotation.set(-.35, -.35, 0); g.add(ci);
    return { g, w: 6.2, h: 3.4, cy: .95, f: [-1.72, 1.2, .3, 2.2], pDive: .8, dur: 11, tags: [['À l’air', -1.32, .1, 1.7], ['Avec du jus de citron', 1.32, .1, 1.7]], mesure: p => `${Math.round(p * 60)} min`, maj(p) { b1.value = sm(p, 0, 1) * .72; b2.value = p * .2; } };
  },
  /* ---- bougie ---- */
  bougie() {
    const g = new T.Group(), H = 2.35; const u = { uL: { value: 0 }, uH: { value: H } };
    const corps = ombre(new T.Mesh(new T.CylinderGeometry(.5, .5, 1, 64, 24), matiere({ color: '#f3dfae', roughness: .42, clearcoat: .3 }, u, `float gl=smoothstep(uH*.45,uH,(vP.y+.5)*uH)*uL;`)));
    corps.material.onBeforeCompile = (o => s => { o(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vec3(1.,.48,.12)*gl*.75;'); })(corps.material.onBeforeCompile); g.add(corps);
    const bord = new T.Mesh(new T.TorusGeometry(.46, .045, 12, 64), corps.material.clone()); bord.material = new T.MeshPhysicalMaterial({ color: '#f3dfae', roughness: .42, emissive: '#ff7a1f', emissiveIntensity: 0 }); bord.rotation.x = Math.PI / 2; g.add(bord);
    const flaque = new T.Mesh(new T.CircleGeometry(.44, 48), new T.MeshPhysicalMaterial({ color: '#f0cf86', roughness: .5, clearcoat: 1, clearcoatRoughness: .05, emissive: '#ff8a2a', emissiveIntensity: 0 })); flaque.rotation.x = -Math.PI / 2; g.add(flaque);
    const me = new T.Mesh(new T.CylinderGeometry(.022, .028, .34, 8), new T.MeshStandardMaterial({ color: '#2a1c12', roughness: 1, emissive: '#ff5a10', emissiveIntensity: 0 })); g.add(me);
    const as = ombre(new T.Mesh(new T.LatheGeometry(V2([[0,.03],[.9,.03],[1.25,.16],[1.3,.2],[1.27,.22],[.9,.09],[0,.09]]), 64), new T.MeshPhysicalMaterial({ color: '#3f6f8f', roughness: .2, clearcoat: 1, side: T.DoubleSide }))); g.add(as);
    const fu = { t: { value: 0 }, k: { value: 0 } };
    const fl = new T.Mesh(new T.PlaneGeometry(1.1, 1.7), new T.ShaderMaterial({ uniforms: fu, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float t,k;varying vec2 v;${BRUIT}
      void main(){vec2 p=vec2((v.x-.5)*1.1,v.y*1.7-.22);float y=p.y/1.15;p.x+=(n3(vec3(0.,y*2.-t*2.2,1.))-.5)*.16*smoothstep(.1,1.,y);
      float w=.21*pow(max(0.,sin(3.1416*pow(clamp(y+.06,0.,1.),.62))),.9);float d=abs(p.x)/max(w,.001);float in1=1.-smoothstep(.72,1.02,d);
      vec3 c=mix(vec3(1.,.95,.72),vec3(1.,.5,.08),smoothstep(.15,1.,d*.55+y*.55));c=mix(vec3(.12,.3,1.)*.8,c,smoothstep(-.02,.2,y));float ob=1.-.55*(1.-smoothstep(0.,.1,length(vec2(p.x*1.6,p.y-.16))));
      float a=in1*step(0.,y+.05)*(1.-smoothstep(.85,1.,y));float ha=exp(-length(vec2(p.x*2.,p.y-.5))*3.4)*.35;gl_FragColor=vec4((c*a*ob*1.2+vec3(1.,.5,.15)*ha)*k,1.);}` })); fl.renderOrder = 20; g.add(fl);
    const lum = new T.PointLight('#ffa14a', 0, 14, 1.6); g.add(lum);
    const gou = [[.6, .95], [2.3, .6], [4.4, .75], [5.6, .35], [3.4, .4]].map(([a, l]) => { const m = new T.Mesh(new T.CapsuleGeometry(.055, 1, 6, 12), bord.material); m.userData = { a, l }; g.add(m); return m; });
    const vap = Array.from({ length: 8 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: fumee(), transparent: true, opacity: 0, depthWrite: false })); g.add(s); return s; }); let k = 0, fume = 0;
    const o = { g, w: 4.6, h: 4.6, cy: 1.75, f: [0, 2.5, 0, 1.7], pDive: .4, dur: 45, allume: false, nuit: 0, mesure: () => '', reset() { o.allume = false; fume = 0; },
      maj(p, t, dt, cam) { const av = k; k = lerp(k, o.allume ? 1 : 0, 1 - Math.exp(-dt * 4)); if (av > .5 && !o.allume && fume <= 0) fume = 1; if (o.allume) fume = 0; fume = Math.max(0, fume - dt * .3); o.nuit = k;
        const hh = H - p * .75; o.f[1] = hh + (o.phys ? .02 : .48); u.uH.value = hh; u.uL.value = k; corps.scale.y = hh; corps.position.y = hh / 2 + .08; bord.position.y = hh + .07; bord.material.emissiveIntensity = k * .5; flaque.position.y = hh + .085; flaque.material.emissiveIntensity = k * .35; flaque.material.color.set(k > .3 ? '#e8bd66' : '#f3dfae'); flaque.material.roughness = lerp(.6, .1, k);
        me.position.y = hh + .22; me.material.emissiveIntensity = k * .22; const vac = 1 + Math.sin(t * 11) * .04 + Math.sin(t * 17.3) * .03; fl.position.set(0, hh + .92, 0); if (cam) fl.rotation.y = Math.atan2(cam.position.x, cam.position.z); fu.t.value = t; fu.k.value = k * vac; fl.visible = k > .01; lum.position.set(0, hh + .8, .15); lum.intensity = 26 * k * vac;
        gou.forEach(m => { const L = m.userData.l * clamp(p * 3); m.visible = L > .05; m.scale.set(1, Math.max(.05, L * .9), 1); m.position.set(Math.sin(m.userData.a) * .5, hh - L * .5, Math.cos(m.userData.a) * .5); });
        vap.forEach((s, i) => { const q = (t * .35 + i / 8) % 1; s.position.set(Math.sin(q * 5 + i) * .12, hh + .4 + q * 1.5, 0); s.scale.setScalar(.2 + q * .6); s.material.opacity = .4 * fume * Math.sin(q * Math.PI); }); } };
    return o;
  }
};
let _f; function fumee() { if (_f) return _f; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.5, 'rgba(255,255,255,.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return _f = new T.CanvasTexture(c); }

/* ---------- la pièce : mur flou, table de bois, lumière de fenêtre ---------- */
export function piece() {
  const s = new T.Scene(); const c = document.createElement('canvas'); c.width = 1536; c.height = 768; const x = c.getContext('2d');
  let gr = x.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, '#2b5b70'); gr.addColorStop(.62, '#3d7a8c'); gr.addColorStop(1, '#1d4354'); x.fillStyle = gr; x.fillRect(0, 0, 1536, 768);
  const tache = (cx, cy, r, col, a) => { const q = x.createRadialGradient(cx, cy, r * .15, cx, cy, r); q.addColorStop(0, col); q.addColorStop(1, col + '00'); x.globalAlpha = a; x.fillStyle = q; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.globalAlpha = 1; };
  tache(330, 200, 420, '#d9f4ff', .55); tache(1220, 330, 380, '#8fd0d8', .3);
  [[620,'#f2b01e'],[720,'#e8568f'],[840,'#8a4fd0'],[930,'#39b58e'],[1080,'#e0672f'],[1190,'#4f9ff0'],[500,'#cfe9ee'],[1300,'#e9d59a'],[1000,'#f0f4f5']].forEach(([a, k], i) => { tache(a, 330 - (i % 3) * 16, 52 + i % 4 * 8, k, .5); tache(a + 22, 318, 12, '#ffffff', .4); });
  gr = x.createLinearGradient(0, 375, 0, 420); gr.addColorStop(0, 'rgba(10,30,40,0)'); gr.addColorStop(.5, 'rgba(10,30,40,.4)'); gr.addColorStop(1, 'rgba(10,30,40,0)'); x.fillStyle = gr; x.fillRect(0, 375, 1536, 45);
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const mur = new T.Mesh(new T.PlaneGeometry(38, 19), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); mur.position.set(0, 2.6, -11); s.add(mur);
  const b = document.createElement('canvas'); b.width = 1024; b.height = 512; const y = b.getContext('2d'); y.fillStyle = '#a9733f'; y.fillRect(0, 0, 1024, 512); for (let i = 0; i < 900; i++) { y.strokeStyle = h(i) > .5 ? 'rgba(120,72,30,.10)' : 'rgba(255,226,170,.10)'; y.lineWidth = 1 + h(i + 1) * 3; const yy = h(i + 2) * 512, xx = h(i + 3) * 1024; y.beginPath(); y.moveTo(xx - 200, yy); y.bezierCurveTo(xx - 60, yy + 5 * h(i + 4), xx + 60, yy - 5 * h(i + 5), xx + 240, yy); y.stroke(); }
  for (let i = 1; i < 4; i++) { y.fillStyle = 'rgba(70,38,12,.35)'; y.fillRect(0, i * 128, 1024, 2); }
  const bt = new T.CanvasTexture(b); bt.colorSpace = T.SRGBColorSpace; bt.wrapS = bt.wrapT = T.MirroredRepeatWrapping; bt.repeat.set(2, 1); bt.anisotropy = 8;
  const table = new T.Mesh(new T.BoxGeometry(26, .5, 9), new T.MeshPhysicalMaterial({ map: bt, roughness: .42, clearcoat: .25, clearcoatRoughness: .35 })); table.position.set(0, -.25, -1); table.receiveShadow = true; s.add(table);
  const so = new T.DirectionalLight('#fff1dc', 2.3); so.position.set(-4.5, 8, 5); so.castShadow = true; so.shadow.mapSize.set(1536, 1536); Object.assign(so.shadow.camera, { left: -5, right: 5, top: 5.5, bottom: -4, near: 1, far: 20 }); so.shadow.bias = -.0006; so.shadow.normalBias = .03; so.shadow.radius = 5; s.add(so);
  const am = new T.HemisphereLight('#d7eef7', '#6b4a2c', .55); s.add(am);
  return { s, nuit(k) { so.intensity = lerp(2.3, .25, k); am.intensity = lerp(.55, .1, k); mur.material.color.setScalar(lerp(1, .22, k)); table.material.envMapIntensity = lerp(1, .12, k); } };
}
/* petit studio qui donne les reflets */
export function reflets(rd) {
  const s = new T.Scene(); s.background = new T.Color('#3a4a52'); const pan = (w, hh, x, y, z, i, c = '#ffffff') => { const m = new T.Mesh(new T.PlaneGeometry(w, hh), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  pan(5, 7, -8, 5, 4, 5, '#f2faff'); pan(1.6, 7, 9, 3, 2, 3.4, '#fff0d8'); pan(9, 3, 0, 9, 0, 1.5); pan(24, 24, 0, -8, 0, .22, '#a87c4c'); pan(.8, 6, 3, 3, 9, 2.4);
  const g = new T.PMREMGenerator(rd), t = g.fromScene(s, .03).texture; g.dispose(); return t;
}

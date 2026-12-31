/* Le labo des atomes : moteur. Deux mondes dans un même écran : la table (table.js) et les molécules (ici). */
import * as T from 'three';
import { EL, RX, EXP, FORMES, INDICES, DEFI, PROG } from './contenu.js';
import { TABLE, piece, reflets, clamp, lerp, sm, h } from './table.js';

const $ = s => document.querySelector(s), scene = $('#scene'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const RS = { bica: .82, acide: .64, base: .64, dent: .86, clou: .9, pomme: .68, bougie: .74 };
let rd;
try { rd = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: /[?&]film/.test(location.search) }); }
catch (e) { $('#charge').textContent = 'Ce navigateur ne peut pas afficher la 3D. Essaie avec Chrome, Edge ou Safari à jour.'; throw e; }
rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFSoftShadowMap; rd.toneMapping = T.ACESFilmicToneMapping; rd.toneMappingExposure = 1.02; rd.localClippingEnabled = true; rd.autoClear = false;
scene.prepend(rd.domElement);
let dpr = Math.min(devicePixelRatio || 1, 1.5);

/* ---------- monde de la table ---------- */
const salle = piece(), env = reflets(rd); salle.s.environment = env;
const camT = new T.PerspectiveCamera(32, 1, .1, 60), vueT = { az: 0, azC: 0, d: 9, y: 1.4, x: 0, z: 0, zoom: 0 };
const cacheT = {}; let tab = null;

/* ---------- monde des molécules ---------- */
const mic = new T.Scene(); mic.environment = env; mic.fog = new T.Fog('#123', 17, 34);
const camM = new T.PerspectiveCamera(36, 1, .1, 80); camM.position.z = 17;
const cle = new T.DirectionalLight('#ffffff', 2.4); cle.position.set(-5, 8, 10); mic.add(cle, new T.HemisphereLight('#ffffff', '#4a5a70', 1.1));
const fondU = { a: { value: new T.Color() }, b: { value: new T.Color() }, t: { value: 0 }, f: { value: 0 }, fc: { value: new T.Color() } };
const fond = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: fondU, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader: `uniform vec3 a,b,fc;uniform float t,f;varying vec2 v;float b2(vec2 c,float r){return 1.-smoothstep(r*.55,r,length(v-c));}
  void main(){float d=length((v-vec2(.45,.58))*vec2(1.,1.1));vec3 c=mix(a,b,smoothstep(.05,.85,d));for(int i=0;i<7;i++){float k=float(i);vec2 p=vec2(fract(k*.37+.013*t*(1.+k*.2)),fract(k*.61+.02*sin(t*.1+k)));c+=a*.09*b2(p,.07+.03*mod(k,3.));}
  c+=fc*f*exp(-d*2.4);gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }` })); fond.frustumCulled = false; fond.renderOrder = -10; mic.add(fond);

const M4 = new T.Matrix4(), P3 = new T.Vector3(), S3 = new T.Vector3(), Q4 = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), A3 = new T.Vector3(), B3 = new T.Vector3(), C3 = new T.Vector3();
class Reserve { // toutes les sphères et tous les bâtonnets, une instance chacun
  constructor() {
    const geo = new T.SphereGeometry(1, 40, 28), geoL = new T.SphereGeometry(1, 16, 12); this.p = {}; this.l = {};
    for (const e in EL) { const m = new T.MeshPhysicalMaterial({ color: EL[e].c, roughness: e === 'Fe' ? .3 : .24, metalness: e === 'Fe' ? .55 : 0, clearcoat: 1, clearcoatRoughness: .12 });
      this.p[e] = this.inst(geo, m, 160); this.l[e] = this.inst(geoL, m, 420); }
    this.b = this.inst(new T.CylinderGeometry(1, 1, 1, 14), new T.MeshPhysicalMaterial({ color: '#dfe6ee', roughness: .25, clearcoat: .8 }), 900);
    this.g = this.inst(geo, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .3, depthWrite: false }), 40);
  }
  inst(g, m, n) { const i = new T.InstancedMesh(g, m, n); i.frustumCulled = false; i.count = 0; i.userData.max = n; mic.add(i); return i; }
  tous() { return [...Object.values(this.p), ...Object.values(this.l), this.b, this.g]; }
  debut() { this.tous().forEach(i => i.count = 0); }
  pose(i, x, y, z, s) { if (i.count >= i.userData.max || s <= .002) return; M4.makeScale(s, s, s); M4.setPosition(x, y, z); i.setMatrixAt(i.count++, M4); }
  atome(e, x, y, z, r, loin) { this.pose((loin ? this.l : this.p)[e], x, y, z, r); }
  tige(a, b, r, ordre = 1, k = 1) { // k : 1 entier, 0 rompu au milieu
    const i = this.b; if (ordre === 0) { r *= .55; ordre = 1; } C3.subVectors(b, a); const L = C3.length(); if (L < .01) return; C3.divideScalar(L); Q4.setFromUnitVectors(UP, C3);
    const px = -C3.y, py = C3.x; for (let n = 0; n < ordre; n++) { const d = ordre === 2 ? (n ? 1 : -1) * r * 1.35 : 0, w = ordre === 2 ? r * .72 : r;
      const seg = (u0, u1) => { if (i.count >= i.userData.max) return; const m = (u0 + u1) / 2 * L; P3.set(a.x + C3.x * m + px * d, a.y + C3.y * m + py * d, a.z + C3.z * m); S3.set(w, Math.max(.001, (u1 - u0) * L), w); M4.compose(P3, Q4, S3); i.setMatrixAt(i.count++, M4); };
      if (k >= 1) seg(0, 1); else { seg(0, .5 * k); seg(1 - .5 * k, 1); } } }
  fin() { this.tous().forEach(i => { i.instanceMatrix.needsUpdate = true; }); }
}
const res = new Reserve();
/* lettres sur les atomes */
const texL = {}; const lettre = e => texL[e] || (texL[e] = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.font = `700 ${e.length > 1 ? 74 : 88}px Outfit,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = EL[e].l; x.fillText(e, 64, 70); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })());
const spr = Array.from({ length: 90 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false })); s.visible = false; mic.add(s); return s; }); let nS = 0;
function ecrit(e, x, y, z, r, op = 1) { const s = spr[nS++]; if (!s) return; const m = lettre(e); if (s.material.map !== m) { s.material.map = m; s.material.needsUpdate = true; } A3.set(x, y, z); B3.copy(camM.position).sub(A3).normalize().multiplyScalar(r * 1.28); s.position.copy(A3).add(B3); s.scale.setScalar(r * 1.2); s.material.opacity = op; s.visible = true; }
/* halos (couleur des molécules, éclats) */
const texH = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.45, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
const texA = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.strokeStyle = '#fff'; x.lineWidth = 9; x.beginPath(); x.arc(128, 128, 118, 0, 7); x.stroke(); return new T.CanvasTexture(c); })();
const faireH = tx => { const s = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false })); s.renderOrder = -5; mic.add(s); return s; };
const halos = [0, 1, 2, 3].map(() => faireH(texH)), onde = faireH(texA), visee = faireH(texA); visee.renderOrder = 5;
/* enzyme : grosse forme souple avec un creux */
const enz = (() => { const g = new T.IcosahedronGeometry(1, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { P3.fromBufferAttribute(p, i).normalize(); const b = 1 + .13 * Math.sin(P3.x * 5 + 1) * Math.cos(P3.y * 4) + .1 * Math.sin(P3.z * 6 + P3.y * 5) + .07 * Math.sin(P3.x * 11 + P3.z * 7) - .5 * Math.exp(-((P3.x) ** 2 * 3 + (P3.y - .55) ** 2 * 5)) * sm(P3.z, -.2, .6); p.setXYZ(i, P3.x * b * 2.7, P3.y * b * 1.95, P3.z * b * 1.5); } g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshPhysicalMaterial({ color: '#5fae45', roughness: .38, clearcoat: .5, sheen: 1, sheenColor: '#d8ffb0' })); m.visible = false; mic.add(m); return m; })();

/* ---------- la réaction que l'élève manipule ---------- */
let R = null; // réaction en cours
const V = (x, y, z = 0) => new T.Vector3(x, y, z);
function monter(id) {
  const x = RX[id], ec = x.ech || 1, rs = RS[id] * 1; R = { id, x, ec, rs, phase: 'mol', t: 0, choc: 0, auto: 0, at: [], li: [], mols: [], prod: [], fini: false, essaim: 0 };
  x.mols.forEach((m, mi) => { const M = { n: m.n, p: V(...m.p), v: V(...m.p), but: null, def: m, ph: h(mi + 3) * 6, base: R.at.length, nb: m.a.length }; R.mols.push(M);
    m.a.forEach(([e, a, b, c], i) => R.at.push({ e, mol: mi, i, loc: V(a * ec, b * ec, (c || 0) * ec), p: V(m.p[0] + a * ec, m.p[1] + b * ec, (c || 0) * ec), r: EL[e].r * rs, w: h(R.at.length) * 6, prod: -1, k: 4 }));
    m.b.forEach(([i, j, o = 1]) => R.li.push({ a: M.base + i, b: M.base + j, o, k: 1 })); });
  x.prod.forEach((p, pi) => { const D = { n: p.n, gaz: p.gaz, p: V(...p.p), def: p, places: p.s.map(([e, a, b, c]) => ({ e, loc: V(a * ec, b * ec, (c || 0) * ec), at: null })), garde: [], plein: !p.s.length }; R.prod.push(D);
    if (p.garde) p.garde.i.forEach(i => { const q = R.at[R.mols[p.garde.mol].base + i]; q.prod = pi; q.garde = 1; const o = p.garde.at && p.garde.at[i]; q.locP = o ? V(o[0] * ec, o[1] * ec) : q.loc; D.garde.push(q); if (o) q.saute = 1; }); });
  const lib = R.at.filter(a => a.prod < 0); R.libres = lib; lib.sort((a, b) => h(R.at.indexOf(a) * 7.7 + 2) - h(R.at.indexOf(b) * 7.7 + 2));
  const n = lib.length, rang = n > 8 ? 2 : 1, par = Math.ceil(n / rang); lib.forEach((a, i) => { const f = Math.floor(i / par), nb = Math.min(par, n - f * par), pas = Math.min(1.75, 12.4 / nb); a.res = x.reserve ? V(...x.reserve[i]) : V((i % par - (nb - 1) / 2) * pas, (rang === 2 ? -2.55 : -3.5) - f * 1.6 + (h(i) - .5) * .25); });
  R.compte = {}; R.at.forEach(a => R.compte[a.e] = (R.compte[a.e] || 0) + 1);
  enz.visible = !!x.enzyme; if (x.enzyme) enz.position.set(x.enzyme[0], x.enzyme[1], -2.6); enz.userData.k = id === 'pomme' ? .8 : 1;
  legende(Object.keys(R.compte)); teinte(...x.teinte);
}
function teinte(a, b) { fondU.a.value.set(a); fondU.b.value.set(b); mic.fog.color.copy(fondU.a.value).lerp(fondU.b.value, .6); }
function legende(l) { $('#legende').innerHTML = l.map(e => `<span><b style="background:${EL[e].c};color:${EL[e].l}">${EL[e].nom.length > 9 && !'CHO'.includes(e) && e !== 'Na' ? '' : e}</b>${EL[e].nom}</span>`).join(''); }
const contact = () => { if (R.phase !== 'mol') return; R.phase = 'choc'; R.t = 0; if (drag) drag = null; };
function rompre() { // les atomes se détachent : place à l'élève
  R.phase = 'libre'; R.t = 0; onde.userData.t = 0; R.li = R.li.filter(l => { const a = R.at[l.a], b = R.at[l.b]; const garde = a.garde && b.garde && a.prod === b.prod && !a.saute && !b.saute; if (!garde) R.rompus.push({ a, b, o: l.o, t: 0 }); return garde; });
  R.at.forEach(a => { a.k = a.garde ? 2.2 : 1.5 + h(R.at.indexOf(a)) * .9; }); R.prod.forEach((D, i) => { if (D.garde.length) D.def.b.forEach(([a, b, o = 1]) => { if (a >= 100 && b >= 100) lierGarde(D, a, b, o); }); });
  fx(R.x.fx === 'feu' ? .5 : .25); direEtape();
}
function trouver(D, i) { return i >= 100 ? R.at[R.mols[D.def.garde.mol].base + i - 100] : D.places[i].at; }
function lierGarde(D, a, b, o) { R.li.push({ a: R.at.indexOf(trouver(D, a)), b: R.at.indexOf(trouver(D, b)), o, k: 0 }); }
function placer(a, D, pl) { // un atome trouve sa place
  pl.at = a; a.prod = R.prod.indexOf(D); a.locP = pl.loc; a.k = 9; a.puls = 1; const i = D.places.indexOf(pl);
  D.def.b.forEach(([p, q, o = 1]) => { if (p !== i && q !== i) return; const A = trouver(D, p), B = trouver(D, q); if (A && B) R.li.push({ a: R.at.indexOf(A), b: R.at.indexOf(B), o, k: 0 }); });
  if (D.places.every(x => x.at)) { D.plein = true; D.eclat = 1; fx(R.x.fx === 'feu' ? 1 : .3); if (D.gaz) envol(D); }
  if (R.prod.every(x => x.plein)) { R.fini = true; if (tab.ajoute) tab.ajoute(R.id); setTimeout(() => { if (R && R.fini && S.pas === 2) direEtape(); }, 900); } else direEtape();
}
let lueur = 0; function fx(v) { lueur = Math.max(lueur, v); fondU.fc.value.set(R.x.fx === 'froid' ? '#9fdcff' : R.x.fx === 'feu' ? '#ffb347' : '#ffffff'); }
const placesDe = e => R.prod.flatMap(D => D.places.filter(p => !p.at && p.e === e).map(p => [D, p]));
const posPlace = (D, p, v) => v.copy(D.p).add(p.loc);

/* ---------- essaims : beaucoup de molécules à la fois ---------- */
const ES = { mode: null, k: 0, q: 0 };
function mol(f, x, y, z, rx, rz, s, loin, dec) { const F = FORMES[f], c = Math.cos(rz), n = Math.sin(rz), cx = Math.cos(rx), sx = Math.sin(rx), pts = F[0].map(([e, a, b, d = 0]) => { const X = a * c - b * n, Y = a * n + b * c; return V(x + (X * cx + d * sx) * s, y + Y * s, z + (d * cx - X * sx) * s); });
  const rr = /Pig|Quin/.test(f) ? .62 : f === 'Cire' ? .72 : f === 'Sucre' || f === 'Brun' ? .66 : .84;
  F[0].forEach(([e], i) => res.atome(e, pts[i].x, pts[i].y, pts[i].z, EL[e].r * rr * s, loin)); F[1].forEach(([i, j, o = 1]) => res.tige(pts[i], pts[j], .12 * s, o)); }
function essaimFin(e, t, k) { const L = e.essaim; for (let i = 0; i < 34; i++) { const f = L[i % L.length], z = -7 - h(i + 3) * 11, w = 9 - z * .55, gaz = e.monte && /CO2|O2/.test(f); let x = (h(i) - .5) * 2 * w, y = (h(i + 40) - .5) * 1.7 * w; if (gaz) y = ((y + w + t * (1.1 + h(i + 6))) % (2 * w)) - w; else { x += Math.sin(t * .3 + i) * .7; y += Math.cos(t * .27 + i * 2) * .7; } mol(f, x, y, z, t * .3 * (h(i + 8) - .5) + i, t * .4 * (h(i + 9) - .5) + i, .9 * sm(k * 1.6 - h(i + 5) * .6, 0, 1), true); } }
const lissage = q => q * q * (3 - 2 * q);
function dessinDefi(m, q, t) { const [mode, A, B, C] = m, k = lissage(clamp(q)), eau = (n) => { for (let i = 0; i < n; i++) mol('H2O', ((i * .7548777) % 1 - .5) * 19 + Math.sin(t * .6 + i) * .5, -2.4 + ((i * .5698403) % 1 - .5) * 6 + Math.cos(t * .5 + i * 2) * .4, -3 - h(i + 80) * 3, t * .3 + i, t * .4 + i, .62, true); };
  if (mode === 'etat') { const gros = A === 'Sucre', cols = gros ? 4 : 6, rg = gros ? 2 : 4, dx = gros ? 3.6 : 1.95, dy = gros ? 3.4 : (A === 'CO2' ? 1.35 : 1.5), s = gros ? .72 : .78; if (C === 'dissous' || B === 'dissous') eau(26);
    for (let i = 0; i < cols * rg; i++) { const c = i % cols, r = Math.floor(i / cols); const u2 = (.5 + (i + 1) * .7548777) % 1, v2 = (.5 + (i + 1) * .5698403) % 1; const pos = E => E === 'solide' ? [(c - (cols - 1) / 2) * dx + (r % 2) * dx * .18, -2.9 + r * dy, 0] : E === 'liquide' ? [(u2 - .5) * 14.5, -4.1 + v2 * 4, (h(i + 3) - .5) * 2.4] : E === 'dissous' ? B === 'dissous' ? [(u2 - .5) * 15, -4.4 + v2 * 4.4, 0] : [((i % 4) - 1.5) * 4.6 + (i > 3 ? 1.2 : -1.2), i > 3 ? -.6 : -3.4, 0] : [(u2 - .5) * 18, -4.3 + v2 * 8.6, (h(i + 9) - .5) * 3];
      const a = pos(B), b = pos(C), ag = B === 'solide' ? k : 1, w = C === 'gaz' ? .9 : .4; mol(A, lerp(a[0], b[0], k) + Math.sin(t * 1.3 + i * 2) * w * ag + Math.sin(t * 9 + i) * .03, lerp(a[1], b[1], k) + Math.cos(t * 1.1 + i * 3) * w * ag, lerp(a[2], b[2], k), ag * (h(i + 11) * 3 + t * .25), ag * (h(i + 12) * 6 + t * .4 * (h(i) - .5)), s); } }
  else if (mode === 'swap') { const n = 6; for (let g = 0; g < n; g++) { const cx = ((g % 3) - 1) * (A[0] === 'Cire' ? 5 : 4.9), cy = g < 3 ? 2.2 : -2.4, l = clamp(q * 1.9 - h(g + 3) * .75), u = clamp(l / .45), v = clamp((l - .5) / .5), ss = A[0] === 'Cire' ? .42 : A[0] === 'Sucre' ? .55 : .7;
      const cer = (L, d, sc, rot) => L.forEach((f, i) => { const an = i / L.length * 6.283 + g + rot; mol(f, cx + Math.cos(an) * d + Math.sin(t + i + g) * .08, cy + Math.sin(an) * d * .8 + Math.cos(t * 1.2 + i) * .08, 0, .2 * Math.sin(t + i), an * .5 + t * .1, sc); });
      if (l < .5) cer(A, A.length > 1 ? lerp(1.55, .5, lissage(u)) : 0, ss * (1 - sm(l, .4, .5)), 0); if (l >= .45) cer(B, B.length > 1 ? lerp(.5, 1.6, lissage(v)) : 0, .7 * sm(l, .45, .62), 1);
      const s = halos[g % 4]; if (g < 4) { s.position.set(cx, cy, 1.4); s.scale.setScalar(5 * (1 - Math.abs(l - .47) * 6)); s.material.color.set('#fff2c0'); s.material.opacity = Math.max(0, 1 - Math.abs(l - .47) * 7); } } }
  else if (mode === 'casse') { for (let i = 0; i < 20; i++) { const c = i % 5, r = Math.floor(i / 5), cote = (c + (r > 1 ? 1 : 0)) < 3 ? -1 : 1; const hx = r > 1 ? 1 : -1; mol('Craie', (c - 2) * 2.5 + cote * k * 1.35 + Math.sin(t * 9 + i) * .02, (r - 1.5) * 1.75 + hx * k * .8, 0, 0, cote * hx * k * .09, .62); } }
  else if (mode === 'melange') { for (let i = 0; i < 66; i++) { const col = i % 3 === 0, x0 = col ? -4.6 + (h(i) - .5) * 3 : (h(i + 1) - .5) * 15, y0 = col ? (h(i + 2) - .5) * 3 : (h(i + 2) - .5) * 9, a = k * 5 * (1 - .4 * h(i + 4)), x1 = (h(i + 5) - .5) * 14, y1 = (h(i + 6) - .5) * 8.4; let x = lerp(x0, x1, col ? k : k * .3), y = lerp(y0, y1, col ? k : k * .3); if (col) { const b = Math.sin(k * 3.14); x += Math.cos(a + i * .2) * 2 * b; y += Math.sin(a + i * .2) * 2 * b; } mol(col ? 'Y' : 'H2O', x + Math.sin(t + i) * .25, y + Math.cos(t * .9 + i) * .25, (h(i + 7) - .5) * 3, t * .3 + i, i, .66); } }
  else if (mode === 'chaine') { for (let c = 0; c < 5; c++) { let av = null; const cx = (c - 2) * 3, cy = (c % 2 ? 1.5 : -1.5); for (let i = 0; i < 16; i++) { const an = i * 1.25 + c, rr = .55 + (i % 5) * .22, X0 = cx + Math.cos(an) * rr, Y0 = cy + Math.sin(an * 1.3) * rr, Z0 = Math.sin(i * 2.1) * .8, X1 = -6.6 + i * .88, Y1 = (c - 2) * 1.65 + Math.sin(i * .8 + c * 1.7) * .85, Z1 = Math.cos(i * .9 + c * 2) * .7; const j = V(lerp(X0, X1, k) + Math.sin(t * 1.5 + i + c) * .07 * (1.4 - k), lerp(Y0, Y1, k) + Math.cos(t * 1.4 + i) * .07 * (1.4 - k), lerp(Z0, Z1, k)); res.atome('X', j.x, j.y, j.z, .34); if (av) res.tige(av, j, .12); if (k > .85 && c < 4 && i % 4 === (c * 2) % 4) { B3.set(X1, (c - 1) * 1.65 + Math.sin(i * .8 + (c + 1) * 1.7) * .85, Math.cos(i * .9 + (c + 1) * 2) * .7); res.tige(j, B3.clone(), .1 * sm(k, .85, 1)); } av = j; } } }
}
function cireQuiFond(q, t) { const k = lissage(q); for (let i = 0; i < 14; i++) { const c = i % 2, r = Math.floor(i / 2), x0 = (c ? 1 : -1) * 3.55, y0 = (r - 3) * 1.22, x1 = (c ? 1 : -1) * 2.9 + (h(i + 1) - .5) * 2.4, y1 = (r - 3) * 1.45 + (h(i + 2) - .5) * 1.2; const ag = .03 + k * .42; mol('Cire', lerp(x0, x1, k) + Math.sin(t * (.8 + k) + i * 2) * ag, lerp(y0, y1, k) + Math.cos(t * (.9 + k) + i * 3) * ag, lerp(0, (h(i + 3) - .5) * 5, k), k * (Math.sin(t * .3 + i) * .5), k * ((h(i + 4) - .5) * 1.7 + Math.sin(t * .25 + i) * .3), .68, true); } }

/* ---------- état et étapes ---------- */
const S = { ex: 0, pas: 0, p: 0, joue: false, vu: false, pred: null, vue: 0, plonge: 0, ind: {}, verif: false, mode: 'labo', q: .0, chauffe: 0, defi: 0, rep: [], sol: null };
const e_ = () => EXP[S.ex], PAS = ['Prédis', 'Observe', 'Rebâtis', 'Comprends', 'Conclus'];
let drag = null, cible = null;
const btn = (t, a, c = 'b') => `<button class="${c}" data-a="${a}">${t}</button>`;
function carte(dit, faire = '', large = false) { $('#carte').classList.toggle('large', large); $('#carte').classList.toggle('defi', S.mode === 'defi'); $('#dit').innerHTML = dit; $('#faire').innerHTML = faire; $('#pas').hidden = S.mode === 'defi'; $('#pas').innerHTML = S.mode === 'defi' ? '' : PAS.map((n, i) => `<button data-n="${i + 1}" data-pas="${i}" class="${i < S.pas ? 'fait' : ''}" ${i === S.pas ? 'aria-current="step"' : ''}>${n}</button>`).join(''); }
function direEtape() {
  if (S.mode === 'defi') return direDefi(); const e = e_();
  if (S.pas === 0) carte(e.q, e.o.map((o, i) => `<button class="c" data-pred="${i}" aria-pressed="${S.pred === i}">${o}</button>`).join('') + btn('Continuer', 'suite', 'b p'), true);
  if (S.pas === 1) { const fini = S.vu && !S.joue; carte(fini ? e.vu : e.observe, e.actions.map(([a, t]) => { if (e.id === 'bougie' && (a === 'allume') === tab.allume) return ''; return btn(fini && a === 'go' ? 'Revoir' : t, a, 'b' + (!fini && !(e.id === 'chou' && tab.q[a]) ? ' p' : '')); }).join('') + (S.vu ? btn(e.id === 'bougie' ? 'Entrer dans la bougie' : 'Voir les atomes', 'suite', 'b p') : '')); }
  if (S.pas === 2) { const vues = e.vues.length > 1 ? e.vues.map((v, i) => `<button class="c" data-vue="${i}" aria-pressed="${S.vue === i}">${v.nom}</button>`).join('') : '';
    if (e.vues[S.vue].phys) carte(S.chauffe < .15 ? 'Les molécules de cire sont rangées. Chauffe-les!' : S.chauffe < .7 ? 'Elles bougent de plus en plus…' : 'La cire est liquide, mais ses molécules sont restées les mêmes : c’est un changement physique.', `<label id="chaud">Chauffer <input type="range" min="0" max="100" value="${S.chauffe * 100}"></label>` + vues, true);
    else if (R.fini) carte(R.x.fin + `<small>${bilan()}</small>`, vues + btn('Refaire', 'refaire') + btn('Continuer', 'suite', 'b p'));
    else if (R.phase === 'libre') { const n = R.libres.length, f = R.libres.filter(a => a.prod >= 0).length; carte(n === 1 ? 'Glisse l’hydrogène jusqu’à la place vide.' : `Glisse chaque atome à sa place. <small>${f} sur ${n} placés</small>`, vues + (R.auto ? '' : btn('Montre-moi', 'montre'))); }
    else carte(R.phase === 'choc' ? 'Choc! Les liens lâchent…' : R.x.geste, vues + (R.phase === 'choc' ? '' : btn('Montre-moi', 'montre'))); }
  if (S.pas === 3) carte(e.grand, btn('Rejouer', 'rejouer') + btn('Conclure', 'suite', 'b p'));
  if (S.pas === 4) { const bonne = S.pred === e.r; carte((S.pred == null ? '' : `<small>Ta prédiction : ${e.o[S.pred].toLowerCase()}. ${bonne ? 'Le modèle est d’accord avec toi!' : 'Le modèle montre autre chose.'}</small>`) + (S.verif ? '' : e.vrai) + `<small>${S.verif ? e.vrai : e.id === 'bougie' ? 'Quels indices de changement chimique as-tu observés dans la flamme?' : 'Quels indices de changement chimique as-tu observés?'}</small>` + (S.verif ? `À ton crayon : ${e.crayon}` : ''),
    Object.entries(INDICES).map(([k, t]) => `<button class="c ${S.verif ? (e.ind.includes(k) ? (S.ind[k] ? 'bon' : 'manque') : S.ind[k] ? 'faux' : '') : ''}" data-ind="${k}" aria-pressed="${!!S.ind[k]}">${t}</button>`).join('') + (S.verif ? btn(S.ex < EXP.length - 1 ? 'Expérience suivante' : 'Relever le défi', 'prochaine', 'b p') : btn('Vérifier', 'verif', 'b p')), true); }
}
const bilan = () => { const n = R.at.length; return R.id === 'clou' || R.id === 'dent' || R.id === 'bica' ? `${n} atomes avant, ${n} atomes après. Rien ne s’est perdu, tout s’est réarrangé.` : 'Tous les atomes du départ ont trouvé une place. Aucun ne s’est perdu.'; };
function etape(n) {
  const e = e_(); S.pas = n; $('#legende').hidden = n !== 2 || !!e.vues[S.vue].phys; ES.k = 0; $('#avis').classList.remove('on');
  if (n < 2) { R = null; enz.visible = false; }
  if (n === 1 && e.id === 'bougie' && !tab.allume && !S.vu) S.p = 0;
  if (n === 2) { vueMol(S.vue); if (tab.pDive != null && e.id !== 'bougie') S.cibleP = tab.pDive; if (e.id === 'bougie') { tab.allume = true; S.joue = true; } S.joue = e.id === 'bougie'; }
  if (n === 3) { if (!R) vueMol(e.vues.length - 1); R = null; enz.visible = false; const x = RX[e.vues[e.vues.length - 1].rx]; teinte(...x.teinte); rejouer(); }
  if (n === 4) { S.verif = false; S.ind = {}; }
  direEtape();
}
function rejouer() { S.cibleP = null; if (e_().id === 'chou') { tab.reset(); tab.ids.forEach(i => tab.ajoute(i)); } else if (e_().id === 'bougie') tab.allume = S.joue = true; else { S.p = tab.pDive || 0; S.joue = true; } }
function vueMol(i) { S.vue = i; const v = e_().vues[i]; tab.phys = !!v.phys; $('#legende').hidden = !!v.phys; if (v.phys) { R = null; enz.visible = false; S.chauffe = 0; teinte('#e2b06a', '#6d3d12'); } else monter(v.rx); if (e_().id === 'chou') { tab.focus(v.rx); tab.q[v.rx] = 0; } }
function choisir(i) {
  S.mode = 'labo'; S.ex = i; S.pas = 0; S.p = 0; S.joue = false; S.vu = false; S.pred = null; S.vue = 0; S.ind = {}; S.cibleP = null; R = null; enz.visible = false; drag = null;
  if (tab) salle.s.remove(tab.g); const id = EXP[i].id; tab = cacheT[id] || (cacheT[id] = TABLE[id]()); tab.reset && tab.reset(); salle.s.add(tab.g); vueT.az = vueT.azC = 0; vueT.saut = 1; etiquettesTable(); onglets(); etape(0);
}
function onglets() { $('#onglets').innerHTML = EXP.map((e, i) => `<button data-i="${i}" aria-pressed="${S.mode === 'labo' && S.ex === i}"><i style="background:${e.pt}"></i>${e.nom}</button>`).join('') + `<button data-i="defi" aria-pressed="${S.mode === 'defi'}">Le défi</button>`; $('#choix').innerHTML = EXP.map((e, i) => `<option value="${i}">${e.nom}</option>`).join('') + '<option value="defi">Le défi : physique ou chimique?</option>'; $('#choix').value = S.mode === 'defi' ? 'defi' : S.ex; serrer(); }
const aller = v => v === 'defi' ? ouvrirDefi() : choisir(+v);

/* ---------- le défi ---------- */
const VERD = { p: 'Changement physique', c: 'Changement chimique', d: 'Les deux à la fois' };
function ouvrirDefi() { S.mode = 'defi'; R = null; enz.visible = false; S.defi = 0; S.rep = []; S.q = 0; S.qJoue = false; $('#legende').hidden = true; $('#mesure').hidden = true; etiquettesTable(); onglets(); teinte('#6d8fd8', '#1c2768'); direDefi(); }
function direDefi() { const n = DEFI.length; if (S.defi >= n) { const b = S.rep.filter((r, i) => r === DEFI[i].v).length; carte(`${b} bonnes réponses sur ${n}. <small>Pour décider, pose-toi toujours la même question : est-ce qu’une nouvelle substance est apparue?</small>`, btn('Recommencer le défi', 'defi0', 'b p')); return; }
  const d = DEFI[S.defi], r = S.rep[S.defi]; if (r == null) carte(`<small>Situation ${S.defi + 1} sur ${n}</small>${d.t}. Quel changement est-ce?`, ['p', 'c', 'd'].map(v => `<button class="b" data-rep="${v}">${{ p: 'Physique', c: 'Chimique', d: 'Les deux' }[v]}</button>`).join(''));
  else carte(`${r === d.v ? 'Oui! ' : 'Pas tout à fait. '}${VERD[d.v]}.<small>${d.e}${d.s ? ` <b>Sécurité :</b> ${d.s}` : ''}</small>`, btn('Revoir', 'revoir') + btn(S.defi < n - 1 ? 'Suivante' : 'Voir mon résultat', 'defiS', 'b p')); }

/* ---------- commandes ---------- */
$('#onglets').onclick = ev => { const b = ev.target.closest('button'); if (b) aller(b.dataset.i); }; $('#choix').onchange = ev => aller(ev.target.value);
$('#pas').onclick = ev => { const b = ev.target.closest('button'); if (b) etape(+b.dataset.pas); };
$('#faire').addEventListener('input', ev => { if (ev.target.type === 'range') { const a = S.chauffe; S.chauffe = ev.target.value / 100; const z = v => v < .15 ? 0 : v < .7 ? 1 : 2; if (z(a) !== z(S.chauffe)) $('#dit').textContent = ['Les molécules de cire sont rangées. Chauffe-les!', 'Elles bougent de plus en plus…', 'La cire est liquide, mais ses molécules sont restées les mêmes : c’est un changement physique.'][z(S.chauffe)]; } });
$('#faire').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.pred != null) { S.pred = +d.pred; $('#faire').querySelectorAll('[data-pred]').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
  if (d.ind) { if (S.verif) return; S.ind[d.ind] = !S.ind[d.ind]; b.setAttribute('aria-pressed', S.ind[d.ind]); return; }
  if (d.vue) { vueMol(+d.vue); return direEtape(); } if (d.rep) { S.rep[S.defi] = d.rep; S.q = 0; S.qJoue = true; return direDefi(); }
  const a = d.a; if (a === 'suite') return etape(S.pas + 1);
  if (a === 'go') { S.p = 0; S.joue = true; S.cibleP = null; direEtape(); } if (['acide', 'eau', 'base'].includes(a)) { if (tab.q[a] >= 1) tab.q[a] = 0; tab.ajoute(a); S.vu = tab.q.acide > 0 && tab.q.base > 0; direEtape(); }
  if (a === 'allume') { tab.allume = true; S.joue = true; if (S.p >= 1) S.p = 0; setTimeout(() => { S.vu = true; if (S.pas === 1 && e_().id === 'bougie') direEtape(); }, 2500); direEtape(); } if (a === 'eteint') { tab.allume = S.joue = false; direEtape(); }
  if (a === 'montre') { R.auto = 1; R.tAuto = 0; if (R.phase === 'mol') contact(); direEtape(); } if (a === 'refaire') { monter(R.id); direEtape(); } if (a === 'rejouer') rejouer();
  if (a === 'verif') { S.verif = true; direEtape(); } if (a === 'prochaine') S.ex < EXP.length - 1 ? choisir(S.ex + 1) : ouvrirDefi();
  if (a === 'revoir') { S.q = 0; S.qJoue = true; } if (a === 'defiS') { S.defi++; S.q = 0; S.qJoue = false; halos.forEach(s => s.material.opacity = 0); direDefi(); } if (a === 'defi0') ouvrirDefi(); };

/* ---------- fenêtres et coordonnées ---------- */
let W = 1, HH = 1, cadT, cadM; // cadres {x,y,w,h} en pixels CSS, y vers le bas
function cadres() { const k = S.mode === 'defi' ? 1 : S.plonge, por = W < HH * 1.05; if (S.mode === 'defi') { cadT = { x: 0, y: 0, w: 0, h: HH }; cadM = { x: 0, y: 0, w: W, h: HH }; return; }
  const part = lerp(1, por ? .34 : .35, k); cadT = por ? { x: 0, y: 0, w: W, h: HH * part } : { x: 0, y: 0, w: W * part, h: HH }; cadM = por ? { x: 0, y: HH * part, w: W, h: HH * (1 - part) } : { x: W * part, y: 0, w: W * (1 - part), h: HH }; }
function taille() { const r = scene.getBoundingClientRect(); W = Math.max(1, r.width); HH = Math.max(1, r.height); rd.setPixelRatio(dpr); rd.setSize(W, HH, false); }
function serrer() { const o = $('#onglets'), hd = $('header'); hd.classList.remove('serre'); hd.classList.toggle('serre', o.scrollWidth > o.clientWidth + 1); }
new ResizeObserver(serrer).observe($('header')); addEventListener('resize', serrer);
new ResizeObserver(() => { taille(); if (tab && !window.__film) pas(0); }).observe(scene); // redessine tout de suite : sinon une image vide clignote
 taille();
const ecran = (v, cam, c) => { P3.copy(v).project(cam); return [c.x + (P3.x + 1) / 2 * c.w, c.y + (1 - P3.y) / 2 * c.h]; };
const ray = new T.Raycaster(); function planM(px, py, z = 0) { ray.setFromCamera({ x: (px - cadM.x) / cadM.w * 2 - 1, y: 1 - (py - cadM.y) / cadM.h * 2 }, camM); const o = ray.ray.origin, d = ray.ray.direction, k = (z - o.z) / d.z; return V(o.x + d.x * k, o.y + d.y * k, z); }

/* ---------- glisser les atomes et les molécules ---------- */
const local = ev => { const r = scene.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
function avis(t) { const a = $('#avis'); a.textContent = t; a.style.left = cadM.x + cadM.w / 2 + 'px'; a.classList.add('on'); clearTimeout(avis.t); avis.t = setTimeout(() => a.classList.remove('on'), 2200); }
function proche(px, py, l, marge = 26) { let b = null, bd = 1e9; l.forEach(a => { const [x, y] = ecran(a.p, camM, cadM), u = cadM.h / (2 * Math.tan(camM.fov * Math.PI / 360) * (camM.position.z - a.p.z)), d = Math.hypot(x - px, y - py) - a.r * u; if (d < marge && d < bd) { bd = d; b = a; } }); return b; }
scene.addEventListener('pointerdown', ev => { if (drag) return; const [x, y] = local(ev); const dansM = x >= cadM.x && y >= cadM.y && cadM.w > 40 && cadM.h > 40;
  if (!dansM) { drag = { t: 'tour', x, a: vueT.azC }; } else if (R && !R.auto && S.plonge > .95) {
    if (R.phase === 'mol') { const a = proche(x, y, R.at, 40); if (a) { const M = R.mols[a.mol], q = planM(x, y); drag = { t: 'mol', M, d: M.p.clone().sub(q) }; } }
    else if (R.phase === 'libre') { const a = proche(x, y, R.libres.filter(a => a.prod < 0)); if (a) { S.sol = null; drag = { t: 'at', a, x, y, bouge: false }; a.k = 18; a.tire = planM(x, y, .8); }
      else if (S.sol && S.sol.prod < 0) { deposer(S.sol, planM(x, y)); S.sol = null; } } }
  if (drag) { drag.id = ev.pointerId; try { scene.setPointerCapture(ev.pointerId); } catch (_) {} } });
scene.addEventListener('pointermove', ev => { const [x, y] = local(ev);
  if (!drag) { if (R && !R.auto && x >= cadM.x && y >= cadM.y) scene.style.cursor = proche(x, y, R.phase === 'mol' ? R.at : R.phase === 'libre' ? R.libres.filter(a => a.prod < 0) : [], 14) ? 'grab' : ''; else scene.style.cursor = ''; return; } if (drag.id !== ev.pointerId) return;
  if (drag.t === 'tour') vueT.azC = clamp(drag.a - (x - drag.x) / 260, -.8, .8);
  if (drag.t === 'mol') { const q = planM(x, y).add(drag.d); q.x = clamp(q.x, -6.5, 6.5); q.y = clamp(q.y, -4.2, 4.2); drag.M.v.copy(q); }
  if (drag.t === 'at') { if (Math.hypot(x - drag.x, y - drag.y) > 8) drag.bouge = true; drag.a.tire = planM(x, y, .8); cible = placeProche(drag.a, drag.a.tire); } });
const fin = ev => { if (!drag || drag.id !== ev.pointerId) return; const d = drag; drag = null; if (d.t === 'at') { const v = d.a.tire; d.a.tire = null; d.a.k = 4; cible = null; if (d.bouge) deposer(d.a, v); else S.sol = d.a; } };
scene.addEventListener('pointerup', fin); scene.addEventListener('pointercancel', fin);
function placeProche(a, v, max = 1.7) { let b = null, bd = max; placesDe(a.e).forEach(([D, p]) => { posPlace(D, p, A3); const d = Math.hypot(A3.x - v.x, A3.y - v.y); if (d < bd) { bd = d; b = [D, p]; } }); return b; }
function deposer(a, v) { const c = placeProche(a, v); if (c) return placer(a, c[0], c[1]); let autre = null, bd = 1.1; R.prod.forEach(D => D.places.forEach(p => { if (p.at) return; posPlace(D, p, A3); const d = Math.hypot(A3.x - v.x, A3.y - v.y); if (d < bd) { bd = d; autre = p; } })); if (autre) avis(`Cette place attend un atome : ${EL[autre.e].nom}.`); }

/* ---------- le gaz part vers la table ---------- */
function envol(D) { if (RM) return; const el = document.createElement('div'); el.className = 'vol'; scene.append(el); const [x0, y0] = ecran(D.p, camM, cadM), [x1, y1] = ecran(V(...tab.f.slice(0, 3)), camT, cadT); const an = el.animate([{ transform: `translate(${x0}px,${y0}px) scale(3.4)`, opacity: 0 }, { transform: `translate(${lerp(x0, x1, .25)}px,${lerp(y0, y1, .1) - 40}px) scale(2.4)`, opacity: 1, offset: .3 }, { transform: `translate(${x1}px,${y1}px) scale(.7)`, opacity: 1 }], { duration: 1900, easing: 'ease-in-out', delay: 500, fill: 'both' }); an.onfinish = () => { el.remove(); tab.bulle && tab.bulle(); }; }

/* ---------- étiquettes ---------- */
const etq = $('#etiq'), LB = []; for (let i = 0; i < 10; i++) { const s = document.createElement('span'); etq.append(s); LB.push(s); } let nL = 0; let tabL = [];
function etiqueter(t, x, y, on, cl = '') { const s = LB[nL++]; if (!s) return; if (s.textContent !== t) { s.textContent = t; s._w = 0; } if (!s._w) s._w = s.offsetWidth; if (s.className !== cl) s.className = cl; const c = S.mode === 'defi' ? cadM : cl === 'table' ? cadT : cadM; const w = s._w; x = clamp(x, c.x + w / 2 + 6, Math.max(c.x + w / 2 + 6, c.x + c.w - w / 2 - 6)); s.style.transform = `translate(${x - w / 2}px,${y}px)`; s.style.opacity = on ? 1 : 0; }
function etiquettesTable() { tabL = S.mode === 'defi' ? [] : tab.tags || []; }

/* ---------- boucle ---------- */
let t = 0, av = 0, lent = 0, nb = 0; const amort = (dt, k) => 1 - Math.exp(-dt * k);
function majMol(dt) {
  if (R.rompus == null) R.rompus = []; R.t += dt; const x = R.x;
  R.mols.forEach((M, i) => { if (R.phase === 'choc') { const c = x.enzyme ? V(x.enzyme[0], x.enzyme[1] + .5) : x.mols.some(m => m.fixe) ? R.mols.find(m => m.def.fixe).p : V(0, .4); const f = M.def.fixe ? 0 : sm(R.t, 0, 1.1); A3.lerpVectors(M.v, C3.copy(c).lerp(M.v, M.def.fixe ? 1 : R.id === 'acide' || R.id === 'base' ? .82 : .4), f); M.p.lerp(A3, amort(dt, 5)); } else M.p.lerp(M.v, amort(dt, drag && drag.M === M ? 16 : 4)); });
  if (R.phase === 'mol') { for (const a of R.mols) for (const b of R.mols) if (a !== b && drag && drag.M === a) { let m = 9; for (let i = 0; i < a.nb; i++) for (let j = 0; j < b.nb; j++) m = Math.min(m, R.at[a.base + i].p.distanceTo(R.at[b.base + j].p)); if (m < (x.enzyme ? 1.4 : 1.15)) { contact(); direEtape(); break; } }
    if (x.enzyme && drag && drag.M && Math.hypot(drag.M.p.x - x.enzyme[0], (drag.M.p.y - x.enzyme[1]) * 1.2) < 1.9) { contact(); direEtape(); } }
  if (R.phase === 'choc' && R.t > 1.15 && !R.onde) { R.onde = 1; onde.userData.t = .001; onde.position.set(x.mols.some(m => m.fixe) && !/acide|base/.test(R.id) ? R.mols.find(m => m.def.fixe).p.x : 0, .4, 1); }
  if (R.phase === 'choc' && R.t > 2.5) { rompre(); onde.userData.t = .001; }
  const etire = R.phase === 'choc' ? sm(R.t, 1.1, 2.5) : 0;
  R.at.forEach((a, i) => { const vib = R.phase === 'choc' ? etire * .16 : .045, w = V(Math.sin(t * (R.phase === 'choc' ? 21 : 1.9) + a.w) * vib, Math.cos(t * (R.phase === 'choc' ? 19 : 1.7) + a.w * 2) * vib, 0); let b;
    if (R.phase === 'mol' || R.phase === 'choc') { const M = R.mols[a.mol], an = Math.sin(t * .6 + M.ph) * (M.def.fixe ? .02 : .07); const c = Math.cos(an), n = Math.sin(an), g = 1 + etire * (a.garde ? .02 : .22); b = V(M.p.x + (a.loc.x * c - a.loc.y * n) * g, M.p.y + (a.loc.x * n + a.loc.y * c) * g + Math.sin(t * .9 + M.ph) * .1, a.loc.z); a.p.lerp(b.add(w), amort(dt, 14)); return; }
    if (a.tire) b = a.tire.clone(); else if (a.prod >= 0) { const D = R.prod[a.prod]; b = V(D.p.x + a.locP.x, D.p.y + a.locP.y + Math.sin(t * .8 + a.prod) * .07, a.locP.z).add(w.multiplyScalar(.5)); } else b = a.res.clone().add(w.multiplyScalar(2)); a.p.lerp(b, amort(dt, a.k)); if (a.garde && R.t > 2) a.k = 6; });
  if (R.auto && R.phase === 'libre' && !R.fini) { R.tAuto = (R.tAuto || 0) + dt; if (R.t > 1.5 && R.tAuto > .75) { R.tAuto = 0; for (const D of R.prod) { const p = D.places.find(p => !p.at); if (p) { const a = R.libres.find(a => a.prod < 0 && a.e === p.e); placer(a, D, p); a.k = 3.4; break; } } } }
  // dessin
  R.at.forEach((a, i) => { a.puls = Math.max(0, (a.puls || 0) - dt * 2.2); const libre = R.phase === 'libre' && a.prod < 0, r = a.r * (libre ? (/acide|base/.test(R.id) ? 1.5 : 1.1) + .05 * Math.sin(t * 3 + a.w) : 1) * (1 + .3 * Math.sin(a.puls * 3.14)); a.rv = lerp(a.rv || r, r, amort(dt, 8)); res.atome(a.e, a.p.x, a.p.y, a.p.z, a.rv); ecrit(a.e, a.p.x, a.p.y, a.p.z, a.rv); });
  const rb = .125 * R.ec; R.li.forEach(l => { l.k = Math.min(1, l.k + dt * 2.5); const A = R.at[l.a], B = R.at[l.b], cas = etire > 0 && !(A.garde && B.garde && A.prod === B.prod); res.tige(A.p, B.p, rb * (cas ? 1 - etire * .55 : 1), l.o, l.k); });
  R.rompus = R.rompus.filter(l => { l.t += dt * 1.8; if (l.t < 1) res.tige(l.a.p, l.b.p, rb * .45, 1, .55 * (1 - l.t)); return l.t < 1; });
  if (R.phase === 'libre') { const vis = sm(R.t, .8, 1.8); R.prod.forEach(D => D.places.forEach(p => { if (p.at) return; posPlace(D, p, B3); const c = cible && cible[1] === p, r = EL[p.e].r * R.rs * (c ? 1.25 : 1) * vis, bx = B3.x, by = B3.y; res.pose(res.g, bx, by, -.2, r); ecrit(p.e, bx, by, 0, r * .9, .85); })); }
  // halos de couleur
  let nh = 0; const haloDe = (def, p, k) => { if (!def.aura || nh > 3) return; const s = halos[nh++]; s.position.set(p.x + (/acide|base/.test(R.id) ? .2 : 0), p.y, -1.6); s.scale.set(...(/acide|base/.test(R.id) ? [12, 9, 1] : [6.4, 5, 1])); s.material.color.set(def.aura); s.material.opacity = k; };
  if (R.phase === 'mol' || R.phase === 'choc') R.mols.forEach(M => haloDe(M.def, M.p, .85)); else R.prod.forEach(D => { D.h = lerp(D.h || 0, D.plein && (R.id !== 'base' || R.fini) ? 1 : 0, amort(dt, 1.6)); haloDe(D.def, D.p, .85 * D.h); }); 
  if (/acide|base/.test(R.id) && R.phase === 'libre' && !R.fini) { const s = halos[3]; s.position.set(-1.3, 1.2, -1.7); s.scale.set(12, 9, 1); s.material.color.set('#8a4fd0'); s.material.opacity = .85; }
  if (R.fini) R.essaim = Math.min(1, R.essaim + dt * .5);
  // noms
  const u = cadM.h / (2 * Math.tan(camM.fov * Math.PI / 360) * camM.position.z), nom = (n, p, bas, on, cl, dx = 0) => { const [X, Y] = ecran(V(p.x + dx, p.y + bas), camM, cadM); etiqueter(n, X, Y + 6, on && S.plonge > .97, cl); }; const basDe = l => Math.min(0, ...l.map(([y, r]) => y - r));
  if (R.phase === 'mol' || R.phase === 'choc') R.mols.forEach(M => nom(M.n, M.p, basDe(M.def.a.map(([e, , y]) => [y * R.ec, EL[e].r * R.rs])) - .1, R.phase === 'mol', '', (M.def.ancre || [0])[0]));
  else R.prod.forEach((D, i) => { const l = D.garde.map(a => [a.locP.y, a.r]).concat(D.places.map(p => [p.loc.y, EL[p.e].r * R.rs])); nom(D.n, D.p, basDe(l) - .1, R.t > 1.3, D.plein && (D.places.length || R.fini) ? 'ok' : '', (D.def.ancre || [0])[0]); });
  if (S.sol && S.sol.prod < 0) { visee.position.copy(S.sol.p); visee.scale.setScalar(S.sol.rv * 2.9); visee.material.opacity = 1; } else visee.material.opacity = 0;
}
function image(ms) {
  requestAnimationFrame(image); const dt = Math.min(.05, (ms - av) / 1000 || .016), brut = ms - av; av = ms; t += dt;
  if (!window.__film && document.visibilityState === 'visible') { nb++; lent += brut; if (nb === 45) { if (lent / nb > 34 && dpr > .75) { dpr = Math.max(.75, dpr * .8); taille(); } nb = 0; lent = 0; } }
  pas(dt);
}
function pas(dt) {
  const e = e_(), lab = S.mode === 'labo', plonge = lab && (S.pas === 2 || S.pas === 3); S.plonge = clamp(S.plonge + (plonge ? dt : -dt) * (RM ? 9 : .85)); const k0 = S.plonge; S.plongeE = lissage(k0); const vrai = S.plonge; S.plonge = S.plongeE; cadres();
  nL = 0; nS = 0; rd.setScissorTest(true); rd.setViewport(0, 0, W, HH); rd.setScissor(0, 0, W, HH); rd.setClearColor('#0c1e2b'); rd.clear();
  if (lab) {
    if (S.cibleP != null) { S.p += clamp(S.cibleP - S.p, -dt * .7, dt * .3); if (Math.abs(S.p - S.cibleP) < .001) S.cibleP = null; }
    if (S.joue) { S.p = Math.min(1, S.p + dt / tab.dur); if (S.p >= 1) { if (e.id === 'bougie') S.p = 1; else { S.joue = false; if (S.pas === 1) { S.vu = true; direEtape(); } } } }
    tab.maj(S.p, t, dt, camT); salle.nuit(tab.nuit || 0);
    const asp = cadT.w / Math.max(1, cadT.h), tg = Math.tan(camT.fov * Math.PI / 360), f = tab.f, z = S.plongeE, L = lerp(tab.w, f[3], z), Ht = lerp(tab.h, f[3], z), D0 = Math.max(L / 2 / (tg * asp), Ht / 2 / tg) * 1.02 + 1;
    const k = vueT.saut ? 1 : amort(dt, 6); vueT.saut = 0; vueT.d = lerp(vueT.d, D0, k); vueT.x = lerp(vueT.x, lerp(0, f[0], z), k); vueT.y = lerp(vueT.y, lerp(tab.cy, f[1], z), k); vueT.az = lerp(vueT.az, vueT.azC, amort(dt, 8));
    const el = .2, a = vueT.az + Math.sin(t * .13) * .03; camT.position.set(vueT.x + Math.sin(a) * Math.cos(el) * vueT.d, vueT.y + Math.sin(el) * vueT.d, Math.cos(a) * Math.cos(el) * vueT.d); camT.lookAt(vueT.x, vueT.y, 0); camT.aspect = asp; camT.updateProjectionMatrix();
    rd.setViewport(cadT.x, HH - cadT.y - cadT.h, cadT.w, cadT.h); rd.setScissor(cadT.x, HH - cadT.y - cadT.h, cadT.w, cadT.h); if (!window.__sans) rd.render(salle.s, camT);
    tabL.forEach(([n, x, y, z]) => { camT.updateMatrixWorld(); const [X, Y] = ecran(V(x, y, z), camT, cadT); etiqueter(n, X, Y, vrai < .1, 'table'); });
    const me = tab.mesure(S.p); $('#mesure').hidden = !me; if (me && $('#mesure').textContent !== me) $('#mesure').textContent = me;
  }
  if (cadM.w > 4 && cadM.h > 4) {
    halos.forEach(s => { if (lab) s.material.opacity = 0; }); fondU.t.value = t; lueur = Math.max(0, lueur - dt * 1.1); fondU.f.value = lueur;
    const asp = cadM.w / cadM.h, tg = Math.tan(camM.fov * Math.PI / 360), besoin = Math.max(5.35 / tg, 7.15 / (tg * asp)); camM.position.z = besoin * (lab ? lerp(2.1, 1, S.plongeE) : 1); camM.position.x = Math.sin(t * .2) * .25; camM.lookAt(0, 0, 0); mic.fog.near = besoin * 1.02; mic.fog.far = besoin * 2; camM.aspect = asp; camM.updateProjectionMatrix(); camM.updateMatrixWorld();
    res.debut(); visee.material.opacity = 0; if (R) majMol(dt); if (lab && S.pas === 2 && e.vues[S.vue].phys) cireQuiFond(S.chauffe, t); if (lab && S.pas === 3) { ES.k = Math.min(1, ES.k + dt * .6); const L = e.essaim; const g = ES.k; [[-3.6, 1.6], [3.4, 2], [0, -1.6], [-4.4, -2.6], [4.5, -2.3], [0, 3.6]].forEach(([x, y], i) => { const f = L[i % L.length]; if (/Pig/.test(f) && i) return; let yy = y + Math.sin(t * .7 + i) * .3; if (e.monte && f !== 'H2O') yy = ((y + 7 + t * .8) % 14) - 7; mol(f, x + Math.sin(t * .5 + i * 2) * .3, yy, 0, Math.sin(t * .5 + i) * .4, Math.sin(t * .4 + i * 3) * .5, sm(g * 1.5 - i * .08, 0, 1)); }); }
    if (lab && (R && R.fini || S.pas === 3)) essaimFin(e, t, S.pas === 3 ? 1 : R.essaim); else if (lab && R) for (let i = 0; i < 12; i++) { const f = e.id === 'pomme' || e.id === 'bougie' ? 'O2' : 'H2O'; mol(f, (h(i) - .5) * 26 + Math.sin(t * .2 + i) * 1.2, (h(i + 9) - .5) * 17 + Math.cos(t * .17 + i) * 1.2, -11 - h(i + 4) * 6, t * .2 + i, t * .25 + i, .8, true); }
    if (!lab && S.defi < DEFI.length) { if (S.qJoue) { S.q = Math.min(1, S.q + dt / 6); if (S.q >= 1) S.qJoue = false; } halos.forEach(s => s.material.opacity = 0); dessinDefi(DEFI[S.defi].m, S.q, t); }
    const o = onde.userData; if (o.t > 0) { o.t += dt * 1.3; onde.scale.setScalar(1 + o.t * 9); onde.material.opacity = Math.max(0, .9 - o.t); if (o.t > 1) o.t = 0; } else onde.material.opacity = 0;
    if (enz.visible) { enz.rotation.set(Math.sin(t * .4) * .06, Math.sin(t * .3) * .12, 0); const p = 1 + (R && R.phase === 'choc' ? Math.sin(t * 14) * .025 : Math.sin(t) * .012); enz.scale.setScalar(p * enz.userData.k); }
    for (let i = nS; i < spr.length; i++) spr[i].visible = false; res.fin(); const c = cadM; rd.setViewport(c.x, HH - c.y - c.h, c.w, c.h); rd.setScissor(c.x, HH - c.y - c.h, c.w, c.h); if (!window.__sans) rd.render(mic, camM);
  }
  for (let i = nL; i < LB.length; i++) LB[i].style.opacity = 0;
  if (enz.visible && R && S.plonge > .97 && R.phase !== 'choc' && nL < LB.length) { const [X, Y] = ecran(V(enz.position.x, enz.position.y - 2.05 * enz.userData.k, -2.6), camM, cadM); etiqueter('enzyme', X, Y, !(R.phase === 'libre'&& R.id==='x')); }
  // lunette et traits qui relient les deux mondes
  const sv = $('#lien'); if (lab && S.plongeE > .02) { const [x, y] = ecran(V(tab.f[0], tab.f[1], .3), camT, cadT), r = Math.min(cadT.w, cadT.h) * .13, por = cadM.y > 0; sv.style.opacity = S.plongeE; const c = sv.lastElementChild; c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', r); const lx = cadM.x, ly = cadM.y; sv.firstElementChild.setAttribute('d', por ? `M${x - r} ${y} L0 ${ly} M${x + r} ${y} L${W} ${ly} M0 ${ly} H${W}` : `M${x} ${y - r} L${lx} 0 M${x} ${y + r} L${lx} ${HH} M${lx} 0 V${HH}`); } else sv.style.opacity = 0;
  S.plonge = vrai;
}

/* ---------- coin de l'enseignant ---------- */
$('#bProf').onclick = () => { const e = e_(), dl = l => `<dl>${l.map(([c, x, o]) => `<dt><b>${c}</b>${x}</dt><dd>Dans le labo : ${o}</dd>`).join('')}</dl>`;
  $('#prof').innerHTML = `<div class="tete"><h2 id="profT">Pour l’enseignant</h2><form method="dialog"><button class="b">Fermer</button></form></div><div class="corps">
  <section><h3>Déroulement proposé (20 à 30 minutes par expérience)</h3><ol><li>Lis la question et fais voter les élèves. Le labo ne corrige pas tout de suite.</li><li>Lance l’expérience à l’écran, ou fais-la pour vrai devant la classe.</li><li>Invite des élèves au tableau pour rebâtir les molécules. « Montre-moi » le fait à leur place, lentement.</li><li>Reviens à la prédiction, puis fais écrire la réponse à « À ton crayon ».</li></ol></section>
  <section class="deux"><div><h3>${e.nom} : matériel et sécurité</h3><p>${e.produits}.</p><ul>${e.secu.map(s => `<li>${s}</li>`).join('')}</ul></div><div><h3>${e.nom} : ce que le modèle simplifie</h3>${e.formule ? `<p class="formule">${e.formule}</p>` : ''}<p>${e.note}</p><p>Les couleurs des atomes sont une convention. Deux bâtonnets côte à côte montrent un lien double. Dans le défi, les hydrogènes des sucres et de l’acide ne sont pas dessinés.</p></div></section>
  <section class="deux"><div><h3>Ontario, Sciences et technologie, 5e année (2022)</h3>${dl(PROG.on)}</div><div><h3>Québec, Science et technologie, primaire</h3><p>Progression des apprentissages, univers matériel.</p>${dl(PROG.qc)}</div></section></div>`; $('#prof').showModal(); };
$('#prof').addEventListener('click', ev => { if (ev.target === $('#prof')) $('#prof').close(); });

document.fonts && await Promise.race([Promise.all([document.fonts.load('700 40px Outfit'), document.fonts.load('700 16px Nunito')]), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
choisir(clamp(EXP.findIndex(e => '#' + e.id === location.hash), 0, 5)); $('#charge').remove();
window.__labo = { S, etape, choisir, pas, ouvrirDefi, R: () => R, tab: () => tab, vueMol, direEtape, ecranDe: v => ecran(v, camM, cadM), posPlace, placesDe };
if (!/[?&]film/.test(location.search)) requestAnimationFrame(image); else window.__film = true;

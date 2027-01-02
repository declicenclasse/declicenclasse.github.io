/* Le globe : un seul shader (lancer de rayon sur une sphère) + une couche 2D pour les feux, les routes et les noms.
   Globe.dessiner(etat) est une fonction pure de l'état : on peut donc avancer et reculer dans le film. */
(() => {
const VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const FS = `#version 300 es
precision highp float;
uniform vec2 R,uDec;uniform vec3 uO,uF,uD,uH;uniform float uFov,uKa,uMer,uFroid,uLod,uT,uExp;
uniform sampler2D tC,tH,tG,tL;out vec4 o;
const float PI=3.14159265;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return ns(p)*.5+ns(p*2.1+3.)*.27+ns(p*4.3+7.)*.15+ns(p*9.1)*.08;}
vec2 eq(vec3 p){return vec2(atan(-p.z,p.x)/(2.*PI)+.5,.5-asin(clamp(p.y,-1.,1.))/PI);}
float haut(vec2 u){return textureLod(tH,u,uLod).r*255.;}
float epais(vec2 u,float n){ // >0 : glace (en milliers d'années avant la fonte)
 float la=u.y*180.;float d=la>54.?24.:textureLod(tG,vec2(u.x,la/54.),0.).r*24.;
 return d>23.3?-3.:uKa-d+(n-.5)*1.1;}
void main(){
 vec2 q=(gl_FragCoord.xy*2.-R)/R.y-uDec;
 vec3 d=normalize(uF+uFov*(q.x*uD+q.y*uH));
 float b=dot(uO,d),c=dot(uO,uO)-1.,dd=b*b-c;
 vec3 sun=normalize(-.80*uD+.36*uH-.34*uF);
 vec3 col=vec3(0.);
 // étoiles
 {vec3 s=d*260.,i=floor(s);float r=h1(i+.5);col+=vec3(.8,.9,1.)*step(.9972,r)*(.25+.75*fract(r*913.))*(.8+.2*sin(uT*1.5+r*900.))*smoothstep(.42,.05,length(fract(s)-.5))*1.3;}
 float pr=length(uO+d*max(-b,0.));
 float hal=exp(-max(pr-1.,0.)*34.)*step(0.,-b);
 vec3 pc=normalize(uO+d*max(-b,0.));
 col+=vec3(.16,.44,.55)*hal*(.10+.9*smoothstep(-.35,.8,dot(pc,sun)))*.62;
 if(dd>0.&&b<0.){
  vec3 p=uO+d*(-b-sqrt(dd));p=normalize(p);
  vec2 u=eq(p);float e=1.3/4096.*exp2(max(uLod,0.));
  float n=fbm(p*38.),n2=fbm(p*120.);
  float v=haut(u);
  float clat=max(sqrt(1.-p.y*p.y),.05);
  float hx=max(haut(u+vec2(e/clat,0.)),118.)-max(haut(u-vec2(e/clat,0.)),118.),hy=max(haut(u+vec2(0.,e*2.)),118.)-max(haut(u-vec2(0.,e*2.)),118.);
  vec3 E=normalize(cross(vec3(0,1,0),p)),N=cross(p,E);
  float lim=127.5*(1.-uMer/200.);
  float terre=smoothstep(lim-1.5,lim+1.5,v+(n2-.5)*2.*step(v,126.));
  float lac=(u.y<.5?textureLod(tL,vec2(u.x,u.y*2.),max(uLod-.5,0.)).r:0.)*(1.-smoothstep(.15,.6,uFroid));
  // couleur du sol
  vec3 a=textureLod(tC,u,uLod).rgb;a*=a;
  float la=abs(p.y);
  float blanc=smoothstep(.10,.42,min(a.r,min(a.g,a.b)))*smoothstep(.62,.70,p.y)*(1.-smoothstep(.955,.985,p.y))*(1.-smoothstep(-2.,2.,(u.x-.5)*360.+mix(54.,73.,smoothstep(72.,77.,90.-u.y*180.)))*(1.-smoothstep(-20.,-12.,(u.x-.5)*360.))*step(u.y,.169)); // neige d'hiver de la photo, sauf le Groenland
  vec3 ete=mix(vec3(.045,.075,.032),vec3(.125,.115,.062),smoothstep(.80,.93,p.y))*(.7+n*.7);
  vec3 steppe=mix(vec3(.17,.145,.075),vec3(.105,.11,.055),n)*(.75+n2*.5);
  vec3 gele=mix(steppe,vec3(.27,.31,.33),smoothstep(.45,.75,n+(v-150.)*.004));
  a=mix(a,mix(ete,gele,uFroid),blanc);
  a=mix(a,steppe,uFroid*smoothstep(.55,.8,p.y)*.55*(1.-blanc));
  float neuf=1.-smoothstep(126.,131.,v);
  a=mix(a,steppe,neuf);
  // relief
  vec3 nn=normalize(p-(E*hx*.045-N*hy*.045)*(.55+.45*terre));
  // mer
  float pf=clamp((lim-v)/90.,0.,1.);
  vec3 eau=mix(vec3(.030,.135,.15),vec3(.006,.030,.050),smoothstep(0.,1.,pf))*(.85+n*.3);
  eau=mix(eau,vec3(.25,.33,.36),uFroid*smoothstep(.90,.96,p.y+(n-.5)*.08)*.8);
  terre*=1.-lac*.95;
  a=mix(eau,a,terre);
  // calotte
  float g=epais(u,n*.7+n2*.3);
  float gl=smoothstep(-.05,.35,g)*step(.5,p.y+.0);
  float pat=smoothstep(16.,19.,uKa)*smoothstep(.65,.70,-p.y)*smoothstep(.83,.79,-p.y)*smoothstep(.290,.294,u.x)*smoothstep(.3115,.307,u.x);
  gl=max(gl,pat*terre*.9);
  float ge=epais(u+vec2(.0035/clat,0.),n)-epais(u-vec2(.0035/clat,0.),n),gn=epais(u+vec2(0.,.006),n)-epais(u-vec2(0.,.006),n);
  vec3 gi=mix(vec3(.34,.46,.53),vec3(.56,.64,.68),smoothstep(.2,5.,g))*(.84+.22*n2+.1*n);
  float bord=smoothstep(.0,.25,g)*(1.-smoothstep(.25,1.3,g));
  gi=mix(gi,vec3(.10,.32,.40),bord*.6);
  a=mix(a,gi,gl);
  nn=normalize(mix(nn,normalize(p-(E*clamp(ge,-3.,3.)-N*clamp(gn,-3.,3.))*.07+(n2-.5)*.10),gl*.85));
  float li=dot(nn,sun),l0=dot(p,sun);
  float jour=smoothstep(-.12,.55,l0);
  vec3 lum=mix(vec3(.95,.48,.26),vec3(1.12,1.0,.86),smoothstep(.0,.5,l0))*max(li,0.)*jour*2.0+vec3(.10,.19,.25)*(.42+.35*jour);
  vec3 r=a*lum;
  vec3 hv=normalize(sun-d);
  r+=vec3(1.,.72,.45)*pow(max(dot(normalize(p+(n2-.5)*.05),hv),0.),26.)*(1.-terre)*(1.-gl)*.07*jour;
  // brume d'atmosphère
  float fr=pow(1.-max(dot(p,-d),0.),3.2);
  r=mix(r,vec3(.13,.36,.45)*(.10+jour*.9),fr*.6);
  col=r;
 }
 col*=uExp;
 col=col/(col+.62)*1.42;col=pow(max(col,0.),vec3(.4545));
 col=mix(vec3(dot(col,vec3(.3,.6,.1))),col,1.10);
 col+=(h1(vec3(gl_FragCoord.xy,uT*9.))-.5)*.022;
 o=vec4(col,1.);}`;
const RAD = Math.PI / 180;
const V = (la, lo, r = 1) => [Math.cos(la*RAD)*Math.cos(lo*RAD)*r, Math.sin(la*RAD)*r, -Math.cos(la*RAD)*Math.sin(lo*RAD)*r];
const add = (a,b,k=1) => [a[0]+b[0]*k, a[1]+b[1]*k, a[2]+b[2]*k], dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]], nrm = a => { const l = Math.hypot(...a); return a.map(x => x/l); };
const FOV = Math.tan(18*RAD);
let gl, cv, ov, cx, U = {}, pret = false, W = 1, H = 1, dpr = 1, qual = 1, cam = null;

function init(canvas, over, fini) {
  cv = canvas; ov = over; cx = ov.getContext('2d');
  gl = cv.getContext('webgl2', { antialias:false, powerPreference:'high-performance' });
  if (!gl) return false;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  for (const k of ['R','uDec','uO','uF','uD','uH','uFov','uKa','uMer','uFroid','uLod','uT','uExp','tC','tH','tG','tL']) U[k] = gl.getUniformLocation(p, k);
  const T = [['tC','couleur'],['tH','hauteur'],['tG','glace'],['tL','lacs']];
  Promise.all(T.map(([u,k],i) => new Promise((ok,non) => { const im = new Image(); im.onerror = non; im.onload = () => {
    gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (k === 'glace') gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); else { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
    gl.uniform1i(U[u], i); ok(); }; im.src = window.TEX[k]; }))).then(() => { pret = true; fini && fini(); });
  return true;
}
function taille() {
  const w = ov.clientWidth, h = ov.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2);
  if (w !== W || h !== H || d !== dpr) { W = w; H = h; dpr = d; ov.width = W*d; ov.height = H*d; }
  const k = Math.min(1.5, d) * qual, cw = Math.round(W*k), ch = Math.round(H*k);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
}
/* c : {la,lo,d (distance en rayons terrestres),p (inclinaison, degrés),h (cap, degrés),x,y (décalage du cadre)} */
function camera(c) {
  const T = V(c.la, c.lo), E = nrm(cross([0,1,0], T)), N = cross(T, E), p = (c.p||0)*RAD, h = (c.h||0)*RAD;
  const av = add(N.map(x => x*Math.cos(h)), E, Math.sin(h));
  const O = add(add(T, T, c.d*Math.cos(p)), av, -c.d*Math.sin(p)), F = nrm(add(T, O, -1)), D = nrm(cross(F, add(av, T, .001))), Hh = cross(D, F);
  return cam = { O, F, D, H:Hh, d:c.d, x:c.x||0, y:c.y||0 };
}
function proj(la, lo, r = 1) {
  const P = V(la, lo, r), v = add(P, cam.O, -1), z = dot(v, cam.F);
  const x = dot(v, cam.D)/z/FOV + cam.x, y = dot(v, cam.H)/z/FOV + cam.y;
  const vis = dot(V(la,lo), cam.O) - 1;             // >0 : du bon côté de l'horizon
  return { x:(x*H + W)/2, y:(H - y*H)/2, v: z > 0 ? Math.max(0, Math.min(1, vis*9)) : 0 };
}
function rendre(e) {
  if (!pret) return; taille(); camera(e.cam);
  gl.viewport(0, 0, cv.width, cv.height);
  gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.uDec, cam.x, cam.y);
  gl.uniform3fv(U.uO, cam.O); gl.uniform3fv(U.uF, cam.F); gl.uniform3fv(U.uD, cam.D); gl.uniform3fv(U.uH, cam.H);
  gl.uniform1f(U.uFov, FOV); gl.uniform1f(U.uKa, Math.min(e.ka, 21.6)); gl.uniform1f(U.uMer, e.mer); gl.uniform1f(U.uFroid, e.froid);
  gl.uniform1f(U.uLod, Math.max(0, Math.log2(2*FOV*e.cam.d/cv.height*4096/6.283)));
  gl.uniform1f(U.uT, e.t % 1000); gl.uniform1f(U.uExp, e.exp == null ? 1 : e.exp);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
/* ---- couche 2D ---- */
const lueur = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64,64,0,64,64,64);
  [[0,'rgba(255,244,214,1)'],[.07,'rgba(255,206,120,.95)'],[.2,'rgba(255,128,48,.5)'],[.5,'rgba(214,66,22,.14)'],[1,'rgba(160,40,10,0)']].forEach(s => g.addColorStop(...s)); x.fillStyle = g; x.fillRect(0,0,128,128); return c; })();
const bruit = (i,t) => .5+.5*Math.sin(t*7.3+i*12.7)*Math.sin(t*3.1+i*5.1)*.8+.1*Math.sin(t*17+i);
const sph = {}; // routes échantillonnées
function echant(id, pts) {
  if (sph[id]) return sph[id];
  const out = [], n = pts.length-1, cr = (a,b,c,d,t) => .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
  const L = pts.map((p,i) => { let lo = p[1]; return [p[0], lo > 90 ? lo-360 : lo]; });
  for (let i = 0; i < n; i++) for (let k = 0; k < 26; k++) { const t = k/26, g = j => L[Math.max(0, Math.min(n, j))]; out.push([0,1].map(a => cr(g(i-1)[a], g(i)[a], g(i+1)[a], g(i+2)[a], t))); }
  out.push(L[n]); return sph[id] = out;
}
function routes(list, t) {
  cx.save();
  for (const r of list) { if (r.f <= 0 || r.a <= 0) continue;
    const P = echant(r.id, r.pts), m = (P.length-1)*r.f, u = H/800;
    // pointillé doux : une empreinte après l'autre
    for (let i = 0; i <= m; i += 1) { const p = proj(P[i][0], P[i][1]); if (!p.v) continue;
      const age = (m-i)/P.length; if (i%2) continue; const q = P[Math.min(i+1,P.length-1)], n = proj(q[0], q[1]), an = Math.atan2(n.y-p.y, n.x-p.x)+1.57, k = (i/2)%2 ? 1 : -1;
      cx.globalAlpha = p.v*r.a*(.72+.28*Math.exp(-age*7)); cx.save(); cx.translate(p.x+Math.cos(an)*k*3.4*u, p.y+Math.sin(an)*k*3.4*u); cx.rotate(an-1.57); cx.beginPath(); cx.ellipse(0, 0, 5.2*u, 2.7*u, 0, 0, 7); cx.lineWidth = 2.4*u; cx.strokeStyle = 'rgba(40,12,2,.75)'; cx.stroke(); cx.fillStyle = '#ffc07c'; cx.fill(); cx.restore(); }
    cx.globalCompositeOperation = 'lighter';
    // petites lueurs qui avancent
    for (let k = 0; k < 7; k++) { const q = ((t*.035+k/7)%1)*m, i = Math.floor(q), A = P[i], B = P[Math.min(i+1,P.length-1)], f = q-i, p = proj(A[0]+(B[0]-A[0])*f, A[1]+(B[1]-A[1])*f); if (!p.v) continue;
      const s = 20*u; cx.globalAlpha = p.v*r.a*.75*Math.min(1, q/4); cx.drawImage(lueur, p.x-s/2, p.y-s/2, s, s); }
    if (r.f < 1) { const p = (() => { const i = Math.floor(m); return proj(P[i][0], P[i][1]); })(), s = 54*u*(.9+.2*bruit(3,t)); cx.globalAlpha = p.v*r.a; cx.drawImage(lueur, p.x-s/2, p.y-s/2, s, s); }
    cx.globalCompositeOperation = 'source-over';
  } cx.restore();
}
const place = [];
function texte(s, x, y, a, o = {}) {
  const u = Math.max(.8, Math.min(1.5, H/800)), T = (o.t||17)*u; cx.save(); cx.globalAlpha = a; cx.font = `${o.i?'italic ':''}${o.g||700} ${T}px "Alegreya Sans",sans-serif`; cx.textAlign = o.al||'left'; cx.textBaseline = 'middle';
  cx.lineWidth = 4*u; cx.strokeStyle = o.f || 'rgba(4,14,18,.8)'; cx.lineJoin = 'round'; cx.strokeText(s, x, y); cx.fillStyle = o.c||'#fbf3e4'; cx.fillText(s, x, y); cx.restore();
}
/* sûreté : 3 preuve solide, 2 appuyée mais discutée, 1 très débattue */
function feux(list, t, actif) {
  const u = Math.max(.8, H/800); place.length = 0;
  for (const f of list) { if (f.a <= .01) continue; const p = proj(f.la, f.lo); if (!p.v) continue;
    const i = f.la*7+f.lo, b = bruit(i, t*(f.s === 3 ? .55 : f.s === 2 ? .9 : 1.1));
    const k = f.s === 3 ? .9+.14*b : f.s === 2 ? .45+.55*b : .2+.45*Math.pow(b,2), s = (f.id && actif === f.id ? 104 : 74)*u*(f.petit ? .5 : 1);
    cx.save(); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = p.v*f.a*k; cx.drawImage(lueur, p.x-s/2, p.y-s/2, s, s); cx.restore();
    if (f.s < 3) { cx.save(); cx.globalAlpha = p.v*f.a*.85; cx.strokeStyle = '#ffd9a8'; cx.lineWidth = 1.6*u; cx.setLineDash(f.s === 2 ? [5*u,4*u] : [2*u,5*u]); cx.beginPath(); cx.arc(p.x, p.y, 12*u, 0, 7); cx.stroke(); cx.restore(); }
    if (f.id && actif === f.id) { cx.save(); cx.globalAlpha = p.v; cx.strokeStyle = '#fff'; cx.lineWidth = 2.5*u; cx.beginPath(); cx.arc(p.x, p.y, 19*u, 0, 7); cx.stroke(); cx.restore(); }
    if (f.nom) { const g = f.cote === 'g', dy = (f.dy||0)*u; texte(f.nom, p.x+(g?-20:20)*u, p.y-(f.date?9*u:0)+dy, p.v*f.a, { al:g?'right':'left' }); if (f.date) texte(f.date, p.x+(g?-20:20)*u, p.y+11*u+dy, p.v*f.a, { al:g?'right':'left', t:15, g:500, c:'#ffcf9c' }); }
    if (f.id) place.push({ id:f.id, x:p.x, y:p.y, v:p.v });
  }
}
function noms(list) { for (const n of list) { const p = proj(n.la, n.lo); if (p.v && n.a > 0) texte(n.n, p.x, p.y, p.v*n.a, { al:'center', i:1, g:500, t:n.t||22, c:n.c||'#eaf6f5', f:n.f }); } }
function effacer() { cx.setTransform(dpr,0,0,dpr,0,0); cx.clearRect(0,0,W,H); }
const sous = (x,y) => { let m = null, b = 34; for (const p of place) { const d = Math.hypot(p.x-x, p.y-y); if (p.v > .3 && d < b) { b = d; m = p.id; } } return m; };
window.Globe = { init, rendre, routes, feux, noms, effacer, proj, sous, texte, get pret() { return pret; }, set qualite(q) { qual = q; }, get qualite() { return qual; }, get ctx() { return cx; }, taille };
})();

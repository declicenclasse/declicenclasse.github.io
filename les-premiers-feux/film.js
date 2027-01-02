/* Le chef d'orchestre : ligne du temps, modes, panneaux, ambiance sonore. */
{
const $ = i => document.getElementById(i), { cl, lerp, ss } = Outils, calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const NOM = { 3:'Preuve solide', 2:'Appuyé, mais discuté', 1:'En plein débat', r:'Savoir et présence autochtones' };
const K = (t,x) => { if (x <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return lerp(t[i-1][1], t[i][1], (x-t[i-1][0])/(t[i][0]-t[i-1][0])); return t[t.length-1][1]; };
const mer = ka => K([[0,0],[6,2],[8,14],[9.5,32],[11.5,58],[13,72],[14.6,95],[17,112],[20,126],[26,122],[30,82],[34,58],[36,34],[38,22]], ka);
const froid = ka => ss(8,16,ka), kaGlace = ka => ka > 24 ? lerp(21.6, 11, cl((ka-24)/10)) : ka;
const site = Object.fromEntries(SITES.map(s => [s.id, s])), nf = n => Math.round(n).toLocaleString('fr-CA').replace(/[\u202f\u00a0]/g, '\u00a0');
const fix = s => s.replace(/(\d) (\d{3})/g, '$1\u00a0$2').replace(/ ([:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
document.querySelectorAll('#pguide li,#pguide p').forEach(e => { for (const n of e.childNodes) if (n.nodeType === 3) n.data = fix(n.data); });

/* ---- ligne du temps ---- */
let T0 = 0, pc = null;
for (const [pi,p] of PLANS.entries()) { let t = .9; p.ph = p.txt.map((x,pj) => { const o = { x, ...((window.VOIX||{})[pi+'.'+pj]) }; o.x = fix(o.x); o.d = t; o.l = o.l || Math.max(3.6, o.x.length/15+.4); t += o.l+(o.a ? .55 : 1); o.m = o.x.split(/ /); let n = 0; o.k = o.k && o.k.length === o.m.length ? o.k : o.m.map(w => { const a = n/o.x.length; n += w.length+1; return a*(o.l-.4); }); return o; }); p.d = T0; p.l = t+.5; T0 += p.l; if (p.cam) pc = p.cam[1]; }
const FIN = T0;
let T = 0, joue = false, vit = 1, mode = 'film', vu = new Set(), quest = true, der = 0, demarre = false, planI = -1, phI = -1, son = null;
const plan = t => { let i = PLANS.length-1; while (i && PLANS[i].d > t) i--; return i; };

/* ---- carte des nations ---- */
{ const D = { haidas:[-14,4], tsimshian:[8,-3], ktunaxa:[-2,13], piedsnoirs:[14,-8], odawas:[-14,2], mississaugas:[8,5], nipissing:[-6,3], nuuchahnulth:[-8,7], nlaka:[10,2], kwakwaka:[-6,-3], tsilhqotin:[6,-4] }; for (const z of CARTE.zones) if (D[z.f]) { z.lx += D[z.f][0]; z.ly += D[z.f][1]; } }
const C = CARTE, RG = Object.fromEntries(C.regions.map(r => [r.id, r]));
{ const e = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
  $('carte').innerHTML = `<svg viewBox="0 0 ${C.W} ${C.H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Carte approximative des peuples autochtones vers 1700"><defs><path id="cCan" d="${C.can}"/><path id="cUsa" d="${C.usa}"/><clipPath id="cT"><use href="#cCan"/><use href="#cUsa"/></clipPath><filter id="fl" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter></defs><path d="${C.ctx}" fill="#14282c"/><use href="#cUsa" fill="#1a2f31"/><use href="#cCan" fill="#223a3b"/><g clip-path="url(#cT)">${C.regions.map(r => `<g class="rg" data-r="${r.id}" filter="url(#fl)">${C.zones.filter(z => z.r === r.id).map((z,i) => `<path class="z" data-r="${r.id}" d="${z.d}" fill="${r.c}" fill-opacity="${[.82,.62,.95,.72][i%4]}"/>`).join('')}</g>`).join('')}</g><path d="${C.lakes}" fill="#0a1d25"/><use href="#cCan" fill="none" stroke="#9fbcbb" stroke-opacity=".5" stroke-width=".8"/>${C.regions.map(r => `<g class="rg" data-r="${r.id}">${C.zones.filter(z => z.r === r.id).map(z => `<text data-r="${r.id}" x="${z.lx}" y="${z.ly}" font-size="${Math.max(11, z.s*1.12)}">${e(z.t)}</text>`).join('')}</g>`).join('')}</svg>`; }
const ordre = ['cno','plt','sub','pla','est','arc'], gr = {}; ordre.forEach(r => gr[r] = [...$('carte').querySelectorAll(`.rg[data-r=${r}]`)]);
function carteOp(f) { for (const r of ordre) { const o = f(r); for (const g of gr[r]) g.style.opacity = o; } }

const VB = [[0,0,0,1000,857],[.06,-130,440,560,290],[.17,-60,440,560,290],[.25,-60,440,560,290],[.33,-40,190,1080,560],[.40,-110,450,640,330],[.47,-110,450,640,330],[.56,400,520,640,325],[.66,400,520,640,325],[.76,0,0,1000,857],[.84,0,0,1000,857],[.96,0,200,1000,590]];
function cadre(u) { let i = 1; while (i < VB.length-1 && VB[i][0] < u) i++; const a = VB[i-1], b = VB[i], k = ss(a[0], b[0], u); $('carte').firstChild.setAttribute('viewBox', [1,2,3,4].map(n => lerp(a[n], b[n], k).toFixed(1)).join(' ')); }
/* ---- dessin ---- */
const sol = $('sol'), sx = sol.getContext('2d');
function peindreSol(n, t, u) { const W = sol.clientWidth, H = sol.clientHeight, d = Math.min(devicePixelRatio||1, 1.5), w = Math.round(W*d), h = Math.round(H*d); if (sol.width !== w || sol.height !== h) { sol.width = w; sol.height = h; } sx.setTransform(d,0,0,d,0,0);
  // sur un écran étroit, on garde les proportions de la scène et on recadre
  const wm = Math.max(W, H*1.5); sx.save(); sx.translate((W-wm)*.38, 0); Globe.etiq = []; Scenes[n](sx, wm, H, t, u); for (const [s,x,y,a] of Globe.etiq) { sx.save(); sx.globalAlpha = a; sx.font = `700 ${Math.max(17,H*.034)}px "Alegreya Sans",sans-serif`; sx.textAlign = 'center'; sx.fillStyle = '#ffe6bd'; sx.fillText(s, x, y); sx.restore(); } sx.restore(); }
const mix = (a,b,k) => { const o = {}; for (const c of ['la','lo','d','p','h','x','y']) { let p = a[c]||0, q = b[c]||0; if (c === 'lo') { if (p > 90) p -= 360; if (q > 90) q -= 360; } o[c] = c === 'd' ? Math.exp(lerp(Math.log(p), Math.log(q), k)) : lerp(p, q, k); } return o; };
function voir(quoi) { $('globe').style.visibility = quoi === 'globe' ? '' : 'hidden'; sol.style.visibility = quoi === 'sol' ? '' : 'hidden'; $('carte').style.opacity = quoi === 'carte' ? 1 : 0; }
function globeEtat(cam, ka, t, ro, fe, no, actif) {
  const W = $('over').clientWidth, H = $('over').clientHeight, c = { ...cam }; if (W < H*1.15) { c.d *= Math.min(1.7, 1.15*H/W); c.x = 0; }
  Globe.rendre({ cam:c, ka:kaGlace(ka), mer:mer(ka), froid:froid(ka), t }); Globe.effacer(); Globe.noms(no); Globe.routes(ro, t); Globe.feux(fe, t, actif); }
function dessinerFilm(t) {
  const i = plan(t), p = PLANS[i], l = t-p.d, u = cl(l/p.l), W = 1.0;
  const pre = PLANS[i-1], sui = PLANS[i+1], contG = p.cam && pre && pre.cam, contS = p.cam && sui && sui.cam;
  let v = 0; if (!contG) v = Math.max(v, 1-ss(0, W, l)); if (!contS) v = Math.max(v, ss(p.l-W*.8, p.l, l)); if (i === PLANS.length-1) v = Math.max(0, 1-ss(0,W,l));
  $('voile').style.opacity = v;
  if (p.sc) { voir('sol'); peindreSol(p.sc, l+3, u); Globe.effacer(); }
  else if (p.carte) { voir('carte'); Globe.effacer(); cadre(u); carteOp(r => { const d = { cno:.03, plt:.14, sub:.26, pla:.37, est:.50, arc:.66 }[r]; return ss(d, d+.08, u); }); }
  else { voir('globe'); let k = ss(0,1,u); k = lerp(u, k, .7); let cam = mix(p.cam[0], p.cam[1], k);
    if (contG) cam = mix(pre.cam[1], cam, ss(0, 3.2, l));
    const ka0 = contG ? lerp(pre.ka[1], p.ka[0], ss(0,2.6,l)) : p.ka[0], ka = lerp(ka0, p.ka[1], ss(.10,.85,u));
    const e = ss(.3,2,l)*(contS ? 1-ss(p.l-1,p.l,l) : 1);
    const ro = Object.entries(p.routes||{}).map(([id,f]) => ({ id, pts:ROUTES[id], f:lerp(f[0], f[1], ss(.04,.86,u)), a:e }));
    let fe = (p.feux||[]).map((id,j) => ({ ...site[id], a:e*ss(.04+.05*j,.12+.05*j,u), ...(p.muet ? { nom:'' } : {}) }));
    if (p.compte) fe = (p.feux||[]).map(id => ({ ...site[id], a:e*ss(site[id].ka+.5, site[id].ka-.1, ka)*1 || e*(ka < site[id].ka ? ss(0,.5,site[id].ka-ka) : 0) }));
    if (p.allume) { const P = C.allume; fe = P.map(([la,lo],j) => ({ la, lo, s:3, petit:1, a:e*ss(.02+.7*Outils.rnd(j), .1+.7*Outils.rnd(j), u) })); }
    const no = (p.noms||[]).map(n => ({ ...n, a:e*(n.de ? ss(n.de, n.de+.1, u) : 1) }));
    globeEtat(cam, ka, performance.now()/1000, ro, fe, no); }
  $('calc').style.opacity = p.calc && u > .55 && u < .97 ? 1 : 0;
  if (i !== planI) { planI = i; phI = -1; $('chap').textContent = CHAPITRES[p.ch].n; $('date').textContent = fix(p.dat); surete(p.s); if (!$('pfiche').hidden) ficheChap(); majSon(p); }
  let j = -1; p.ph.forEach((q,n) => { if (l >= q.d-(q.a ? 0 : .25)) j = n; }); if (j !== phI) { phI = j; $('texte').innerHTML = j < 0 ? '' : p.ph[j].m.map(w => `<span>${w}</span>`).join(' '); if (j >= 0 && joue) parler(p.ph[j], l-p.ph[j].d); }
  if (j >= 0) { const q = p.ph[j], s = $('texte').children; for (let n = 0; n < s.length; n++) s[n].classList.toggle('la', l-q.d >= q.k[n]); }
  for (const b of $('seg').children) { const c = b.c; b.firstChild.style.width = cl((t-c.d)/c.l)*100+'%'; }
}
const voix = new Audio(), avance = new Audio(); let parle = true, phrase = null; avance.preload = 'auto';
/* la voix mène : l'image et le texte la suivent */
function parler(q, dec) { phrase = null; voix.pause(); if (!q || !q.a || !parle || dec > q.l-.3) return; phrase = q; voix.src = q.a; voix.playbackRate = voix.defaultPlaybackRate = vit; if (dec > .3) voix.addEventListener('loadedmetadata', () => { voix.currentTime = Math.max(0, T-PLANS[plan(T)].d-q.d); }, { once:true }); voix.play().catch(() => { if (phrase === q) phrase = null; });
  const tout = PLANS.flatMap(p => p.ph), s = tout[tout.indexOf(q)+1]; if (s && s.a) avance.src = s.a; }
voix.onerror = () => { phrase = null; };
function surete(s) { const e = $('surete'); e.hidden = !s || !demarre || mode !== 'film'; if (s) e.innerHTML = `<i class="fl s${s}"></i>${NOM[s]}`; }
/* des feux un peu partout au Canada, aux emplacements des peuples de la carte (projection conique inverse) */
{ const m = { minx:-.39253234830484424, maxy:.3506217008499173, S:1200.139525397899, n:.9007450595160101, F:1.766832833629432, r0:.4820999724865417, lo:-91.86666666 }, out = [], inv = (x,y) => { const X = x/m.S+m.minx, Y = m.r0-(m.maxy-y/m.S), r = Math.hypot(X,Y), th = Math.atan2(X,Y); return [(2*Math.atan(Math.pow(m.F/r,1/m.n))-Math.PI/2)*180/Math.PI, th/m.n*180/Math.PI+m.lo]; };
  C.zones.forEach((z,i) => { for (let k = 0; k < 3; k++) { const a = k*2.1+i, r = k ? (z.s > 11 ? 52 : 17) : 0; const q = inv(z.lx+Math.cos(a)*r, z.ly+Math.sin(a)*r*.8); if (z.f !== 'inuit' || k < 3) out.push(q); } }); for (const q of [[68.3,-133.7],[63.7,-68.5],[69.4,-81.8],[64.3,-96],[58.1,-68.4],[56.5,-61.7]]) out.push(q); C.allume = out; }

/* ---- commandes ---- */
const IC = { j:'<svg class="ic" viewBox="0 0 24 24" style="fill:currentColor"><path d="M7 4.500l12 7.500-12 7.500z"/></svg>', p:'<svg class="ic" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" style="stroke-width:4"/></svg>' };
function lire(b) { joue = b; $('jouer').innerHTML = b ? IC.p : IC.j; $('jouer').setAttribute('aria-label', b ? 'Pause' : 'Lecture'); if (!b) { voix.pause(); phrase = null; } else phI = -1; majSon(PLANS[plan(T)]); }
function debut() { demarre = true; $('accueil').hidden = true; $('titre').hidden = false; planI = -1; }
function aller(t) { debut(); $('question').hidden = true; T = cl(t, 0, FIN-.05); planI = phI = -1; voix.pause(); phrase = null; PLANS.forEach((p,i) => { if (p.d+p.l > T) vu.delete(i); else vu.add(i); }); if (!joue) dessinerFilm(T); }
function demander(p) { lire(false); $('q1').textContent = fix(p.q[0]); $('q2').textContent = fix(p.q[1]); $('question').hidden = false; $('qok').focus(); }
$('qok').onclick = () => { $('question').hidden = true; if (T < FIN-.2) lire(true); else montrer('hypotheses'); };
$('go').onclick = () => { debut(); demarreSon(); T = 0; lire(true); };
$('jouer').onclick = () => { if (!demarre) return $('go').click(); demarreSon(); if (T >= FIN-.1) aller(0); $('question').hidden = true; lire(!joue); };
$('prec').onclick = () => { const i = plan(T); aller(T-PLANS[i].d > 3 ? PLANS[i].d : PLANS[Math.max(0,i-1)].d); };
$('suiv').onclick = () => aller(PLANS[Math.min(PLANS.length-1, plan(T)+1)].d);
$('vit').onclick = e => { vit = { 1:1.25, 1.25:1.5, 1.5:.75, .75:1 }[vit]; e.currentTarget.textContent = String(vit).replace('.', ',')+'×'; voix.playbackRate = vit; };
$('bq').onclick = e => { quest = !quest; e.currentTarget.setAttribute('aria-pressed', quest); };
$('bf').onclick = () => { const o = $('pfiche').hidden; $('pfiche').hidden = !o; $('bf').setAttribute('aria-pressed', o); if (o) ficheChap(); };
$('bp').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(()=>{});
function ficheChap() { const c = CHAPITRES[PLANS[plan(T)].ch]; $('pfiche').innerHTML = `<button class="b x" aria-label="Fermer">✕</button><h2>${c.n}</h2>${c.f.map(x => `<p>${fix(x)}</p>`).join('')}<div class="nu"><p><i class="fl s3"></i> Un feu vif : preuve solide</p><p><i class="fl s2"></i> Un feu qui vacille : appuyé, mais discuté</p><p><i class="fl s1"></i> Une braise : en plein débat</p><p><i class="fl sr"></i> Une étoile : savoir et présence autochtones</p></div>`; $('pfiche').querySelector('.x').onclick = () => $('bf').click(); }
CHAPITRES.forEach((c,i) => { const ps = PLANS.filter(p => p.ch === i); c.d = ps[0].d; c.l = ps.reduce((a,p) => a+p.l, 0); const b = document.createElement('button'); b.c = c; b.style.flex = c.l; b.title = c.n; b.setAttribute('aria-label', 'Chapitre : '+c.n); b.innerHTML = '<i></i>'; b.onclick = e => { const r = b.getBoundingClientRect(); aller(e.detail ? c.d+c.l*cl((e.clientX-r.left)/r.width)*.999 : c.d); }; $('seg').append(b); });
addEventListener('keydown', e => { if (mode !== 'film' || e.target.matches('input') || !$('question').hidden) return; if (e.key === ' ' && !e.target.matches('button')) { e.preventDefault(); $('jouer').click(); } if (e.key === 'ArrowRight') $('suiv').click(); if (e.key === 'ArrowLeft') $('prec').click(); });

/* ---- explorer le globe ---- */
let cam = { la:38, lo:-112, d:1.9, p:16 }, but = null, kaE = 13, kaB = null, actif = null, hyp = null;
const vote = {};
function viser(c, ka) { but = { ...c }; if (ka != null) kaB = ka; }
const over = $('over'), pts = new Map(); let ec = 0, bouge = 0;
over.onpointerdown = e => { if (mode !== 'traces' && mode !== 'hypotheses') return; over.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); bouge = 0; but = null; ec = 0; };
over.onpointermove = e => { const a = pts.get(e.pointerId); if (!a) { over.style.cursor = (mode === 'traces' || mode === 'hypotheses') ? (sousP(e) ? 'pointer' : 'grab') : ''; return; } const dx = e.clientX-a[0], dy = e.clientY-a[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); bouge += Math.abs(dx)+Math.abs(dy);
  if (pts.size === 2) { const [p,q] = [...pts.values()], d = Math.hypot(p[0]-q[0], p[1]-q[1]); if (ec) cam.d = cl(cam.d*ec/d, .25, 3); ec = d; return; }
  const k = cam.d*42/over.clientHeight; cam.la = cl(cam.la+dy*k, -65, 78); cam.lo -= dx*k/Math.max(.35, Math.cos(cam.la*Math.PI/180)); if (cam.lo < -270) cam.lo += 360; if (cam.lo > 90) cam.lo -= 360; };
const sousP = e => { const r = over.getBoundingClientRect(); return Globe.sous(e.clientX-r.left, e.clientY-r.top); };
over.onpointerup = over.onpointercancel = e => { const etait = pts.delete(e.pointerId); ec = 0; if (etait && bouge < 8) { const id = sousP(e); if (id) { if (mode !== 'traces') montrer('traces'); ficheSite(id); } } };
over.addEventListener('wheel', e => { if (mode !== 'traces' && mode !== 'hypotheses') return; e.preventDefault(); but = null; cam.d = cl(cam.d*Math.exp(e.deltaY*.001), .25, 3); }, { passive:false });
function dessinerExplo(t, dt) {
  voir('globe'); const k = calme ? 1 : 1-Math.exp(-dt*2.6); if (but) cam = mix(cam, but, k); if (kaB != null) { kaE = lerp(kaE, kaB, k); if (Math.abs(kaE-kaB) < .03) { kaE = kaB; kaB = null; } $('temps2').value = 33-kaE; }
  const large = over.clientWidth > 860, c = { ...cam, x:large ? -430/over.clientHeight*.9 : 0, y:large ? .06 : .35 };
  let ro = [], fe; if (mode === 'hypotheses') { const h = HYPOTHESES.find(x => x.id === hyp) || HYPOTHESES[0]; ro = h.r.map(id => ({ id, pts:ROUTES[id], f:1, a:h.s === 1 ? .55 : 1 })); fe = h.f.map(id => ({ ...site[id], a:1 })); } else fe = SITES.map(s => ({ ...s, nom:cam.d < 1.15 || s.id === actif ? s.nom : '', a:s.ka >= kaE-.05 ? 1 : 0 }));
  globeEtat(c, kaE, t, ro, fe, kaE > 11.5 ? [{ n:'Béringie', la:63, lo:-172, a:cam.d < 2.4 ? 1 : 0 }] : [], actif);
  $('ka2').textContent = 'Il y a environ '+nf(Math.round(kaE*10)*100)+' ans';
}
$('temps2').oninput = e => { kaB = null; kaE = 33-e.target.value; listeMaj(); };
function listeMaj() { document.querySelectorAll('#ptraces .li button').forEach(b => b.classList.toggle('non', site[b.dataset.id].ka < kaE-.05)); }
function liste() { actif = null; $('ptraces').innerHTML = `<h2>Les traces</h2><p>Chaque feu marque un endroit où des gens ont laissé quelque chose. Touche un feu ou un nom.</p><div class="li">${[...SITES].sort((a,b) => b.ka-a.ka).map(s => `<button data-id="${s.id}"><i class="fl s${s.s}"></i><span>${s.nom}</span><small>${fix(s.date)}</small></button>`).join('')}</div>`; $('ptraces').querySelectorAll('.li button').forEach(b => b.onclick = () => ficheSite(b.dataset.id)); listeMaj(); }
function ficheSite(id) { const s = site[id]; actif = id; viser({ la:s.la-4, lo:s.lo, d:.95, p:22 }, Math.min(kaE, s.ka)); $('ptraces').innerHTML = `<button class="b" id="ret">← Toutes les traces</button><h2 style="margin-top:14px">${s.nom}</h2><p class="dt">${fix(s.date)}</p><p class="ou">${s.ou}</p><p>${fix(s.t)}</p><div class="nu"><b><i class="fl s${s.s}"></i> ${NOM[s.s]}</b><p>${fix(s.n)}</p></div>`; $('ptraces').scrollTop = 0; $('ret').onclick = () => { liste(); viser({ la:38, lo:-112, d:1.9, p:16 }); }; }
function panHyp() { $('phypotheses').innerHTML = `<h2>Les hypothèses</h2><p>Une hypothèse est une explication possible. On la garde tant que les preuves tiennent.</p><div class="hy">${HYPOTHESES.map(h => `<article><button data-h="${h.id}" aria-expanded="${h.id === hyp}"><i class="fl s${h.s}"></i><span>${h.n}<small>${h.e}</small></span></button>${h.id === hyp ? `<div class="in"><h4 class="p">Ce qui l’appuie</h4><ul>${h.pour.map(x => `<li>${fix(x)}</li>`).join('')}</ul><h4 class="c">Ce qui pose problème</h4><ul>${h.contre.map(x => `<li>${fix(x)}</li>`).join('')}</ul></div>` : ''}</article>`).join('')}</div><div class="nu" style="margin-top:12px"><b><i class="fl sr"></i> Et les récits d’origine?</b><p>Ils ne sont pas dans cette liste, parce qu’on ne les classe pas comme des hypothèses. Ce sont des savoirs qui appartiennent à chaque nation.</p></div><h3>Le vote de la classe</h3><p>Quelle explication est la mieux appuyée aujourd’hui?</p>${HYPOTHESES.map(h => `<div class="vote"><button class="b" data-v="${h.id}" data-k="-1" aria-label="Enlever un vote : ${h.n}">−</button><b>${vote[h.id]||0}</b><button class="b" data-v="${h.id}" data-k="1" aria-label="Ajouter un vote : ${h.n}">+</button><span>${h.n}</span></div>`).join('')}`;
  $('phypotheses').querySelectorAll('[data-h]').forEach(b => b.onclick = () => choisirHyp(b.dataset.h)); $('phypotheses').querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const v = b.dataset.v; vote[v] = Math.max(0, (vote[v]||0)+ +b.dataset.k); b.parentNode.querySelector('b').textContent = vote[v]; }); }
function choisirHyp(id) { hyp = id; const h = HYPOTHESES.find(x => x.id === id), s = $('phypotheses').scrollTop; panHyp(); $('phypotheses').scrollTop = s; viser(h.cam, h.ka); $('phypotheses').querySelector(`[data-h=${id}]`).focus({ preventScroll:true }); }

/* ---- nations ---- */
const surDeclic = /declicenclasse/.test(location.hostname), lien = surDeclic ? '../peuples-autochtones/' : 'https://declicenclasse.ca/peuples-autochtones/'; let rg = null;
function panNat() { const r = rg && RG[rg], R = rg && REGIONS[rg]; carteOp(x => !rg || x === rg ? 1 : .16);
  $('pnations').innerHTML = `<h2>Les nations vers 1700</h2><p>Des milliers d’années plus tard, chaque peuple connaît son milieu en détail. Choisis une région.</p><div class="rgs">${C.regions.map(x => `<button style="--c:${x.c}" data-r="${x.id}" aria-pressed="${x.id === rg}">${x.nom}</button>`).join('')}</div>${r ? `<h3>${r.nom}</h3><p>${fix(R.m)}</p><ul>${R.v.map(x => `<li>${fix(x)}</li>`).join('')}</ul><p><b>Quelques peuples :</b> ${[...new Set(C.zones.filter(z => z.r === rg).map(z => z.t))].join(', ')}.</p><div class="nu"><b>Aujourd’hui</b><p>${fix(R.a)}</p></div>` : '<p class="ou">Les zones sont approximatives : les territoires se chevauchaient et changeaient avec les saisons, le commerce, les alliances et les guerres. Les Métis, une nation née plus tard, n’y sont pas encore.</p>'}<p style="margin-top:16px"><a class="b f" style="color:#200d03;text-decoration:none" href="${lien}" ${surDeclic ? '' : 'target="_blank" rel="noopener"'}>Comparer avec aujourd’hui</a></p>`;
  $('pnations').querySelectorAll('[data-r]').forEach(b => b.onclick = () => { rg = rg === b.dataset.r ? null : b.dataset.r; panNat(); $('pnations').scrollTop = 0; }); }
$('carte').addEventListener('click', e => { const r = e.target.dataset?.r; if (mode === 'nations') { rg = r || null; panNat(); $('pnations').scrollTop = 0; } });

/* ---- changer de partie ---- */
function montrer(m) { if (!['film','traces','hypotheses','nations','guide'].includes(m)) m = 'film'; mode = m; if (m !== 'film') lire(false); document.querySelectorAll('nav button').forEach(b => b.dataset.m === m ? b.setAttribute('aria-current','page') : b.removeAttribute('aria-current'));
  for (const k of ['traces','hypotheses','nations','guide']) $('p'+k).hidden = k !== m; $('frisk').hidden = m !== 'traces'; $('bas').hidden = m !== 'film'; $('question').hidden = true; if (m !== 'film') { $('pfiche').hidden = true; $('bf').setAttribute('aria-pressed', false); }
  $('accueil').hidden = m !== 'film' || demarre; $('titre').hidden = m !== 'film' || !demarre; $('surete').hidden = true; $('calc').style.opacity = 0; $('voile').style.opacity = 0; $('carte').classList.toggle('vif', m === 'nations'); over.style.pointerEvents = m === 'nations' ? 'none' : ''; planI = phI = -1;
  $('carte').style.right = m === 'nations' && innerWidth > 860 ? '440px' : 0; $('carte').style.bottom = m === 'nations' && innerWidth <= 860 ? '54%' : 0; $('carte').firstChild.style.height = '100%';
  if (m === 'traces') { liste(); viser({ la:38, lo:-112, d:1.9, p:16 }, 13); } if (m === 'hypotheses') choisirHyp(hyp || 'cote'); if (m === 'nations') { cadre(0); Globe.effacer(); voir('carte'); panNat(); } if (m === 'guide') { voir('sol'); Globe.effacer(); peindreSol('rive', 4, .5); }
  if (location.hash.slice(1) !== m) history.replaceState(null, '', '#'+m); }
document.querySelectorAll('nav button').forEach(b => b.onclick = () => montrer(b.dataset.m)); addEventListener('hashchange', () => montrer(location.hash.slice(1)));

/* ---- ambiance : vent et feu, fabriqués par l'ordinateur ---- */
let ac, gv, gf, fv, ambiance = true;
function demarreSon() { if (ac) return ac.resume(); try { ac = new (window.AudioContext||window.webkitAudioContext)(); } catch { return; } const n = ac.sampleRate*4, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = l*.985+(Math.random()*2-1)*.015; d[i] = l*9; } for (let i = 0; i < 6000; i++) d[i] = lerp(d[n-6000+i], d[i], i/6000); const s = ac.createBufferSource(); s.buffer = b; s.loop = true; fv = ac.createBiquadFilter(); fv.type = 'bandpass'; fv.frequency.value = 420; fv.Q.value = .8; gv = ac.createGain(); gv.gain.value = 0; s.connect(fv).connect(gv).connect(ac.destination); s.start();
  const f = ac.createBuffer(1, n, ac.sampleRate), e = f.getChannelData(0); for (let k = 0; k < 60; k++) { const a = Math.floor(Math.random()*(n-900)), v = Math.random()**3; for (let i = 0; i < 700; i++) e[a+i] += (Math.random()*2-1)*Math.exp(-i/(40+120*v))*v; } const q = ac.createBufferSource(); q.buffer = f; q.loop = true; gf = ac.createGain(); gf.gain.value = 0; q.connect(gf).connect(ac.destination); q.start(); majSon(PLANS[plan(T)]); }
function majSon(p) { if (!ac) return; const on = (ambiance && joue && mode === 'film')*(parle ? .6 : 1), t = ac.currentTime, fe = { rive:.5, camp:.5, aujourdhui:.5, cote:.08, varech:.06 }[p.sc]||0, v = { glace:.30, arctique:.26, steppe:.16, plaines:.15, aiguille:.03, rive:.05, aujourdhui:.05 }[p.sc] ?? .09; gv.gain.setTargetAtTime(on*v, t, .8); gf.gain.setTargetAtTime(on*fe*.5, t, .6); fv.frequency.setTargetAtTime(p.sc === 'varech' ? 260 : p.sc === 'glace' || p.sc === 'arctique' ? 620 : 420, t, 1); }
$('bv').onclick = e => { parle = !parle; e.currentTarget.setAttribute('aria-pressed', parle); if (parle) phI = -1; else { voix.pause(); phrase = null; } };
$('bs').onclick = e => { ambiance = !ambiance; e.currentTarget.setAttribute('aria-pressed', ambiance); demarreSon(); majSon(PLANS[plan(T)]); };

/* ---- boucle ---- */
let lent = 0;
function tic(ms) { requestAnimationFrame(tic); const dt = Math.min(.1, (ms-der)/1000||0); der = ms;
  if (mode === 'film') { if (!demarre) { voir('sol'); peindreSol('rive', ms/1000, .5); return; }
    if (joue) { const a = plan(T), p = PLANS[a]; if (phrase && !voix.ended) { const c = p.d+phrase.d+voix.currentTime, e = c-T; if (!voix.paused && voix.readyState > 2) T += dt*vit+(Math.abs(e) > .1 ? e*.15 : 0); T = Math.min(T, p.d+phrase.d+phrase.l); } else T += dt*vit; if (quest && p.q && !vu.has(a) && T >= p.d+p.l-1) { vu.add(a); T = p.d+p.l-1; dessinerFilm(T); return demander(p); } if (T >= FIN-.1) { T = FIN-.1; lire(false); } dessinerFilm(T); } else if (PLANS[plan(T)].cam && !document.hidden) dessinerFilm(T); }
  else if ((mode === 'traces' || mode === 'hypotheses') && Globe.pret) dessinerExplo(ms/1000, dt);
  if (dt > .045 && $('globe').style.visibility === '') { if (++lent > 40 && Globe.qualite > .5) { Globe.qualite *= .8; lent = 0; } } else lent = Math.max(0, lent-1); }
addEventListener('resize', () => { if (mode === 'film' && demarre) { planI = -1; dessinerFilm(T); } else if (mode !== 'film') montrer(mode); });
lire(false);
const pret = () => { $('go').disabled = false; $('go').textContent = 'Commencer le film'; montrer(location.hash.slice(1)||'film'); };
if (!Globe.init($('globe'), over, pret)) { $('go').textContent = 'Ce navigateur ne peut pas afficher le globe'; }
requestAnimationFrame(tic);
window.Film = { aller, duree:FIN, plans:PLANS, lire, get T() { return T; } };
}

/* =====================================================================
   LE FRIGO : une autre façon d'afficher les créations de l'Atelier Tourbillon
   À charger après le script de l'atelier (et après js/plus.js).
   - « Créations » devient une porte de frigo, avec des aimants
   - on touche une œuvre : elle s'envole vers la salle « Mon exposition »
   - huit cadres, cartel lu à voix haute, visite guidée
   - photo d'un dessin papier, redressée et éclaircie sur l'appareil
   Tout reste sur l'appareil (base « tourbillon-frigo » du navigateur).
   ===================================================================== */
(function () {
"use strict";
var FR = { L: [], db: null, max: 8, retour: false, accroche: null, sale: {}, couleur: "menthe", timer: null };
var TV = { on: false, jeton: 0, pause: false, voix: true };
var CALME = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
var ecrireBase = ecrire, fermerBase = fermer;
var CLE = "tourbillon.galerie";
var IMG = (function () { var u = document.currentScript && document.currentScript.src || "js/frigo.js"; return u.slice(0, u.lastIndexOf("/js/") + 1) + "img/frigo/"; })();

/* ---------- apparence ---------- */
var CSS = [
"#actions #bGalerie{--i:url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23000%27 stroke-width=%272.3%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Crect x=%275%27 y=%272%27 width=%2714%27 height=%2719%27 rx=%272.5%27/%3E%3Cpath d=%27M5 9h14M8.500 5v1.500M8.500 12v3.500M7.500 21v1M16.500 21v1%27/%3E%3C/svg%3E')}",
"#vGalerie{padding:0;background:#d8d2c6;overflow:hidden}#fgFond{position:absolute;max-width:none;pointer-events:none;user-select:none}",
"#fgHaut{position:absolute;display:flex;align-items:center;gap:6px 18px;flex-wrap:wrap;align-content:center}",
"#fgTitre{margin:0 auto 0 0;line-height:0;flex:none}#fgTitre img{height:var(--ht,90px);width:auto;filter:drop-shadow(2px 4px 3px rgba(20,15,10,.42))}",
"#fgOutils{display:flex;flex-wrap:wrap;gap:7px;align-items:center}",
"#fgOutils button{min-height:46px;padding:5px 15px;font-size:15.5px;border-radius:7px;background:#fffefb;color:var(--encre);box-shadow:1px 1px 1px rgba(30,20,10,.3),2px 5px 9px rgba(30,20,10,.28)}#fgOutils button.principal{background:var(--accent);color:#fff}#fgOutils button:disabled{opacity:.55}",
"#fgTeintes{display:flex;gap:6px}#fgOutils #fgTeintes button{width:34px;height:34px;min-height:34px;padding:0;border-radius:50%;border:2px solid #fff}#fgOutils #fgTeintes button[aria-pressed='true']{outline:3px solid var(--encre)}",
"#fgSurface{position:absolute}",
".fgOeuvre{position:absolute;padding:0!important;min-height:0!important;background:none!important;border-radius:2px;touch-action:none;transition:left .45s cubic-bezier(.22,1,.36,1),top .45s cubic-bezier(.22,1,.36,1),transform .2s}",
".fgOeuvre>canvas{position:relative;display:block;width:100%;height:auto;border:5px solid #fdfcf8;border-radius:1px;background:#fff;box-shadow:0 0 1px rgba(30,20,10,.45),1px 2px 2px rgba(30,20,10,.22),5px 9px 13px rgba(30,20,10,.24);pointer-events:none}.fgOeuvre.papier>canvas{border-width:0}",
".fgOeuvre::before{content:'';position:absolute;right:7px;bottom:9px;width:46%;height:20%;box-shadow:5px 16px 13px rgba(30,20,10,.5);transform:skewX(8deg) rotate(3.5deg);transform-origin:100% 100%;pointer-events:none}",
".fgOeuvre::after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 46% 34% at 50% 0,rgba(30,20,10,.13),transparent),linear-gradient(115deg,rgba(255,255,255,.16),transparent 36%,transparent 74%,rgba(30,20,10,.10) 93%,rgba(255,255,255,.14))}",
".fgOeuvre:hover{z-index:5}.fgOeuvre.tenue{transition:none;cursor:grabbing;z-index:9}.fgOeuvre.tenue>canvas{box-shadow:12px 24px 30px rgba(30,20,10,.38)}",
".fgOeuvre.pose{animation:fgPose .5s cubic-bezier(.22,1,.36,1)}@keyframes fgPose{from{translate:0 -60px;scale:1.25;opacity:0}}",
".fgAimant{position:absolute;z-index:2;left:50%;top:-14px;width:44px;height:44px;margin-left:-22px;background:url(" + IMG + "aimants.webp) 0 0/800% 100% no-repeat;filter:drop-shadow(2px 4px 2.5px rgba(20,12,5,.5));cursor:pointer}",
".fgNom{position:absolute;z-index:2;left:50%;bottom:-13px;max-width:96%;transform:translateX(-50%) rotate(-1.5deg);background:linear-gradient(90deg,rgba(236,220,180,.95),rgba(246,233,199,.95) 30%,rgba(238,223,184,.95));clip-path:polygon(0 0,1.5% 18%,0 36%,2% 55%,0 74%,1.5% 100%,100% 100%,98.5% 80%,100% 60%,98% 42%,100% 22%,98.5% 0);color:var(--encre);font-size:13.5px;font-weight:700;line-height:1.2;padding:3px 10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 1px 3px rgba(60,40,20,.25)}",
"#fgVide{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%) rotate(-2deg);width:min(390px,88%);background:linear-gradient(160deg,#fff3a0,#ffe97a);color:var(--encre);padding:34px 26px 24px;box-shadow:0 12px 22px rgba(60,40,20,.25);text-align:center}#fgVide b{display:block;font-family:var(--titre);font-size:29px;font-weight:800;line-height:1.08;margin-bottom:8px}#fgVide p{font-size:17px;font-weight:500;line-height:1.4}",
"#fgGardien{position:absolute;min-height:0;padding:0;background:none!important;border-radius:14px;z-index:2}",
"#fgMot{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);z-index:12;background:var(--encre);color:#fff;border-radius:14px;padding:9px 18px;font-size:16px;font-weight:600;max-width:92%;width:max-content;text-align:center;pointer-events:none}#fgMot:empty{display:none}",
"#fgVol{position:fixed;z-index:40;pointer-events:none;object-fit:fill;box-shadow:0 20px 40px rgba(20,10,40,.45);transform-origin:0 0}",
"#vExpo.fgArrive{animation:fgFondu .45s}@keyframes fgFondu{from{opacity:0}}",
"#expoFiche .quatre button.fgCadre{display:grid;justify-items:center;gap:1px;padding:4px 1px 3px;font-size:12.5px;line-height:1.1}.fgCadre canvas{width:52px;height:35px;display:block}",
"#fgActions{display:grid;grid-template-columns:1fr 1fr;gap:6px}#fgActions button,#fgLire{font-size:14px;min-height:40px;padding:3px 5px;line-height:1.1}#expoFiche .fgCache{display:none!important}",
"#expo.visite{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr)!important}#expo.visite #expoFiche{display:none}#expoVue{overflow:hidden}",
"#expoToile{transition:opacity .4s,transform .6s cubic-bezier(.22,1,.36,1)}#expo.visite #expoToile{inset:0;width:100%;height:calc(100% - 78px)}#expoToile.part{opacity:0;transform:translateX(-5%)}#expoToile.vient{opacity:0;transform:translateX(5%);transition:none}",
"#fgBarre{display:none;position:absolute;left:0;right:0;bottom:0;height:78px;align-items:center;justify-content:center;gap:8px;padding:8px}#expo.visite #fgBarre{display:flex}#fgBarre button{min-height:52px;font-size:16px;padding:4px 16px;background:#33278a;color:#fff}#fgBarre button[aria-pressed='true']{background:#fff;color:var(--encre)}#fgBarre span{color:#fff;font-size:16px;min-width:58px;text-align:center;font-variant-numeric:tabular-nums}",
"#fgPhoto{z-index:22}#fgPhoto .fiche{max-width:900px;display:grid;gap:10px}#fgPhoto h2{margin:0}#fgPhoto p{font-size:16.5px;font-weight:500;line-height:1.4}#fgCoins{position:relative;justify-self:center;touch-action:none;line-height:0}#fgCoins canvas{display:block;max-width:100%}#fgCoins svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#fgPhoto #fgCoins .coin{position:absolute;width:48px;height:48px;min-height:0;margin:-24px 0 0 -24px;padding:0;border-radius:50%;background:rgba(212,20,90,.3);border:4px solid #fff;box-shadow:0 0 0 2px var(--accent);touch-action:none;cursor:grab}",
"@media (max-width:1250px){#fgOutils button{font-size:14px;min-height:40px;padding:3px 11px}}",
"@media (max-width:820px){#fgHaut{gap:4px 8px}#fgOutils{gap:4px 5px}#fgOutils button{font-size:13px;min-height:36px;padding:2px 9px}#fgOutils #fgTeintes button{width:30px;height:30px;min-height:30px}.fgOeuvre>canvas{border-width:3px}.fgNom{font-size:13px;padding:2px 7px}.fgAimant{width:34px;height:34px;margin-left:-17px;top:-12px}#fgBarre{gap:5px}#fgBarre button{font-size:13.5px;padding:3px 9px}#fgBarre span{min-width:38px;font-size:14px}}",
"@media (min-width:1500px) and (min-height:850px){#fgOutils button{font-size:18px;min-height:56px}.fgNom{font-size:17px}.fgAimant{width:62px;height:62px;margin-left:-31px;top:-22px}.fgOeuvre>canvas{border-width:7px}}",
"@media (prefers-reduced-motion:reduce){.fgOeuvre,.fgOeuvre.pose,#expoToile,#vExpo.fgArrive{transition:none;animation:none}}"
].join("");
var st = document.createElement("style"); st.id = "look-frigo"; st.textContent = CSS; document.head.appendChild(st);

/* huit aimants, dans l'ordre de l'image aimants.webp */
var AIMANTS = ["tourbillon", "étoile", "cœur", "fleur", "soleil", "coccinelle", "feuille", "bouton"];
function poserAimant(a, n) { a.style.backgroundPosition = (n % 8) * 100 / 7 + "% 0"; }

/* ---------- décor ---------- */
var vG = el("vGalerie");
vG.innerHTML = "<img id='fgFond' alt=''><button id='fgGardien' aria-label='Le gardien du frigo, un escargot'></button><div id='fgSurface'></div>" +
  "<div id='fgHaut'><h2 id='fgTitre'><img src='" + IMG + "lettres.webp' alt='Mon frigo'></h2><div id='fgOutils'>" +
  "<button id='fgAccrocher' class='principal'>Accrocher mon dessin</button><button id='fgPhotoB'>Photo d'un dessin papier</button><button id='fgVisite'>Visite guidée</button><button id='fgPlacer'>Bien placer</button><div id='fgTeintes' role='group' aria-label='Couleur du frigo'></div><button id='fgFermer'>Fermer</button></div></div><p id='fgMot' role='status'></p><input type='file' id='fgFichier' accept='image/*' hidden aria-hidden='true'><div id='galerie' hidden></div>";
vG.setAttribute("role", "dialog"); vG.setAttribute("aria-label", "Mon frigo");
el("bGalerie").textContent = "Mon frigo";
var motT = null;
function mot(t) { el("fgMot").textContent = t; clearTimeout(motT); motT = setTimeout(function () { el("fgMot").textContent = ""; }, 4200); }
var DICTONS = ["Chut! Je garde les chefs-d'œuvre.", "J'ai fait le tour du frigo. Ça m'a pris trois jours.", "Celle-là, je la regarde souvent.", "Touche un aimant pour le changer.", "Glisse une œuvre où tu veux. Moi, je glisse aussi."], dicton = 0;
el("fgGardien").addEventListener("click", function () { mot(DICTONS[dicton++ % DICTONS.length]); });
[["blanc", "#f6f5f0"], ["inox", "linear-gradient(120deg,#8b929a,#e9edf1 45%,#a5acb4)"], ["menthe", "#b5dccb"], ["beurre", "#f3dfa2"]].forEach(function (T) {
  var b = document.createElement("button"); b.style.background = T[1]; b.setAttribute("aria-label", "Frigo " + T[0]); b.setAttribute("data-c", T[0]);
  b.addEventListener("click", function () { teinter(T[0]); ecrireBase("tourbillon.frigo.couleur", T[0]); }); el("fgTeintes").appendChild(b);
});
var TEINTE = "blanc", DECOR = {
  /* repères mesurés sur les images, en fraction de leur largeur ou de leur hauteur */
  L: { r: 9 / 16, haut: 0.095, joint: 0.274, bas: 0.296, g: 0.108, d: 0.945, esc: [0.782, 0.004, 0.100, 0.089] },
  P: { r: 16 / 9, haut: 0.064, joint: 0.274, bas: 0.286, g: 0.108, d: 0.962, esc: [0.752, 0.015, 0.172, 0.048] }
};
function teinter(c) { TEINTE = c; Array.prototype.forEach.call(el("fgTeintes").children, function (b) { presse(b, b.getAttribute("data-c") == c); }); cadrer(); }
/* l'image couvre l'écran; la porte et le congélateur suivent son cadrage */
function cadrer() {
  var W = vG.clientWidth || window.innerWidth, h = vG.clientHeight || window.innerHeight, f = W >= h ? "L" : "P", D = DECOR[f], iw = Math.max(W, h / D.r), ih = iw * D.r, ox = (W - iw) / 2, F = el("fgFond"), src = IMG + f + "_" + TEINTE + ".webp", g = Math.max(10, ox + D.g * iw), d = Math.min(W - 10, ox + D.d * iw);
  function boite(e, x, y, w, t) { e.style.left = x + "px"; e.style.top = y + "px"; e.style.width = w + "px"; e.style.height = t + "px"; }
  if (F.getAttribute("src") != src) { F.setAttribute("src", src); } boite(F, ox, 0, iw, ih);
  boite(el("fgHaut"), g, D.haut * ih + 2, d - g, (D.joint - D.haut) * ih - 4); boite(el("fgSurface"), g, D.bas * ih, d - g, h - D.bas * ih - 8);
  boite(el("fgGardien"), ox + D.esc[0] * iw, D.esc[1] * ih, D.esc[2] * iw, D.esc[3] * ih);
  el("fgHaut").style.setProperty("--ht", (f == "P" ? Math.max(30, Math.min(90, (D.joint - D.haut) * ih - 136)) : Math.max(36, (D.joint - D.haut) * ih - (el("fgFermer").offsetHeight || 46) - 26)) + "px");
}
teinter({ inox: 1, menthe: 1, beurre: 1 }[lire("tourbillon.frigo.couleur")] ? lire("tourbillon.frigo.couleur") : "blanc");
if (window.ResizeObserver) { new ResizeObserver(cadrer).observe(vG); }
(new Image()).src = IMG + "aimants.webp";

/* ---------- rangement : IndexedDB, avec repli sur l'ancien espace ---------- */
function magasin(mode) { return FR.db.transaction("oeuvres", mode).objectStore("oeuvres"); }
function garder(o) {
  if (FR.db) { try { magasin("readwrite").put(o); return true; } catch (e) { return false; } }
  return ecrireBase(CLE, JSON.stringify(FR.L));
}
function garderBientot(o) { clearTimeout(FR.sale[o.id]); FR.sale[o.id] = setTimeout(function () { delete FR.sale[o.id]; if (trouver(o.id)) { garder(o); } }, 350); }
function trouver(id) { return FR.L.filter(function (o) { return o.id == id; })[0]; }
function oterOeuvre(id) {
  FR.L = FR.L.filter(function (o) { return o.id != id; }); delete MINI[id];
  if (FR.db) { try { magasin("readwrite")["delete"](id); } catch (e) {} } else { ecrireBase(CLE, JSON.stringify(FR.L)); }
}
function anciennes() { try { var g = JSON.parse(lire(CLE)); return g && g.length ? g : []; } catch (e) { return []; } }
FR.L = anciennes();
function brancher(db) {
  FR.db = db; FR.max = 40;
  var dejaLa = FR.L.slice(), r = magasin("readonly").getAll();
  r.onsuccess = function () {
    var ids = {}, migre = lire("tourbillon.frigo.migre") == "1";
    FR.L = r.result || []; FR.L.forEach(function (o) { ids[o.id] = 1; });
    /* les créations déjà rangées dans l'ancienne liste montent sur le frigo, une seule fois; l'original n'est pas effacé */
    var vieux = migre ? {} : null; if (migre) { anciennes().forEach(function (o) { vieux[o.id] = 1; }); }
    dejaLa.forEach(function (o) { if (!ids[o.id] && !(vieux && vieux[o.id])) { FR.L.push(o); garder(o); } });
    ecrireBase("tourbillon.frigo.migre", "1");
    FR.L.sort(function (a, b) { return a.id - b.id; }); dessinerFrigo();
  };
}
try {
  var dem = window.indexedDB.open("tourbillon-frigo", 1);
  dem.onupgradeneeded = function () { dem.result.createObjectStore("oeuvres", { keyPath: "id" }); };
  dem.onsuccess = function () { try { brancher(dem.result); } catch (e) { FR.db = null; FR.max = 8; } };
} catch (e) {}

/* l'atelier continue de lire et d'écrire « sa » liste : elle passe maintenant par le frigo */
lireGalerie = function () { return FR.L.slice(); };
ecrire = function (k, v) {
  var g, ids = {}; if (k != CLE) { return ecrireBase(k, v); }
  try { g = JSON.parse(v) || []; } catch (e) { return false; }
  g.forEach(function (o) { ids[o.id] = 1; }); FR.L.forEach(function (o) { if (!ids[o.id]) { oterOeuvre(o.id); } });
  FR.L = g; if (FR.db) { g.forEach(garder); return true; } return ecrireBase(k, v);
};
function accrocher(o) {
  if (FR.L.length >= FR.max) { return "Le frigo est plein (" + FR.max + " œuvres). Enlèves-en une d'abord."; }
  o.id = o.id || Date.now(); while (trouver(o.id)) { o.id++; }
  o.aimant = Math.floor(Math.random() * AIMANTS.length); o.pose = 1; FR.L.push(o);
  if (!garder(o)) { FR.L.pop(); return "Il n'y a plus de place pour ranger ici. Télécharge plutôt ton image."; }
  return "";
}
function dejaAccrochee() { return FR.accroche && hist[posHist] === FR.accroche; }
/* sans perte quand la base du navigateur est là : le JPEG adoucit les traits de couleur */
function imageToile() {
  var c = composer(), d; if (!FR.db) { return c.toDataURL("image/jpeg", 0.85); }
  d = c.toDataURL("image/png"); return d.length < 6000000 ? d : c.toDataURL("image/jpeg", 0.95);
}
/* réduction soignée : on réduit de moitié en moitié jusqu'à la taille exacte de l'écran, puis on ravive un peu les contours */
function reduire(im, W, force) {
  var w = im.naturalWidth, h = im.naturalHeight, src = im, c, x, H2, D, O, a, i, j, k, p, v; W = Math.max(8, Math.min(Math.round(W), w)); H2 = Math.max(8, Math.round(W * h / w));
  function etape(nw, nh) { c = document.createElement("canvas"); c.width = nw; c.height = nh; x = c.getContext("2d"); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(src, 0, 0, nw, nh); src = c; w = nw; h = nh; }
  while (w / 2 > W) { etape(Math.round(w / 2), Math.round(h / 2)); } etape(W, H2);
  if (force) {
    D = x.getImageData(0, 0, W, H2); O = D.data; a = new Uint8ClampedArray(O);
    for (j = 1; j < H2 - 1; j++) { for (i = 1; i < W - 1; i++) { p = (j * W + i) * 4; for (k = 0; k < 3; k++) { v = a[p + k]; O[p + k] = v + force * (v * 4 - a[p + k - 4] - a[p + k + 4] - a[p + k - W * 4] - a[p + k + W * 4]); } } }
    x.putImageData(D, 0, 0);
  }
  return c;
}
function densite() { return Math.max(1, Math.min(3, window.devicePixelRatio || 1)); }

/* ---------- la porte ---------- */
function hasard(id, n) { var x = Math.sin((id % 100000) * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); }
function ratio(o) { return o.r || 0.625; }
function vrainom(o) { return o.nom && o.nom != "Ma création" && o.nom != "Sans titre" ? o.nom : ""; }
var MINI = {};
function afficher(o, c) {
  var cle = c.width + "x" + c.height, m = MINI[o.id], im;
  if (m && m.cle == cle) { c.getContext("2d").drawImage(m.c, 0, 0, c.width, c.height); return; }
  im = new Image(); im.onload = function () { var v = reduire(im, c.width, 0.12); MINI[o.id] = { cle: cle, c: v }; c.getContext("2d").drawImage(v, 0, 0, c.width, c.height); }; im.src = o.img;
}
function dessinerFrigo() {
  var s = el("fgSurface"), W, h, n = FR.L.length, c, w, best = 0, cols = 1, rows, cw, ch, R = 0.625;
  if (vG.className.indexOf("vu") < 0) { return; } cadrer(); W = s.clientWidth; h = s.clientHeight; if (!W) { return; }
  el("fgAccrocher").disabled = vierge || dejaAccrochee(); el("fgAccrocher").textContent = dejaAccrochee() ? "Déjà accroché" : "Accrocher mon dessin";
  el("fgVisite").disabled = !n; el("fgPlacer").disabled = !n;
  s.innerHTML = "";
  if (!n) { s.innerHTML = "<div id='fgVide'><b>Ton frigo attend sa première œuvre.</b><p>" + (vierge ? "Dessine quelque chose dans l'atelier, ou prends en photo un dessin fait sur papier." : "Touche «" + NB + "Accrocher mon dessin" + NB + "» pour y mettre ce que tu viens de créer.") + "</p></div>"; return; }
  for (c = 1; c <= n; c++) { rows = Math.ceil(n / c); w = Math.min(W / c * 0.86, (h / rows - 34) * 0.92 / R); if (w > best) { best = w; cols = c; } }
  best = Math.max(64, Math.min(best, W * 0.44, 560)); rows = Math.ceil(n / cols); cw = W / cols; ch = h / rows;
  FR.L.forEach(function (o, i) {
    var b = document.createElement("button"), im = document.createElement("canvas"), a = document.createElement("span"), t, r = ratio(o), ww = Math.round(r > R ? best * R / r : best), hh = ww * r;
    var li = Math.floor(i / cols), co = i % cols, dern = li == rows - 1 ? (cols * rows - n) * cw / 2 : 0;
    var x = o.x != null ? o.x * W : dern + (co + 0.5) * cw + (hasard(o.id, 1) - 0.5) * Math.max(0, cw - ww) * 0.45;
    var y = o.y != null ? o.y * h : (li + 0.5) * ch + (hasard(o.id, 2) - 0.5) * Math.max(0, ch - hh - 40) * 0.5;
    x = Math.max(ww / 2, Math.min(W - ww / 2, x)); y = Math.max(hh / 2 + 14, Math.min(h - hh / 2 - 12, y));
    b.className = "fgOeuvre" + (o.photo ? " papier" : "") + (o.pose ? " pose" : ""); delete o.pose;
    b.style.width = ww + "px"; b.style.left = Math.round(x - ww / 2) + "px"; b.style.top = Math.round(y - hh / 2) + "px"; b.style.transform = "rotate(" + ((hasard(o.id, 3) - 0.5) * 7).toFixed(1) + "deg)";
    b.setAttribute("aria-label", (vrainom(o) || "Œuvre sans titre") + (o.artiste ? ", par " + o.artiste : "") + ". Voir au musée.");
    im.width = Math.round(ww * densite() * 1.5); im.height = Math.round(im.width * r); afficher(o, im); b.appendChild(im);
    if (vrainom(o) || o.artiste) { t = document.createElement("span"); t.className = "fgNom"; t.textContent = vrainom(o) || o.artiste; b.appendChild(t); }
    a.className = "fgAimant"; poserAimant(a, o.aimant == null ? Math.floor(hasard(o.id, 4) * AIMANTS.length) : o.aimant); b.appendChild(a);
    saisir(b, o, a); s.appendChild(b);
  });
}
majGalerie = function () { requestAnimationFrame(dessinerFrigo); };
function saisir(b, o, a) {
  var d = null, bouge = false;
  b.addEventListener("pointerdown", function (e) { if (e.button) { return; } bouge = false; d = { x: e.clientX, y: e.clientY, l: parseFloat(b.style.left), t: parseFloat(b.style.top) }; try { b.setPointerCapture(e.pointerId); } catch (x) {} });
  b.addEventListener("pointermove", function (e) {
    var s, dx, dy; if (!d) { return; } dx = e.clientX - d.x; dy = e.clientY - d.y;
    if (!bouge && Math.abs(dx) + Math.abs(dy) < 9) { return; } if (!bouge) { bouge = true; b.className = "fgOeuvre tenue" + (o.photo ? " papier" : ""); }
    s = el("fgSurface"); b.style.left = Math.max(-10, Math.min(s.clientWidth - b.offsetWidth + 10, d.l + dx)) + "px"; b.style.top = Math.max(8, Math.min(s.clientHeight - b.offsetHeight, d.t + dy)) + "px";
  });
  function lacher() {
    var s = el("fgSurface"); if (!d) { return; } d = null; if (!bouge) { return; }
    b.className = "fgOeuvre" + (o.photo ? " papier" : ""); o.x = (parseFloat(b.style.left) + b.offsetWidth / 2) / s.clientWidth; o.y = (parseFloat(b.style.top) + b.offsetHeight / 2) / s.clientHeight; s.appendChild(b); garder(o);
  }
  b.addEventListener("pointerup", lacher); b.addEventListener("pointercancel", lacher);
  b.addEventListener("click", function (e) {
    var r; if (bouge) { bouge = false; return; }
    r = a.getBoundingClientRect();
    if (e.detail && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
      o.aimant = ((o.aimant == null ? Math.floor(hasard(o.id, 4) * AIMANTS.length) : o.aimant) + 1) % AIMANTS.length; poserAimant(a, o.aimant); garder(o); return;
    }
    versMusee(o, b.querySelector("canvas"));
  });
}
if (window.ResizeObserver) { new ResizeObserver(function () { dessinerFrigo(); }).observe(el("fgSurface")); }
el("fgFermer").addEventListener("click", function () { fermer("vGalerie"); });
el("fgPlacer").addEventListener("click", function () { FR.L.forEach(function (o) { if (o.x != null) { delete o.x; delete o.y; garder(o); } }); dessinerFrigo(); });
el("fgAccrocher").addEventListener("click", function () {
  var m = accrocher({ nom: "Sans titre", artiste: lire("tourbillon.artiste") || "", intention: "", papier: etat.papier, img: imageToile() });
  if (m) { mot(m); return; } FR.accroche = hist[posHist]; dessinerFrigo(); mot("Accroché! Touche ton œuvre pour lui donner un titre et un cadre.");
});
el("fgVisite").addEventListener("click", function () { fermer("vGalerie"); FR.retour = true; ouvrirExpo(null, true); visite(true); });

/* ---------- le musée : huit cadres, toutes les proportions ---------- */
CADRES.push(["crayons", "Crayons"], ["batons", "Bâtons"], ["ruban", "Ruban"], ["couleurs", "Couleurs"]);
var VIVES = ["#e6304f", "#ff8a1f", "#ffcf33", "#3da35d", "#2479d8", "#8e5bd6"];
function crayon(c, x, y, long, ep, ang, col) {
  var p = ep * 1.5; c.save(); c.translate(x, y); c.rotate(ang);
  c.fillStyle = col; c.fillRect(0, -ep / 2, long - p, ep); c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(0, -ep / 2, long - p, ep * 0.3); c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(0, ep * 0.22, long - p, ep * 0.28);
  c.fillStyle = "#f0cf9c"; c.beginPath(); c.moveTo(long - p, -ep / 2); c.lineTo(long, 0); c.lineTo(long - p, ep / 2); c.closePath(); c.fill();
  c.fillStyle = col; c.beginPath(); c.moveTo(long - p * 0.38, -ep * 0.19); c.lineTo(long, 0); c.lineTo(long - p * 0.38, ep * 0.19); c.closePath(); c.fill(); c.restore();
}
function rondeur(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
var OM = 1, RED = { im: null, w: 0, c: null };
function peindreCadre(c, type, x, y, w, h, e, img) {
  var k = e / 44, i, b;
  function ombre(m) { c.save(); c.shadowColor = "rgba(5,2,30,.6)"; c.shadowBlur = 46 * k * OM; c.shadowOffsetY = 26 * k * OM; c.fillStyle = "#222222"; c.fillRect(x - m, y - m, w + 2 * m, h + 2 * m); c.restore(); }
  function image() { var W = Math.round(w * OM); if (img) { if (RED.im !== img || RED.w != W) { RED = { im: img, w: W, c: reduire(img, W, 0.08) }; } c.imageSmoothingQuality = "high"; c.drawImage(RED.c, x, y, w, h); } else { c.fillStyle = "#f4f1e8"; c.fillRect(x, y, w, h); } }
  if (type == "marbre") { ombre(e); c.drawImage(tb, x - e, y - e, w + 2 * e, h + 2 * e); image(); }
  else if (MOULURES[type]) {
    ombre(e);
    [[[-e, -e], [w + e, -e], [w, 0], [0, 0]], [[w + e, -e], [w + e, h + e], [w, h], [w, 0]], [[w + e, h + e], [-e, h + e], [0, h], [w, h]], [[-e, h + e], [-e, -e], [0, 0], [0, h]]].forEach(function (P, n) {
      c.fillStyle = MOULURES[type][n]; c.beginPath(); P.forEach(function (p) { c.lineTo(x + p[0], y + p[1]); }); c.closePath(); c.fill();
    });
    c.lineWidth = 3 * k; c.strokeStyle = "rgba(255,255,255,.35)"; c.strokeRect(x - e + 12 * k, y - e + 12 * k, w + 2 * e - 24 * k, h + 2 * e - 24 * k); c.strokeStyle = "rgba(0,0,0,.35)"; c.strokeRect(x - 10 * k, y - 10 * k, w + 20 * k, h + 20 * k); image();
  } else if (type == "crayons") {
    ombre(e * 0.8); image(); b = e / 2;
    for (i = 0; i < 2; i++) {
      crayon(c, x - e, y - b * (i + 0.5), w + 2 * e, b, 0, VIVES[i]); crayon(c, x + w + e, y + h + b * (i + 0.5), w + 2 * e, b, Math.PI, VIVES[i + 2]);
      crayon(c, x + w + b * (i + 0.5), y, h, b, Math.PI / 2, VIVES[i + 4]); crayon(c, x - b * (i + 0.5), y + h, h, b, -Math.PI / 2, VIVES[(i * 3 + 1) % 6]);
    }
  } else if (type == "batons") {
    ombre(e * 0.7); image(); b = e * 0.95;
    [[-e * 1.5, -b, w + 3 * e, b, "#e9c48c"], [-e * 1.5, h, w + 3 * e, b, "#dfb67a"], [-b, -e * 1.5, b, h + 3 * e, "#f0d09d"], [w, -e * 1.5, b, h + 3 * e, "#e4bd83"]].forEach(function (B) {
      c.save(); c.shadowColor = "rgba(30,15,0,.4)"; c.shadowBlur = 7 * k * OM; c.shadowOffsetY = 3 * k * OM; c.fillStyle = B[4]; rondeur(c, x + B[0], y + B[1], B[2], B[3], b / 2); c.fill(); c.restore();
      c.strokeStyle = "rgba(140,90,40,.25)"; c.lineWidth = 1.5 * k; c.beginPath(); for (i = 1; i < 4; i++) { if (B[2] > B[3]) { c.moveTo(x + B[0] + b, y + B[1] + b * i / 4); c.lineTo(x + B[0] + B[2] - b * (0.6 + i * 0.3), y + B[1] + b * i / 4); } else { c.moveTo(x + B[0] + b * i / 4, y + B[1] + b); c.lineTo(x + B[0] + b * i / 4, y + B[1] + B[3] - b * (0.6 + i * 0.3)); } } c.stroke();
    });
  } else if (type == "ruban") {
    ombre(e * 0.5); c.fillStyle = "#ffffff"; c.fillRect(x - e * 0.5, y - e * 0.5, w + e, h + e); image();
    [[0, 0, -0.785, 0], [w, 0, 0.785, 1], [w, h, -0.785, 2], [0, h, 0.785, 3]].forEach(function (R) {
      c.save(); c.translate(x + R[0] + (R[0] ? 1 : -1) * e * 0.15, y + R[1] + (R[1] ? 1 : -1) * e * 0.15); c.rotate(R[2]); c.globalAlpha = 0.9; c.fillStyle = ["#ff8fab", "#7bdff2", "#ffd166", "#95d5b2"][R[3]]; c.fillRect(-e * 1.7, -e * 0.5, e * 3.4, e);
      c.fillStyle = "rgba(255,255,255,.5)"; for (i = 0; i < 6; i++) { c.fillRect(-e * 1.7 + i * e * 0.6, -e * 0.5, e * 0.24, e); } c.restore();
    });
  } else {
    ombre(e); for (i = 0; i < 6; i++) { b = e * (6 - i) / 6; c.fillStyle = VIVES[i]; c.fillRect(x - b, y - b, w + 2 * b, h + 2 * b); } image();
  }
}
function boiteOeuvre() { var r = XP.img && XP.img.naturalWidth ? XP.img.naturalHeight / XP.img.naturalWidth : 0.625, w = Math.min(912, 570 / r), h = w * r; return { x: 626 - w / 2, y: 403 - h / 2, w: w, h: h }; }
dessinerExpo = function (echelle) {
  var t = el("expoToile"), c, S = echelle > 0 ? echelle : Math.max(0.5, Math.min(2.5, Math.min(t.clientWidth / 1600, t.clientHeight / 1000) * densite() || 1));
  if (!XP.liste[XP.i]) { return; }
  if (t.width != Math.round(1600 * S)) { t.width = Math.round(1600 * S); t.height = Math.round(1000 * S); }
  c = t.getContext("2d"); c.setTransform(S, 0, 0, S, 0, 0); OM = S; tracerExpo(c); OM = 1;
};
if (window.ResizeObserver) { new ResizeObserver(function () { if (el("vExpo").className.indexOf("vu") >= 0) { dessinerExpo(); } }).observe(el("expoVue")); }
function tracerExpo(c) {
  var W = 1600, Hh = 1000, sol = 846, X = XP.liste[XP.i], clair = XP.mur == "#e9e6f4", T, TT, g, i, hc, yc, y2, xc = 1212, B = boiteOeuvre();
  c.fillStyle = XP.mur; c.fillRect(0, 0, W, Hh);
  g = c.createRadialGradient(626, 357, 60, 626, 403, 980);
  g.addColorStop(0, clair ? "rgba(255,255,255,1)" : "rgba(255,240,205,.5)"); g.addColorStop(0.5, clair ? "rgba(255,255,255,.2)" : "rgba(255,240,205,.08)"); g.addColorStop(1, clair ? "rgba(60,50,120,.28)" : "rgba(8,4,40,.5)");
  c.fillStyle = g; c.fillRect(0, 0, W, Hh);
  c.fillStyle = "#6b4a34"; c.fillRect(0, sol, W, Hh - sol);
  for (i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "rgba(0,0,0,.07)" : "rgba(255,255,255,.05)"; c.fillRect(0, sol + i * i * 5, W, (2 * i + 1) * 5); }
  c.fillStyle = clair ? "#ffffff" : hexMelange(XP.mur, "#ffffff", 0.16); c.fillRect(0, sol - 34, W, 34); c.fillStyle = "rgba(0,0,0,.22)"; c.fillRect(0, sol, W, 10);
  peindreCadre(c, XP.cadre, B.x, B.y, B.w, B.h, 44, XP.cache ? null : XP.img);
  c.font = "500 25px Atkinson Hyperlegible Next, sans-serif"; T = lignesTexte(c, X.intention || "", 300);
  c.font = "800 38px Sansita Swashed, sans-serif"; TT = lignesTexte(c, X.titre && X.titre != "Ma création" ? X.titre : "Sans titre", 300);
  hc = 74 + TT.length * 41 + 26 + (T.length ? T.length * 32 + 26 : 0); yc = Math.max(110, 400 - hc / 2);
  c.save(); c.shadowColor = "rgba(5,2,30,.45)"; c.shadowBlur = 14 * OM; c.shadowOffsetY = 7 * OM; c.fillStyle = "#ffffff"; c.fillRect(xc - 26, yc, 356, hc); c.restore();
  c.fillStyle = "#1d1552"; c.textAlign = "left"; c.textBaseline = "alphabetic"; y2 = yc + 62;
  TT.forEach(function (l) { c.fillText(l, xc, y2); y2 += 41; });
  c.font = "700 25px Atkinson Hyperlegible Next, sans-serif"; c.fillText((X.artiste ? X.artiste + ", " : "") + X.annee, xc, y2); y2 += 48;
  c.font = "500 25px Atkinson Hyperlegible Next, sans-serif"; T.forEach(function (l) { c.fillText(l, xc, y2); y2 += 32; });
  visiteur(c, 236, 975, 330, "#140d3d", 0.03); visiteur(c, 372, 985, 240, "#231a5e", -0.05); visiteur(c, 1120, 985, 285, "#1a124c", -0.03);
}
function noterX(cle, v) { var X = XP.liste[XP.i], o; X[cle] = v; if (!X.neuf && !DM.actif) { o = trouver(X.id); if (o) { o[cle == "titre" ? "nom" : cle] = v; garderBientot(o); } } }
boutonsExpo = function () {
  el("cadres").innerHTML = ""; el("murs").innerHTML = "";
  CADRES.forEach(function (k) {
    var b = document.createElement("button"), m = document.createElement("canvas"); b.className = "fgCadre"; m.width = 104; m.height = 70;
    peindreCadre(m.getContext("2d"), k[0], 24, 21, 56, 28, 13, null); b.appendChild(m); b.appendChild(document.createTextNode(k[1])); presse(b, XP.cadre == k[0]);
    b.addEventListener("click", function () { XP.cadre = k[0]; noterX("cadre", k[0]); boutonsExpo(); dessinerExpo(); }); el("cadres").appendChild(b);
  });
  MURS.forEach(function (m) { var b = document.createElement("button"); b.style.background = m[0]; b.setAttribute("aria-label", "Mur " + m[1]); presse(b, XP.mur == m[0]); b.addEventListener("click", function () { XP.mur = m[0]; noterX("mur", m[0]); boutonsExpo(); dessinerExpo(); }); el("murs").appendChild(b); });
};
var jetonIm = 0;
majRangement = function (X) { el("xRanger").disabled = !X.neuf; el("xRanger").textContent = X.neuf ? "Mettre sur mon frigo" : "Sur mon frigo"; el("fgActions").className = X.neuf ? "fgCache" : ""; var s = el("fgEnlever"); s.setAttribute("data-sur", ""); s.textContent = "Enlever du frigo"; s = el("fgContinuer"); s.setAttribute("data-sur", ""); s.textContent = "Continuer ce dessin"; };
montrerOeuvre = function (i, fin) {
  var X, im = new Image(), j = ++jetonIm; XP.i = i; X = XP.liste[i];
  if (!X.neuf) { XP.cadre = X.cadre || "or"; XP.mur = X.mur || "#7b1f3f"; } boutonsExpo(); if (!TV.on) { taire(); }
  el("xTitre").value = X.titre == "Sans titre" || X.titre == "Ma création" ? "" : X.titre; el("xArtiste").value = X.artiste; el("xIntention").value = X.intention;
  el("xAvant").disabled = i == 0; el("xApres").disabled = i >= XP.liste.length - 1; majRangement(X); el("xMsg").textContent = "";
  im.onload = function () { if (j != jetonIm) { return; } XP.img = im; dessinerExpo(); if (fin) { fin(); } }; im.src = X.img;
};
function versX(g) { return { id: g.id, titre: g.nom || "", artiste: g.artiste || "", intention: g.intention || "", annee: new Date(g.id).getFullYear(), img: g.img, cadre: g.cadre, mur: g.mur }; }
ouvrirExpo = function (tache, frigoSeul, idDepart, fin) {
  var Z = tache && tache.k ? tache : null, d = 0;
  el("xQuestion").textContent = Z ? esp(Z.q) : "Ce que j'ai voulu montrer";
  el("xRef").textContent = Z ? anneeDite(Z.an) + ", " + MATIERES[Z.m][0].toLowerCase() + NB + ": " + Z.c.map(function (c) { return c[0]; }).join(", ") + "." : "Arts visuels, 5e année" + NB + ": B1.3 (exprimer une émotion ou une opinion), B2.1 (processus d'analyse critique).";
  XP.liste = []; XP.cache = false; if (!frigoSeul) { FR.retour = false; }
  if (!frigoSeul && !vierge && (DM.actif || !dejaAccrochee())) { XP.liste.push({ titre: "", artiste: lire("tourbillon.artiste") || "", intention: "", annee: new Date().getFullYear(), img: composer().toDataURL("image/png"), neuf: true }); }
  FR.L.slice().reverse().forEach(function (g) { XP.liste.push(versX(g)); });
  if (!XP.liste.length) { dire("Dessine d'abord quelque chose, puis accroche ton œuvre."); return; }
  if (idDepart) { XP.liste.forEach(function (X, i) { if (X.id == idDepart) { d = i; } }); }
  el("expo").className = ""; ouvrir("vExpo"); montrerOeuvre(d, fin);
};

/* l'envol, du frigo jusqu'au cadre */
function versMusee(o, im) {
  var a = im.getBoundingClientRect(), v = null, vite = CALME.matches || !im.animate;
  if (!vite) { v = document.createElement("img"); v.id = "fgVol"; v.alt = ""; v.src = o.img; v.style.left = a.left + "px"; v.style.top = a.top + "px"; v.style.width = a.width + "px"; v.style.height = a.height + "px"; document.body.appendChild(v); }
  FR.retour = false; fermer("vGalerie"); FR.retour = true;
  ouvrirExpo(null, true, o.id, function () {
    var t = el("expoToile"), r, k, ox, oy, B = boiteOeuvre(), an, fini = false; if (vite) { return; }
    XP.cache = true; dessinerExpo(); r = t.getBoundingClientRect(); k = Math.min(r.width / 1600, r.height / 1000); ox = r.left + (r.width - 1600 * k) / 2; oy = r.top + (r.height - 1000 * k) / 2;
    function poser() { if (fini) { return; } fini = true; XP.cache = false; dessinerExpo(); if (v.parentNode) { v.parentNode.removeChild(v); } }
    an = v.animate([{ transform: "none" }, { transform: "translate(" + ((ox + B.x * k - a.left) * 0.55) + "px," + ((oy + B.y * k - a.top) * 0.5 - 70) + "px) scale(" + ((B.w * k / a.width + 1) / 2 * 1.1) + ") rotate(-4deg)", offset: 0.5 }, { transform: "translate(" + (ox + B.x * k - a.left) + "px," + (oy + B.y * k - a.top) + "px) scale(" + (B.w * k / a.width) + "," + (B.h * k / a.height) + ")" }], { duration: 850, easing: "cubic-bezier(.45,.05,.25,1)", fill: "forwards" });
    an.onfinish = poser; setTimeout(poser, 1100);
  });
  el("vExpo").className += " fgArrive";
}
fermer = function (id) {
  fermerBase(id);
  if (id == "vExpo") { arreterVisite(true); taire(); XP.cache = false; if (FR.retour && !DM.actif) { FR.retour = false; majGalerie(); ouvrir("vGalerie"); } }
  if (id == "fgPhoto" && !DM.actif) { majGalerie(); ouvrir("vGalerie"); }
};

/* ---------- le panneau de l'exposition ---------- */
function remplacer(id) { var a = el(id), b = a.cloneNode(true); a.parentNode.replaceChild(b, a); return b; }
[["xTitre", "titre"], ["xArtiste", "artiste"], ["xIntention", "intention"]].forEach(function (P) {
  remplacer(P[0]).addEventListener("input", function () { var v = el(P[0]).value; noterX(P[1], v); if (P[1] == "artiste") { ecrireBase("tourbillon.artiste", v); } dessinerExpo(); });
});
var act = document.createElement("div"); act.id = "fgActions"; act.innerHTML = "<button id='fgContinuer'>Continuer ce dessin</button><button id='fgEnlever'>Enlever du frigo</button>";
el("xRanger").parentNode.parentNode.insertBefore(act, el("xRanger").parentNode.nextSibling);
var ecoute = document.createElement("div"); ecoute.className = "duo"; ecoute.innerHTML = "<button id='fgLire'>Écouter le cartel</button><button id='fgVisite2'>Visite guidée</button>";
el("xTelecharger").parentNode.insertBefore(ecoute, el("xTelecharger"));
remplacer("xRanger").addEventListener("click", function () {
  var X = XP.liste[XP.i], o, m; if (DM.actif || !X.neuf) { return; }
  o = { nom: X.titre || "Sans titre", artiste: X.artiste, intention: X.intention, papier: etat.papier, img: imageToile(), cadre: XP.cadre, mur: XP.mur }; m = accrocher(o);
  if (m) { el("xMsg").textContent = m; return; }
  FR.accroche = hist[posHist]; X.neuf = false; X.id = o.id; majRangement(X); el("xMsg").textContent = "✓ Accrochée sur ton frigo, avec son cartel.";
});
function sur(b, txt) { if (b.getAttribute("data-sur") == "1") { return true; } b.setAttribute("data-sur", "1"); b.textContent = txt; return false; }
el("fgEnlever").addEventListener("click", function () {
  var X = XP.liste[XP.i]; if (!sur(el("fgEnlever"), "Oui, l'enlever")) { return; }
  oterOeuvre(X.id); FR.accroche = null; XP.liste.splice(XP.i, 1); if (!XP.liste.length) { FR.retour = true; fermer("vExpo"); return; }
  montrerOeuvre(Math.min(XP.i, XP.liste.length - 1)); el("xMsg").textContent = "Œuvre enlevée.";
});
el("fgContinuer").addEventListener("click", function () {
  var o = trouver(XP.liste[XP.i].id), im; if (!o) { return; }
  if (!vierge && !dejaAccrochee() && !sur(el("fgContinuer"), "Remplacer ma toile?")) { el("xMsg").textContent = "Ton dessin en cours n'est pas sur le frigo. Accroche-le d'abord pour le garder."; return; }
  im = new Image(); im.onload = function () {
    var c = document.createElement("canvas"), x = c.getContext("2d"), k = Math.min(L / im.width, H / im.height); c.width = L; c.height = H; x.fillStyle = o.papier || "#ffffff"; x.fillRect(0, 0, L, H);
    x.drawImage(im, (L - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k); chargerImage(c.toDataURL("image/png"), o.papier); setTimeout(function () { FR.accroche = hist[posHist]; }, 400);
  }; im.src = o.img; FR.retour = false; fermer("vExpo");
});
el("fgVisite2").addEventListener("click", function () { visite(false); });
el("fgLire").addEventListener("click", function () { parler(XP.liste[XP.i]); });

/* l'affiche se télécharge en grand format, peu importe l'écran */
remplacer("xTelecharger").addEventListener("click", function () {
  var n = (XP.liste[XP.i].titre || "").replace(/[^a-zA-Z0-9À-ÿ _-]/g, "").trim() || "Mon exposition";
  dessinerExpo(2);
  el("expoToile").toBlob(function (b) { if (!b) { el("xMsg").textContent = "Fais un clic droit sur l'affiche pour l'enregistrer."; return; } telecharger(URL.createObjectURL(b), n + ".png", true); el("xMsg").textContent = "✓ Affiche envoyée dans les téléchargements."; }, "image/png");
  dessinerExpo();
});

/* « Enregistrer » range aussi sur le frigo */
var bR = remplacer("bRanger"); bR.textContent = "Mettre sur mon frigo";
bR.addEventListener("click", function () {
  var m = dejaAccrochee() ? "Ce dessin est déjà sur ton frigo." : accrocher({ nom: nomFichier(), artiste: lire("tourbillon.artiste") || "", intention: "", papier: etat.papier, img: imageToile() });
  if (!m) { FR.accroche = hist[posHist]; m = "✓ Accroché sur ton frigo, sur cet appareil."; } el("msgEnreg").textContent = m;
});
Array.prototype.forEach.call(el("vEnreg").querySelectorAll(".note"), function (p) { p.textContent = p.textContent.split("Ranger").join("Mettre sur mon frigo"); });

/* ---------- la voix et la visite ---------- */
var VX = window.speechSynthesis || null;
function taire() { if (VX) { try { VX.cancel(); } catch (e) {} } }
function parler(X, fin) {
  var u, v, t = (X.titre && X.titre != "Ma création" ? X.titre : "Sans titre") + ". " + (X.artiste ? "Une œuvre de " + X.artiste + ". " : "") + (X.intention || "");
  if (!VX || !window.SpeechSynthesisUtterance) { return; } taire(); u = new SpeechSynthesisUtterance(t); u.lang = "fr-CA"; u.rate = 0.92;
  v = VX.getVoices().filter(function (x) { return x.lang.toLowerCase().indexOf("fr") == 0; }); v.sort(function (a, b) { return (b.lang.indexOf("CA") > 0 ? 1 : 0) - (a.lang.indexOf("CA") > 0 ? 1 : 0); }); if (v[0]) { u.voice = v[0]; }
  if (fin) { u.onend = fin; } FR.u = u; VX.speak(u);
}
var barre = document.createElement("div"); barre.id = "fgBarre"; barre.innerHTML = "<button id='fgTAvant'>Précédente</button><button id='fgTPause'>Pause</button><button id='fgTApres'>Suivante</button><span id='fgTNo'></span><button id='fgTVoix' aria-pressed='true'>Voix</button><button id='fgTFin'>Arrêter</button>";
el("expoVue").appendChild(barre);
if (!VX) { el("fgLire").style.display = "none"; el("fgTVoix").style.display = "none"; }
function visite(debut) { if (!XP.liste.length) { return; } TV.on = true; TV.pause = false; el("fgTPause").textContent = "Pause"; el("expo").className = "visite"; etapeVisite(debut ? 0 : XP.i); }
function arreterVisite() { if (!TV.on) { return; } TV.on = false; TV.jeton++; taire(); el("expo").className = ""; el("expoToile").className = ""; }
function etapeVisite(i) {
  var j = ++TV.jeton, t = el("expoToile"), duree, temps = 0, dite = false, X;
  taire(); if (i >= XP.liste.length) { arreterVisite(); el("xMsg").textContent = "La visite est terminée. Merci d'être venu!"; return; } if (i < 0) { i = 0; }
  t.className = "part"; el("fgTNo").textContent = (i + 1) + " / " + XP.liste.length;
  setTimeout(function () {
    if (j != TV.jeton) { return; }
    montrerOeuvre(i, function () {
      if (j != TV.jeton) { return; } t.className = "vient"; void t.offsetWidth; t.className = ""; X = XP.liste[i]; duree = 5500 + (X.intention || "").length * 65;
      function tic() {
        if (j != TV.jeton) { return; } if (el("vExpo").className.indexOf("vu") < 0) { arreterVisite(); return; }
        if (!TV.pause) { temps += 200; if (!dite && temps > 900) { dite = true; if (TV.voix) { parler(X); } } if (temps > duree && !(TV.voix && VX && VX.speaking && temps < 40000)) { etapeVisite(i + 1); return; } }
        setTimeout(tic, 200);
      }
      tic();
    });
  }, CALME.matches ? 0 : 380);
}
el("fgTAvant").addEventListener("click", function () { etapeVisite(XP.i - 1); });
el("fgTApres").addEventListener("click", function () { etapeVisite(XP.i + 1); });
el("fgTPause").addEventListener("click", function () { TV.pause = !TV.pause; el("fgTPause").textContent = TV.pause ? "Reprendre" : "Pause"; if (VX) { if (TV.pause) { VX.pause(); } else { VX.resume(); } } });
el("fgTVoix").addEventListener("click", function () { TV.voix = !TV.voix; presse(el("fgTVoix"), TV.voix); if (TV.voix) { parler(XP.liste[XP.i]); } else { taire(); } });
el("fgTFin").addEventListener("click", arreterVisite);

/* ---------- photo d'un dessin papier ---------- */
var PH = { src: null, Q: [], clair: true };
var vP = document.createElement("div"); vP.className = "voile"; vP.id = "fgPhoto"; vP.setAttribute("role", "dialog"); vP.setAttribute("aria-label", "Photo d'un dessin papier");
vP.innerHTML = "<div class='fiche'><h2>Place les quatre coins</h2><p>Glisse chaque rond sur un coin de ta feuille. Le dessin sera redressé.</p><div id='fgCoins'><canvas id='fgCv'></canvas><svg viewBox='0 0 100 100' preserveAspectRatio='none'><path id='fgOmbre' fill='rgba(20,12,60,.55)' fill-rule='evenodd'/></svg></div><div class='rang'><button id='fgOk' class='principal'>Accrocher sur le frigo</button><button id='fgTourne'>Tourner</button><button id='fgClair' aria-pressed='true'>Papier plus blanc</button><button id='fgAnnule'>Annuler</button></div><p id='fgPMsg' role='status'></p></div>";
document.body.appendChild(vP);
["en haut à gauche", "en haut à droite", "en bas à droite", "en bas à gauche"].forEach(function (n, i) {
  var b = document.createElement("button"), pris = false; b.className = "coin"; b.setAttribute("aria-label", "Coin " + n + ". Flèches du clavier pour le déplacer."); el("fgCoins").appendChild(b);
  function aller(x, y) { PH.Q[i] = [Math.max(0, Math.min(1, x)), Math.max(0, Math.min(1, y))]; majCoins(); }
  b.addEventListener("pointerdown", function (e) { pris = true; try { b.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
  b.addEventListener("pointermove", function (e) { var r; if (!pris) { return; } r = el("fgCv").getBoundingClientRect(); aller((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
  b.addEventListener("pointerup", function () { pris = false; }); b.addEventListener("pointercancel", function () { pris = false; });
  b.addEventListener("keydown", function (e) { var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); aller(PH.Q[i][0] + d[0] * 0.01, PH.Q[i][1] + d[1] * 0.01); } });
});
function majCoins() {
  Array.prototype.forEach.call(vP.querySelectorAll(".coin"), function (b, i) { b.style.left = PH.Q[i][0] * 100 + "%"; b.style.top = PH.Q[i][1] * 100 + "%"; });
  el("fgOmbre").setAttribute("d", "M0 0H100V100H0z" + PH.Q.map(function (q, i) { return (i ? "L" : "M") + q[0] * 100 + " " + q[1] * 100; }).join("") + "z");
}
/* cherche la feuille : la plus grande tache claire de la photo */
function trouverFeuille(c) {
  var w = 160, h = Math.max(20, Math.round(160 * c.height / c.width)), m = document.createElement("canvas"), x, D, n = w * h, G = new Uint8Array(n), hi = [], i, k, tot = 0, s = 0, sb = 0, wb = 0, best = 0, seuil = 128, v, vu = new Uint8Array(n), pile, q, T, gros = null, ex, aire;
  m.width = w; m.height = h; x = m.getContext("2d"); x.drawImage(c, 0, 0, w, h); D = x.getImageData(0, 0, w, h).data;
  for (i = 0; i < 256; i++) { hi[i] = 0; } for (i = 0; i < n; i++) { G[i] = Math.min(D[i * 4], D[i * 4 + 1], D[i * 4 + 2]) * 0.6 + D[i * 4 + 1] * 0.4; hi[G[i]]++; tot += G[i]; }
  for (i = 0; i < 256; i++) { wb += hi[i]; if (!wb || wb == n) { continue; } sb += i * hi[i]; s = sb / wb - (tot - sb) / (n - wb); v = wb * (n - wb) * s * s; if (v > best) { best = v; seuil = i; } }
  for (i = 0; i < n; i++) {
    if (vu[i] || G[i] <= seuil) { continue; } pile = [i]; vu[i] = 1; T = [];
    while (pile.length) { q = pile.pop(); T.push(q); [q % w ? q - 1 : -1, q % w < w - 1 ? q + 1 : -1, q - w, q + w].forEach(function (k) { if (k >= 0 && k < n && !vu[k] && G[k] > seuil) { vu[k] = 1; pile.push(k); } }); }
    if (!gros || T.length > gros.length) { gros = T; }
  }
  if (!gros) { return null; } ex = [[1e9, 0], [-1e9, 0], [-1e9, 0], [1e9, 0]];
  gros.forEach(function (p) { var a = p % w, b = Math.floor(p / w); if (a + b < ex[0][0]) { ex[0] = [a + b, p]; } if (a - b > ex[1][0]) { ex[1] = [a - b, p]; } if (a + b > ex[2][0]) { ex[2] = [a + b, p]; } if (a - b < ex[3][0]) { ex[3] = [a - b, p]; } });
  q = ex.map(function (e) { return [(e[1] % w + 0.5) / w, (Math.floor(e[1] / w) + 0.5) / h]; }); aire = 0; for (k = 0; k < 4; k++) { aire += q[k][0] * q[(k + 1) % 4][1] - q[(k + 1) % 4][0] * q[k][1]; } aire = Math.abs(aire) / 2;
  return aire > 0.15 && aire < 0.97 && gros.length / n / aire > 0.6 ? q : null;
}
function montrerPhoto() {
  var c = el("fgCv"), s = PH.src, k = Math.min(1, Math.min(window.innerWidth - 90, 840) / s.width, Math.max(180, window.innerHeight * 0.94 - 285) / s.height);
  c.width = Math.round(s.width * k); c.height = Math.round(s.height * k); c.getContext("2d").drawImage(s, 0, 0, c.width, c.height);
  PH.Q = trouverFeuille(s) || [[0.03, 0.03], [0.97, 0.03], [0.97, 0.97], [0.03, 0.97]]; majCoins();
}
el("fgPhotoB").addEventListener("click", function () { if (FR.L.length >= FR.max) { mot("Le frigo est plein. Enlève une œuvre d'abord."); return; } el("fgFichier").value = ""; el("fgFichier").click(); });
el("fgFichier").addEventListener("change", function () {
  var f = el("fgFichier").files[0], u, im; if (!f) { return; } u = URL.createObjectURL(f); im = new Image();
  im.onload = function () {
    var k = Math.min(1, 2000 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
    PH.src = c; fermerBase("vGalerie"); el("fgPMsg").textContent = ""; ouvrir("fgPhoto"); montrerPhoto();
  };
  im.onerror = function () { URL.revokeObjectURL(u); mot("Cette image ne s'ouvre pas ici. Essaie une photo JPG ou PNG."); }; im.src = u;
});
el("fgTourne").addEventListener("click", function () { var s = PH.src, c = document.createElement("canvas"), x; c.width = s.height; c.height = s.width; x = c.getContext("2d"); x.translate(c.width, 0); x.rotate(Math.PI / 2); x.drawImage(s, 0, 0); PH.src = c; montrerPhoto(); });
el("fgClair").addEventListener("click", function () { PH.clair = !PH.clair; presse(el("fgClair"), PH.clair); });
el("fgAnnule").addEventListener("click", function () { fermer("fgPhoto"); });
/* transformation projective, du carré unité vers les quatre coins */
function redresser(s, Q) {
  var w = s.width, h = s.height, P = Q.map(function (q) { return [q[0] * (w - 1), q[1] * (h - 1)]; });
  function dist(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); }
  var ow = Math.max(dist(P[0], P[1]), dist(P[3], P[2])), oh = Math.max(dist(P[0], P[3]), dist(P[1], P[2])), k = Math.min(1, 1440 / Math.max(ow, oh)), W = Math.max(40, Math.round(ow * k)), Ht = Math.max(40, Math.round(oh * k));
  var d1x = P[1][0] - P[2][0], d2x = P[3][0] - P[2][0], d3x = P[0][0] - P[1][0] + P[2][0] - P[3][0], d1y = P[1][1] - P[2][1], d2y = P[3][1] - P[2][1], d3y = P[0][1] - P[1][1] + P[2][1] - P[3][1], den = d1x * d2y - d2x * d1y || 1e-6;
  var g = (d3x * d2y - d2x * d3y) / den, m = (d1x * d3y - d3x * d1y) / den, a = P[1][0] - P[0][0] + g * P[1][0], b = P[3][0] - P[0][0] + m * P[3][0], d = P[1][1] - P[0][1] + g * P[1][1], e = P[3][1] - P[0][1] + m * P[3][1];
  var S = s.getContext("2d").getImageData(0, 0, w, h).data, c = document.createElement("canvas"), x, O, R, i, j, u, v, z, sx, sy, x0, y0, fx, fy, n = 0, q, p; c.width = W; c.height = Ht; x = c.getContext("2d"); O = x.createImageData(W, Ht); R = O.data;
  for (j = 0; j < Ht; j++) { v = j / (Ht - 1); for (i = 0; i < W; i++) {
    u = i / (W - 1); z = g * u + m * v + 1; sx = Math.max(0, Math.min(w - 1.001, (a * u + b * v + P[0][0]) / z)); sy = Math.max(0, Math.min(h - 1.001, (d * u + e * v + P[0][1]) / z)); x0 = Math.floor(sx); y0 = Math.floor(sy); fx = sx - x0; fy = sy - y0; p = (y0 * w + x0) * 4;
    for (q = 0; q < 3; q++) { R[n + q] = (S[p + q] * (1 - fx) + S[p + 4 + q] * fx) * (1 - fy) + (S[p + w * 4 + q] * (1 - fx) + S[p + w * 4 + 4 + q] * fx) * fy; } R[n + 3] = 255; n += 4;
  } }
  if (PH.clair) { eclaircir(R, W, Ht); } x.putImageData(O, 0, 0); return c;
}
/* le papier redevient blanc : on estime la lumière sur les zones claires et peu colorées, puis on la divise */
function eclaircir(R, W, h) {
  var P = [], i, j, k, p, mx = 0, mn, lu, max = 0, M, s; 
  for (j = 4; j < h; j += Math.ceil(h / 60)) { for (i = 4; i < W; i += Math.ceil(W / 60)) { p = (j * W + i) * 4; mx = Math.max(R[p], R[p + 1], R[p + 2]); mn = Math.min(R[p], R[p + 1], R[p + 2]); P.push([i / W, j / h, R[p], R[p + 1], R[p + 2], mx, mx - mn]); } }
  lu = P.map(function (q) { return q[5]; }).sort(function (a, b) { return a - b; }); max = lu[Math.floor(lu.length * 0.95)];
  P = P.filter(function (q) { return q[5] > max * 0.68 && q[6] < q[5] * 0.24; }); if (P.length < 60) { return; }
  M = [2, 3, 4].map(function (c) { /* moindres carrés : valeur = a + bx + cy */
    var A = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], r, t, f, o; P.forEach(function (q) { var V = [1, q[0], q[1], q[c]]; for (r = 0; r < 3; r++) { for (t = 0; t < 4; t++) { A[r][t] += V[r] * V[t]; } } });
    for (r = 0; r < 3; r++) { for (o = 0; o < 3; o++) { if (o != r) { f = A[o][r] / (A[r][r] || 1e-6); for (t = 0; t < 4; t++) { A[o][t] -= f * A[r][t]; } } } } return [A[0][3] / A[0][0], A[1][3] / A[1][1], A[2][3] / A[2][2]];
  });
  for (j = 0; j < h; j++) { for (i = 0; i < W; i++) { p = (j * W + i) * 4; for (k = 0; k < 3; k++) { s = M[k][0] + M[k][1] * i / W + M[k][2] * j / h; R[p + k] = Math.min(255, R[p + k] * Math.max(0.95, Math.min(2.4, 252 / Math.max(40, s)))); } } }
}
el("fgOk").addEventListener("click", function () {
  el("fgPMsg").textContent = "Un instant…";
  setTimeout(function () {
    var c, m; try { c = redresser(PH.src, PH.Q); } catch (e) { el("fgPMsg").textContent = "Cette photo n'a pas pu être redressée. Essaies-en une autre."; return; }
    m = accrocher({ nom: "Sans titre", artiste: "", intention: "", papier: "#ffffff", img: c.toDataURL("image/jpeg", 0.94), r: c.height / c.width, photo: true });
    if (m) { el("fgPMsg").textContent = m; return; } PH.src = null; fermer("fgPhoto"); mot("Accroché! Touche le dessin pour lui donner un titre.");
  }, 40);
});
})();

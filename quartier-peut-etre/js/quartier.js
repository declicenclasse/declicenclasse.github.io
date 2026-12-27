/* QUARTIER PEUT-ÊTRE, les données et les probabilités de la 1re à la 6e année. Outil conçu par M. Rodrigue Oligny, EAO */
var NB = String.fromCharCode(160), CALME = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
function el(id) { return document.getElementById(id); }
function choisir(l) { return l[Math.floor(Math.random() * l.length)]; }
function hasard(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function melanger(l) { var r = l.slice(), i, j, t; for (i = r.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
function entre(v, a, b) { return Math.max(a, Math.min(b, v)); }
function somme(l, f) { var s = 0; l.forEach(function (x) { s += f ? f(x) : x; }); return s; }
function chaque(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
var CLE = "quartier.peut.etre.v1", MEM = (function () { try { return JSON.parse(window.localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } })();
function garder() { try { window.localStorage.setItem(CLE, JSON.stringify(MEM)); } catch (e) { return; } }
/* fabrique : h("div.classe", { on: fonction, st: "style", html: "brut" }, enfants) */
function h(t, o, k) {
  var m = t.split("."), e = document.createElement(m[0] || "div"), a;
  if (o && (typeof o == "string" || o.nodeType || Array.isArray(o))) { k = o; o = null; }
  if (m.length > 1) { e.className = m.slice(1).join(" "); }
  if (m[0] == "button") { e.type = "button"; }
  for (a in (o || {})) {
    if (a == "on") { e.addEventListener("click", o[a]); } else if (a == "html") { e.innerHTML = o[a]; } else if (a == "st") { e.style.cssText = o[a]; } else if (o[a] === true) { e.setAttribute(a, ""); } else if (o[a] !== false && o[a] !== null && o[a] !== undefined) { e.setAttribute(a, o[a]); }
  }
  (Array.isArray(k) ? k : (k === undefined || k === null ? [] : [k])).forEach(function (c) { if (c === null || c === undefined || c === false) { return; } e.appendChild(c.nodeType ? c : document.createTextNode(String(c))); });
  return e;
}
function bt(txt, cls, fn, plus) { var o = plus || {}; o.on = fn; return h("button" + (cls ? "." + cls : ""), o, txt); }
function des(svg, cls, st) { return h("span.des" + (cls ? "." + cls : ""), { html: svg, st: st || "", "aria-hidden": "true" }); }
/* remplace le contenu d'une zone sans perdre le focus du clavier */
function rendre(z, l) {
  var a = document.activeElement, q = "button,input,a", i = -1, f;
  if (a && z.contains(a)) { i = Array.prototype.indexOf.call(z.querySelectorAll(q), a); }
  z.textContent = ""; (Array.isArray(l) ? l : [l]).forEach(function (c) { if (c) { z.appendChild(c); } });
  if (i >= 0) { f = z.querySelectorAll(q); if (f.length) { f[Math.min(i, f.length - 1)].focus({ preventScroll: true }); } }
}
function nombre(x) { return String(Math.round(x * 100) / 100).replace(".", ","); }
function plur(n, s, p) { return n + NB + (n >= 2 ? (p || s + "s") : s); }
/* ---------- sons courts, fabriqués sur place ---------- */
var SON = { ac: null, oui: MEM.son !== false };
function note(f, t, d, v, type) { var a = SON.ac, o = a.createOscillator(), g = a.createGain(), q = a.currentTime + t; o.type = type || "sine"; o.frequency.value = f; g.gain.setValueAtTime(0.0001, q); g.gain.exponentialRampToValueAtTime(v, q + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, q + d); o.connect(g); g.connect(a.destination); o.start(q); o.stop(q + d + 0.02); }
function bruit(n) {
  if (!SON.oui) { return; }
  try {
    if (!SON.ac) { SON.ac = new (window.AudioContext || window.webkitAudioContext)(); }
    if (SON.ac.state == "suspended") { SON.ac.resume(); }
    if (n == "sou") { note(2093, 0, 0.18, 0.05, "triangle"); note(3136, 0.05, 0.3, 0.045, "triangle"); }
    if (n == "bon") { note(659, 0, 0.2, 0.06); note(880, 0.1, 0.22, 0.06); note(1319, 0.2, 0.45, 0.055); }
    if (n == "non") { note(247, 0, 0.18, 0.06, "triangle"); note(208, 0.13, 0.3, 0.06, "triangle"); }
    if (n == "pas") { note(520, 0, 0.07, 0.03, "triangle"); }
    if (n == "porte") { note(1568, 0, 0.5, 0.04, "triangle"); note(1175, 0.16, 0.7, 0.04, "triangle"); }
  } catch (e) { return; }
}
var minAvis = null;
function dire(t) { var a = el("avis"); a.textContent = t; a.className = "vu"; clearTimeout(minAvis); minAvis = setTimeout(function () { a.className = ""; }, 5200); }
/* ---------- couleurs ---------- */
function teinte(c, k) { var r = [1, 3, 5].map(function (i) { var v = parseInt(c.substr(i, 2), 16); v = k > 0 ? v + (255 - v) * k : v * (1 + k); v = Math.round(entre(v, 0, 255)).toString(16); return v.length < 2 ? "0" + v : v; }); return "#" + r.join(""); }
/* ---------- petites fabriques de dessin ---------- */
function R(x, y, w, k, f, r) { return "<rect x='" + x + "' y='" + y + "' width='" + w + "' height='" + k + "' fill='" + f + "'" + (r ? " rx='" + r + "'" : "") + "/>"; }
function C(x, y, r, f) { return "<circle cx='" + x + "' cy='" + y + "' r='" + r + "' fill='" + f + "'/>"; }
function P(d, f, s, w) { return "<path d='" + d + "' fill='" + (f || "none") + "'" + (s ? " stroke='" + s + "' stroke-width='" + (w || 3) + "' stroke-linecap='round' stroke-linejoin='round'" : "") + "/>"; }
function T(x, y, t, taille, f, plus) { return "<text x='" + x + "' y='" + y + "' font-size='" + taille + "' fill='" + f + "' text-anchor='middle' " + (plus || "font-family='Lexend,sans-serif' font-weight='700'") + ">" + t + "</text>"; }
function svg(vb, c) { return "<svg viewBox='" + vb + "' aria-hidden='true' focusable='false'>" + c + "</svg>"; }
var ENCRE = "#17324d";
/* ---------- personnages ---------- */
function persoDessin(p, hum) {
  var t = p.t, o = teinte(t, -0.14), c = p.c, v = p.v, d = "", m = hum === undefined ? 1 : hum;
  if (p.s == "long") { d += P("M26 58 C22 22 42 10 60 10 C80 10 99 22 94 58 C94 78 98 92 92 104 L28 104 C22 92 26 78 26 58Z", c); }
  if (p.s == "afro") { d += C(60, 40, 38, c) + C(30, 52, 16, c) + C(90, 52, 16, c); }
  if (p.s == "tresses") { d += P("M34 40 C24 60 22 84 26 108", "", c, 13) + P("M86 40 C96 60 98 84 94 108", "", c, 13); }
  if (p.s == "chignon") { d += C(60, 11, 13, c); }
  d += P("M10 134 C10 104 34 94 60 94 C86 94 110 104 110 134Z", v) + P("M46 92 Q60 108 74 92 L74 100 Q60 114 46 100Z", teinte(v, 0.5));
  d += R(50, 76, 20, 24, o, 9) + C(31, 57, 6, o) + C(89, 57, 6, o) + R(32, 22, 56, 66, t, 28);
  if (p.s == "court" || p.s == "chignon" || p.s == "tresses") { d += P("M30 52 C26 20 46 12 61 12 C82 12 95 24 90 52 C87 42 82 36 77 33 C64 40 48 39 40 34 C35 39 32 45 30 52Z", c); }
  if (p.s == "long") { d += P("M30 54 C28 24 46 14 60 14 C78 14 93 24 90 54 C86 40 74 32 62 28 C52 38 38 40 30 54Z", c); }
  if (p.s == "afro") { d += P("M32 46 C34 30 46 25 60 25 C74 25 86 30 88 46 C80 38 70 35 60 35 C50 35 40 38 32 46Z", c); }
  if (p.s == "pic") { d += P("M30 50 L33 24 L42 30 L47 14 L58 25 L66 11 L74 26 L86 20 L90 50 C84 40 76 36 60 36 C44 36 36 40 30 50Z", c); }
  if (p.s == "voile") { d += P("M60 8 C28 8 22 38 25 66 C27 90 34 104 60 106 C86 104 93 90 95 66 C98 38 92 8 60 8Z M60 27 C78 27 84 42 83 58 C82 76 72 87 60 87 C48 87 38 76 37 58 C36 42 42 27 60 27Z", c).replace("<path", "<path fill-rule='evenodd'"); }
  if (p.s == "tuque") { d += P("M29 44 C29 16 44 9 60 9 C76 9 91 16 91 44Z", c) + R(25, 38, 70, 13, teinte(c, 0.35), 6) + C(60, 8, 7, teinte(c, 0.35)); }
  if (p.s == "chauve") { d += P("M31 56 C27 44 30 36 34 34 C33 44 34 50 34 58Z", c) + P("M89 56 C93 44 90 36 86 34 C87 44 86 50 86 58Z", c); }
  d += "<ellipse cx='48' cy='57' rx='3.2' ry='4.2' fill='#1d2b3a'/><ellipse cx='72' cy='57' rx='3.2' ry='4.2' fill='#1d2b3a'/>";
  d += "<g opacity='.28'>" + C(42, 68, 5, "#e0524d") + C(78, 68, 5, "#e0524d") + "</g>";
  if (p.l) { d += "<g fill='none' stroke='#1d2b3a' stroke-width='2.4'><circle cx='48' cy='57' r='10'/><circle cx='72' cy='57' r='10'/><path d='M58 56h4'/></g>"; }
  if (p.m) { d += P("M46 70 Q53 65 60 69 Q67 65 74 70 Q67 74 60 72 Q53 74 46 70Z", c); }
  d += m >= 2 ? P("M48 71 Q60 87 72 71Z", "#7c2230") + P("M51 72.5 H69 L68 75 H52Z", "#fff") : (m == 1 ? P("M50 73 Q60 80 70 73", "", "#5c2a2a", 2.8) : (m == 0 ? P("M52 76 H68", "", "#5c2a2a", 2.8) : P("M51 79 Q60 71 69 79", "", "#5c2a2a", 2.8) + P("M42 50 L52 46 M78 50 L68 46", "", "#1d2b3a", 2.2)));
  return svg("0 0 120 134", d);
}
var GENS = {
  theo: { n: "Théo", t: "#f1c6a4", c: "#6b3f22", s: "court", v: "#e9b43a" }, maika: { n: "Maïka", t: "#b97a4f", c: "#241812", s: "tresses", v: "#2f9d77" }, troupe: { n: "Jade", t: "#e8b48e", c: "#a8452e", s: "chignon", v: "#8a5bb0", l: 1 },
  karim: { n: "Karim", t: "#c98f63", c: "#20160f", s: "pic", v: "#3f7fc4" }, odette: { n: "Odette", t: "#f3cdb0", c: "#d5d9e0", s: "chignon", v: "#d9607a", l: 1 }, amina: { n: "Amina", t: "#a86b43", c: "#2c8f99", s: "voile", v: "#1f6f78" },
  gaston: { n: "Gaston", t: "#efc0a0", c: "#8b8f98", s: "chauve", v: "#4d7a4a", m: 1 }, zoe: { n: "Zoé", t: "#f4d0b4", c: "#e0a83c", s: "long", v: "#e9705f" }, samuel: { n: "Samuel", t: "#7d4a2c", c: "#17100c", s: "afro", v: "#f2b632" },
  lena: { n: "Léna", t: "#8b5636", c: "#17100c", s: "afro", v: "#c2558f" }, victor: { n: "Victor", t: "#f0c3a0", c: "#c0432f", s: "tuque", v: "#35629c" }, rosalie: { n: "Rosalie", t: "#eebf9c", c: "#7a3b22", s: "long", v: "#d9607a" }, ludovic: { n: "Ludovic", t: "#8f5a38", c: "#1c130d", s: "court", v: "#2f8f6b", l: 1 }, wen: { n: "Wen", t: "#f0cda6", c: "#1c1c22", s: "long", v: "#35a9a5" }
};
function gens(id, hum) { return perso(GENS[id], hum); }
/* ---------- objets, boîte de 64 ---------- */
var OBJ = {
  pomme: P("M32 20 C22 12 8 20 10 36 C12 52 24 60 32 55 C40 60 52 52 54 36 C56 20 42 12 32 20Z", "#e14b43") + P("M32 20 C32 12 35 8 39 6", "", "#6b4a2b", 3.4) + P("M35 14 C40 7 49 8 52 10 C49 17 40 19 35 14Z", "#58a64a"),
  banane: P("M10 18 C14 42 34 56 56 46 C58 44 57 41 54 41 C38 44 24 34 18 15 C16 11 9 12 10 18Z", "#f5cb3c") + P("M54 41 L58 39 L58 46 L55 47Z", "#7a5b2a"),
  carotte: P("M44 20 C52 28 24 58 9 57 C8 42 36 12 44 20Z", "#f08a2c") + P("M44 20 C44 10 50 5 54 5 M44 20 C52 18 58 12 59 9 M44 20 C54 22 58 22 61 19", "", "#4c9d48", 4),
  patate: P("M12 38 C8 22 24 10 40 14 C56 18 58 38 48 48 C36 58 16 54 12 38Z", "#c89a5e") + C(26, 30, 2.4, "#9a6f3a") + C(40, 26, 2.4, "#9a6f3a") + C(36, 42, 2.4, "#9a6f3a"),
  pain: P("M8 30 C6 16 20 12 32 12 C44 12 58 16 56 30 C55 34 52 35 52 36 V54 H12 V36 C12 35 9 34 8 30Z", "#d79a4e") + P("M14 29 C13 20 22 17 32 17 C42 17 51 20 50 29 C49 32 47 33 47 35 V50 H17 V35 C17 33 15 32 14 29Z", "#f6dba9"),
  lait: P("M18 22 L26 10 H42 L46 22 V58 H18Z", "#ffffff", "#8fb6d6", 2.5) + R(18, 32, 28, 14, "#3f8fd0") + P("M18 22 H46", "", "#8fb6d6", 2.5),
  fromage: P("M6 40 L46 16 C54 18 58 26 58 34 V52 H6Z", "#f6c945") + P("M6 40 H58", "", "#d9a51f", 2.6) + C(22, 47, 4, "#d9a51f") + C(42, 32, 4, "#d9a51f") + C(46, 48, 3, "#d9a51f"),
  yogourt: P("M12 18 H52 L47 56 H17Z", "#ffffff", "#c9a3c4", 2.4) + R(9, 12, 46, 8, "#d9607a", 4) + C(32, 38, 9, "#d9607a"),
  jus: R(18, 14, 28, 44, "#f59a34", 5) + R(18, 26, 28, 18, "#ffe3b8") + C(32, 35, 6, "#f59a34") + P("M36 14 L42 4 H49", "", "#4a6a86", 3.4),
  soda: R(19, 10, 26, 48, "#cf3f4b", 7) + R(19, 24, 26, 18, "#ffffff") + C(27, 33, 3, "#cf3f4b") + C(36, 30, 2.4, "#cf3f4b") + C(37, 38, 2, "#cf3f4b") + R(23, 7, 18, 5, "#aeb9c4", 2),
  chips: P("M14 8 L20 12 L26 8 L32 12 L38 8 L44 12 L50 8 L52 56 L46 52 L40 56 L32 52 L25 56 L18 52 L12 56Z", "#f2b632") + "<ellipse cx='32' cy='34' rx='13' ry='10' fill='#fff1c9'/>" + P("M24 34 Q32 26 40 34", "", "#d98d1f", 3),
  riz: P("M16 14 C20 18 44 18 48 14 L54 50 C50 60 14 60 10 50Z", "#efe5cf", "#bfa877", 2.4) + R(20, 28, 24, 18, "#3f8f6b", 3) + P("M16 14 L20 6 H44 L48 14", "#dccba4"),
  biscuit: C(32, 33, 23, "#cf9552") + C(24, 26, 3.6, "#5a3820") + C(39, 28, 3.2, "#5a3820") + C(33, 41, 3.8, "#5a3820") + C(21, 40, 2.8, "#5a3820") + C(45, 40, 2.8, "#5a3820"),
  muffin: P("M12 32 C4 20 20 8 32 9 C44 8 60 20 52 32Z", "#a8643a") + P("M14 34 H50 L45 57 H19Z", "#f0b8c2") + P("M23 35 L25 56 M32 35 V56 M41 35 L39 56", "", "#d98a99", 2.4) + C(26, 20, 2.6, "#5a3074") + C(38, 23, 2.6, "#5a3074"),
  savon: P("M20 26 C14 32 14 38 14 42 V56 H50 V42 C50 38 50 32 44 26Z", "#54a8d8") + R(24, 12, 16, 14, "#ffffff") + P("M24 14 H40 L44 8 H28Z", "#e9705f") + R(20, 38, 24, 11, "#ffffff", 3),
  crayons: P("M16 58 V22 L21 10 L26 22 V58Z", "#e9705f") + P("M27 58 V18 L32 6 L37 18 V58Z", "#f2b632") + P("M38 58 V22 L43 10 L48 22 V58Z", "#3f8f6b"),
  assiette: C(32, 34, 25, "#dfe8f0") + C(32, 34, 16, "#ffffff") + P("M6 34 A26 26 0 0 0 58 34", "", "#b9c9d6", 2),
  serviette: P("M8 16 L44 10 L56 46 L20 54Z", "#8fd0c8") + P("M8 16 L44 10 L38 30Z", "#5fb3aa"),
  ballon: "<ellipse cx='32' cy='25' rx='18' ry='21' fill='#d9607a'/>" + P("M28 46 H36 L32 42Z", "#b04560") + P("M32 46 C26 52 38 54 32 62", "", "#8a9aa8", 2.2) + "<ellipse cx='26' cy='17' rx='4' ry='6' fill='#ffffff' opacity='.5'/>",
  coussin: P("M10 14 C24 18 40 18 54 14 C50 26 50 38 54 50 C40 46 24 46 10 50 C14 38 14 26 10 14Z", "#8a5bb0") + P("M20 32 H44 M32 22 V42", "", "#c9a9e2", 3),
  plante: P("M32 40 C32 26 22 16 12 16 C12 30 20 38 32 40 C32 22 42 10 54 10 C54 28 44 38 32 40Z", "#4ca35c") + P("M18 40 H46 L42 58 H22Z", "#d97a4a"),
  livre: P("M8 14 C16 10 26 11 32 16 C38 11 48 10 56 14 V52 C48 48 38 49 32 54 C26 49 16 48 8 52Z", "#ffffff", "#3f7fc4", 3) + P("M32 16 V54 M14 22 C19 20 24 21 27 23 M14 31 C19 29 24 30 27 32 M50 22 C45 20 40 21 37 23 M50 31 C45 29 40 30 37 32", "", "#9dbbe0", 2.6),
  affiche: R(12, 6, 40, 52, "#ffffff") + R(16, 10, 32, 30, "#9ed3f0") + P("M16 40 L28 24 L36 34 L42 28 L48 36 V40Z", "#3f8f6b") + C(40, 18, 4, "#f7cf3f") + P("M18 47 H46 M18 52 H36", "", "#b9c7d3", 3),
  velo: "<g fill='none' stroke='#17324d' stroke-width='4'><circle cx='15' cy='43' r='11'/><circle cx='49' cy='43' r='11'/></g>" + P("M15 43 L25 24 H42 L49 43 M25 24 L32 43 L42 24 M32 43 H15 M42 24 L39 14 H47 M20 20 H29", "", "#e9705f", 4),
  console: R(6, 20, 52, 28, "#3f7fc4", 13) + P("M20 27 V41 M13 34 H27", "", "#ffffff", 4) + C(44, 30, 3.4, "#f7cf3f") + C(50, 37, 3.4, "#e9705f") + C(40, 39, 3.4, "#8fd0c8"),
  souffleuse: P("M8 50 H40 V36 C40 30 34 28 28 28 H16 L8 40Z", "#e14b43") + P("M24 28 L30 12 L42 8", "", "#e14b43", 6) + P("M40 42 L58 24", "", "#17324d", 4) + C(32, 52, 7, "#17324d") + C(14, 53, 4, "#17324d"),
  guitare: P("M36 28 L52 10", "", "#7a5230", 6) + P("M20 26 C28 20 38 28 38 34 C44 40 38 48 34 50 C28 60 8 58 8 44 C8 36 16 36 16 32 C16 29 18 27 20 26Z", "#e2953d") + C(24, 42, 5.5, "#5a3820") + P("M49 8 L56 14", "", "#5a3820", 6),
  cadeau: R(10, 26, 44, 32, "#e9705f", 3) + R(7, 18, 50, 11, "#f08d7f", 3) + R(28, 18, 8, 40, "#fff1c9") + P("M32 18 C22 4 12 10 20 17Z M32 18 C42 4 52 10 44 17Z", "#f2b632"),
  outil: P("M14 58 L36 32", "", "#e9705f", 9) + P("M34 34 C26 22 34 8 48 10 L42 18 L48 24 L56 18 C58 32 46 40 34 34Z", "#9fb0bf"),
  telephone: R(18, 5, 28, 54, "#17324d", 6) + R(21, 11, 22, 38, "#bfe3f5", 2) + C(32, 54, 2.4, "#bfe3f5"),
  billet: P("M6 20 H58 V28 A5 5 0 0 0 58 38 V46 H6 V38 A5 5 0 0 0 6 28Z", "#f2b632") + P("M42 22 V44", "", "#ffffff", 2.4) + P("M24 25 L27 31 L33 32 L28 36 L29 42 L24 39 L19 42 L20 36 L15 32 L21 31Z", "#ffffff"),
  coeur: P("M32 56 C4 38 6 12 22 12 C28 12 32 18 32 21 C32 18 36 12 42 12 C58 12 60 38 32 56Z", "#e14b63"),
  tirelire: P("M10 36 C10 22 22 16 34 16 C38 16 41 17 44 18 L52 13 L51 23 C54 26 56 30 57 32 H61 V42 H56 C54 46 51 48 48 50 V57 H40 V52 H26 V57 H18 V49 C13 46 10 41 10 36Z", "#f09db0") + C(46, 30, 2.6, "#17324d") + P("M26 23 H36", "", "#b04560", 3.4) + P("M10 34 C4 34 4 28 8 27", "", "#f09db0", 3.4),
  parapluie: P("M32 8 C16 8 6 20 6 34 C10 30 15 30 19 34 C23 30 28 30 32 34 C36 30 41 30 45 34 C49 30 54 30 58 34 C58 20 48 8 32 8Z", "#3f7fc4") + P("M32 34 V52 C32 59 22 59 22 52", "", "#17324d", 3.6),
  maison: P("M8 32 L32 11 L56 32", "", "#c9503f", 7) + P("M14 32 L32 17 L50 32 V56 H14Z", "#fbe3c2") + R(27, 38, 11, 18, "#8a5bb0", 1),
  souliers: P("M6 40 V28 C12 32 18 30 20 26 L36 36 C44 38 56 40 58 48 V52 H6Z", "#7a5230") + R(6, 50, 52, 6, "#e9dcc6", 2) + P("M24 30 L28 26 M30 34 L34 30", "", "#ffffff", 2.6),
  frigo: R(16, 5, 32, 54, "#dbe7ef", 5) + P("M16 24 H48", "", "#9fb6c6", 2.6) + P("M42 13 V19 M42 30 V40", "", "#6d8597", 3.4),
  chapeau: P("M8 48 C8 40 56 40 56 48 C56 54 8 54 8 48Z", "#17324d") + P("M18 46 V14 H46 V46Z", "#17324d") + R(18, 34, 28, 8, "#e9705f"),
  pinceau: P("M40 24 L56 6", "", "#c98a4b", 6) + P("M8 56 C10 40 22 28 34 26 L40 32 C38 46 22 56 8 56Z", "#3f7fc4") + P("M33 26 L40 33", "", "#9fb0bf", 7),
  gateau: R(10, 34, 44, 22, "#f6dba9", 3) + P("M10 36 C10 26 54 26 54 36 C50 42 46 36 42 40 C38 44 34 36 30 40 C26 44 20 38 10 40Z", "#d9607a") + P("M32 27 V14", "", "#3f7fc4", 4) + C(32, 10, 3.4, "#f2b632"),
  plage: C(46, 16, 8, "#f7cf3f") + P("M4 44 Q14 36 24 44 T44 44 T62 44 V58 H4Z", "#54a8d8") + P("M4 52 Q14 46 24 52 T44 52 T62 52", "", "#ffffff", 2.6),
  bois: R(6, 34, 46, 14, "#a8703f", 7) + C(52, 41, 7, "#e6bf8b") + C(52, 41, 3, "#a8703f") + R(12, 18, 40, 14, "#b9804a", 7) + C(52, 25, 7, "#e6bf8b") + C(52, 25, 3, "#a8703f"),
  ble: P("M32 60 V22", "", "#b98a2a", 3.4) + ["M32 24 C22 22 20 14 22 8 C31 10 34 17 32 24Z", "M32 24 C42 22 44 14 42 8 C33 10 30 17 32 24Z", "M32 38 C21 37 18 29 19 23 C29 24 33 31 32 38Z", "M32 38 C43 37 46 29 45 23 C35 24 31 31 32 38Z", "M32 51 C21 50 18 42 19 37 C29 38 33 44 32 51Z", "M32 51 C43 50 46 42 45 37 C35 38 31 44 32 51Z"].map(function (d) { return P(d, "#ecbb3c"); }).join(""),
  poisson: P("M6 33 C16 16 38 16 46 32 L59 20 C57 28 57 38 59 46 L46 35 C38 50 16 50 6 33Z", "#4d9fce") + C(18, 30, 3, "#17324d") + P("M28 24 C33 30 33 37 28 43", "", "#ffffff", 2.6),
  marteau: P("M30 26 L14 56", "", "#b9804a", 8) + P("M18 12 L42 10 L52 20 L48 28 L38 24 L22 28Z", "#6d8597"),
  neige: C(32, 34, 24, "#e6f3fb") + P("M14 40 A20 20 0 0 0 40 56", "", "#b5d3e6", 4),
  bateau: P("M8 42 H56 L48 56 H16Z", "#c9503f") + P("M30 38 V8 L10 38Z", "#ffffff", "#c4d3de", 1.6) + P("M34 38 V14 L52 38Z", "#8fd0c8")
};
function obj(n) { return svg("0 0 64 64", OBJ[n] || OBJ.cadeau); }

/* ---------- habitants tirés au hasard ---------- */
var TEINTS = ["#f4d0b4", "#f1c6a4", "#e8b48e", "#c98f63", "#a86b43", "#8b5636", "#7d4a2c"], CHEV = ["#241812", "#6b3f22", "#a8452e", "#e0a83c", "#17100c", "#7a3b22"], HABITS = ["#e9705f", "#3f7fc4", "#2f9d77", "#f2b632", "#8a5bb0", "#35a9a5", "#d9607a", "#4d7a4a"];
function visage(age) { var v = age > 60; return { t: choisir(TEINTS), c: v ? choisir(["#d5d9e0", "#b9bfc8", "#8b8f98"]) : choisir(CHEV), s: v ? choisir(["chignon", "chauve", "court", "long"]) : choisir(["court", "long", "afro", "pic", "tresses", "voile", "chignon", "tuque"]), v: choisir(HABITS), l: Math.random() < (v ? 0.6 : 0.3) ? 1 : 0 }; }
GENS.mme = { n: "Madame Peut-Être", t: "#c98f63", c: "#6a2c91", s: "voile", v: "#c02f6b", l: 0 };
/* ---------- objets du quartier ---------- */
OBJ.patin = P("M14 8 H32 V30 L50 36 C56 38 57 44 56 48 H12Z", "#ffffff", "#7d93a5", 2.6) + P("M8 56 H58 M18 48 V56 M48 48 V56", "", "#5b7284", 4) + P("M22 16 H32 M22 23 H32", "", "#d9607a", 3);
OBJ.jardin = R(6, 42, 52, 14, "#9a6a3f", 3) + ["#e9705f", "#f2b632", "#d9607a"].map(function (c, i) { var x = 16 + i * 16; return P("M" + x + " 44 V24", "", "#4ca35c", 4) + C(x, 19, 8, c) + C(x, 19, 3, "#fff3c4"); }).join("");
OBJ.musique = P("M24 48 V14 L52 8 V42", "", "#17324d", 5) + P("M24 24 L52 18", "", "#17324d", 5) + "<ellipse cx='17' cy='49' rx='9' ry='7' fill='#17324d'/><ellipse cx='45' cy='43' rx='9' ry='7' fill='#17324d'/>";
OBJ.repas = C(32, 34, 21, "#ffffff") + "<circle cx='32' cy='34' r='21' fill='none' stroke='#c4d3de' stroke-width='3'/>" + C(32, 34, 13, "#f2b632") + C(28, 31, 4, "#e14b43") + C(37, 37, 4, "#4ca35c") + P("M5 14 V54 M59 14 V54", "", "#7d93a5", 4);
OBJ.caisse = P("M6 40 L14 22 H44 L58 40Z", "#e9705f") + R(6, 38, 52, 9, "#c9503f", 2) + C(17, 50, 8, "#17324d") + C(47, 50, 8, "#17324d") + C(17, 50, 3, "#fff") + C(47, 50, 3, "#fff") + C(30, 17, 7, "#f1c6a4");
OBJ.etoiles = C(32, 32, 27, "#27305e") + P("M22 16 L25 23 L32 24 L27 29 L28 36 L22 32 L16 36 L17 29 L12 24 L19 23Z", "#fbe08a") + C(44, 22, 2.6, "#fff") + C(40, 42, 3, "#fbe08a") + C(28, 48, 2, "#fff") + C(50, 36, 2, "#fff");
OBJ.sandwich = P("M8 26 C8 12 56 12 56 26Z", "#d79a4e") + P("M6 28 Q14 36 22 29 T38 29 T58 28 V34 H6Z", "#58a64a") + R(8, 33, 48, 6, "#e14b43") + R(8, 39, 48, 5, "#f6c945") + P("M8 45 H56 C56 54 50 54 46 54 H18 C12 54 8 54 8 45Z", "#d79a4e");
OBJ.soupe = P("M8 32 H56 C56 48 46 56 32 56 C18 56 8 48 8 32Z", "#3f7fc4") + "<ellipse cx='32' cy='32' rx='24' ry='7' fill='#f08a2c'/>" + P("M22 20 q-5 -6 0 -12 M34 20 q-5 -6 0 -12 M46 20 q-5 -6 0 -12", "", "#b9c7d3", 3.4);
OBJ.salade = P("M8 34 H56 C56 48 46 56 32 56 C18 56 8 48 8 34Z", "#b9804a") + C(20, 28, 10, "#58a64a") + C(34, 23, 12, "#4ca35c") + C(46, 29, 9, "#7cc26a") + C(27, 29, 4.5, "#e14b43") + C(42, 25, 4, "#e14b43");
OBJ.crepe = "<ellipse cx='32' cy='46' rx='26' ry='8' fill='#e2b15c'/><ellipse cx='32' cy='39' rx='25' ry='8' fill='#f0c878'/><ellipse cx='32' cy='32' rx='24' ry='8' fill='#e2b15c'/><ellipse cx='32' cy='26' rx='23' ry='8' fill='#f6d891'/>" + P("M20 24 Q32 16 46 25 Q44 36 38 28 Q30 34 20 24Z", "#8a3b1e") + C(32, 19, 5, "#e14b43");
function objJour(t, c) { return R(8, 12, 48, 44, "#ffffff", 5) + R(8, 12, 48, 14, c, 5) + T(32, 48, t, 19, "#17324d") + P("M20 7 V16 M44 7 V16", "", "#17324d", 4); }
["lun.", "mar.", "mer.", "jeu.", "ven."].forEach(function (j, i) { OBJ["j" + i] = objJour(j.slice(0, 2), HABITS[i]); });
function rond(c, n) { OBJ[n] = C(32, 32, 25, c) + "<circle cx='32' cy='32' r='25' fill='none' stroke='#00000022' stroke-width='3'/>"; }
rond("#d9403a", "rrouge"); rond("#3f7fc4", "rbleu"); rond("#f2b632", "rjaune"); rond("#4ca35c", "rvert");
var COULEURS = { rouge: "#d9403a", bleu: "#3f7fc4", jaune: "#f2b632", vert: "#4ca35c" }, NCOUL = ["rouge", "bleu", "jaune", "vert"];
/* ---------- fractions ---------- */
function pgcd(a, b) { return b ? pgcd(b, a % b) : a; }
function frac(n, d) { return h("span.frac", { role: "img", "aria-label": n + " sur " + d }, [h("i", String(n)), h("i", String(d))]); }
function pct(x) { return nombre(Math.round(x * 1000) / 10) + NB + "%"; }

/* ---------- illustrations : objets Fluent Emoji (Microsoft, MIT) et personnages Avataaars (Pablo Stanley) ---------- */
"patin jardin velo musique repas caisse etoiles sandwich soupe salade crepe biscuit ballon gateau maison plante livre affiche pinceau coeur crayons poisson parapluie pomme nuit cheval roue tente de boule loupe carnet trophee balance journal puzzle".split(" ").forEach(function (n) { OBJ[n] = "<image href='img/" + n + ".svg' x='2' y='2' width='60' height='60'/>"; });
var AV = {}, COIFFES = { court: ["shortWaved", "shortFlat", "shortRound", "theCaesarAndSidePart"], long: ["straight01", "straight02", "longButNotTooLong", "miaWallace"], afro: ["fro"], pic: ["shortCurly", "shaggy"], tresses: ["dreads", "curvy", "curly"], chignon: ["bun"], voile: ["hijab"], tuque: ["winterHat02", "winterHat03", "winterHat04"], chauve: ["sides"] }, HABITA = ["hoodie", "shirtCrewNeck", "collarAndSweater", "shirtScoopNeck", "shirtVNeck", "blazerAndSweater"];
function graine(t) { var n = 7, i; for (i = 0; i < t.length; i++) { n = (n * 31 + t.charCodeAt(i)) % 99991; } return n; }
function perso(p, hum) {
  var m = hum === undefined ? 1 : hum, k = [p.t, p.c, p.s, p.v, p.l ? 1 : 0, p.m ? 1 : 0, m].join("|"), g = graine(p.t + p.c + p.s + p.v), o, sans = function (c) { return [c.replace("#", "")]; };
  if (!window.AVATAR) { return persoDessin(p, hum); }
  if (!AV[k]) {
    o = { style: ["default"], skinColor: sans(p.t), hairColor: sans(p.c), hatColor: sans(p.c), facialHairColor: sans(p.c), clothesColor: sans(p.v), accessoriesColor: ["2b2350"], top: [COIFFES[p.s][g % COIFFES[p.s].length]], topProbability: 100, clothing: [HABITA[g % HABITA.length]], accessories: [g % 2 ? "round" : "prescription02"], accessoriesProbability: p.l ? 100 : 0, facialHair: ["moustacheMagnum"], facialHairProbability: p.m ? 100 : 0, nose: ["default"],
      mouth: [m >= 2 ? "smile" : (m == 1 ? "twinkle" : (m === 0 ? "serious" : "sad"))], eyes: [m >= 2 ? (g % 3 ? "happy" : "default") : "default"], eyebrows: [m >= 2 ? "raisedExcitedNatural" : (m == 1 ? "defaultNatural" : (m === 0 ? "flatNatural" : "sadConcernedNatural"))] };
    AV[k] = window.AVATAR(o);
  }
  return svg("0 0 120 134", "<image href='" + AV[k] + "' x='-9' y='-4' width='138' height='138'/>");
}
/* bille avec reflet */
function bille(x, y, r, c) { return C(x, y, r, c) + "<path d='M" + (x - r * 0.72) + " " + (y + r * 0.36) + " A" + r * 0.82 + " " + r * 0.82 + " 0 0 0 " + (x + r * 0.76) + " " + (y + r * 0.22) + " A" + r * 1.1 + " " + r * 1.1 + " 0 0 1 " + (x - r * 0.72) + " " + (y + r * 0.36) + "Z' fill='#00000026'/><ellipse cx='" + (x - r * 0.3) + "' cy='" + (y - r * 0.42) + "' rx='" + r * 0.3 + "' ry='" + r * 0.19 + "' fill='#ffffff' opacity='.75' transform='rotate(-28 " + (x - r * 0.3) + " " + (y - r * 0.42) + ")'/>"; }
function rond(c, n) { OBJ[n] = bille(32, 32, 26, c); }
rond("#e0453f", "rrouge"); rond("#3f7fd4", "rbleu"); rond("#f5b62f", "rjaune"); rond("#42a862", "rvert");

/* ---------- LES ENQUÊTES ET LES DONNÉES DU QUARTIER ---------- */
/* a : âges, p : nombre d'habitants qui fréquentent ce lieu */
var LIEUX = [{ n: "L'aréna", ou: "à l'aréna", o: "patin", a: [8, 45], p: 40 }, { n: "L'école", ou: "à l'école", o: "livre", a: [5, 13], p: 90 }, { n: "Le marché", ou: "au marché", o: "pomme", a: [19, 70], p: 130 }, { n: "La résidence des aînés", ou: "à la résidence des aînés", o: "maison", a: [66, 94], p: 60 }, { n: "Le parc", ou: "au parc", o: "plante", a: [4, 60], p: 80 }];
/* choix : nom, dessin, couleur, ce que la personne dit ; w : poids des choix selon le lieu */
var ENQ = {
  terrain: { t: "Le terrain vide", q: "Que construire sur le terrain vide?", nq: "Combien de fois par semaine viendrais-tu?", nn: "visites par semaine", o: "jardin", d: "La ville laisse le quartier décider. Il faut bien écouter tout le monde.",
    cats: [["La patinoire", "patin", "#3f7fc4", "une patinoire"], ["Le jardin", "jardin", "#4ca35c", "un jardin"], ["La piste de vélos", "velo", "#e9705f", "une piste de vélos"], ["Le kiosque à musique", "musique", "#8a5bb0", "un kiosque à musique"]],
    w: [[9, 1, 2, 1], [3, 1, 5, 2], [1, 5, 2, 3], [0, 6, 0, 4], [1, 4, 3, 2]], v: [[4, 1, 2, 2], [3, 2, 4, 3], [2, 3, 2, 5], [0, 3, 0, 6], [2, 2, 3, 3]], n: [2, 7],
    f: ["Que voudrais-tu voir sur le terrain vide?", "Une belle patinoire toute neuve, ce serait génial, non?", "Aimes-tu les terrains?"] },
  fete: { t: "La fête du quartier", q: "Quelle fête organiser cet été?", nq: "Combien d'amis amènerais-tu?", nn: "amis par personne", o: "gateau", d: "Le comité a un seul soir et une seule grande fête à préparer.",
    cats: [["Le concert", "musique", "#8a5bb0", "un concert"], ["Le grand repas", "repas", "#e0a021", "un grand repas partagé"], ["La course de bolides", "caisse", "#e9705f", "une course de bolides en carton"], ["La nuit des étoiles", "etoiles", "#3f7fc4", "une nuit des étoiles"]],
    w: [[2, 1, 8, 1], [2, 2, 5, 3], [3, 5, 1, 2], [4, 6, 0, 1], [2, 4, 3, 2]], v: [[3, 1, 5, 2], [3, 1, 4, 4], [5, 3, 1, 3], [6, 3, 0, 2], [4, 2, 2, 3]], n: [0, 6],
    f: ["Quelle fête aimerais-tu le plus?", "Tu préfères la course de bolides, comme tout le monde?", "Fais-tu souvent la fête?"], bi: 2 },
  menu: { t: "Le menu du casse-croûte", q: "Quel plat ajouter au casse-croûte?", nq: "Combien de fois par mois en mangerais-tu?", nn: "repas par mois", o: "sandwich", d: "Le cuisinier peut ajouter un seul plat. Il ne veut pas gaspiller.",
    cats: [["Le sandwich", "sandwich", "#c98f17", "un sandwich chaud"], ["La soupe", "soupe", "#e9705f", "une soupe"], ["La salade-repas", "salade", "#4ca35c", "une salade-repas"], ["Les crêpes", "crepe", "#8a5bb0", "des crêpes"]],
    w: [[8, 1, 1, 2], [3, 1, 1, 6], [2, 3, 4, 4], [1, 6, 1, 3], [2, 2, 3, 4]], v: [[5, 1, 2, 2], [4, 2, 1, 4], [4, 3, 3, 2], [2, 5, 1, 2], [4, 2, 3, 2]], n: [1, 8],
    f: ["Quel plat commanderais-tu?", "Notre fameux sandwich chaud, tu en voudrais un, hein?", "As-tu faim?"], bi: 0 },
  mystere: { t: "Les collations disparues", q: "Quel jour les collations disparaissent-elles?", nq: "Combien de collations ont disparu?", nn: "collations par disparition", o: "biscuit", d: "Des biscuits s'envolent du casse-croûte. Gaston a tout noté dans son cahier.",
    cats: [["Lundi", "j0", "#e9705f", ""], ["Mardi", "j1", "#3f7fc4", ""], ["Mercredi", "j2", "#2f9d77", ""], ["Jeudi", "j3", "#d99a14", ""], ["Vendredi", "j4", "#8a5bb0", ""]], w: [[2, 3, 2, 8, 3]], n: [1, 6], sans: 1, src: "Cahier de Gaston, gardien du quartier" },
  foire: { t: "Les jeux de la foire", q: "Quelles couleurs sortent à la roue de Gaston?", nq: "Combien de points a donné chaque tour?", nn: "points par tour", o: "ballon", d: "« Rouge gagne une fois sur deux! » dit le panneau. La classe a le droit de vérifier.",
    cats: [["Rouge", "rrouge", "#d9403a", ""], ["Bleu", "rbleu", "#3f7fc4", ""], ["Jaune", "rjaune", "#d99a14", ""], ["Vert", "rvert", "#4ca35c", ""]], w: [[2, 3, 2, 1]], n: [0, 5], sans: 1, src: "Tours de roue notés à la foire" }
};
var TAILLE = { 1: 12, 2: 20, 3: 30, 4: 30, 5: 50, 6: 50 };
function somP(w) { return somme(w); }
function tirage(w) { var r = Math.random() * somP(w), i = 0; while (i < w.length - 1 && r >= w[i]) { r -= w[i]; i += 1; } return i; }
function catsDe(id) { return ENQ[id].cats.map(function (c) { return { n: c[0], o: c[1], c: c[2], dit: c[3] }; }); }
function quidam(e, l, biais, voisin) {
  var E = ENQ[e], w = (voisin ? E.v : E.w)[l].slice(), c, a, L = LIEUX[l];
  if (biais) { w = w.map(function (x) { return x * 0.6; }); w[E.bi || 0] += somP(E.w[l]) * 0.55; }
  c = tirage(w); a = E.sans ? 0 : hasard(L.a[0], L.a[1]); if (l == 4 && Math.random() < 0.6) { a = hasard(4, 14); }
  return { l: l, c: c, a: a, n: hasard(E.n[0], E.n[1]), v: E.sans ? null : visage(a) };
}
/* un échantillon : lieux choisis, taille ; on évite les égalités en tête pour les plus jeunes */
function echantillon(e, lieux, n, biais, voisin) {
  var t = 0, g, i, l, k, m, w = lieux.map(function (x) { return LIEUX[x].p; });
  do { g = []; for (i = 0; i < n; i++) { l = ENQ[e].sans ? 0 : lieux[tirage(w)]; g.push(quidam(e, l, biais, voisin)); } k = compter(g, ENQ[e].cats.length); m = Math.max.apply(null, k); t += 1; } while (t < 60 && (k.filter(function (x) { return x == m; }).length > 1 || (lieux.length > 2 && Math.min.apply(null, k) < 1)));
  return g;
}
function compter(g, n) { var k = [], i; for (i = 0; i < n; i++) { k.push(0); } g.forEach(function (p) { k[p.c] += 1; }); return k; }
function jeuDe(e, g, src, plus) { var d = { e: e, q: ENQ[e].q, nq: ENQ[e].nq, nn: ENQ[e].nn, cats: catsDe(e), gens: g, src: src, sans: ENQ[e].sans || 0 }, a; for (a in (plus || {})) { d[a] = plus[a]; } return d; }
var EN = MEM.en || null, PRET = {};
/* les données du moment : celles de l'enquête, sinon un jeu déjà prêt pour cette année */
function donnees() {
  var a = SC.an, e;
  if (EN && EN.d) { return EN.d; }
  if (!PRET[a]) { e = choisir(["terrain", "fete", "menu"]); PRET[a] = jeuDe(e, echantillon(e, [0, 1, 2, 3, 4], TAILLE[a]), "Sondage de Léna, " + TAILLE[a] + " personnes partout dans le quartier", { lieux: [0, 1, 2, 3, 4] }); }
  return PRET[a];
}
function comptes(d) { return compter(d.gens, d.cats.length); }
function rangMax(k) { return k.indexOf(Math.max.apply(null, k)); }
function ordreCats(k) { return k.map(function (x, i) { return i; }).sort(function (a, b) { return k[b] - k[a]; }); }
function parAge(d) { return [compter(d.gens.filter(function (p) { return p.a < 18; }), d.cats.length), compter(d.gens.filter(function (p) { return p.a >= 18; }), d.cats.length)]; }
function minus(s) { return s.replace(/^(Les|La|Le|L') ?/, function (m) { return m.toLowerCase(); }); }
/* statistiques */
function moyenne(v) { return somme(v) / v.length; }
function mediane(v) { var s = v.slice().sort(function (a, b) { return a - b; }), m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
function modes(v) { var k = {}, m = 0; v.forEach(function (x) { k[x] = (k[x] || 0) + 1; m = Math.max(m, k[x]); }); return m < 2 ? [] : Object.keys(k).filter(function (x) { return k[x] == m; }).map(Number).sort(function (a, b) { return a - b; }); }
function etendue(v) { return Math.max.apply(null, v) - Math.min.apply(null, v); }
/* dix valeurs tirées des données ; total ajusté pour une moyenne entière en 3e et 4e */
function valeurs(d, an) { var v = d.gens.slice(0, 10).map(function (p) { return entre(p.n, 0, 10); }), g = 0, i; if (an <= 4) { while (somme(v) % v.length && g < 40) { i = v.indexOf(Math.max.apply(null, v)); v[i] -= 1; g += 1; } } return v; }
/* ---------- le parcours ---------- */
function parcours(e, an) {
  if (e == "mystere") { return an == 1 ? ["atelier", "tri"] : ["atelier", "balance", "tri"]; }
  if (e == "foire") { return ["roulotte", "foire", "atelier", "journal", "place"]; }
  if (e == "classe") { return ["atelier"].concat(an >= 2 && EN && EN.d && EN.d.nums ? ["balance"] : [], ["journal", "roulotte", "place"]); }
  return { 1: ["kiosque", "tri", "atelier", "journal", "voisin", "place"], 2: ["kiosque", "tri", "atelier", "balance", "journal", "voisin", "place"], 3: ["kiosque", "tri", "atelier", "balance", "journal", "voisin", "place"], 4: ["kiosque", "tri", "atelier", "balance", "journal", "voisin", "place"], 5: ["kiosque", "atelier", "balance", "journal", "roulotte", "place"], 6: ["kiosque", "tri", "atelier", "balance", "journal", "roulotte", "place"] }[an];
}
function commencer(e, an, d) {
  EN = { id: e, an: an, k: 0, d: d || null };
  if (e == "mystere") { EN.d = jeuDe(e, echantillon(e, [0], { 1: 12, 2: 16, 3: 20, 4: 20, 5: 25, 6: 25 }[an]), ENQ[e].src); }
  EN.p = parcours(e, an); garderEN();
}
function garderEN() { MEM.en = EN; garder(); }
function finEtape() { if (EN && EN.p[EN.k] == SC.id) { EN.k += 1; garderEN(); majFil(); bruit("bon"); } }
function etapeOk() { return EN && EN.p.indexOf(SC.id) >= 0 && EN.p.indexOf(SC.id) < EN.k; }
/* bouton de fin commun à tous les lieux : on repart avec ses données */
function btFin(txt) {
  if (!EN || EN.p.indexOf(SC.id) < 0) { return bt("On en parle", "gros", ouvrirParle); }
  return bt(EN.p.indexOf(SC.id) + 1 < EN.p.length ? "Porter les données : " + minus(lieuDe(EN.p[EN.p.indexOf(SC.id) + 1]).nom) : (txt || "Clore l'enquête"), "gros", function () { var i = EN.p.indexOf(SC.id); if (EN.k <= i) { EN.k = i + 1; garderEN(); } if (i + 1 < EN.p.length) { entrer(EN.p[i + 1], EN.an); } else { sortir(); } });
}

/* ---------- LE MOTEUR DE DIAGRAMMES ---------- */
/* o : type, cats [{n,o,c}], v [[série]], noms [séries], ech, min, max, titre, x, y, src, larg [épaisseurs], faux [colonnes fautives], grad [graduations irrégulières] */
var SERIE = ["#d9607a", "#3f7fc4"];
function pasBeau(m) { return [1, 2, 5, 10, 20, 25, 50, 100, 200].filter(function (p) { return m / p <= 7; })[0] || Math.ceil(m / 6); }
function motsL(t, n) { var l = [""], r = String(t).split(" "); r.forEach(function (m) { if ((l[l.length - 1] + " " + m).length > n && l[l.length - 1]) { l.push(m); } else { l[l.length - 1] += (l[l.length - 1] ? " " : "") + m; } }); return l; }
function diag(o) {
  var W = o.w || 640, H = o.h || 372, n = o.cats.length, haut = o.titre ? 46 : 16, bas = H - (o.x ? 84 : 62) - (o.src ? 18 : 0), g0 = 66, d0 = W - 14, d = "", i, s, tot = o.v[0].map(function (x, i) { return o.type == "empile" ? somme(o.v, function (l) { return l[i]; }) : Math.max.apply(null, o.v.map(function (l) { return l[i]; })); }), mx = o.max || Math.max.apply(null, tot.concat([1])), mn = o.min || 0, ech = o.ech || pasBeau(mx - mn), col = (d0 - g0) / n, y, x, L, b, acc, hb, Yv;
  function T2(x, y, t, k, c, w, a) { return "<text x='" + x + "' y='" + y + "' font-size='" + k + "' fill='" + (c || ENCRE) + "' text-anchor='" + (a || "middle") + "' font-family='Lexend,sans-serif' font-weight='" + (w || 500) + "'>" + t + "</text>"; }
  if (!o.max) { mx = Math.ceil(mx / ech) * ech; if (mx == mn) { mx = mn + ech; } }
  Yv = o.grad ? function (v) { var k = 0; while (k < o.grad.length - 2 && v > o.grad[k + 1]) { k += 1; } return bas - (k + (v - o.grad[k]) / (o.grad[k + 1] - o.grad[k])) / (o.grad.length - 1) * (bas - haut); } : function (v) { return bas - (v - mn) / (mx - mn) * (bas - haut); };
  if (o.titre) { d += T2(W / 2, 27, o.titre, o.titre.length > 46 ? 18 : 22, ENCRE, 700); }
  if (o.type == "picto" || o.type == "points") {
    hb = o.type == "points" ? Math.min(32, (bas - haut) / Math.max(mx, 1)) : Math.min(50, (bas - haut) / Math.ceil(Math.max(mx, 1) / ech));
    for (i = 0; i < n; i++) {
      x = g0 - 40 + (i + 0.5) * ((d0 - g0 + 40) / n); b = o.v[0][i];
      if (o.type == "points") { for (s = 0; s < b; s++) { L = Math.max(5, hb * 0.24); d += P("M" + (x - L) + " " + (bas - 8 - s * hb - 2 * L) + " l" + 2 * L + " " + 2 * L + " m0 " + (-2 * L) + " l" + (-2 * L) + " " + 2 * L, "", o.cats[i].c, 4.4); } }
      else { for (s = 0; s < b / ech; s++) { acc = Math.min(1, b / ech - s); d += "<svg x='" + (x - hb / 2) + "' y='" + (bas - (s + 1) * hb) + "' width='" + hb * acc + "' height='" + hb * 0.94 + "' viewBox='0 0 " + 64 * acc + " 64' preserveAspectRatio='xMinYMid slice'>" + OBJ[o.cats[i].o] + "</svg>"; } }
      if (o.faux && o.faux[i]) { d += "<rect x='" + (x - 46) + "' y='" + haut + "' width='92' height='" + (bas - haut) + "' fill='none' stroke='#c0392f' stroke-width='3' stroke-dasharray='7 6' rx='8'/>"; }
    }
    d += P("M" + (g0 - 40) + " " + bas + " H" + d0, "", ENCRE, 3); if (o.type == "picto") { d += "<svg x='" + (W - 172) + "' y='" + (haut - 6) + "' width='30' height='30' viewBox='0 0 64 64'>" + OBJ[o.cats[0].o] + "</svg>" + T2(W - 136, haut + 15, "= " + ech + (ech > 1 ? " réponses" : " réponse"), 15, ENCRE, 600, "start"); }
    col = (d0 - g0 + 40) / n; g0 -= 40;
  } else {
    if (o.grad) { o.grad.forEach(function (v) { y = Yv(v); d += P("M" + g0 + " " + y + " H" + d0, "", "#d9e3ea", 1.5) + T2(g0 - 9, y + 5, v, 15, "#50687c", 500, "end"); }); }
    else { for (y = mn; y <= mx + 0.001; y += ech) { d += P("M" + g0 + " " + Yv(y) + " H" + d0, "", "#d9e3ea", 1.5) + T2(g0 - 9, Yv(y) + 5, y, 15, "#50687c", 500, "end"); } }
    for (i = 0; i < n; i++) {
      x = g0 + i * col;
      if (o.type == "bandes" || o.type == "histo") { L = o.type == "histo" ? col : col * (o.larg ? o.larg[i] : 0.62); d += "<rect x='" + (x + (col - L) / 2) + "' y='" + Yv(Math.max(mn, o.v[0][i])) + "' width='" + L + "' height='" + Math.max(0, bas - Yv(Math.max(mn, o.v[0][i]))) + "' fill='" + (o.cats[i].c || "#8a5bb0") + "'" + (o.type == "histo" ? " stroke='#ffffff' stroke-width='2'" : " rx='3'") + "/>"; }
      if (o.type == "images") { hb = bas - Yv(o.v[0][i]); d += "<svg x='" + (x + col / 2 - hb / 2) + "' y='" + (bas - hb) + "' width='" + hb + "' height='" + hb + "' viewBox='4 4 56 56'>" + OBJ[o.cats[i].o] + "</svg>"; }
      if (o.type == "multi") { L = col * 0.36; o.v.forEach(function (l, s) { d += "<rect x='" + (x + col / 2 + (s - 1) * L) + "' y='" + Yv(l[i]) + "' width='" + (L - 3) + "' height='" + (bas - Yv(l[i])) + "' fill='" + SERIE[s] + "' rx='3'/>"; }); }
      if (o.type == "empile") { acc = 0; o.v.forEach(function (l, s) { d += "<rect x='" + (x + col * 0.19) + "' y='" + Yv(acc + l[i]) + "' width='" + col * 0.62 + "' height='" + (Yv(acc) - Yv(acc + l[i])) + "' fill='" + SERIE[s] + "'/>"; acc += l[i]; }); }
      if (o.type == "ligne") { if (i) { d += P("M" + (x - col / 2) + " " + Yv(o.v[0][i - 1]) + " L" + (x + col / 2) + " " + Yv(o.v[0][i]), "", "#c02f6b", 4); } d += C(x + col / 2, Yv(o.v[0][i]), 6, "#c02f6b"); }
      if (o.faux && o.faux[i]) { d += "<rect x='" + (x + 4) + "' y='" + haut + "' width='" + (col - 8) + "' height='" + (bas - haut) + "' fill='none' stroke='#c0392f' stroke-width='3' stroke-dasharray='7 6' rx='8'/>"; }
    }
    d += P("M" + g0 + " " + haut + " V" + bas + " H" + d0, "", ENCRE, 3);
    if (o.y) { d += "<g transform='translate(17 " + (haut + bas) / 2 + ") rotate(-90)'>" + T2(0, 0, o.y, 15, "#50687c", 600) + "</g>"; }
    if (o.noms) { o.noms.forEach(function (t, s) { d += R(W - 280 + s * 146, haut - 8, 16, 16, SERIE[s], 3) + T2(W - 258 + s * 146, haut + 5, t, 15, ENCRE, 600, "start"); }); }
  }
  if (o.etiq !== false) { for (i = 0; i < n; i++) { motsL(o.cats[i].n, Math.max(7, Math.floor(col / 8.6))).slice(0, 2).forEach(function (t, k) { d += T2(g0 + (i + 0.5) * col, bas + 21 + k * 17, t, 15, ENCRE, 600); }); } }
  if (o.x) { d += T2((g0 + d0) / 2, bas + 62, o.x, 15, "#50687c", 600); }
  if (o.src) { d += T2(W - 12, H - 6, "Source : " + o.src, 13, "#50687c", 400, "end"); }
  return "<svg viewBox='0 0 " + W + " " + H + "' role='img' aria-label='" + String(o.titre || "Diagramme").replace(/'/g, "&#39;") + "'>" + d + "</svg>";
}
/* traits de dénombrement, en paquets de cinq */
function traits(n) { var d = "", i, p, x = 6; for (i = 0; i < n; i++) { p = i % 5; if (p < 4) { d += P("M" + x + " 5 V31", "", ENCRE, 3.6); x += 9; } else { d += P("M" + (x - 40) + " 26 L" + (x - 2) + " 10", "", "#c02f6b", 3.6); x += 12; } } return "<svg class='traits' style='width:" + Math.max(14, x) + "px' viewBox='0 0 " + Math.max(14, x) + " 36' role='img' aria-label='" + n + "'>" + d + "</svg>"; }
function diagDe(d, plus) { var o = { type: SC.an == 1 ? "picto" : "bandes", cats: d.cats, v: [comptes(d)], titre: d.q, src: d.src, y: "Nombre de réponses" }, a; for (a in (plus || {})) { o[a] = plus[a]; } return diag(o); }

/* ---------- LE KIOSQUE À SONDAGES : collecter et organiser des données ---------- */
var ACT = [], KI = null;
function buste(v, hum) { return perso(v, hum); }
ACT.push({ id: "kiosque", nom: "Le kiosque à sondages", court: "Interroger les gens et noter leurs réponses", qui: "lena", an: [1, 2, 3, 4, 5, 6], coul: "#e9705f", lancer: function (z, an) {
  var e = EN && ENQ[EN.id] && !ENQ[EN.id].sans ? EN.id : "";
  KI = { z: z, an: an, e: e, ph: e ? "prep" : "menu", form: -1, lieux: an >= 5 ? [] : [0, 1, 2, 3, 4], n: TAILLE[an], i: 0 };
  if (e && EN.d) { KI.g = EN.d.gens; KI.lieux = EN.d.lieux; KI.n = KI.g.length; KI.form = EN.d.biais ? 1 : 0; KI.ph = "table"; }
  if (an < 4) { KI.form = 0; } kiMaj();
} });
function kiMaj() { ({ menu: kiMenu, prep: kiPrep, rue: kiRue, table: kiTable })[KI.ph](); }
function kiMenu() {
  rendre(KI.z, [h("p.consigne", "Quelle question pose-t-on au quartier?"), h("div.trois.grandit", ["terrain", "fete", "menu"].map(function (e) { var E = ENQ[e]; return h("button.porte", { on: function () { KI.e = e; KI.ph = "prep"; kiMaj(); } }, [des(obj(E.o), "seul"), h("b", E.q), h("span", E.d)]); }))]);
}
function kiPrep() {
  var E = ENQ[KI.e], a = KI.an, l = [h("p.consigne", E.q)], pret = KI.form >= 0 && KI.form != 2 && KI.lieux.length;
  if (a >= 4) { l.push(h("div.bloc", [h("h3", "Comment poser la question?"), h("div.choix", E.f.map(function (t, i) { return bt("« " + t + " »", "", function () { KI.form = i; bruit("pas"); kiMaj(); }, { "aria-pressed": KI.form == i ? "true" : "false" }); })), KI.form == 2 ? h("p.indice", "Les gens répondraient par oui ou par non. On n'apprendrait pas ce qu'ils veulent.") : null])); }
  if (a >= 5) {
    l.push(h("div.bloc", [h("h3", "Où interroger les gens?"), h("div.lieux", LIEUX.map(function (L, i) { return h("button.lieu", { "aria-pressed": KI.lieux.indexOf(i) >= 0 ? "true" : "false", on: function () { var k = KI.lieux.indexOf(i); if (k >= 0) { KI.lieux.splice(k, 1); } else { KI.lieux.push(i); } bruit("pas"); kiMaj(); } }, [des(obj(L.o), "ico"), h("b", L.n), h("span", "environ " + L.p + " habitués")]); }))]));
    l.push(h("div.bloc.lig", [h("h3", "Combien de personnes?"), h("div.seg", [20, 50, 100].map(function (n) { return bt(String(n), "", function () { KI.n = n; bruit("pas"); kiMaj(); }, { "aria-pressed": KI.n == n ? "true" : "false" }); }))]));
  } else { l.push(h("div.bloc.duo", [des(gens("lena", 2), "buste"), h("div", [h("h3", "Léna va interroger " + KI.n + " personnes, partout dans le quartier."), h("p", "Écoute chaque réponse et note-la au bon endroit.")])])); }
  l.push(h("div.actions", [EN ? null : bt("Changer de question", "", function () { KI.ph = "menu"; kiMaj(); }), bt("Commencer le sondage", "gros", function () { KI.g = echantillon(KI.e, KI.lieux.slice(), KI.n, KI.form == 1); KI.i = 0; KI.non = false; KI.ph = "rue"; kiMaj(); }, { disabled: !pret })]));
  rendre(KI.z, l);
}
function kiNoter(c) { var p = KI.g[KI.i]; if (c != p.c) { KI.non = true; bruit("non"); kiMaj(); return; } KI.non = false; KI.i += 1; bruit("sou"); if (KI.i >= KI.g.length) { kiPlein(); return; } kiMaj(); }
function kiPlein() {
  KI.i = KI.g.length; KI.ph = "table"; KI.vu = false; jouee("kiosque"); bruit("bon");
  var d = jeuDe(KI.e, KI.g, "Sondage de " + KI.g.length + " personnes" + (KI.lieux.length >= 5 ? ", partout dans le quartier" : (KI.lieux.length == 1 ? ", " + LIEUX[KI.lieux[0]].ou : ", " + KI.lieux.length + " endroits")), { lieux: KI.lieux.slice().sort(), biais: KI.form == 1 });
  if (EN && EN.id == KI.e) { EN.d = d; garderEN(); } else { PRET[KI.an] = d; } kiMaj();
}
function kiRue() {
  var E = ENQ[KI.e], p = KI.g[KI.i], k = compter(KI.g.slice(0, KI.i), E.cats.length);
  rendre(KI.z, [h("p.consigne", [E.q + " ", h("b", (KI.i + 1) + " sur " + KI.g.length)]), h("div.rencontre.grandit", [
    h("div.passant", [des(buste(p.v, 1), "buste grand"), h("div.bulle", [h("p", "« Je voudrais " + E.cats[p.c][3] + ". »"), h("span", LIEUX[p.l].n + (KI.an >= 2 ? ", " + p.a + " ans" : ""))])]),
    h("div.feuilleS", E.cats.map(function (c, i) { return h("button.ligneS", { on: function () { kiNoter(i); }, "aria-label": "Noter : " + c[0] }, [des(obj(c[1]), "ico"), h("b", c[0]), des(traits(k[i]), "tr")]); }).concat([h("p.mini", KI.non ? "Écoute encore la réponse, puis touche la bonne ligne." : "Touche la ligne qui correspond à la réponse.")]))]),
    h("div.actions", [KI.i >= 3 ? bt("Léna termine le sondage", "gros", kiPlein) : h("p.mini", "Note au moins trois réponses.")])]);
}
function kiTable() {
  var E = ENQ[KI.e], a = KI.an, d = jeuDe(KI.e, KI.g, ""), k = comptes(d), n = KI.g.length, cg = parAge(d), t, ens = [], fem = Math.max.apply(null, k), i;
  function th(l) { return h("thead", h("tr", l.map(function (x) { return h("th", x); }))); }
  if (a == 2) { t = h("table.donnees", [th(["Réponse", "Enfants", "Adultes", "Total"]), h("tbody", E.cats.map(function (c, i) { return h("tr", [h("td", [des(obj(c[1]), "ico"), c[0]]), h("td", { html: traits(cg[0][i]) }), h("td", { html: traits(cg[1][i]) }), h("td", String(k[i]))]); }))]); }
  else if (a >= 5) { t = h("table.donnees", [th(["Réponse", "Fréquence", "Fréquence relative"]), h("tbody", E.cats.map(function (c, i) { return h("tr", [h("td", [des(obj(c[1]), "ico"), c[0]]), h("td", k[i] + " sur " + n), h("td", KI.vu ? h("div.rel", [frac(k[i], n), "= " + nombre(k[i] / n) + " = " + pct(k[i] / n)]) : "?")]); }))]); }
  else { t = h("table.donnees", [th(a == 1 ? ["Réponse", "Traits", "Nombre"] : ["Réponse", "Fréquence"]), h("tbody", E.cats.map(function (c, i) { return h("tr", [h("td", [des(obj(c[1]), "ico"), c[0]]), a == 1 ? h("td", { html: traits(k[i]) }) : null, h("td", String(k[i]))]); }))]); }
  if (a == 4) { ens.push(h("div", [h("h3", "L'âge des personnes, en tiges et feuilles"), tiges(KI.g.map(function (p) { return p.a; }))])); }
  if (a == 6) { ens.push(h("div", [h("h3", "L'âge des personnes, par intervalles"), h("table.donnees.serre", [th(["Âge", "Fréquence"]), h("tbody", [0, 1, 2, 3, 4].map(function (q) { return h("tr", [h("td", q * 20 + " à " + (q * 20 + 19) + " ans"), h("td", String(KI.g.filter(function (p) { return Math.floor(p.a / 20) == q; }).length))]); }))])])); }
  if (a >= 5) { ens.push(h("div", [h("h3", "Qui avons-nous entendu?"), kiParts()])); }
  if (a <= 3) { ens.push(h("div.foulette", KI.g.slice(0, 15).map(function (p) { return des(buste(p.v, 1), "buste mini"); }))); }
  rendre(KI.z, [h("p.consigne", E.q + " Voici les réponses."), h("div.resultats.grandit", [t].concat(ens.length > 1 ? [h("div.pile", ens)] : ens)),
    a >= 5 ? h("p.question", KI.vq ? (KI.lieux.length >= 4 ? "Tous les groupes ont-ils une place juste dans notre échantillon?" : "Quels groupes du quartier n'ont pas été entendus? Qu'est-ce que cela change?") : "") : h("p.question", a == 1 ? "Quelle réponse revient le plus souvent? Laquelle revient le moins?" : "Qu'est-ce que ce tableau nous apprend? Qu'est-ce qu'il ne dit pas?"),
    h("div.actions", [bt("Refaire le sondage", "", function () { KI.ph = "prep"; if (KI.an >= 5) { KI.vu = false; KI.vq = false; } kiMaj(); }), a >= 5 && !KI.vu ? bt("Dévoiler les fréquences relatives", "", function () { KI.vu = true; kiMaj(); }) : null, a >= 5 && !KI.vq ? bt("Comparer au quartier", "", function () { KI.vq = true; kiMaj(); }) : null, btFin()])]);
}
/* part de chaque groupe dans le quartier et dans l'échantillon */
function kiParts() {
  var n = KI.g.length;
  return h("div.parts", LIEUX.map(function (L, i) { var q = L.p / 400, e = KI.g.filter(function (p) { return p.l == i; }).length / n; return h("div.part", [h("b", L.n), h("div", [h("i.ech", { st: "width:" + e * 100 + "%" }), h("span", "échantillon " + pct(e))]), KI.vq ? h("div", [h("i.quart", { st: "width:" + q * 100 + "%" }), h("span", "quartier " + pct(q))]) : null]); }));
}
function tiges(v) { var s = v.slice().sort(function (a, b) { return a - b; }), t = [], i, m = Math.floor(s[s.length - 1] / 10); for (i = 0; i <= m; i++) { t.push(i); } return h("table.tiges", [h("thead", h("tr", [h("th", "Tiges"), h("th", "Feuilles")])), h("tbody", t.map(function (q) { return h("tr", [h("td", String(q)), h("td", s.filter(function (x) { return Math.floor(x / 10) == q; }).map(function (x) { return x % 10; }).join(NB + NB))]); }))]); }

/* ---------- LES OBJETS PERDUS : trier avec des tableaux et des logigrammes ---------- */
var TR = null;
var FORMES = {
  tuque: [1, "M12 44 C12 14 52 14 52 44Z M8 42 H56 V54 H8Z M32 8 m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0Z", "M20 24 L17 40 M32 19 V40 M44 24 L47 40"], mitaine: [1, "M16 30 C16 8 44 8 44 30 L50 24 C58 22 60 30 54 36 L44 44 V54 H16Z", "M18 24 H43 M17 34 H45"], foulard: [1, "M14 16 C14 2 50 2 50 16 C50 25 42 28 40 28 L46 56 L34 59 L30 34 L26 58 L14 54 L22 28 C18 27 14 24 14 16Z", "M18 40 L29 42 M16 49 L28 51 M32 44 L43 41 M34 52 L45 49"], bas: [1, "M22 6 H44 V34 L56 46 C58 56 50 58 42 56 L22 42Z", "M23 14 H43 M23 24 H43"],
  sac: [0, "M12 22 C12 12 52 12 52 22 V56 H12Z M24 14 V8 H40 V14 H36 V11 H28 V14Z", "M14 32 H50 M14 44 H50"], ballon: [0, "M32 8 a24 24 0 1 0 0.1 0Z", "M12 24 Q32 34 52 24 M12 42 Q32 32 52 42"], gourde: [0, "M22 18 H42 V56 H22Z M26 8 H38 V18 H26Z", "M23 28 H41 M23 38 H41 M23 48 H41"], cahier: [0, "M12 8 H52 V56 H12Z", "M24 32 H51 M24 40 H51 M24 48 H51"]
};
var DETAIL = { tuque: "M8 42 H56", mitaine: "M16 46 H44", foulard: "M22 15 C24 9 40 9 42 15 C38 20 26 20 22 15Z M22 28 C28 32 36 32 40 28", bas: "M22 11 H44 M34 56 C34 50 40 46 46 44", sac: "M20 38 H44 V50 H20Z M12 24 H52", ballon: "M8 32 H56 M32 8 V56", gourde: "M24 18 H40 M30 8 V4 H36", cahier: "M20 9 V55 M28 16 H46 V26 H28Z" };
function perdu(f, c, r) { return svg("0 0 64 64", P(FORMES[f][1], COULEURS[c], teinte(COULEURS[c], -0.35), 2) + P(DETAIL[f], "", teinte(COULEURS[c], -0.4), 2.6) + (r ? P(FORMES[f][2], "", "#ffffff", 4.6) : "")); }
var TR_ATT = ["se porte sur soi", "est rayé", "est rouge"];
var TR_CARTES = {
  4: { q: "Donnée qualitative ou quantitative?", z: ["Qualitative", "Quantitative"], aide: ["on répond par un mot", "on répond par un nombre"], c: [["Ta couleur préférée", 0], ["Ton âge", 1], ["Le nombre de vélos à la maison", 1], ["Le plat que tu commandes", 0], ["La longueur de ton foulard", 1], ["Le lieu où tu joues", 0], ["Le temps pour venir au parc", 1], ["Le nom de ton équipe", 0], ["Le nombre de tours de roue", 1], ["La sorte de fête que tu veux", 0]] },
  6: { q: "Donnée discrète ou continue?", z: ["Discrète", "Continue"], aide: ["on compte : 1, 2, 3…", "on mesure : toutes les valeurs sont possibles entre deux nombres"], c: [["Le nombre de visiteurs au parc", 0], ["La température à midi", 1], ["Le nombre de points à la foire", 0], ["La taille des élèves", 1], ["Le temps pour faire le tour de la piste", 1], ["Le nombre de crêpes vendues", 0], ["La masse d'une citrouille", 1], ["Le nombre de livres prêtés", 0], ["La quantité d'eau versée au jardin", 1], ["Le nombre de billets de foire", 0]] }
};
ACT.push({ id: "tri", nom: "Les objets perdus", court: "Trier, classer et trouver la règle", qui: "gaston", an: [1, 2, 3, 4, 6], coul: "#8a6bb5", lancer: function (z, an) {
  TR = { z: z, an: an, ens: EN && EN.id == "mystere" ? "suspects" : (EN && EN.d && EN.d.gens[0].v ? "gens" : "objets") };
  if (TR.ens != "suspects" && TR_CARTES[an]) { trCartes(); return; } trNeuf(an == 1 ? "tas" : (an == 2 ? "venn2" : (an == 3 ? "venn3" : "arbre")));
} });
function trItems(nb) {
  var l = [], d, m, comb, u = {};
  if (TR.ens == "gens") { d = donnees(); m = rangMax(comptes(d)); TR.att = ["est un enfant", "choisit " + minus(d.cats[m].n), "porte des lunettes"]; l = melanger(d.gens).slice(0, nb).map(function (p) { return { s: buste(p.v, 1), t: p.a + " ans", o: d.cats[p.c].o, b: [p.a < 18 ? 1 : 0, p.c == m ? 1 : 0, p.v.l ? 1 : 0] }; }); return l; }
  if (TR.ens == "suspects") {
    TR.att = ["porte des lunettes", "porte une tuque", "est habillé en vert"]; comb = [0, 1, 2, 3, 4, 5, 6, 7];
    d = melanger(["Léo", "Inès", "Malik", "Rose", "Tom", "Nora", "Émile", "Yuna"]);
    l = comb.map(function (k, i) { var b = [k & 1, k >> 1 & 1, k >> 2 & 1]; return { s: perso({ t: TEINTS[i % 7], c: CHEV[i % 6], s: b[1] ? "tuque" : ["court", "long", "afro", "pic", "tresses", "chignon", "court", "long"][i], v: b[2] ? "#4d9a4a" : ["#e9705f", "#3f7fc4", "#f2b632", "#d9607a"][i % 4], l: b[0] }, 1), t: d[i], b: b }; });
    if (TR.an <= 2) { l = melanger(l.filter(function (x) { return !x.b[2]; })); }
    TR.coup = choisir(l); return melanger(l);
  }
  TR.att = TR_ATT;
  while (l.length < nb) { d = choisir(Object.keys(FORMES)); m = Math.random() < 0.4 ? "rouge" : choisir(["bleu", "jaune", "vert"]); comb = Math.random() < 0.5 ? 1 : 0; if (!u[d + m + comb]) { u[d + m + comb] = 1; l.push({ s: perdu(d, m, comb), t: "", b: [FORMES[d][0], comb, m == "rouge" ? 1 : 0] }); } }
  return l;
}
function trNeuf(mode) { TR.mode = mode; TR.sel = 0; TR.ok = false; TR.msg = ""; TR.qui = null; TR.items = trItems(mode == "tas" || mode == "regle" ? 8 : 10); if (TR.ens == "suspects" && mode == "tas") { mode = TR.mode = "carroll"; } TR.items.forEach(function (x) { x.z = null; }); TR.k1 = mode == "tas" || mode == "regle" ? hasard(0, 2) : 0;
  if (mode == "tas" || mode == "regle") { while (TR.items.every(function (x) { return x.b[TR.k1] == TR.items[0].b[TR.k1]; })) { TR.items = trItems(8); TR.k1 = hasard(0, 2); } }
  if (mode == "regle") { TR.items.forEach(function (x) { x.z = String(x.b[TR.k1]); }); TR.non = []; } trMaj(); }
function trCle(x) { return TR.mode == "tas" || TR.mode == "regle" ? String(x.b[TR.k1]) : (TR.mode == "venn2" || TR.mode == "carroll" ? "" + x.b[0] + x.b[1] : x.b.join("")); }
function trPoser(z) {
  var l = TR.items.filter(function (x) { return x.z === null; }), x = l[Math.min(TR.sel, l.length - 1)], d;
  if (TR.ok) { return; }
  if (!x) { d = TR.items.filter(function (y) { return y.z == z; }); if (d.length) { d[d.length - 1].z = null; TR.sel = 0; bruit("pas"); trMaj(); } return; }
  x.z = z; TR.sel = 0; TR.msg = ""; bruit("pas"); trMaj();
}
function trReprendre(x) { if (TR.ok) { return; } x.z = null; TR.sel = 0; TR.msg = ""; bruit("pas"); trMaj(); }
function trVerif() { var f = TR.items.filter(function (x) { return x.z != trCle(x); }); if (f.length) { f.forEach(function (x) { x.z = null; }); TR.msg = f.length == 1 ? "Un seul est à replacer." : f.length + " sont à replacer. Relis bien les étiquettes."; bruit("non"); } else { TR.ok = true; TR.msg = "Tout est à sa place!"; jouee("tri"); bruit("bon"); } trMaj(); }
function trZone(z, cls, titre, st) {
  var l = TR.items.filter(function (x) { return x.z == z; });
  return h("div.zoneT" + (cls ? "." + cls : ""), { st: st || "" }, [h("button.pose", { on: function () { trPoser(z); }, "aria-label": "Placer ici : " + (titre || z), disabled: TR.ok }), titre ? h("b", titre) : null, h("div.dedansZ", l.map(function (x) { return h("button.mini1", { on: function () { if (TR.ok && TR.ens == "suspects") { trAccuse(x); } else { trReprendre(x); } }, "aria-label": "Reprendre " + (x.t || "cet objet") }, [des(x.s), x.t && TR.ens == "suspects" ? h("span", x.t) : null]); }))]);
}
function trScene() {
  var a = TR.att, m = TR.mode;
  function non(t) { return t.replace(/^(se|est|porte|choisit)/, function (v) { return v == "se" ? "ne se" : (v == "est" ? "n'est" : "ne " + v); }).replace(/^ne se porte/, "ne se porte pas").replace(/^n'est/, "n'est pas").replace(/^ne porte des/, "ne porte pas de").replace(/^ne porte une/, "ne porte pas de").replace(/^ne choisit/, "ne choisit pas"); }
  if (m == "tas") { return h("div.deuxT", [trZone("1", "tas", cap(a[TR.k1])), trZone("0", "tas", cap(non(a[TR.k1])))]); }
  if (m == "regle") { return h("div.deuxT", [trZone("1", "tas", "Ici"), trZone("0", "tas", "Pas ici")]); }
  if (m == "carroll") { return h("div.carroll", [h("i"), h("b", cap(a[1])), h("b", cap(non(a[1]))), h("b", cap(a[0])), trZone("11"), trZone("10"), h("b", cap(non(a[0]))), trZone("01"), trZone("00")]); }
  if (m == "venn2") { return h("div.venn", [des("<svg viewBox='0 0 1000 380' preserveAspectRatio='none'><ellipse cx='350' cy='180' rx='310' ry='166' fill='#e9705f33' stroke='#e9705f' stroke-width='4'/><ellipse cx='650' cy='180' rx='310' ry='166' fill='#3f7fc433' stroke='#3f7fc4' stroke-width='4'/></svg>", "fondV"), h("b.et1", cap(a[0])), h("b.et2", cap(a[1])), trZone("10", "nu", "", "left:9%;top:22%;width:24%;height:52%"), trZone("11", "nu", "", "left:36%;top:18%;width:28%;height:60%"), trZone("01", "nu", "", "left:67%;top:22%;width:24%;height:52%"), trZone("00", "dehors", "Ni l'un ni l'autre", "left:32%;bottom:0;width:36%;height:15%")]); }
  if (m == "venn3") { return h("div.venn.v3", [des("<svg viewBox='0 0 1000 420' preserveAspectRatio='none'><ellipse cx='375' cy='150' rx='265' ry='142' fill='#e9705f33' stroke='#e9705f' stroke-width='4'/><ellipse cx='625' cy='150' rx='265' ry='142' fill='#3f7fc433' stroke='#3f7fc4' stroke-width='4'/><ellipse cx='500' cy='275' rx='265' ry='140' fill='#4ca35c33' stroke='#4ca35c' stroke-width='4'/></svg>", "fondV"), h("b.et1", cap(a[0])), h("b.et2", cap(a[1])), h("b.et3", cap(a[2])), trZone("100", "nu", "", "left:13%;top:12%;width:21%;height:34%"), trZone("010", "nu", "", "left:66%;top:12%;width:21%;height:34%"), trZone("110", "nu", "", "left:39%;top:8%;width:22%;height:24%"), trZone("111", "nu", "", "left:39%;top:34%;width:22%;height:32%"), trZone("101", "nu", "", "left:26%;top:49%;width:13%;height:24%"), trZone("011", "nu", "", "left:61%;top:49%;width:13%;height:24%"), trZone("001", "nu", "", "left:36%;top:70%;width:28%;height:24%"), trZone("000", "dehors", "Aucun des trois", "right:0;bottom:0;width:20%;height:26%")]); }
  return h("div.arbre", [des(trBranches(), "br"), h("div.et8", [0, 1].map(function (i) { return h("b", cap(i ? non(a[0]) : a[0])); })), h("div.et8.n2", [0, 1, 2, 3].map(function (i) { return h("b", cap(i % 2 ? non(a[1]) : a[1])); })), h("div.et8.n3", [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return h("b", i % 2 ? "Non" : cap(a[2])); })), h("div.feuilles", ["111", "110", "101", "100", "011", "010", "001", "000"].map(function (z) { return trZone(z, "f"); }))]);
}
function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
function trBranches() { var d = "", i; for (i = 0; i < 2; i++) { d += P("M500 0 L" + (250 + i * 500) + " 34", "", "#9db0bf", 3); } for (i = 0; i < 4; i++) { d += P("M" + (250 + Math.floor(i / 2) * 500) + " 70 L" + (125 + i * 250) + " 104", "", "#9db0bf", 3); } for (i = 0; i < 8; i++) { d += P("M" + (125 + Math.floor(i / 2) * 250) + " 140 L" + (62.5 + i * 125) + " 174", "", "#9db0bf", 3); } return "<svg viewBox='0 0 1000 212' preserveAspectRatio='none'>" + d + "</svg>"; }
function trAccuse(x) { TR.qui = x; if (x === TR.coup) { bruit("bon"); jouee("tri"); } else { bruit("non"); } trMaj(); }
function trMaj() {
  var l = TR.items.filter(function (x) { return x.z === null; }), sus = TR.ens == "suspects", modes = { 1: [["tas", "Deux tas"], ["regle", "Trouve la règle"]], 2: [["venn2", "Diagramme de Venn"], ["carroll", "Diagramme de Carroll"]], 3: [["venn3", "Diagramme de Venn"], ["arbre", "Diagramme en arbre"], ["carroll", "Diagramme de Carroll"]] }[TR.an], c = TR.coup, bas, clos;
  if (sus) { modes = null; }
  bas = TR.mode == "regle" ? h("div.retour", [h("p", TR.ok ? "Oui! Ici : ce qui " + TR.att[TR.k1] + "." : (TR.non.length ? "Cette règle ne marche pas pour tous les objets. Regarde encore." : "Quelle règle a suivie Gaston?")), h("div.choix", TR.ok ? [] : [0, 1, 2].map(function (i) { return bt("Ce qui " + TR.att[i], "", function () { if (i == TR.k1) { TR.ok = true; jouee("tri"); bruit("bon"); } else { TR.non.push(i); bruit("non"); } trMaj(); }, { disabled: TR.non.indexOf(i) >= 0 }); }))]) :
    (l.length ? h("div.bac", l.map(function (x, i) { return h("button.objet", { "aria-pressed": i == Math.min(TR.sel, l.length - 1) ? "true" : "false", on: function () { TR.sel = i; bruit("pas"); trMaj(); } }, [des(x.s), x.t ? h("span", x.t) : null, x.o ? des(obj(x.o), "petitO") : null]); })) : null);
  clos = sus && TR.ok;
  rendre(TR.z, [h("p.consigne", sus ? (clos ? "Les indices : la personne " + TR.att.slice(0, TR.an <= 2 ? 2 : 3).map(function (a, i) { return (c.b[i] ? a : a.replace("porte des", "ne porte pas de").replace("porte une", "ne porte pas de").replace("est habillé", "n'est pas habillée")).replace("est habillé en", "est habillée en"); }).join(", ") + ". Qui est-ce?" : "Seules ces personnes viennent au casse-croûte ce jour-là. Classe-les pour voir clair.") : (TR.mode == "regle" ? "Gaston a trié ses objets. Trouve sa règle." : (TR.ens == "gens" ? "Classe les personnes du sondage. Touche une personne, puis sa place." : "Classe les objets perdus. Touche un objet, puis sa place."))),
    trScene(), clos && TR.qui ? h("div.retour", TR.qui === c ? h("p.juste", c.t + "! Il n'y a pas eu de vol : les collations servaient à préparer une fête surprise pour Gaston. Affaire classée.") : h("p.indice", TR.qui.t + " ne correspond pas à tous les indices.")) : bas, TR.msg && !clos ? h("p.messageT" + (TR.ok ? ".juste" : ".indice"), TR.msg) : null,
    h("div.actions", [modes ? h("div.seg", modes.map(function (m) { return bt(m[1], "", function () { trNeuf(m[0]); }, { "aria-pressed": TR.mode == m[0] ? "true" : "false" }); })) : null, TR.mode != "regle" && !l.length && !TR.ok ? bt("Vérifier", "gros", trVerif) : null, TR.ok ? bt(sus ? "Un autre mystère" : "D'autres objets", "", function () { if (!sus && TR.ens == "gens") { TR.ens = "gens"; } trNeuf(TR.mode); }) : null, TR.ok && (!sus || TR.qui === c) ? btFin("Clore l'enquête") : null])]);
}
/* 4e et 6e : trier les données elles-mêmes */
function trCartes() { var c = TR_CARTES[TR.an]; TR.cq = melanger(c.c).slice(0, 8); TR.ci = 0; TR.rep = null; TR.faits = [[], []]; TR.pt = 0; trCarteMaj(); }
function trCarteMaj() {
  var c = TR_CARTES[TR.an], q = TR.cq[TR.ci];
  rendre(TR.z, [h("p.consigne", [c.q + " ", h("b", Math.min(TR.ci + 1, 8) + " sur 8")]), h("div.centre.grandit", q ? [h("p.cartel", q[0]), h("p" + (TR.rep === null ? "" : (TR.rep ? ".juste" : ".indice")), TR.rep === null ? "Quelle sorte de réponse donnerait cette question?" : (TR.rep ? "Oui, " + c.aide[q[1]] + "." : "Pas tout à fait. Ici, " + c.aide[q[1]] + "."))] : [h("p.grand", TR.pt + " sur 8 du premier coup."), h("p", "Trouvez d'autres exemples dans votre classe, un de chaque sorte.")]),
    h("div.trois.bas2", [0, 1].map(function (i) { return h("div.casier", [bt(c.z[i], "gouv", function () { if (TR.rep !== null) { return; } TR.rep = i == q[1]; if (TR.rep) { TR.pt += 1; } TR.faits[q[1]].push(q[0]); bruit(TR.rep ? "bon" : "non"); trCarteMaj(); }, { st: "--c:" + ["#e9705f", "#3f7fc4"][i], disabled: !q || TR.rep !== null }), h("p.mini", TR.faits[i].join(", "))]); })),
    h("div.actions", [TR.an == 4 ? bt("Diagramme en arbre", "", function () { trNeuf("arbre"); }) : null, q ? bt("Carte suivante", "gros", function () { TR.ci += 1; TR.rep = null; if (TR.ci >= 8) { jouee("tri"); bruit("bon"); } trCarteMaj(); }, { disabled: TR.rep === null }) : bt("Recommencer", "", trCartes), q ? null : btFin()])]);
}

/* ---------- L'ATELIER DES AFFICHES : choisir, construire, présenter ---------- */
var AT = null;
var AT_TYPES = {
  picto: ["Diagramme à pictogrammes", "Une image pour une ou plusieurs réponses."], points: ["Ligne de dénombrement", "Une marque pour chaque réponse."], bandes: ["Diagramme à bandes", "La hauteur montre le nombre de réponses."], multi: ["Diagramme à bandes multiples", "Deux groupes, côte à côte."], empile: ["Diagramme à bandes empilées", "Deux groupes, l'un sur l'autre."], tiges: ["Diagramme à tiges et à feuilles", "Tous les nombres restent visibles."], histo: ["Histogramme", "Des bandes collées, une par intervalle."], ligne: ["Diagramme à ligne brisée", "On suit un changement dans le temps."]
};
/* quelles données, quels diagrammes : 2 = tout à fait, 1 = possible, 0 = ne convient pas */
var AT_CHOIX = {
  1: { cat: { picto: [2, ""] } }, 2: { cat: { picto: [2, "Chaque image vaut une réponse."], points: [2, "Rapide à tracer, facile à compter."], bandes: [2, "On compare les hauteurs d'un coup d'œil."] } }, 3: { cat: { picto: [2, "Avec une échelle, une image peut valoir plusieurs réponses."], bandes: [2, "L'échelle permet de tout faire entrer sur la page."] } },
  4: { cat: { bandes: [2, "Parfait pour comparer des choix."], tiges: [0, "Les tiges et les feuilles servent à des nombres, pas à des mots."] }, groupe: { multi: [2, "On compare les enfants et les adultes pour chaque choix."], bandes: [1, "On verrait le total, mais pas la différence entre les groupes."] }, age: { tiges: [2, "On voit chaque âge et la forme de l'ensemble."], bandes: [0, "Il faudrait une bande pour presque chaque âge."] } },
  5: { cat: { bandes: [2, "Parfait pour comparer des choix."] }, groupe: { empile: [2, "On voit le total et la part de chaque groupe."], multi: [2, "On compare bien les deux groupes entre eux."], bandes: [1, "On verrait le total, mais pas les groupes."] }, age: { tiges: [2, "On voit chaque âge et la forme de l'ensemble."], empile: [0, "Il n'y a pas de parties à empiler ici."] } },
  6: { cat: { bandes: [2, "Les choix sont des catégories séparées : les bandes aussi."], ligne: [0, "Une ligne brisée montre un changement dans le temps. Il n'y a pas d'ordre entre ces choix."] }, age: { histo: [2, "Les âges se suivent : on les regroupe en intervalles et les bandes se touchent."], bandes: [0, "Une bande par âge donnerait beaucoup trop de bandes."] }, temps: { ligne: [2, "La température change d'heure en heure : on suit la ligne."], histo: [0, "L'histogramme compte des données par intervalle. Ici, on suit une mesure dans le temps."] } }
};
var AT_SRC = { cat: "Les réponses au sondage", groupe: "Les réponses des enfants et des adultes", age: "L'âge des personnes", temps: "La température de la journée" };
ACT.push({ id: "atelier", nom: "L'atelier des affiches", court: "Choisir et construire le bon diagramme", qui: "troupe", an: [1, 2, 3, 4, 5, 6], coul: "#d99a14", lancer: function (z, an) { AT = { z: z, an: an, d: donnees() }; atDebut(); } });
function atSources() { return Object.keys(AT_CHOIX[AT.an]).filter(function (s) { return !AT.d.sans && !AT.d.maison || s == "cat" || s == "temps"; }); }
function atDebut() { AT.ph = "choix"; AT.src = "cat"; AT.type = null; AT.msg = ""; atMaj(); }
function atPlan() {
  var d = AT.d, a, q, v, t; AT.src = AT.src || "cat";
  if (AT.src == "age" && AT.type != "tiges") { a = d.gens.map(function (p) { return p.a; }); v = [[0, 1, 2, 3, 4].map(function (q) { return a.filter(function (x) { return Math.floor(x / 20) == q; }).length; })]; return { cats: [0, 1, 2, 3, 4].map(function (q) { return { n: q * 20 + " à " + (q * 20 + 19), c: "#8a5bb0" }; }), v: v, x: "Âge en années", y: "Nombre de personnes", titre: "Âge des personnes interrogées" }; }
  if (AT.src == "temps") { if (!AT.tmp) { t = hasard(9, 14); AT.tmp = [0, 2, 5, 9, 11, 10, 7, 3].map(function (x) { return t + x + hasard(-1, 1); }); } return { cats: [8, 10, 12, 14, 16, 18, 20, 22].map(function (x) { return { n: x + " h" }; }), v: [AT.tmp], x: "Heure de la journée", y: "Température (°C)", titre: "Température au fil de la journée", src: "Station météo du parc" }; }
  return { cats: d.cats, v: AT.src == "groupe" ? parAge(d) : [comptes(d)], noms: AT.src == "groupe" ? ["Enfants", "Adultes"] : null, y: "Nombre de réponses", titre: d.q };
}
function atMaj() { ({ choix: atChoix, bati: atBati, ordre: atOrdre, affiche: atAffiche })[AT.ph](); }
function atChoix() {
  var S = atSources(), c = AT_CHOIX[AT.an][AT.src], l = Object.keys(c);
  if (S.length < 2 && l.length < 2) { atChoisir(l[0]); return; }
  if (AT.d.sans && AT.an >= 4 && AT.src == "cat") { l = l.filter(function (t) { return t != "multi"; }); }
  rendre(AT.z, [h("p.consigne", S.length > 1 ? "Quelles données veux-tu montrer, et avec quel diagramme?" : "Quel diagramme choisis-tu pour montrer les réponses?"), S.length > 1 ? h("div.seg.sources", S.map(function (s) { return bt(AT_SRC[s], "", function () { AT.src = s; AT.msg = ""; AT.type = null; bruit("pas"); atMaj(); }, { "aria-pressed": AT.src == s ? "true" : "false" }); })) : null,
    h("div.trois.grandit", l.map(function (t) { return h("button.porte.typeD", { "aria-pressed": AT.type == t ? "true" : "false", on: function () { AT.type = t; AT.msg = c[t][1]; AT.nt = c[t][0]; bruit(c[t][0] ? "sou" : "non"); atMaj(); } }, [des(atVignette(t), "vign"), h("b", AT_TYPES[t][0]), h("span", AT_TYPES[t][1])]); })),
    AT.msg ? h("div.retour", h("p" + (AT.nt ? (AT.nt == 2 ? ".juste" : "") : ".indice"), AT.msg)) : null, h("div.actions", [bt("Construire ce diagramme", "gros", function () { atChoisir(AT.type); }, { disabled: !AT.type || !AT.nt })])]);
}
function atVignette(t) { var c = [{ n: "", o: AT.d.cats[0].o, c: "#e9705f" }, { n: "", o: AT.d.cats[1].o, c: "#3f7fc4" }, { n: "", o: AT.d.cats[2].o, c: "#d99a14" }]; if (t == "tiges") { return svg("0 0 200 120", [0, 1, 2, 3].map(function (i) { return T(40, 28 + i * 27, String(i), 20, ENCRE) + ["2 4 7", "0 1 5 8", "3 3 6", "1"][i].split(" ").map(function (x, k) { return T(84 + k * 26, 28 + i * 27, x, 20, "#d99a14"); }).join(""); }).join("") + P("M60 6 V114", "", ENCRE, 3)); } return diag({ type: t, cats: c, v: t == "multi" || t == "empile" ? [[3, 5, 2], [4, 2, 4]] : [[3, 5, 2]], etiq: false, w: 300, h: 190, ech: 1, max: t == "empile" ? 8 : (t == "histo" || t == "bandes" || t == "ligne" ? 6 : undefined) }).replace(/<text[^>]*>[^<]*<.text>/g, ""); }
function atChoisir(t) {
  var p; AT.type = t; AT.ph = "bati"; AT.titre = ""; AT.etiq = false; AT.source = false; AT.faux = null; AT.fini = false; AT.msg = ""; AT.tenu = 0; AT.tmp = null;
  AT.p = p = atPlan(); AT.vals = p.v.map(function (l) { return l.map(function () { return 0; }); }); AT.mx = t == "empile" ? Math.max.apply(null, p.v[0].map(function (x, i) { return x + p.v[1][i]; })) : Math.max.apply(null, p.v.map(function (l) { return Math.max.apply(null, l); }));
  AT.ech = AT.an <= 2 ? 1 : 0; if (AT.type == "tiges") { AT.ages = melanger(AT.d.gens.map(function (x) { return x.a; })).slice(0, 12); AT.pl = []; AT.ech = 1; } atMaj();
}
function atTitres() { var d = AT.d, p = AT.p; return AT.src == "cat" || AT.src == "groupe" ? [p.titre, "Mon diagramme", "Tout le monde veut " + minus(d.cats[rangMax(comptes(d))].n) + "!"] : [p.titre, "Mon diagramme", "Des nombres intéressants"]; }
function atSource() { return AT.p.src || AT.d.src; }
function atPlafond() { var e = AT.ech || 1; return Math.ceil((AT.mx * 1.04 + 0.5) / e) * e; }
function atOpts(v, plus) { var p = AT.p, o = { type: AT.type, cats: p.cats, v: v, noms: p.noms, ech: AT.ech, max: atPlafond(), titre: AT.titre, etiq: AT.etiq || AT.type == "picto" && AT.an == 1, x: AT.etiq ? p.x : "", y: AT.etiq ? p.y : "", src: AT.source ? atSource() : "", faux: AT.faux }, a; for (a in (plus || {})) { o[a] = plus[a]; } return o; }
function atEchelles() { var m = AT.mx, l = [1, 2, 5, 10].filter(function (e) { return m / e <= 24; }); return l; }
function atBati() {
  var p = AT.p, t = AT.type, pret = AT.ech > 0;
  if (t == "tiges") { atTiges(); return; }
  rendre(AT.z, [h("p.consigne", AT.fini ? "Le diagramme est prêt!" : (pret ? "Donne à chaque " + (t == "ligne" ? "point" : (t == "picto" ? "colonne" : "bande")) + " la bonne hauteur." : "Choisis d'abord l'échelle : chaque " + (t == "picto" ? "image" : "graduation") + " vaut combien?")),
    h("div.etabliA.grandit", [h("div.gaucheA", [h("table.donnees.serre", [h("thead", h("tr", ["", p.noms ? p.noms[0] : p.y].concat(p.noms ? [p.noms[1]] : []).map(function (x) { return h("th", x); }))), h("tbody", p.cats.map(function (c, i) { return h("tr" + (AT.faux && AT.faux[i] ? ".faux" : ""), [h("td", c.n)].concat(p.v.map(function (l) { return h("td", String(l[i])); }))); }))]),
      AT.an >= 3 && !AT.fini ? h("div.regl.cote1", [h("span", "Échelle"), h("div.seg", atEchelles().map(function (e) { return bt("de " + e, "", function () { AT.ech = e; bruit("pas"); atMaj(); }, { "aria-pressed": AT.ech == e ? "true" : "false" }); }))]) : null,
      pret && !AT.fini ? h("div.regl", [h("span", "Titre"), h("div.pileB", melangeFixe(atTitres(), AT.d.gens.length).map(function (x) { return bt(x, "", function () { AT.titre = x; bruit("pas"); atMaj(); }, { "aria-pressed": AT.titre == x ? "true" : "false" }); }))]) : null,
      pret && !AT.fini ? h("div.seg", [bt("Étiquettes", "", function () { AT.etiq = !AT.etiq; bruit("pas"); atMaj(); }, { "aria-pressed": AT.etiq ? "true" : "false" }), bt("Source", "", function () { AT.source = !AT.source; bruit("pas"); atMaj(); }, { "aria-pressed": AT.source ? "true" : "false" })]) : null, AT.msg ? h("p" + (AT.fini ? ".juste" : ".indice"), AT.msg) : null]),
      h("div.droiteA", [p.noms && !AT.fini ? h("div.seg", p.noms.map(function (n, s) { return bt(n, "", function () { AT.tenu = s; atMaj(); }, { "aria-pressed": AT.tenu == s ? "true" : "false" }); })) : null, h("div.papierD", { html: diag(atOpts(AT.vals)) }), pret && !AT.fini ? h("div.manettes" + (t == "picto" || t == "points" ? ".large" : "") + (p.cats.length > 5 ? ".haut" : ""), p.cats.map(function (c, i) { return h("div.pasapas", [bt("−", "", function () { atPas(i, -1); }, { "aria-label": "Baisser " + c.n, disabled: AT.vals[AT.tenu][i] <= 0 }), h("output", String(AT.vals[AT.tenu][i])), bt("+", "", function () { atPas(i, 1); }, { "aria-label": "Monter " + c.n, disabled: AT.vals[AT.tenu][i] >= atPlafond() })]); })) : null])]),
    h("div.actions", [bt("Changer de diagramme", "", atDebut), AT.fini ? null : (pret && p.v[0].some(function (x) { return x > 12; }) ? bt("Monter par " + (AT.saut || 1), "", function () { AT.saut = AT.saut == 5 ? 1 : 5; atMaj(); }, { "aria-label": "Changer le pas des boutons" }) : null), AT.fini ? atSuite() : bt("Vérifier", "gros", atVerif, { disabled: !pret })])]);
}
function melangeFixe(l, g) { var k = g % l.length; return l.slice(k).concat(l.slice(0, k)); }
function atPas(i, s) { AT.vals[AT.tenu][i] = entre(AT.vals[AT.tenu][i] + s * (AT.saut || 1), 0, atPlafond()); AT.faux = null; AT.msg = ""; bruit("pas"); atMaj(); }
function atVerif() {
  var p = AT.p, f = p.cats.map(function (c, i) { return p.v.some(function (l, s) { return l[i] != AT.vals[s][i]; }); }), m = [];
  AT.faux = null;
  if (f.some(function (x) { return x; })) { AT.faux = f; AT.msg = "Compare encore les colonnes encadrées avec le tableau."; bruit("non"); atMaj(); return; }
  if (!AT.titre) { m.push("un titre"); } if (!AT.etiq) { m.push("les étiquettes"); } if (!AT.source) { m.push("la source des données"); }
  if (m.length) { AT.msg = "Les nombres sont justes. Il manque " + m.join(" et ") + "."; bruit("non"); atMaj(); return; }
  if (AT.titre != p.titre) { AT.msg = "Le titre doit dire de quoi parlent les données, sans donner d'opinion."; bruit("non"); atMaj(); return; }
  atGagne();
}
function atGagne() { AT.fini = true; AT.msg = AT.an >= 4 ? "Un lecteur comprendrait tout sans te poser de question." : "Tout y est : les nombres, le titre, les étiquettes et la source."; jouee("atelier"); bruit("bon"); atMaj(); }
function atSuite() { if (AT.an == 1) { return bt("Mettre les réponses en ordre", "gros", function () { AT.ph = "ordre"; AT.or = []; AT.msg = ""; atMaj(); }); } if (AT.an >= 4) { return bt("Monter l'affiche", "gros", function () { AT.ph = "affiche"; AT.faits = []; AT.fond = "#fff3c4"; atMaj(); }); } return btFin(); }
function atTiges() {
  var a = AT.ages[AT.pl.length], tg = [], i, m = Math.floor(Math.max.apply(null, AT.ages) / 10); for (i = 0; i <= m; i++) { tg.push(i); }
  if (a === undefined && !AT.fini) { AT.fini = true; jouee("atelier"); bruit("bon"); }
  rendre(AT.z, [h("p.consigne", AT.fini ? "Les feuilles sont en ordre. Le diagramme est prêt!" : "La tige montre les dizaines, la feuille montre les unités. Où va cet âge?"), h("div.tigesA.grandit", [h("div.ageC", AT.fini ? [h("p.question", "Quel groupe d'âges revient le plus? Y a-t-il un trou?")] : [h("p", "Une personne de"), h("strong", a + " ans"), AT.msg ? h("p.indice", AT.msg) : h("p.mini", (AT.pl.length + 1) + " sur " + AT.ages.length)]),
    h("div.tableT", [h("div.entT", [h("b", "Tiges"), h("b", "Feuilles")])].concat(tg.map(function (q) { return h("button.ligneT", { disabled: AT.fini, on: function () { if (Math.floor(a / 10) == q) { AT.pl.push(a); AT.msg = ""; bruit("sou"); } else { AT.msg = "Combien de dizaines y a-t-il dans " + a + "?"; bruit("non"); } atMaj(); } }, [h("b", String(q)), h("span", AT.pl.filter(function (x) { return Math.floor(x / 10) == q; }).sort(function (x, y) { return x - y; }).map(function (x) { return x % 10; }).join("   "))]); })))]),
    h("div.actions", [bt("Changer de diagramme", "", atDebut), AT.fini ? atSuite() : null])]);
}
function atOrdre() {
  var k = comptes(AT.d), o = ordreCats(k), r = AT.d.cats.map(function (c, i) { return i; }).filter(function (i) { return AT.or.indexOf(i) < 0; }), ok = !r.length;
  rendre(AT.z, [h("p.consigne", ok ? "De la plus fréquente à la moins fréquente : c'est réussi!" : (AT.or.length ? "Et ensuite, laquelle vient après?" : "Touche la réponse la plus fréquente.")), h("div.ordreA.grandit", [h("div.papierD", { html: diag(atOpts(AT.vals)) }), h("div.podium", AT.or.map(function (i, n) { return h("div.marche", { st: "--ht:" + (100 - n * 17) + "%" }, [des(obj(AT.d.cats[i].o), "ico"), h("b", AT.d.cats[i].n), h("strong", String(k[i]))]); }))]), h("div.choix", r.map(function (i) { return h("button", { on: function () { if (k[i] == k[o[AT.or.length]]) { AT.or.push(i); AT.msg = ""; bruit("sou"); if (AT.or.length == AT.d.cats.length) { bruit("bon"); } } else { AT.msg = "Regarde encore la hauteur des colonnes."; bruit("non"); } atMaj(); } }, [des(obj(AT.d.cats[i].o), "ico"), AT.d.cats[i].n]); })), AT.msg ? h("p.indice", AT.msg) : null, h("div.actions", [bt("Revoir le diagramme", "", function () { AT.ph = "bati"; atMaj(); }), ok ? btFin() : null])]);
}
function atPhrases() {
  var d = AT.d, k = comptes(d), n = d.gens.length, o = ordreCats(k), a = d.cats[o[0]].n, z = d.cats[o[o.length - 1]].n, v = d.gens.map(function (p) { return p.n; }), g = parAge(d), ag = d.gens.map(function (p) { return p.a; }), l = [];
  if (AT.src == "temps") { v = AT.p.v[0]; l = ["Le plus chaud de la journée : " + Math.max.apply(null, v) + " °C.", "Entre le plus froid et le plus chaud, il y a " + etendue(v) + " degrés d'écart.", "La température monte jusqu'à " + AT.p.cats[rangMax(v)].n + "."]; return l; }
  if (AT.src == "age") { return ["La personne la plus jeune a " + Math.min.apply(null, ag) + " ans, la plus âgée en a " + Math.max.apply(null, ag) + ".", "L'âge médian est de " + nombre(mediane(ag)) + " ans.", ag.filter(function (x) { return x < 18; }).length + " personnes sur " + n + " sont des enfants."]; }
  l = [cap(a) + " arrive en tête avec " + k[o[0]] + " réponses sur " + n + (AT.an >= 5 ? ", soit " + pct(k[o[0]] / n) : "") + ".", cap(z) + " ferme la marche avec " + plur(k[o[o.length - 1]], "réponse") + "."];
  if (!d.sans && !d.maison) { l.push("Chez les enfants, la réponse la plus fréquente est " + minus(d.cats[rangMax(g[0])].n) + "."); } if (!d.maison || d.nums) { l.push("En moyenne : " + nombre(Math.round(moyenne(v) * 10) / 10) + " " + d.nn + "."); } return l;
}
function atAffiche() {
  var ph = atPhrases(), dia = AT.type == "tiges" ? null : diag(atOpts(AT.vals, { titre: "" }));
  function aff() { return h("div.afficheP", { st: "background:" + AT.fond }, [h("h2", AT.p.titre || AT.d.q), h("div.corpsP", [dia ? h("div", { html: dia }) : h("div", tiges(AT.d.gens.map(function (p) { return p.a; }))), h("div.motsP", AT.faits.map(function (i) { return h("p", ph[i]); }))]), h("p.concl", AT.mot || ""), h("footer", "Source : " + atSource())]); }
  var champ = h("input", { type: "text", maxlength: 110, value: AT.mot || "", placeholder: "Notre conclusion, dans nos mots", "aria-label": "Notre conclusion" }), zone = h("div.zoneAff", aff());
  champ.addEventListener("input", function () { AT.mot = champ.value; rendre(zone, aff()); });
  rendre(AT.z, [h("p.consigne", "Ton infographie doit raconter une histoire en quelques secondes."), h("div.etabliA.grandit", [h("div.gaucheA", [h("h3", "Choisis deux faits"), h("div.pileB", ph.map(function (t, i) { var on = AT.faits.indexOf(i) >= 0; return bt(t, "", function () { if (on) { AT.faits.splice(AT.faits.indexOf(i), 1); } else { AT.faits.push(i); } bruit("pas"); atMaj(); }, { "aria-pressed": on ? "true" : "false", disabled: !on && AT.faits.length >= 2 }); })), champ, h("div.pastilles", ["#fff3c4", "#dff0e4", "#dcecfa", "#fbe0e4", "#ffffff"].map(function (c) { return h("button", { st: "background:" + c, "aria-label": "Couleur de fond", "aria-pressed": AT.fond == c ? "true" : "false", on: function () { AT.fond = c; atMaj(); } }); }))]), zone]),
    h("div.actions", [bt("Revoir le diagramme", "", function () { AT.ph = "bati"; atMaj(); }), bt("Imprimer l'affiche", "", function () { rendre(el("papier"), aff()); el("papier").className = "aff"; imprimer(); }), btFin()])]);
}

/* ---------- LA BALANÇOIRE : mode, médiane, moyenne, étendue ---------- */
var BA = null;
ACT.push({ id: "balance", nom: "La balançoire", court: "Faire bouger la moyenne, la médiane et le mode", qui: "samuel", an: [2, 3, 4, 5, 6], coul: "#3f8fbf", lancer: function (z, an) { var d = donnees(); BA = { z: z, an: an, d: d, v0: valeurs(d, an), vu: {}, vue: an == 3 || an == 4 ? "partage" : "bascule", defi: null, met: 1 }; if (d.maison && !d.nums) { BA.v0 = [2, 3, 3, 4, 5, 3, 6, 2, 4, 3]; } BA.v = BA.v0.slice(); BA.piv = 5; baMaj(); } });
var BA_MES = { mode: "Mode", med: "Médiane", moy: "Moyenne", ete: "Étendue" };
var BA_DEF = { mode: "la valeur qui revient le plus souvent", med: "la valeur du milieu quand tout est en ordre", moy: "ce que chacun aurait si tout était partagé également", ete: "l'écart entre la plus petite et la plus grande valeur" };
function baMesures() { return { 2: ["mode"], 3: ["mode", "moy"], 4: ["mode", "med", "moy"], 5: ["mode", "med", "moy"], 6: ["mode", "med", "moy", "ete"] }[BA.an]; }
function baDefis() {
  var l = [["Fais apparaître un mode de 7.", function (v) { var m = modes(v); return m.length == 1 && m[0] == 7; }], ["Construis un ensemble de 6 blocs qui a deux modes.", function (v) { return v.length == 6 && modes(v).length == 2; }]];
  if (BA.an >= 3) { l = l.concat([["Construis 5 blocs, tous différents, avec une moyenne de 4.", function (v) { return v.length == 5 && moyenne(v) == 4 && modes(v).length === 0; }], ["Avec 6 blocs, garde une moyenne de 5 et place un bloc sur 0.", function (v) { return v.length == 6 && moyenne(v) == 5 && v.indexOf(0) >= 0; }]]); }
  if (BA.an >= 4) { l = l.concat([["Construis 7 blocs : médiane 3, moyenne 5.", function (v) { return v.length == 7 && mediane(v) == 3 && moyenne(v) == 5; }], ["Construis 5 blocs où le mode est plus grand que la moyenne.", function (v) { var m = modes(v); return v.length == 5 && m.length == 1 && m[0] > moyenne(v); }]]); }
  if (BA.an >= 6) { l = l.concat([["Construis 6 blocs : étendue 8, moyenne 5.", function (v) { return v.length == 6 && etendue(v) == 8 && moyenne(v) == 5; }]]); }
  return l;
}
function baValeur(m, v) { var x; v = v || BA.v; if (!v.length) { return "aucune donnée"; } if (m == "mode") { x = modes(v); return !x.length ? "aucun mode" : x.join(" et "); } return nombre(Math.round((m == "med" ? mediane(v) : (m == "moy" ? moyenne(v) : etendue(v))) * 100) / 100); }
function baTouche(x) { var i; if (BA.met) { if (BA.v.length >= 14) { dire("La planche est pleine."); return; } BA.v.push(x); bruit("sou"); } else { i = BA.v.indexOf(x); if (i < 0) { return; } BA.v.splice(i, 1); bruit("pas"); } BA.bravo = false; baDefiOk(); baMaj(); }
function baDefiOk() { if (BA.defi && BA.defi[1](BA.v)) { BA.bravo = true; jouee("balance"); bruit("bon"); } }
function baMaj() {
  var a = BA.an, v = BA.v, ms = baMesures(), dernier;
  if (BA.vue == "partage") { baPartage(); return; }
  if (BA.vue == "deux") { baDeux(); return; }
  rendre(BA.z, [h("p.consigne", BA.defi ? ["Défi : " + BA.defi[0], BA.bravo ? h("b", "Réussi!") : null] : BA.d.nq + " Voici " + v.length + " réponses."),
    h("div.bascule.grandit", [h("div.planche", { html: baScene() }), h("div.touches", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (x) { return bt(String(x), "", function () { baTouche(x); }, { "aria-label": (BA.met ? "Ajouter un bloc à " : "Retirer un bloc à ") + x }); }))]),
    h("div.sousB", [h("div.seg", [bt("Ajouter des blocs", "", function () { BA.met = 1; baMaj(); }, { "aria-pressed": BA.met ? "true" : "false" }), bt("Retirer des blocs", "", function () { BA.met = 0; baMaj(); }, { "aria-pressed": BA.met ? "false" : "true" })]), a >= 3 ? h("div.pasapas", [bt("◀", "", function () { BA.piv = entre(Math.round((BA.piv - 0.5) * 10) / 10, 0, 10); bruit("pas"); baMaj(); }, { "aria-label": "Pivot vers la gauche" }), h("b", "Pivot"), bt("▶", "", function () { BA.piv = entre(Math.round((BA.piv + 0.5) * 10) / 10, 0, 10); bruit("pas"); baMaj(); }, { "aria-label": "Pivot vers la droite" })]) : null]),
    h("div.mesures", ms.map(function (m) { var on = BA.vu[m]; return h("button.mesure.m_" + m, { "aria-pressed": on ? "true" : "false", on: function () { BA.vu[m] = !on; if (!on && m == "moy" && v.length) { BA.piv = moyenne(v); } bruit("sou"); baMaj(); } }, [h("b", BA_MES[m]), h("strong", on ? baValeur(m) : "?"), h("span", on ? BA_DEF[m] : "Dévoiler")]); })),
    BA.vu.med && v.length ? h("div.file", [h("span", "En ordre :")].concat(v.slice().sort(function (x, y) { return x - y; }).map(function (x, i) { var n = v.length, mi = n % 2 ? i == (n - 1) / 2 : i == n / 2 || i == n / 2 - 1; return h("i" + (mi ? ".mi" : ""), String(x)); }))) : null,
    h("div.actions", [a == 3 || a == 4 ? bt("Partage égal", "", function () { BA.vue = "partage"; baMaj(); }) : null, a == 6 && !BA.d.sans && !BA.d.maison ? bt("Comparer deux quartiers", "", function () { BA.vue = "deux"; baMaj(); }) : null, bt("Un défi", "", function () { var l = baDefis(); do { dernier = choisir(l); } while (BA.defi && dernier[0] == BA.defi[0]); BA.defi = dernier; BA.bravo = false; BA.v = []; BA.vu = {}; baMaj(); }), BA.defi || v.join() != BA.v0.join() ? bt("Revenir aux données", "", function () { BA.defi = null; BA.v = BA.v0.slice(); BA.vu = {}; baMaj(); }) : null, btFin()])]);
  if (Object.keys(BA.vu).length >= ms.length) { jouee("balance"); }
}
function baScene() {
  var v = BA.v, W = 1000, H = 300, u = 80, x0 = 100, p = x0 + BA.piv * u, f = BA.an < 3 ? 0 : (v.length ? moyenne(v) - BA.piv : 0), ang = entre(f * 5, -9, 9), k = {}, d = "", i, mo = modes(v);
  if (Math.abs(f) < 0.02) { ang = 0; }
  for (i = 0; i <= 10; i++) { d += P("M" + (x0 + i * u) + " 224 V236", "", "#ffffff", 3); }
  v.forEach(function (x) { k[x] = (k[x] || 0) + 1; d += "<rect x='" + (x0 + x * u - 25) + "' y='" + (222 - k[x] * 30) + "' width='50' height='28' rx='5' fill='" + (BA.vu.mode && mo.indexOf(x) >= 0 ? "#d9607a" : "#3f8fbf") + "'/>"; });
  if (BA.vu.med && v.length) { d += P("M" + (x0 + mediane(v) * u) + " 222 V30", "", "#d99a14", 4).replace("/>", " stroke-dasharray='9 8'/>") + T(x0 + mediane(v) * u, 22, "médiane", 19, "#93690a"); }
  if (BA.vu.ete && v.length) { i = Math.min.apply(null, v); d += P("M" + (x0 + i * u) + " 262 H" + (x0 + Math.max.apply(null, v) * u), "", "#8a5bb0", 6) + C(x0 + i * u, 262, 8, "#8a5bb0") + C(x0 + Math.max.apply(null, v) * u, 262, 8, "#8a5bb0"); }
  return "<svg viewBox='0 0 1000 300' role='img' aria-label='Blocs aux valeurs " + v.join(", ") + "'>" + "<g transform='rotate(" + ang.toFixed(2) + " " + p + " 232)' class='poutre'>" + R(x0 - 45, 222, 10 * u + 90, 16, "#17324d", 8) + d + "</g>" + (BA.an >= 3 ? P("M" + p + " 240 L" + (p - 34) + " 294 H" + (p + 34) + "Z", ang === 0 && v.length ? "#2f9d77" : "#e9705f") : R(x0 + 40, 238, 16, 56, "#b9c7d3") + R(x0 + 10 * u - 56, 238, 16, 56, "#b9c7d3")) + "</svg>";
}
/* moyenne vue comme un partage égal */
function baPartage() {
  if (!BA.t) { BA.t = BA.v0.slice(0, 5); while (somme(BA.t) % 5) { BA.t[BA.t.indexOf(Math.max.apply(null, BA.t))] -= 1; } if (somme(BA.t) === 0) { BA.t = [2, 5, 3, 6, 4]; } if (etendue(BA.t) < 2) { BA.t = [2, 5, 3, 6, 4]; } BA.t0 = BA.t.slice(); }
  var t = BA.t, egal = etendue(t) === 0, s = BA.pris;
  rendre(BA.z, [h("p.consigne", egal ? "Tout le monde en a " + t[0] + " : c'est la moyenne." : (s === undefined ? "Partage également. Touche une tour pour prendre un bloc." : "Touche la tour qui reçoit le bloc.")), h("div.tours.grandit", t.map(function (n, i) { var b = [], j; for (j = 0; j < n; j++) { b.push(h("i")); } return h("button.tour" + (s === i ? ".pris" : ""), { on: function () { if (egal) { return; } if (BA.pris === undefined) { if (t[i]) { BA.pris = i; bruit("pas"); } } else { if (BA.pris != i) { t[BA.pris] -= 1; t[i] += 1; bruit("sou"); } BA.pris = undefined; if (etendue(t) === 0) { bruit("bon"); jouee("balance"); } } baMaj(); }, "aria-label": "Tour " + (i + 1) + ", " + n + " blocs" }, [h("span.colT", b), h("b", String(n))]); })),
    egal ? h("p.grand.cent", "(" + BA.t0.join(" + ") + ") ÷ " + t.length + " = " + somme(BA.t0) + " ÷ " + t.length + " = " + t[0]) : h("p.mini.cent", "Le total ne change pas : " + BA.t0.join(" + ") + " = " + somme(BA.t0)),
    h("div.actions", [bt("Voir la balançoire", "", function () { BA.vue = "bascule"; baMaj(); }), bt("D'autres tours", "", function () { do { BA.t = [0, 0, 0, 0, 0].map(function () { return hasard(1, 8); }); } while (somme(BA.t) % 5 || etendue(BA.t) < 3); BA.t0 = BA.t.slice(); BA.pris = undefined; baMaj(); }), btFin()])]);
}
function baDeux() {
  if (!BA.autre) { BA.autre = valeurs({ gens: echantillon(BA.d.e, [0, 1, 2, 3, 4], 30, false, true).map(function (p) { p.n = entre(p.n + choisir([0, 1, 2]), 0, 10); return p; }) }, 6); }
  var l = [["Notre quartier", BA.v0, "#3f8fbf"], ["Le quartier voisin", BA.autre, "#e9705f"]], ms = baMesures();
  rendre(BA.z, [h("p.consigne", "Deux ensembles de données. Qu'est-ce qui les distingue vraiment?"), h("div.deuxB.grandit", l.map(function (x) { var k = []; for (var i = 0; i <= 10; i++) { k.push(x[1].filter(function (y) { return y == i; }).length); } return h("div.papierD", { html: diag({ type: "bandes", cats: k.map(function (y, i) { return { n: String(i), c: x[2] }; }), v: [k], ech: 1, max: 5, titre: x[0], h: 300 }) }); })),
    h("table.donnees.serre", [h("thead", h("tr", [""].concat(ms.map(function (m) { return BA_MES[m]; })).map(function (t) { return h("th", t); }))), h("tbody", l.map(function (x) { return h("tr", [h("td", x[0])].concat(ms.map(function (m) { return h("td", BA.vu["d" + m] ? baValeur(m, x[1]) : "?"); }))); }))]),
    h("div.actions", [bt("Retour à la balançoire", "", function () { BA.vue = "bascule"; baMaj(); }), h("div.seg", ms.map(function (m) { return bt(BA_MES[m], "", function () { BA.vu["d" + m] = !BA.vu["d" + m]; bruit("sou"); baMaj(); }, { "aria-pressed": BA.vu["d" + m] ? "true" : "false" }); })), btFin()])]);
}

/* ---------- LE JOURNAL LOUCHE : lire, vérifier, démasquer ---------- */
var JO = null;
ACT.push({ id: "journal", nom: "Le Journal louche", court: "Démasquer les titres et les diagrammes trompeurs", qui: "victor", an: [1, 2, 3, 4, 5, 6], coul: "#5d6b78", lancer: function (z, an) { JO = { z: z, an: an, d: donnees(), k: 0 }; if (an <= 4) { JO.ph = "titres"; JO.l = joTitres(); } else { JO.ph = "ruse"; JO.l = joRuses(); } JO.pt = 0; joMaj(); } });
function joMaj() { ({ titres: joVueTitres, ruse: joVueRuse, tromper: joTromper })[JO.ph](); }
function joUne(titre, corps, src) { return h("div.une", [h("div.manchette", [h("span", "Édition du quartier"), h("b", "Le Journal louche"), h("span", "Victor, rédacteur en chef")]), h("h2", titre), corps, src ? h("p.srcU", src) : null]); }
/* 1re à 4e : le titre dit-il vrai? réponse 1 vrai, 0 faux, 2 on ne peut pas le savoir */
function joTitres() {
  var d = JO.d, k = comptes(d), o = ordreCats(k), n = d.gens.length, A = d.cats[o[0]].n, B = d.cats[o[1]].n, Z = d.cats[o[o.length - 1]].n, a = JO.an, l = [], v, f = d.sans, kB = k[o[1]], kZ = k[o[o.length - 1]];
  l.push([(f ? cap(minus(B)) + " revient" : B + " est le choix") + " le plus souvent!".replace("le plus souvent!", f ? "le plus souvent!" : "le plus populaire!"), k[o[0]] == kB ? 1 : 0, "C'est " + minus(A) + " qui a la plus haute colonne."]);
  l.push([A + " obtient " + k[o[0]] + " réponses.", 1, "On le lit directement sur le diagramme."]);
  l.push(["Plus de réponses pour " + minus(B) + " que pour " + minus(Z) + ".", kB > kZ ? 1 : 0, kB + " et " + kZ + " : on compare les deux colonnes."]);
  l.push([f ? "Demain, ce sera encore " + minus(A) + "!" : "L'an prochain, tout le monde voudra " + minus(A) + "!", 2, "Le diagramme montre ce qui s'est passé. Il ne parle pas de l'avenir."]);
  if (kZ > 0) { l.push(["Personne n'a choisi " + minus(Z) + ".".replace("Personne n'a choisi", ""), 0, "La colonne est petite, mais elle n'est pas vide : " + plur(kZ, "réponse") + "."]); }
  if (!f) { l.push(["Les gens choisissent " + minus(A) + " parce que c'est moins cher.", 2, "On a demandé quoi, pas pourquoi."]); }
  if (a >= 3) { v = k[o[0]] * 2 > n; l.push(["Plus de la moitié des réponses vont à " + minus(A) + ".", v ? 1 : 0, "La moitié de " + n + ", c'est " + nombre(n / 2) + ". " + cap(minus(A)) + " en a " + k[o[0]] + "."]); if (kZ) { v = k[o[0]] >= 2 * kZ; l.push([A + " obtient au moins deux fois plus de réponses que " + minus(Z) + ".", v ? 1 : 0, "Deux fois " + kZ + ", c'est " + 2 * kZ + ". On compare avec " + k[o[0]] + "."]); } }
  if (a == 4 && !f && !d.maison) { v = parAge(d); l.push(["Chez les enfants, " + minus(A) + " arrive en tête.", v[0][o[0]] == Math.max.apply(null, v[0]) ? 1 : 0, "Ici, le diagramme mélange tout le monde. Il faut retourner aux données : " + v[0][o[0]] + " enfants ont fait ce choix."]); }
  return melanger(l).slice(0, 6);
}
function joVueTitres() {
  var q = JO.l[JO.i = JO.i || 0], R3 = ["Faux", "Vrai", "On ne peut pas le savoir"];
  if (!q) { jouee("journal"); rendre(JO.z, [h("div.centre.grandit", [des(gens("victor", 0), "buste"), h("p.grand", JO.pt + " titres sur " + JO.l.length + " bien vérifiés du premier coup."), h("p", "Victor promet de relire ses diagrammes. Écrivez à sa place un titre qui dit vrai.")]), h("div.actions", [bt("Vérifier d'autres titres", "", function () { JO.i = 0; JO.pt = 0; JO.l = joTitres(); joMaj(); }), btFin()])]); return; }
  rendre(JO.z, [h("p.consigne", ["Le titre dit-il vrai? ", h("b", (JO.i + 1) + " sur " + JO.l.length)]), h("div.redac.grandit", [joUne(q[0], h("div.diaU", { html: diagDe(JO.d, { titre: "", src: "", ech: JO.an <= 2 ? (JO.d.gens.length > 14 ? 2 : 1) : undefined, type: JO.an == 1 ? "picto" : "bandes" }) }), "Source : " + JO.d.src), h("div.cote", [des(gens("victor", JO.rep === undefined ? 2 : 0), "buste"), JO.rep === undefined ? h("p", "« Un excellent titre, non? »") : h("p" + (JO.rep == q[1] ? ".juste" : ".indice"), (JO.rep == q[1] ? "Bien vu! " : R3[q[1]] + ". ") + q[2]), h("div.pileB", [1, 0, 2].map(function (r) { return bt(R3[r], "", function () { JO.rep = r; if (r == q[1]) { JO.pt += 1; } bruit(r == q[1] ? "bon" : "non"); joMaj(); }, { disabled: JO.rep !== undefined, "aria-pressed": JO.rep == r ? "true" : "false" }); }))])]),
    h("div.actions", [h("p.mini", "Regarde les colonnes avant de répondre."), bt("Titre suivant", "gros", function () { JO.i += 1; JO.rep = undefined; joMaj(); }, { disabled: JO.rep === undefined })])]);
}
/* 5e et 6e : les ruses. ou : l'endroit suspect */
var JO_OU = [["titre", "Le titre"], ["axe", "L'axe vertical"], ["formes", "Les bandes ou les images"], ["choix", "Les choix montrés"], ["source", "La source"]];
function joRuses() {
  var d = JO.d, k = comptes(d), o = ordreCats(k), n = d.gens.length, A = d.cats[o[0]], B = d.cats[o[1]], kA = k[o[0]], kB = k[o[1]], paire, bas, l = [], e, t3, sans, vrai = { titre: d.q, src: "" };
  if (kA - kB < 2 || kB < 4) { kA = 26; kB = 23; k = k.map(function (x, i) { return i == o[0] ? 26 : (i == o[1] ? 23 : Math.min(x, 9)); }); JO.exemple = true; }
  paire = [A, B]; bas = Math.max(0, kB - Math.max(1, Math.round((kA - kB) / 3))); if (bas < 2) { bas = Math.max(0, kB - 1); }
  l.push({ ou: "axe", t: A.n + " écrase " + minus(B.n) + "!", f: { cats: paire, v: [[kA, kB]], min: bas, max: kA + 1, ech: Math.max(1, Math.ceil((kA + 1 - bas) / 4)), y: "" }, h: { cats: paire, v: [[kA, kB]] }, r: "L'axe commence à " + bas + " au lieu de 0. À l'œil, une bande paraît " + nombre(Math.round((kA - bas) / Math.max(1, kB - bas) * 10) / 10) + " fois plus haute. Dans les données, c'est " + nombre(Math.round(kA / kB * 10) / 10) + " fois." });
  l.push({ ou: "formes", t: "Un raz-de-marée pour " + minus(A.n) + "!", f: { type: "images", cats: [A, d.cats[o[2] === undefined ? o[1] : o[2]]], v: [[kA, Math.max(3, k[o[2] === undefined ? o[1] : o[2]])]], max: Math.ceil(kA * 1.1) }, h: { cats: [A, d.cats[o[2] === undefined ? o[1] : o[2]]], v: [[kA, Math.max(3, k[o[2] === undefined ? o[1] : o[2]])]] }, r: "L'image grandit en hauteur et en largeur à la fois. Une image deux fois plus haute couvre quatre fois plus de papier : l'œil est trompé. Les images devraient toutes avoir la même taille." });
  l.push({ ou: "formes", t: B.n + " remporte la course!", f: { cats: paire, v: [[kA, kB]], larg: [0.24, 0.94] }, h: { cats: paire, v: [[kA, kB]] }, r: "Les bandes n'ont pas la même largeur. La plus large attire l'œil, même si elle est moins haute : " + kB + " contre " + kA + "." });
  sans = o.slice(1);
  l.push({ ou: "choix", t: B.n + ", le grand favori du quartier!", f: { cats: sans.map(function (i) { return d.cats[i]; }), v: [sans.map(function (i) { return k[i]; })] }, h: { cats: d.cats, v: [k] }, r: "Un choix a disparu : " + minus(A.n) + ", qui a obtenu " + kA + " réponses, le plus grand nombre. Le diagramme est juste, mais incomplet.", ind: "Compte les choix proposés dans le sondage." });
  e = Math.max(4, Math.min.apply(null, k)); t3 = [0, Math.max(1, Math.round(e / 4)), Math.max(2, Math.round(e / 2)), e, Math.max(e * 5, 50), 100].filter(function (x, i, z) { return z.indexOf(x) == i; }).sort(function (a, b) { return a - b; });
  if (Math.min.apply(null, k) >= 2 && kA / Math.min.apply(null, k) >= 2) { l.push({ ou: "axe", t: "Tous les choix presque à égalité!", f: { cats: d.cats, v: [k], grad: t3 }, h: { cats: d.cats, v: [k] }, r: "Les graduations ne suivent pas un pas régulier : " + t3.join(", ") + ". Les grandes différences paraissent toutes petites." }); }
  if (!d.sans) { l.push({ ou: "source", t: "67 % du quartier veut " + minus(B.n) + "!", f: { cats: paire, v: [[1, 2]], ech: 1, max: 3 }, sf: "Source : 3 personnes rencontrées devant chez Victor", h: { cats: d.cats, v: [k], src: "" }, sh: "Source : " + n + " personnes", r: "Trois personnes ne représentent pas un quartier. Deux sur trois, c'est bien 67 %, mais l'échantillon est minuscule et pris au même endroit." }); }
  return melanger(l);
}
function joD(f) { var o = { type: "bandes", src: "", titre: "" }, a; for (a in f) { o[a] = f[a]; } return diag(o); }
function joVueRuse() {
  var q = JO.l[JO.k % JO.l.length], ok = JO.tr == q.ou, src = q.sf || "Source : " + JO.d.src;
  rendre(JO.z, [h("p.consigne", [ok ? "Démasqué! Compare avec un diagramme honnête." : "Quelque chose cloche dans cette page. Où est la ruse?", h("b", (JO.k % JO.l.length + 1) + " sur " + JO.l.length)]), h("div.redac.grandit" + (ok ? ".comparer" : ""), [joUne(q.t, h("div.diaU", { html: joD(q.f) }), src), ok ? h("div.honnete", [h("h3", "La version honnête"), h("div.papierD", { html: joD(q.h) }), h("p.mini", q.sh || src), h("p.juste", q.r)]) : h("div.cote", [des(gens("victor", 2), "buste"), h("p" + (JO.tr ? ".indice" : ""), JO.tr ? (q.ind && JO.nb > 1 ? q.ind : "De ce côté-là, tout est correct. Cherche ailleurs.") : "« Vous ne trouverez rien! »"), h("div.pileB", JO_OU.map(function (x) { return bt(x[1], "", function () { JO.tr = x[0]; JO.nb = (JO.nb || 0) + 1; if (x[0] == "titre") { dire("Le titre exagère, oui. Mais c'est le diagramme qui le fait croire : trouve comment."); } bruit(x[0] == q.ou ? "bon" : "non"); joMaj(); }, { "aria-pressed": JO.tr == x[0] ? "true" : "false" }); }))])]),
    h("div.actions", [bt("À mon tour de tromper", "", function () { JO.ph = "tromper"; JO.t = { min: 0, l: 0.62, c: true, tt: 0 }; joMaj(); }), ok ? bt("Page suivante", JO.k >= 2 ? "" : "gros", function () { JO.k += 1; JO.tr = null; JO.nb = 0; if (JO.k >= 3) { jouee("journal"); } joMaj(); }) : null, (ok && JO.k >= 2) || etapeOk() ? btFin() : null])]);
}
/* l'élève fabrique sa propre tromperie, puis la mesure */
function joTromper() {
  var d = JO.d, k = comptes(d), o = ordreCats(k), a = o[0], b = o[1], kA = k[a], kB = Math.max(1, k[b]), t = JO.t, mxMin = Math.max(0, kB - 1), titres = [d.q, d.cats[a].n + " gagne haut la main!", "On s'en doutait : " + minus(d.cats[a].n) + "!"], larg, oeil, cats, vals, ord = t.c ? d.cats.map(function (c, i) { return i; }) : [a, b];
  t.min = Math.min(t.min, mxMin); cats = ord.map(function (i) { return d.cats[i]; }); vals = ord.map(function (i) { return k[i]; }); larg = ord.map(function (i) { return i == a ? t.l : Math.min(0.62, 1.24 - t.l); });
  oeil = (kA - t.min) * t.l / ((kB - t.min) * Math.min(0.62, 1.24 - t.l));
  function gl(nom, v, mi, ma, pas, fn) { var i = h("input", { type: "range", min: mi, max: ma, step: pas, value: v, "aria-label": nom }); i.addEventListener("input", function () { fn(Number(i.value)); joMaj(); }); return h("label.gliss", [h("span", nom), i]); }
  rendre(JO.z, [h("p.consigne", "Victor t'engage! Fais croire que " + minus(d.cats[a].n) + " gagne de loin, sans mentir sur les nombres."), h("div.redac.grandit", [joUne(titres[t.tt], h("div.diaU", { html: joD({ cats: cats, v: [vals], min: t.min, max: Math.max(kA + 1, t.min + 2), ech: Math.max(1, Math.ceil((kA + 1 - t.min) / 6)), larg: larg }) }), "Source : " + d.src),
    h("div.cote.reglT", [h("h3", "Tes ruses"), gl("Où commence l'axe : " + t.min, t.min, 0, mxMin, 1, function (v) { t.min = v; }), gl("Largeur de la bande gagnante", t.l, 0.3, 0.94, 0.04, function (v) { t.l = v; }), h("div.seg", [bt("Cacher les autres choix", "", function () { t.c = !t.c; bruit("pas"); joMaj(); }, { "aria-pressed": t.c ? "false" : "true" })]), h("div.pileB", titres.map(function (x, i) { return bt(x, "", function () { t.tt = i; bruit("pas"); joMaj(); }, { "aria-pressed": t.tt == i ? "true" : "false" }); })),
      h("div.oeil", [h("p", ["Dans les données : ", h("strong", nombre(Math.round(kA / kB * 10) / 10) + " fois")]), h("p", ["À l'œil : ", h("strong", nombre(Math.round(oeil * 10) / 10) + " fois")])])])]),
    h("div.actions", [bt("Retour aux pages de Victor", "", function () { JO.ph = "ruse"; joMaj(); }), bt("Redevenir honnête", "", function () { JO.t = { min: 0, l: 0.62, c: true, tt: 0 }; joMaj(); }), btFin()])]);
}

/* ---------- MADAME PEUT-ÊTRE : dire et mesurer la probabilité ---------- */
var RO = null;
ACT.push({ id: "roulotte", nom: "Madame Peut-Être", court: "Placer ses prédictions, d'impossible à certain", qui: "mme", an: [1, 2, 3, 4, 5, 6], coul: "#8a3fa8", lancer: function (z, an) { RO = { z: z, an: an, n: 0, pt: 0 }; RO.l = roCartes(); roCarte(); } });
var RO_MOTS = { 1: ["impossible", "possible", "certain"], 2: ["impossible", "possible", "certain"], 3: ["impossible", "peu probable", "équiprobable", "très probable", "certain"] };
/* une carte : phrase, dessin, favorables, total, essai */
function sacDe(l) { var n = l.length, c = Math.ceil(Math.sqrt(n * 1.5)), d = "<ellipse cx='120' cy='206' rx='84' ry='7' fill='#2b235022'/>" + P("M46 52 C14 78 16 190 48 204 H192 C224 190 226 78 194 52Z", "#ffffff", "#c9b6e6", 5) + P("M50 62 C26 88 28 182 56 197 H184 C212 182 214 88 190 62Z", "#e9f3ff"); l.forEach(function (x, i) { d += bille(64 + i % c * (112 / Math.max(1, c - 1)), 96 + Math.floor(i / c) * 36, 16, COULEURS[x]); }); d += P("M44 92 C38 122 40 156 48 176", "", "#ffffff", 9) + R(52, 26, 136, 24, "#8a3fa8", 7) + R(52, 30, 136, 7, "#ffffff44", 3) + R(60, 48, 120, 8, "#6b2a87", 3); return svg("0 0 240 214", d); }
function roueSvg(l, rot, cls) { var n = l.length, d = "", i, a, b; for (i = 0; i < n; i++) { a = i / n * 2 * Math.PI - Math.PI / 2; b = (i + 1) / n * 2 * Math.PI - Math.PI / 2; d += n == 1 ? C(100, 100, 92, COULEURS[l[i]] || l[i]) : P("M100 100 L" + (100 + 92 * Math.cos(a)).toFixed(2) + " " + (100 + 92 * Math.sin(a)).toFixed(2) + " A92 92 0 0 1 " + (100 + 92 * Math.cos(b)).toFixed(2) + " " + (100 + 92 * Math.sin(b)).toFixed(2) + "Z", COULEURS[l[i]] || l[i], "#ffffff", 2.4); } return "<svg viewBox='-8 -16 216 224' aria-hidden='true'>" + C(100, 100, 105, "#2b2350") + C(100, 100, 97, "#f5b62f") + "<g class='" + (cls || "") + "' style='transform-origin:100px 100px;transform:rotate(" + (rot || 0) + "deg)'>" + d + "</g>" + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map(function (q) { q = q * Math.PI / 8 + 0.2; return C((100 + 101 * Math.cos(q)).toFixed(1), (100 + 101 * Math.sin(q)).toFixed(1), 3.3, "#fff6cf"); }).join("") + C(100, 100, 14, "#2b2350") + C(100, 100, 8, "#ffd84d") + P("M86 -14 H114 L100 17Z", "#ffffff", "#2b2350", 4) + "</svg>"; }
function deSvg(n) { var p = { 1: [[32, 32]], 2: [[18, 18], [46, 46]], 3: [[18, 18], [32, 32], [46, 46]], 4: [[18, 18], [46, 18], [18, 46], [46, 46]], 5: [[18, 18], [46, 18], [32, 32], [18, 46], [46, 46]], 6: [[18, 16], [46, 16], [18, 32], [46, 32], [18, 48], [46, 48]] }[n]; return svg("0 0 64 64", "<rect x='4' y='6' width='56' height='56' rx='13' fill='#c3cbe0'/><rect x='4' y='2' width='56' height='56' rx='13' fill='#ffffff'/><rect x='9' y='6' width='46' height='47' rx='10' fill='#f4f6fd'/>" + p.map(function (q) { return C(q[0], q[1] - 2, 5.8, "#c02f6b") + C(q[0], q[1] - 3, 4.2, "#e0588f"); }).join("")); }
function serieC(o) { var l = []; NCOUL.forEach(function (c) { for (var i = 0; i < (o[c] || 0); i++) { l.push(c); } }); return l; }
function roCartes() {
  var a = RO.an, l = [], d = donnees(), k = comptes(d), n = d.gens.length, m = ordreCats(k);
  function bille(o, c) { var s = serieC(o); l.push({ t: "Je pige sans regarder. La bille sera " + ({ rouge: "rouge", bleu: "bleue", jaune: "jaune", vert: "verte" })[c] + ".", d: sacDe(s), f: o[c] || 0, n: s.length }); }
  function roue(o, c) { var s = serieC(o); l.push({ t: "La roue s'arrêtera sur le " + c + ".", d: roueSvg(melanger(s)), f: o[c] || 0, n: s.length }); }
  if (a <= 2) {
    l = [["Il fera noir cette nuit.", "etoiles", 1, 1], ["Un poisson conduira l'autobus scolaire demain.", "poisson", 0, 1], ["Il pleuvra demain.", "parapluie", 1, 2], ["Quelqu'un rira dans la classe aujourd'hui.", "ballon", 1, 2], ["Le lundi viendra après le dimanche.", "j0", 1, 1], ["Je mangerai une crêpe cette semaine.", "crepe", 1, 2]].map(function (x) { return { t: x[0], d: obj(x[1]), f: x[2], n: x[3], vie: 1 }; }); l = melanger(l).slice(0, 4);
    bille({ rouge: 6 }, "rouge"); bille({ bleu: 5 }, "rouge"); bille({ rouge: 3, jaune: 3 }, "jaune"); roue({ bleu: 4, vert: 2 }, "vert");
  } else if (a <= 4) {
    bille({ rouge: 9, bleu: 1 }, "rouge"); bille({ rouge: 1, bleu: 8 }, "rouge"); bille({ jaune: 5, vert: 5 }, "vert"); bille({ bleu: 7 }, "jaune"); bille({ vert: 6 }, "vert"); roue({ rouge: 6, jaune: 2 }, "jaune"); roue({ bleu: 4, rouge: 2, vert: 2 }, "bleu"); roue({ jaune: 7, bleu: 1 }, "jaune");
    l.push({ t: "Je lance un dé. J'obtiendrai un nombre pair.", d: deSvg(4), f: 3, n: 6 }); l.push({ t: "Je lance un dé. J'obtiendrai un 6.", d: deSvg(6), f: 1, n: 6 });
  } else {
    bille({ rouge: 3, bleu: 7 }, "rouge"); bille({ vert: 4, jaune: 1 }, "vert"); bille({ bleu: 2, rouge: 2, jaune: 4 }, "jaune"); roue({ rouge: 2, bleu: 3, jaune: 2, vert: 1 }, "bleu"); roue({ rouge: 3, vert: 1 }, "vert"); bille({ rouge: 6, vert: 4 }, "rouge"); roue({ jaune: 5, bleu: 5 }, "jaune");
    l.push({ t: "Je lance un dé. J'obtiendrai un nombre plus grand que 4.", d: deSvg(5), f: 2, n: 6 }); l.push({ t: "Je lance un dé. J'obtiendrai un 7.", d: deSvg(1), f: 0, n: 6 });
  }
  l = melanger(l).slice(0, 7);
  if (a >= 3 && !d.sans && Math.abs(k[m[0]] / n - 0.5) > 0.08) { l.splice(1, 0, { t: "Je choisis au hasard une personne de notre sondage. Elle voudra " + minus(d.cats[m[0]].n) + ".", d: diagDe(d, { titre: "", src: "", w: 560, h: 300 }), f: k[m[0]], n: n, large: 1 }); }
  if (EN && EN.id == "foire" && a >= 3) { l.unshift({ t: "Le panneau de Gaston dit : « Rouge gagne une fois sur deux! » Voici sa roue. Elle s'arrêtera sur le rouge.", d: roueSvg(ROUE_G), f: 2, n: 8 }); }
  return l.slice(0, 7);
}
function roMot(c) { var p = c.f / c.n; if (RO.an <= 2) { return p === 0 ? 0 : (p == 1 ? 2 : 1); } return p === 0 ? 0 : (p == 1 ? 4 : (Math.abs(p - 0.5) < 0.001 ? 2 : (p < 0.5 ? 1 : 3))); }
function roCarte() { RO.c = RO.l[RO.n]; RO.rep = null; RO.ok = false; RO.pos = null; RO.nu = 1; RO.de = 2; RO.es = null; RO.essais = 0; roMaj(); }
function roMaj() {
  var c = RO.c, a = RO.an, w = RO_MOTS[Math.min(a, 3)], z = [];
  if (!c) { jouee("roulotte"); rendre(RO.z, [h("div.centre.grandit", [des(gens("mme", 2), "buste"), h("p.grand", RO.pt + " prédictions sur " + RO.l.length + " bien placées du premier coup."), h("p", "« Même quand on connaît la probabilité, on ne connaît pas l'avenir. C'est mon secret! »")]), h("div.actions", [bt("D'autres prédictions", "", function () { RO.n = 0; RO.pt = 0; RO.l = roCartes(); roCarte(); }), btFin()])]); return; }
  if (a <= 3) { z.push(h("div.motsR.n" + w.length, w.map(function (m, i) { return bt(m, "", function () { roRep(i == roMot(c)); RO.pos = i; roMaj(); }, { "aria-pressed": RO.pos == i ? "true" : "false", disabled: RO.ok }); }))); }
  else { z.push(roLigne()); }
  rendre(RO.z, [h("p.consigne", [c.vie ? "Que dirais-tu de cette prédiction?" : "Quelle est la probabilité? ", h("b", (RO.n + 1) + " sur " + RO.l.length)]), h("div.voyante.grandit", [h("div.mmeC", [des(gens("mme", RO.ok ? 2 : 1), "buste"), h("div.bulle", h("p", "« " + c.t + " »"))]), des(c.d, "scene3" + (c.large ? ".large" : ""))]), h("div.zoneR", z),
    RO.rep !== null ? h("p.messageT" + (RO.ok ? ".juste" : ".indice"), RO.ok ? roDit() : (a <= 2 ? "Est-ce que ça pourrait arriver? Est-ce que ça arrive à coup sûr?" : "Combien de cas donnent raison à Madame Peut-Être, sur combien en tout?")) : null, RO.es ? h("div.tirages", [h("span", RO.es.length > 1 ? RO.es.filter(function (x) { return x; }).length + " fois sur " + RO.es.length + " :" : ""), h("div", RO.es.map(function (x) { return h("i" + (x ? ".oui" : "")); }))]) : null,
    h("div.actions", [h("p.mini", RO.ok && !c.vie && c.n > 1 ? "Vérifions si elle a de la chance." : ""), RO.ok && !c.vie ? bt("Essayer une fois", "", function () { roEssai(1); }) : null, RO.ok && !c.vie ? bt("Essayer 20 fois", "", function () { roEssai(20); }) : null, bt("Prédiction suivante", "gros", function () { RO.n += 1; roCarte(); }, { disabled: !RO.ok })])]);
}
function roEssai(n) { var i; RO.es = []; for (i = 0; i < n; i++) { RO.es.push(Math.random() * RO.c.n < RO.c.f); } bruit(n > 1 ? "porte" : (RO.es[0] ? "bon" : "non")); if (n == 1) { dire(RO.es[0] ? "Elle avait raison, cette fois!" : "Raté! Une prédiction n'est jamais une promesse."); } roMaj(); }
function roRep(ok) { if (ok && RO.rep === null) { RO.pt += 1; } RO.rep = ok; RO.ok = ok; bruit(ok ? "bon" : "non"); }
function roDit() { var c = RO.c, p = c.f / c.n, g = pgcd(c.f, c.n), m = RO_MOTS[3][p === 0 ? 0 : (p == 1 ? 4 : (Math.abs(p - 0.5) < 0.001 ? 2 : (p < 0.5 ? 1 : 3)))]; if (RO.an <= 2) { return p === 0 ? "Oui : impossible. Ça n'arrivera jamais." : (p == 1 ? "Oui : certain. Ça arrive à tout coup." : "Oui : possible. Ça peut arriver, ou non."); } if (RO.an <= 4) { return "Oui : " + m + ". " + c.f + " cas sur " + c.n + "."; } return "Oui! " + c.f + "/" + c.n + (g > 1 && c.f && p < 1 ? " ou " + c.f / g + "/" + c.n / g : "") + (RO.an == 6 ? " = " + nombre(p) + (Math.abs(p * 100 - Math.round(p * 100)) > 0.001 ? " environ, soit " : " = ") + pct(p) : "") + ". C'est " + m + "."; }
/* la ligne de probabilité */
function roLigne() {
  var c = RO.c, a = RO.an, n = a == 4 ? 4 : c.n, W = 1000, d = RO.an == 4 ? P("M100 60 H900", "", ENCRE, 6) : P("M60 60 H940", "", ENCRE, 6), i, x, but = c.f / c.n, zone;
  function X(p) { return a == 4 ? 100 + p * 800 : 60 + p * 880; }
  if (a == 4) { RO_MOTS[3].forEach(function (m, i) { d += P("M" + X(i / 4) + " 46 V74", "", ENCRE, 5); }); }
  else { for (i = 0; i <= Math.min(n, 20); i++) { d += P("M" + X(i / Math.min(n, 20)) + " 50 V70", "", "#7d93a5", 3); } [["0", 0], ["1/2", 0.5], ["1", 1]].forEach(function (q) { d += P("M" + X(q[1]) + " 42 V78", "", ENCRE, 5) + T(X(q[1]), 106, q[0] == "1/2" ? "une demie" : q[0], 22, ENCRE); }); d += T(74, 26, "impossible", 17, "#50687c") + T(930, 26, "certain", 17, "#50687c"); }
  if (RO.pos !== null) { x = X(RO.pos); d += P("M" + (x - 15) + " 14 H" + (x + 15) + " L" + x + " 50Z", RO.ok ? "#2f9d77" : "#c02f6b"); }
  zone = h("div.ligneP", { html: "<svg viewBox='0 0 1000 " + (a == 4 ? 84 : 116) + "' role='img' aria-label='Ligne de probabilité'>" + d + "</svg>" });
  if (a == 4) { zone.className = "ligneP cinq"; zone = h("div", [zone, h("div.motsR.n5", RO_MOTS[3].map(function (m, i) { return bt(m, "", function () { RO.pos = i / 4; roRep(i == roMot(c)); roMaj(); }, { disabled: RO.ok }); }))]); return zone; }
  return h("div", [zone, h("div.fracC", [h("div.saisie", [h("div.pasapas", [bt("−", "", function () { RO.nu = Math.max(0, RO.nu - 1); roPl(); }, { "aria-label": "Numérateur, moins" }), h("output", String(RO.nu)), bt("+", "", function () { RO.nu = Math.min(RO.de, RO.nu + 1); roPl(); }, { "aria-label": "Numérateur, plus" })]), h("i.trait"), h("div.pasapas", [bt("−", "", function () { RO.de = Math.max(1, RO.de - 1); RO.nu = Math.min(RO.nu, RO.de); roPl(); }, { "aria-label": "Dénominateur, moins" }), h("output", String(RO.de)), bt("+", "", function () { RO.de = Math.min(50, RO.de + 1); roPl(); }, { "aria-label": "Dénominateur, plus" })]), ]), c.n > 12 ? bt("Mettre sur " + c.n, "", function () { RO.de = c.n; roPl(); }) : h("p.mini", "La fraction se place toute seule sur la ligne."), bt("Je propose cette fraction", "gros", function () { RO.pos = RO.nu / RO.de; roRep(RO.nu * c.n == RO.de * c.f); roMaj(); }, { disabled: RO.ok })])]);
}
function roPl() { if (RO.ok) { return; } RO.pos = RO.nu / RO.de; RO.rep = null; bruit("pas"); roMaj(); }
var ROUE_G = ["bleu", "rouge", "jaune", "bleu", "vert", "rouge", "bleu", "jaune"];

/* ---------- LA FÊTE FORAINE : six jeux pour étudier le hasard, sans mise ni gros lot ---------- */
var FO = null;
var FO_JEUX = [
  { id: "canards", n: "La pêche aux canards", d: "Peins l'étang pour que la prédiction soit juste.", y: [1, 2, 3, 4] }, { id: "sac", n: "Le bocal mystère", d: "Pige, note, recommence. Que contient le bocal?", y: [3, 4, 5, 6] }, { id: "roue", n: "La roue du hasard", d: "Prédis, tourne et compare avec la théorie.", y: [4, 5, 6] },
  { id: "course", n: "La course des chevaux", d: "Deux dés, onze chevaux. Lequel choisir?", y: [5, 6] }, { id: "deux", n: "Les deux roues", d: "Il faut réussir les deux en même temps.", y: [6] }, { id: "stand", n: "Le stand de Gaston", d: "Ses jeux sont-ils équitables? Invente le tien.", y: [4, 5, 6] }
];
ACT.push({ id: "foire", nom: "La fête foraine", court: "Six jeux pour prédire, essayer et comparer", qui: "gaston", an: [1, 2, 3, 4, 5, 6], coul: "#d9403a", lancer: function (z, an) { FO = { z: z, an: an }; if (EN && EN.id == "foire" && EN.p[1] == "foire") { foOuvrir("roue"); return; } if (an <= 2) { foOuvrir("canards"); return; } foMenu(); } });
function foMenu() { rendre(FO.z, [h("p.consigne", "Quel kiosque de la foire visite-t-on?"), h("div.trois.grandit.kiosques", FO_JEUX.filter(function (j) { return j.y.indexOf(FO.an) >= 0; }).map(function (j) { return h("button.porte.tente", { on: function () { foOuvrir(j.id); } }, [des(foVignette(j.id), "seul"), h("b", j.n), h("span", j.d)]); }))]); }
function foVignette(i) { return { canards: svg("0 0 64 64", canard("#f2b632")), sac: sacDe(["rouge", "bleu", "jaune", "vert", "bleu", "rouge"]), roue: roueSvg(["rouge", "bleu", "jaune", "vert", "rouge", "bleu"]), course: cheval("#8a5bb0", 7), deux: svg("0 0 130 64", "<svg width='62' height='64' viewBox='-8 -16 216 224'>" + roueSvg(["rouge", "bleu", "jaune", "bleu"]).replace(/<svg[^>]*>/, "") + "<svg x='66' width='62' height='64' viewBox='-8 -16 216 224'>" + roueSvg(["rouge", "vert", "rouge"]).replace(/<svg[^>]*>/, "")), stand: svg("0 0 130 64", "<svg x='4' width='58' height='58' viewBox='0 0 64 64'>" + deSvg(5).replace(/<svg[^>]*>/, "") + "<svg x='68' y='6' width='58' height='58' viewBox='0 0 64 64'>" + deSvg(2).replace(/<svg[^>]*>/, "")) }[i]; }
function canard(c) { var o = teinte(c, -0.22), k = teinte(c, 0.35); return "<ellipse cx='33' cy='57' rx='27' ry='4' fill='#1f6d9a' opacity='.3'/>" + P("M7 38 C7 53 21 58 34 58 C51 58 61 50 61 34 C53 42 45 37 43 31 C47 25 45 9 30 9 C17 9 13 20 17 30 C9 31 7 34 7 38Z", c) + P("M9 44 C14 56 26 58 34 58 C50 58 59 51 61 38 C55 50 28 56 9 44Z", o) + P("M28 40 C34 34 50 36 54 42 C50 52 32 54 28 40Z", o) + P("M31 40 C37 36 47 38 50 42 C44 46 35 46 31 40Z", k) + "<ellipse cx='25' cy='15' rx='6' ry='3.4' fill='#ffffff' opacity='.55' transform='rotate(-25 25 15)'/>" + C(26, 21, 3.6, "#1b2433") + C(27.2, 19.8, 1.2, "#ffffff") + P("M17 21 C11 20 5 22 2 25 C7 29 13 29 18 27Z", "#f9942f") + P("M3 25 H16", "", "#d9721a", 1.6); }
function cheval(c, n) { return svg("0 0 84 64", "<g transform='translate(94 0) scale(-1 1)'><image href='img/cheval.svg' x='14' y='-2' width='66' height='66'/></g>" + R(35, 26, 25, 19, c, 6) + "<rect x='35' y='26' width='25' height='19' rx='6' fill='none' stroke='#ffffff' stroke-width='2'/>" + T(47.5, 41, String(n), 15, "#ffffff")); }
function foOuvrir(j) { FO.j = j; ({ canards: foCanards, sac: foSac, roue: foRoue, course: foCourse, deux: foDeux, stand: foStand })[j](true); }
function foRetour() { return FO.an > 2 && !(EN && EN.id == "foire" && EN.p[1] == "foire") ? bt("Les autres jeux", "", foMenu) : null; }
function foJoue() { FO.nj = (FO.nj || 0) + 1; if (FO.nj >= 2) { jouee("foire"); } }
/* comparaison théorie et expérience, en barres */
function foBarres(l, n) { return h("div.barresF", [h("div.legende", [h("span.prevu", "Théorie"), h("span.reel", "Expérience, " + plur(n, "essai"))])].concat(l.map(function (x) { return h("div.rang", [h("b", x.n), h("div", [h("i.prevu", { st: "width:" + x.t * 74 + "%" }), h("span", x.f == "?" ? "?" : (FO.an >= 6 ? pct(x.t) : x.f))]), h("div", [h("i.reel", { st: "width:" + (n ? x.k / n * 74 : 0) + "%;background:" + x.c }), h("span", n ? x.k + "/" + n + (FO.an >= 5 ? " = " + pct(x.k / n) : "") : "")])]); }))); }
/* --- canards --- */
function foCanards(neuf) {
  var a = FO.an, mots = a <= 2 ? RO_MOTS[1] : RO_MOTS[3], n, bon;
  if (neuf) { n = FO.cb === undefined ? -1 : FO.cb; do { FO.cb = hasard(0, mots.length - 1); } while (FO.cb == n); FO.et = ["bleu", "jaune", "rouge", "vert", "bleu", "jaune", "rouge", "bleu"]; FO.rep = null; FO.es = null; }
  n = FO.et.filter(function (c) { return c == "rouge"; }).length; bon = a <= 2 ? (n === 0 ? 0 : (n == 8 ? 2 : 1)) : (n === 0 ? 0 : (n == 8 ? 4 : (n == 4 ? 2 : (n < 4 ? 1 : 3))));
  rendre(FO.z, [h("p.consigne", ["Peins les canards pour que « piger un rouge » soit ", h("b", mots[FO.cb])]), h("div.etang.grandit", FO.et.map(function (c, i) { return h("button.canard" + (FO.sorti === i ? ".sorti" : ""), { on: function () { if (FO.rep) { return; } FO.et[i] = NCOUL[(NCOUL.indexOf(c) + 1) % 4]; FO.rep = null; bruit("pas"); foCanards(); }, "aria-label": "Canard " + c + ", toucher pour changer sa couleur", html: svg("0 0 64 64", canard(COULEURS[c])) }); })),
    FO.rep !== null ? h("p.messageT" + (FO.rep ? ".juste" : ".indice"), FO.rep ? "Oui! " + n + " rouge" + (n > 1 ? "s" : "") + " sur 8 : " + mots[FO.cb] + "." : "Avec " + n + " rouge" + (n > 1 ? "s" : "") + " sur 8, ce serait plutôt « " + mots[bon] + " ».") : h("p.mini.cent", "Touche un canard pour changer sa couleur."),
    FO.es ? h("div.tirages", [h("span", FO.es.filter(function (c) { return c == "rouge"; }).length + " fois rouge sur " + FO.es.length), h("div", FO.es.map(function (c) { return h("i", { st: "background:" + COULEURS[c] }); }))]) : null,
    h("div.actions", [foRetour(), FO.rep ? bt("Pêcher 1 fois", "", function () { FO.sorti = hasard(0, 7); FO.es = [FO.et[FO.sorti]]; bruit("sou"); foCanards(); }) : null, FO.rep ? bt("Pêcher 10 fois", "", function () { FO.sorti = undefined; FO.es = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function () { return choisir(FO.et); }); bruit("porte"); foCanards(); }) : null, FO.rep ? bt("Un autre défi", "gros", function () { FO.sorti = undefined; foCanards(true); }) : bt("Vérifier", "gros", function () { FO.rep = bon == FO.cb; bruit(FO.rep ? "bon" : "non"); if (FO.rep) { foJoue(); } foCanards(); }), a <= 2 && FO.rep && EN && EN.p.indexOf("foire") >= 0 ? btFin() : null])]);
}
/* --- sac mystère --- */
function foSac(neuf) {
  var N = FO.an <= 4 ? 8 : 10, cs = NCOUL, nb, n;
  if (neuf) { do { FO.sac = []; for (n = 0; n < N; n++) { FO.sac.push(choisir(cs.slice(0, 3))); } FO.sac = serieC({ rouge: hasard(1, N - 4), bleu: 0, jaune: 0, vert: 0 }); nb = N - FO.sac.length; n = hasard(1, nb - 1); FO.sac = FO.sac.concat(serieC({ bleu: n, jaune: nb - n })); } while (FO.sac.length != N); FO.k = [0, 0, 0]; FO.g = [0, 0, 0]; FO.ouv = false; FO.der = null; }
  n = somme(FO.k); nb = somme(FO.g);
  function piger(x) { var i, c; for (i = 0; i < x; i++) { c = choisir(FO.sac); FO.k[cs.indexOf(c)] += 1; } FO.der = c; bruit(x > 1 ? "porte" : "sou"); foSac(); }
  rendre(FO.z, [h("p.consigne", FO.ouv ? "Le bocal est ouvert. Vos essais avaient-ils raison?" : "Ce bocal contient " + N + " billes. On pige, on note la couleur, on remet la bille."), h("div.jeuF.grandit", [h("div.sacF", [des(FO.ouv ? sacDe(FO.sac) : sacDe([]).replace("</svg>", T(120, 150, "?", 80, "#8a3fa8") + "</svg>")), FO.der && !FO.ouv ? h("i.bille", { st: "background:" + COULEURS[FO.der] }) : null]),
    h("div", [h("table.donnees.serre", [h("thead", h("tr", ["Couleur", "Sorties", FO.an >= 5 ? "Fréquence relative" : "", "Ta prédiction", FO.ouv ? "Dans le bocal" : ""].map(function (t) { return h("th", t); }))), h("tbody", [0, 1, 2].map(function (i) { return h("tr", [h("td", [h("i.puce", { st: "background:" + COULEURS[cs[i]] }), cs[i]]), h("td", String(FO.k[i])), h("td", FO.an >= 5 && n ? pct(FO.k[i] / n) : ""), h("td", h("div.pasapas", [bt("−", "", function () { FO.g[i] -= 1; bruit("pas"); foSac(); }, { disabled: !FO.g[i] || FO.ouv, "aria-label": "Moins de billes " + cs[i] }), h("output", String(FO.g[i])), bt("+", "", function () { FO.g[i] += 1; bruit("pas"); foSac(); }, { disabled: nb >= N || FO.ouv, "aria-label": "Plus de billes " + cs[i] })])), h("td", FO.ouv ? h("b", String(FO.sac.filter(function (c) { return c == cs[i]; }).length)) : "")]); }))]), h("p.mini", n + " essai" + (n > 1 ? "s" : "") + ". Il reste " + (N - nb) + " bille" + (N - nb > 1 ? "s" : "") + " à placer dans ta prédiction."),
      FO.ouv ? h("p.question", "Aurait-on pu être certains après 10 essais? Et après 100?") : null])]),
    h("div.actions", [foRetour(), FO.ouv ? null : bt("Piger 1 fois", "", function () { piger(1); }), FO.ouv ? null : bt("Piger 10 fois", "", function () { piger(10); }), FO.ouv || FO.an < 5 ? null : bt("Piger 50 fois", "", function () { piger(50); }), FO.ouv ? bt("Un autre bocal", "gros", function () { foSac(true); }) : bt("Ouvrir le bocal", "gros", function () { FO.ouv = true; foJoue(); bruit("bon"); foSac(); }, { disabled: nb != N || n < 10 })])]);
}
/* --- roue --- */
function foRoue(neuf) {
  var enq = EN && EN.id == "foire" && EN.p[1] == "foire", s, n, th, dq;
  if (neuf) { FO.r = enq ? ROUE_G.slice() : ["rouge", "bleu", "jaune", "rouge", "vert", "bleu", "rouge", "bleu"]; FO.kr = [0, 0, 0, 0]; FO.rot = 0; FO.journ = []; FO.tours = []; FO.pred = enq ? "" : null; }
  s = FO.r.length; n = somme(FO.kr); th = NCOUL.map(function (c, i) { var f = FO.r.filter(function (x) { return x == c; }).length; return { n: cap(c), t: f / s, f: f + "/" + s, k: FO.kr[i], c: COULEURS[c] }; }).filter(function (x) { return x.t > 0; });
  function un() { var i = hasard(0, s - 1); FO.kr[NCOUL.indexOf(FO.r[i])] += 1; FO.tours.push(NCOUL.indexOf(FO.r[i])); return i; }
  function tourner(x) { var i, k; if (FO.bouge) { return; } for (i = 0; i < x; i++) { k = un(); } FO.der = FO.r[k]; i = 360 - (k + 0.5) * 360 / s; FO.rot = Math.ceil(FO.rot / 360) * 360 + (x == 1 ? 720 : 360) + i; if (x > 1) { FO.journ.push([somme(FO.kr), FO.kr.slice()]); } bruit(x > 1 ? "porte" : "pas"); foRoue(); if (!CALME) { FO.bouge = true; setTimeout(function () { FO.bouge = false; if (FO && FO.j == "roue") { bruit("sou"); foRoue(); } }, 1250); } }
  if (n && !FO.vieux) { FO.vieux = 0; }
  rendre(FO.z, [h("p.consigne", enq ? "« Rouge gagne une fois sur deux! » Fais tourner la roue de Gaston pour vérifier." : (n ? "Que se passe-t-il quand on fait de plus en plus d'essais?" : "Peins ta roue, prédis, puis fais-la tourner.")), h("div.jeuF.grandit", [h("div.roueF", [h("div.disque", { html: roueSvg(FO.r, FO.rotAv || 0, "tourne") }), FO.der && !FO.bouge ? h("p.sortie", ["Dernier tour : ", h("b", FO.der)]) : h("p.sortie", " ")]),
    h("div", [!n && !enq ? h("div", [h("p", "Touche une part pour changer sa couleur."), h("div.parts8", FO.r.map(function (c, i) { return h("button", { st: "background:" + COULEURS[c], "aria-label": "Part " + (i + 1) + ", " + c, on: function () { FO.r[i] = NCOUL[(NCOUL.indexOf(c) + 1) % 4]; bruit("pas"); foRoue(); } }, String(i + 1)); })), h("div.seg", [4, 6, 8, 10].map(function (x) { return bt(x + " parts", "", function () { while (FO.r.length < x) { FO.r.push(NCOUL[FO.r.length % 4]); } FO.r = FO.r.slice(0, x); bruit("pas"); foRoue(); }, { "aria-pressed": s == x ? "true" : "false" }); })), h("p.question", "Sur 100 tours, combien de fois le rouge sortira-t-il?")]) : (n ? foBarres(enq && !etapeOk() && n < 40 ? th.map(function (x) { return { n: x.n, t: 0, f: "?", k: x.k, c: x.c }; }) : th, n) : h("p.question", "Compte les parts de la roue avant de tourner. Que prévois-tu?")),
      FO.journ.length > 1 ? h("div.suivi", [h("b", "Le rouge : ")].concat(FO.journ.slice(-5).map(function (j) { return h("span", "après " + j[0] + ", " + pct(j[1][0] / j[0])); }))) : null])]),
    h("div.actions", [foRetour(), n && !enq ? bt("Nouvelle roue", "", function () { FO.der = null; FO.rotAv = 0; foRoue(true); }) : null, bt("Tourner 1 fois", "", function () { tourner(1); }), bt("10 fois", "", function () { tourner(10); }), bt("100 fois", "", function () { tourner(100); }, { disabled: enq }), enq || FO.an < 5 ? null : bt("1 000 fois", "", function () { tourner(1000); }), enq ? bt("Garder ces données", "gros", function () { EN.d = jeuDe("foire", FO.tours.slice(0, 100).map(function (c) { return { c: c, n: [5, 1, 2, 3][c], v: null, a: 0, l: 0 }; }), Math.min(100, n) + " tours de roue notés à la foire"); jouee("foire"); garderEN(); EN.k = Math.max(EN.k, 2); garderEN(); entrer("atelier", EN.an); }, { disabled: n < 40 }) : null])]);
  dq = FO.z.querySelector(".tourne"); if (dq) { dq.getBoundingClientRect(); dq.style.transition = CALME ? "none" : "transform 1.2s cubic-bezier(.15,.7,.2,1)"; dq.style.transform = "rotate(" + FO.rot + "deg)"; if (!FO.bouge) { FO.rotAv = FO.rot; } }
  if (n >= 100) { jouee("foire"); }
}
/* --- course des chevaux --- */
function foCourse(neuf) {
  var c = ["#e9705f", "#3f7fc4", "#4ca35c", "#d99a14", "#8a5bb0", "#c02f6b", "#35a9a5", "#7a5230", "#5d6b78", "#d9607a", "#2f7d4f"], B = 8, g;
  if (neuf) { FO.ch = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; FO.pari = null; FO.dd = null; FO.gag = null; FO.tab = false; FO.vict = FO.vict || []; }
  function pas() { var a = hasard(1, 6), b = hasard(1, 6); FO.dd = [a, b]; FO.ch[a + b - 2] += 1; if (FO.ch[a + b - 2] >= B) { FO.gag = a + b; FO.vict.push(a + b); foJoue(); } }
  g = FO.gag;
  rendre(FO.z, [h("p.consigne", g ? "Le " + g + " gagne!" + (FO.pari == g ? " Bien prédit." : "") + " Est-ce seulement de la chance?" : (FO.pari ? "La somme des deux dés fait avancer un cheval d'une case." : "Quel cheval arrivera le premier? Choisis ta prédiction.")), FO.tab ? null : h("div.pisteF.grandit", FO.ch.map(function (v, i) { return h("button.couloir" + (FO.pari == i + 2 ? ".moi" : ""), { disabled: !!FO.pari, on: function () { FO.pari = i + 2; bruit("sou"); foCourse(); }, "aria-label": "Cheval " + (i + 2) + ", case " + v }, [h("b.num", String(i + 2)), h("i.chev", { st: "left:" + (5 + v / B * 87) + "%", html: cheval(c[i], i + 2) })]); })),
    FO.tab ? h("div.jeuF.basC.grandit", [h("table.somme2", h("tbody", [0, 1, 2, 3, 4, 5, 6].map(function (y) { return h("tr", [0, 1, 2, 3, 4, 5, 6].map(function (x) { return h(x && y ? "td" : "th", { st: x && y ? "background:" + teinte(c[x + y - 2], 0.55) : "" }, x && y ? String(x + y) : (x || y ? String(x || y) : "+")); })); }))), h("div", [h("p.question", "36 lancers possibles. Combien de façons d'obtenir chaque somme?"), FO.vict.length > 1 ? h("p", "Gagnants jusqu'ici : " + FO.vict.slice(-12).join(", ") + ".") : null])]) : null,
    h("div.actions", [foRetour(), FO.dd ? h("div.desF", [des(deSvg(FO.dd[0])), des(deSvg(FO.dd[1])), h("b", "= " + (FO.dd[0] + FO.dd[1]))]) : null, g ? bt("Dévoiler toutes les sommes", "", function () { FO.tab = !FO.tab; foCourse(); }, { "aria-pressed": FO.tab ? "true" : "false" }) : null, g ? bt("Nouvelle course", "gros", function () { foCourse(true); }) : bt("Course rapide", "", function () { while (!FO.gag) { pas(); } bruit("bon"); foCourse(); }, { disabled: !FO.pari }), g ? null : bt("Lancer les dés", "gros", function () { pas(); bruit(FO.gag ? "bon" : "pas"); foCourse(); }, { disabled: !FO.pari })])]);
}
/* --- deux roues, événements indépendants --- */
function foDeux(neuf) {
  var a, b, n = 0, f, t;
  if (neuf) { FO.A = choisir([["rouge", "bleu", "rouge", "jaune"], ["rouge", "bleu"], ["rouge", "bleu", "jaune", "vert"]]); FO.B = choisir([["rouge", "vert", "rouge"], ["rouge", "bleu", "jaune", "rouge", "vert"], ["bleu", "rouge", "vert"]]); FO.k2 = 0; FO.n2 = 0; FO.der2 = null; FO.gr = false; FO.nu2 = 1; FO.de2 = 4; FO.rep2 = null; }
  a = FO.A; b = FO.B; f = a.filter(function (x) { return x == "rouge"; }).length * b.filter(function (x) { return x == "rouge"; }).length; t = a.length * b.length;
  function jouer(x) { var i, u, v; for (i = 0; i < x; i++) { u = choisir(a); v = choisir(b); if (u == "rouge" && v == "rouge") { FO.k2 += 1; } } FO.n2 += x; FO.der2 = [u, v]; bruit(x > 1 ? "porte" : "sou"); foDeux(); }
  n = FO.n2;
  rendre(FO.z, [h("p.consigne", "Pour réussir, il faut rouge sur les deux roues. Quelle est la probabilité?"), h("div.jeuF.grandit", [h("div.duoR", [des(roueSvg(a)), des(roueSvg(b)), FO.der2 ? h("p.sortie", ["Dernier essai : ", h("b", FO.der2.join(" et "))]) : null]),
    h("div", [h("div.fracC", [h("div.saisie", [h("div.pasapas", [bt("−", "", function () { FO.nu2 = Math.max(0, FO.nu2 - 1); FO.rep2 = null; foDeux(); }, { "aria-label": "Numérateur, moins" }), h("output", String(FO.nu2)), bt("+", "", function () { FO.nu2 = Math.min(FO.de2, FO.nu2 + 1); FO.rep2 = null; foDeux(); }, { "aria-label": "Numérateur, plus" })]), h("i.trait"), h("div.pasapas", [bt("−", "", function () { FO.de2 = Math.max(1, FO.de2 - 1); FO.nu2 = Math.min(FO.nu2, FO.de2); FO.rep2 = null; foDeux(); }, { "aria-label": "Dénominateur, moins" }), h("output", String(FO.de2)), bt("+", "", function () { FO.de2 = Math.min(24, FO.de2 + 1); FO.rep2 = null; foDeux(); }, { "aria-label": "Dénominateur, plus" })])]), bt("Vérifier", "gros", function () { FO.rep2 = FO.nu2 * t == FO.de2 * f; bruit(FO.rep2 ? "bon" : "non"); if (FO.rep2) { foJoue(); } foDeux(); })]), FO.rep2 !== null ? h("p" + (FO.rep2 ? ".juste" : ".indice"), FO.rep2 ? "Oui! " + f + " combinaison" + (f > 1 ? "s" : "") + " sur " + t + ", soit environ " + pct(f / t) + "." : "Dresse la liste de toutes les combinaisons. Combien sont rouges deux fois?") : null,
      n ? foBarres([{ n: "Réussi", f: FO.rep2 ? "" : "?", t: FO.rep2 ? f / t : 0, k: FO.k2, c: COULEURS.rouge }], n) : null])]),
    FO.gr ? h("div.grille2", { st: "grid-template-columns:repeat(" + b.length + ",1fr)" }, a.map(function (u) { return b.map(function (v) { return h("span" + (u == "rouge" && v == "rouge" ? ".oui" : ""), [h("i", { st: "background:" + COULEURS[u] }), h("i", { st: "background:" + COULEURS[v] })]); }); }).reduce(function (x, y) { return x.concat(y); }, [])) : null,
    h("div.actions", [foRetour(), bt("Dresser toutes les combinaisons", "", function () { FO.gr = !FO.gr; foDeux(); }, { "aria-pressed": FO.gr ? "true" : "false" }), bt("Essayer 1 fois", "", function () { jouer(1); }), bt("100 fois", "", function () { jouer(100); }), bt("1 000 fois", "", function () { jouer(1000); }), bt("D'autres roues", "gros", function () { foDeux(true); })])]);
}
/* --- stand de Gaston : jeux équitables ou non --- */
var FO_ST = [
  { t: "Un dé. Tu gagnes si c'est pair, Gaston gagne si c'est impair.", c: [1, 2, 3, 4, 5, 6], g: function (x) { return x % 2 === 0; }, y: 4 }, { t: "Un dé. Tu gagnes avec 5 ou 6, Gaston gagne avec le reste.", c: [1, 2, 3, 4, 5, 6], g: function (x) { return x > 4; }, y: 4 },
  { t: "Deux jetons à deux faces, bleue et jaune. Tu gagnes si elles sont pareilles, Gaston si elles sont différentes.", c: ["bleu et bleu", "bleu et jaune", "jaune et bleu", "jaune et jaune"], g: function (x) { return x == "bleu et bleu" || x == "jaune et jaune"; }, y: 4 },
  { t: "Un dé. Tu gagnes avec un nombre plus petit que 4, Gaston avec 4 ou plus.", c: [1, 2, 3, 4, 5, 6], g: function (x) { return x < 4; }, y: 4 },
  { t: "Deux dés multipliés. Tu gagnes si le produit est impair, Gaston s'il est pair.", c2: function (a, b) { return a * b; }, g: function (x) { return x % 2 == 1; }, y: 5 }, { t: "Deux dés additionnés. Tu gagnes si la somme est paire, Gaston si elle est impaire.", c2: function (a, b) { return a + b; }, g: function (x) { return x % 2 === 0; }, y: 5 },
  { t: "Deux dés additionnés. Tu as six sommes : 2, 3, 4, 10, 11 et 12. Gaston en a seulement cinq : de 5 à 9.", c2: function (a, b) { return a + b; }, g: function (x) { return x < 5 || x > 9; }, y: 5 }
];
function foCas(j) { var l = [], a, b; if (j.c) { return j.c; } for (a = 1; a <= 6; a++) { for (b = 1; b <= 6; b++) { l.push(j.c2(a, b)); } } return l; }
function foStand(neuf) {
  var j, cas, f, eq, prets = FO_ST.filter(function (x) { return x.y <= FO.an; });
  if (neuf) { do { j = choisir(prets); } while (j === FO.js && prets.length > 1); FO.js = j; FO.ks = 0; FO.ns = 0; FO.vs = null; FO.lis = false; }
  j = FO.js; cas = foCas(j); f = cas.filter(j.g).length; eq = f * 2 == cas.length;
  function jouer(x) { var i; for (i = 0; i < x; i++) { FO.dj = choisir(cas); if (j.g(FO.dj)) { FO.ks += 1; } } FO.ns += x; bruit(x > 1 ? "porte" : (j.g(FO.dj) ? "sou" : "pas")); foStand(); }
  rendre(FO.z, [h("p.consigne", "Ce jeu est-il équitable?"), h("div.jeuF.grandit", [h("div.standG", [des(gens("gaston", FO.vs === null ? 2 : (eq ? 1 : -1)), "buste"), h("div.bulle", h("p", "« " + j.t + " »")), FO.ns === 0 ? null : h("p.sortie", ["Dernier essai : ", h("b", String(FO.dj)), j.g(FO.dj) ? ", tu gagnes" : ", Gaston gagne"])]),
    h("div", [foDuel(FO.ks, FO.ns), FO.vs !== null ? h("p.messageT" + (FO.vs == eq ? ".juste" : ".indice"), (FO.vs == eq ? "Bien vu! " : "Regarde mieux. ") + (eq ? "Chacun a " + f + " chances sur " + cas.length + "." : "Tu as " + f + " chances sur " + cas.length + ", Gaston en a " + (cas.length - f) + ".") + (eq ? "" : " Comment changer la règle pour que ce soit juste?")) : h("div.choix.cent", [bt("Équitable", "", function () { FO.vs = true; bruit(eq ? "bon" : "non"); foJoue(); foStand(); }, { disabled: FO.ns < 20 }), bt("Pas équitable", "", function () { FO.vs = false; bruit(eq ? "non" : "bon"); foJoue(); foStand(); }, { disabled: FO.ns < 20 }), FO.ns < 20 ? h("span.mini", "Fais au moins 20 essais avant de juger.") : null])]) ]),
    FO.lis ? h("div.casG", cas.map(function (x) { return h("span" + (j.g(x) ? ".oui" : ""), String(x)); })) : null,
    h("div.actions", [foRetour(), bt("Inventer mon jeu", "", function () { FO.inv = null; foInvente(); }), bt("Tous les cas", "", function () { FO.lis = !FO.lis; foStand(); }, { "aria-pressed": FO.lis ? "true" : "false", disabled: FO.vs === null }), bt("1 essai", "", function () { jouer(1); }), bt("20 essais", "", function () { jouer(20); }), bt("200 essais", "", function () { jouer(200); }), FO.vs !== null ? bt("Un autre jeu", "gros", function () { foStand(true); }) : null])]);
}
function foDuel(k, n) { var p = n ? k / n : 0.5; return h("div.duelF", [h("div.noms", [h("b", "Toi : " + k), h("b", "Gaston : " + (n - k))]), h("div.corde", [h("i", { st: "width:" + p * 100 + "%" }), h("u")]), h("p.mini", n ? plur(n, "essai") + (FO.an >= 5 ? ". Tu gagnes " + pct(p) + " du temps." : ".") : "Aucun essai encore.")]); }
/* le jeu de l'élève : il choisit le matériel et les résultats gagnants */
var FO_MAT = { de: ["Un dé", [1, 2, 3, 4, 5, 6]], somme: ["La somme de deux dés", [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]], roue: ["Une roue de 8 parts", ["rouge", "bleu", "jaune", "vert"]] };
function foInvente() {
  var I = FO.inv || (FO.inv = { m: "de", g: [], k: 0, n: 0, d: false }), M = FO_MAT[I.m], cas = I.m == "de" ? M[1] : (I.m == "roue" ? ROUE_G : foCas(FO_ST[5])), f = cas.filter(function (x) { return I.g.indexOf(x) >= 0; }).length;
  function jouer(x) { for (var i = 0; i < x; i++) { if (I.g.indexOf(choisir(cas)) >= 0) { I.k += 1; } } I.n += x; bruit("porte"); foInvente(); }
  rendre(FO.z, [h("p.consigne", "Invente ton jeu. Est-il équitable, facile ou presque impossible?"), h("div.jeuF.grandit", [h("div", [h("h3", "Le matériel"), h("div.seg", Object.keys(FO_MAT).map(function (m) { return bt(FO_MAT[m][0], "", function () { FO.inv = { m: m, g: [], k: 0, n: 0, d: false }; bruit("pas"); foInvente(); }, { "aria-pressed": I.m == m ? "true" : "false" }); })), h("h3", "Les résultats gagnants"), h("div.choix", M[1].map(function (x) { return bt(String(x), "", function () { var q = I.g.indexOf(x); if (q >= 0) { I.g.splice(q, 1); } else { I.g.push(x); } I.k = I.n = 0; I.d = false; bruit("pas"); foInvente(); }, { "aria-pressed": I.g.indexOf(x) >= 0 ? "true" : "false" }); })), I.m == "roue" ? des(roueSvg(ROUE_G), "petiteR") : null]),
    h("div", [foDuel(I.k, I.n), I.d ? h("p.messageT.juste", "En théorie : " + f + " chances sur " + cas.length + (FO.an >= 6 ? ", soit " + pct(f / cas.length) : "") + ". " + (f * 2 == cas.length ? "Ton jeu est équitable." : (f === 0 ? "Personne ne gagnera jamais." : (f == cas.length ? "On gagne à tout coup." : (f * 2 < cas.length ? "Le forain est avantagé." : "Le joueur est avantagé."))))) : h("p.question", "Faites tester votre jeu par une autre équipe. Que prédit-elle?")])]),
    h("div.actions", [bt("Retour au stand", "", function () { foStand(true); }), bt("20 essais", "", function () { jouer(20); }, { disabled: !I.g.length }), bt("200 essais", "", function () { jouer(200); }, { disabled: !I.g.length }), bt("Dévoiler la théorie", "gros", function () { I.d = true; foJoue(); bruit("bon"); foInvente(); }, { disabled: I.n < 20 })])]);
}

/* ---------- LE QUARTIER VOISIN : les mêmes résultats ailleurs? ---------- */
var VO = null;
ACT.push({ id: "voisin", nom: "Le quartier voisin", court: "Prédire si les résultats seraient les mêmes ailleurs", qui: "karim", an: [1, 2, 3, 4], coul: "#2f9d77", lancer: function (z, an) { VO = { z: z, an: an, d: donnees(), hist: [], n: 0 }; voNeuf(); } });
/* mode, puis moyenne en 3e, puis médiane en 4e */
function voQuest() { var d = VO.d, k = comptes(d), n = d.maison && !d.nums; return [VO.an == 1 ? ["freq", "Les nombres seront-ils les mêmes?"] : ["mode", "Le mode sera-t-il encore « " + d.cats[rangMax(k)].n + " »?"]].concat(VO.an >= 3 && !n ? [["moy", "La moyenne (" + baV("moy", d) + ") sera-t-elle la même?"]] : [], VO.an == 4 && !n ? [["med", "La médiane (" + baV("med", d) + ") sera-t-elle la même?"]] : []); }
function baV(m, d) { return baValeur(m, d.gens.map(function (p) { return p.n; })); }
function voNeuf() { VO.r = {}; VO.v = null; VO.n += 1; VO.nom = ["Le quartier du Port", "Le quartier des Érables", "Le quartier de la Gare", "Le quartier du Moulin"][(VO.n - 1) % 4]; voMaj(); }
function voAller() { var d = VO.d, g = d.sans || d.maison ? d.gens.map(function () { return { c: tirage(comptes(d).map(function (x) { return x + 2; })), n: entre(choisir(d.gens).n + choisir([-1, 0, 0, 1]), 0, 10) }; }) : echantillon(d.e, [0, 1, 2, 3, 4], d.gens.length, false, VO.n % 2 === 1), a; VO.v = {}; for (a in d) { VO.v[a] = d[a]; } VO.v.gens = g; voQuest().forEach(function (q) { var k1 = comptes(d), k2 = comptes(VO.v), m2 = Math.max.apply(null, k2), vrai = q[0] == "freq" ? k1.join() == k2.join() : (q[0] == "mode" ? k2[rangMax(k1)] == m2 : baV(q[0], d) == baV(q[0], VO.v)); VO.hist.push([q[0], vrai, VO.r[q[0]] == vrai]); }); if (VO.n >= 2) { jouee("voisin"); } bruit("porte"); voMaj(); }
function voMaj() {
  var d = VO.d, qs = voQuest(), pret = qs.every(function (q) { return VO.r[q[0]] !== undefined; }), t = VO.an == 1 ? "picto" : "bandes", noms = { freq: "Mêmes nombres", mode: "Même mode", moy: "Même moyenne", med: "Même médiane" }, mx = Math.max.apply(null, comptes(d).concat(VO.v ? comptes(VO.v) : [0])), e = VO.an == 1 ? 1 : pasBeau(mx);
  function carte(nom, x) { return h("div.papierD", { html: diagDe(x, { titre: nom, src: "", type: t, h: 330, ech: e, max: Math.ceil(mx / e) * e }) }); }
  rendre(VO.z, [h("p.consigne", VO.v ? "Karim est revenu. Comparez les deux quartiers." : "Karim va poser la même question à " + d.gens.length + " autres personnes : " + minus(VO.nom) + "."), h("div.deuxB.grandit", [carte("Chez nous", d), VO.v ? carte(VO.nom, VO.v) : h("div.attenteV", [des(gens("karim", 1), "buste"), h("p", "« Avant de partir, dites-moi ce que vous prédisez. »")])]),
    h("div.predi", qs.map(function (q) { var x = VO.hist.length && VO.v ? VO.hist.slice(-qs.length)[qs.indexOf(q)] : null; return h("div.predQ" + (x ? (x[2] ? ".ouiQ" : ".nonQ") : ""), [h("b", q[1]), VO.v ? h("span", (x[1] ? "Oui" : "Non") + (q[0] == "moy" || q[0] == "med" ? " : " + baV(q[0], VO.v) + " " + d.nn : "") + ". " + (x[2] ? "Bien prédit!" : "Une surprise!")) : h("div.seg", [["Oui", true], ["Non", false]].map(function (r) { return bt(r[0], "", function () { VO.r[q[0]] = r[1]; bruit("pas"); voMaj(); }, { "aria-pressed": VO.r[q[0]] === r[1] ? "true" : "false" }); }))]); })),
    VO.hist.length > qs.length ? h("p.mini", "Jusqu'ici : " + qs.map(function (q) { var l = VO.hist.filter(function (x) { return x[0] == q[0]; }); return noms[q[0]].toLowerCase() + " " + l.filter(function (x) { return x[1]; }).length + " fois sur " + l.length; }).join(", ") + ".") : null,
    h("div.actions", [VO.v ? bt("Essayer un autre quartier", "", voNeuf) : null, VO.v ? btFin() : bt("Envoyer Karim", "gros", voAller, { disabled: !pret })])]);
}

/* ---------- LA PLACE DU QUARTIER : décider à partir des données ---------- */
var PL = null;
var PL_FOIRE = [["Garder le jeu et le panneau", "ballon", "Le panneau promet une fois sur deux, mais la roue compte 2 parts rouges sur 8. Le rouge sort environ une fois sur quatre."], ["Écrire la vraie chance sur le panneau", "affiche", "Tout le monde sait maintenant à quoi s'attendre : 2 chances sur 8. Le jeu est honnête, même s'il est difficile."], ["Repeindre la roue", "pinceau", "Avec 4 parts rouges sur 8, le panneau dit enfin vrai : une fois sur deux."]];
ACT.push({ id: "place", nom: "La place du quartier", court: "Décider ensemble, puis voir le résultat", qui: "amina", an: [1, 2, 3, 4, 5, 6], coul: "#c2558f", lancer: function (z, an) { PL = { z: z, an: an, d: donnees(), ch: -1, pr: [], fait: false }; if (EN && EN.dec !== undefined && EN.p.indexOf("place") >= 0) { PL.ch = EN.dec; PL.fait = true; } plMaj(); } });
/* part réelle de la population qui préfère un choix */
function plVerite(e) { var E = ENQ[e], t = E.cats.map(function () { return 0; }); E.w.forEach(function (w, l) { var s = somP(w); w.forEach(function (x, i) { t[i] += x / s * LIEUX[l].p / 400; }); }); return t; }
function plPreuves() { var d = PL.d, k = comptes(d), n = d.gens.length, m = rangMax(k), l = ["Le choix le plus fréquent est " + minus(d.cats[m].n) + ", avec " + k[m] + " réponses sur " + n + "."]; if (d.lieux) { l.push(d.lieux.length >= 4 ? "Nous avons interrogé des gens de presque partout dans le quartier." : "Nous avons interrogé des gens " + (d.lieux.length > 1 ? "à " + d.lieux.length + " endroits." : LIEUX[d.lieux[0]].ou + " seulement.")); } if (PL.an >= 3) { l.push("L'écart entre les deux premiers choix est de " + plur(k[ordreCats(k)[0]] - k[ordreCats(k)[1]], "réponse") + "."); } l.push("C'est mon choix préféré à moi."); return l; }
function plMaj() { if (EN && EN.id == "foire") { plFoire(); return; } if (PL.fait) { plFin(); return; }
  var d = PL.d, p = plPreuves();
  rendre(PL.z, [h("p.consigne", d.q + " C'est le moment de décider."), h("div.decision.grandit", [h("div.papierD", { html: diagDe(d) }), h("div", [h("div.choixP", d.cats.map(function (c, i) { return h("button", { "aria-pressed": PL.ch == i ? "true" : "false", on: function () { PL.ch = i; bruit("pas"); plMaj(); } }, [des(obj(c.o), "ico"), h("b", c.n)]); })), PL.ch >= 0 ? h("div", [h("h3", "Parce que…"), h("div.pileB", p.map(function (t, i) { var on = PL.pr.indexOf(i) >= 0; return bt(t, "", function () { if (on) { PL.pr.splice(PL.pr.indexOf(i), 1); } else { PL.pr.push(i); } bruit("pas"); plMaj(); }, { "aria-pressed": on ? "true" : "false" }); }))]) : h("p.mini", "Discutez, puis touchez votre décision.")])]),
    h("div.actions", [bt("On en parle", "", ouvrirParle), bt("Annoncer la décision", "gros", plAnnoncer, { disabled: PL.ch < 0 || !PL.pr.length })])]);
}
function plAnnoncer() { PL.fait = true; PL.soleil = Math.random() < 0.7; jouee("place"); if (EN && EN.p.indexOf("place") >= 0) { EN.dec = PL.ch; EN.k = EN.p.length; garderEN(); majFil(); if (ENQ[EN.id] && !ENQ[EN.id].sans) { MEM.bati = MEM.bati || {}; MEM.bati[EN.id] = PL.ch; garder(); } } bruit("bon"); plMaj(); }
function plFin() {
  var d = PL.d, c = d.cats[PL.ch], v = ENQ[d.e] && ENQ[d.e].v ? plVerite(d.e) : null, part = v ? v[PL.ch] : 0, best = v ? v.indexOf(Math.max.apply(null, v)) : -1, foule, peu, seule = PL.pr.length && PL.pr.every(function (i) { return i == plPreuves().length - 1; });
  if (v && !PL.foule) { PL.foule = [0, 1, 2, 3, 4, 0, 1, 2, 2, 4].map(function (l, i) { return { p: visage(l == 1 ? 9 : (l == 3 ? 75 : 35)), l: l, ok: ENQ[d.e].w[l][PL.ch] / somP(ENQ[d.e].w[l]) > (i > 4 ? 0.34 : 0.27) }; }); }
  foule = v ? PL.foule : [];
  peu = d.lieux && d.lieux.length < 4;
  rendre(PL.z, [h("p.consigne", "La décision est prise : " + minus(c.n) + "!"), h("div.fete.grandit", [h("div.terrain", { html: plScene(c, foule) }), v ? h("div.verdictP", [h("h3", part >= 0.3 ? "Le quartier est content!" : (part >= 0.2 ? "Les avis sont partagés." : "Peu de gens sont au rendez-vous.")), h("p", "Dans tout le quartier, " + Math.round(part * 100) + " personnes sur 100 préféraient ce choix." + (best == PL.ch ? " C'était bien le plus demandé." : " Le plus demandé était " + minus(d.cats[best].n) + ", avec " + Math.round(v[best] * 100) + " sur 100.")),
    best != PL.ch ? h("p.question", d.biais ? "Notre question poussait vers une réponse. Que donnerait une question neutre?" : (peu ? "Notre échantillon laissait de côté une partie du quartier. Qui aurait-il fallu écouter?" : (seule ? "On a décidé avec un goût personnel. Que disaient les données?" : "Un échantillon peut se tromper un peu, même bien choisi. Comment réduire ce risque?"))) : h("p.question", "Comment remercier ceux qui avaient choisi autre chose?")]) : h("div.verdictP", [h("h3", "C'est vous qui décidez pour vrai!"), h("p.question", "Qu'est-ce qui pourrait encore faire changer la décision?")])]),
    h("div.actions", [bt("Changer de décision", "", function () { PL.fait = false; PL.foule = null; PL.pr = []; if (EN) { delete EN.dec; } plMaj(); }), v && EN && EN.p.indexOf("kiosque") >= 0 ? bt("Refaire le sondage autrement", "", function () { commencer(EN.id, EN.an); entrer("kiosque", EN.an); }) : null, bt("On en parle", "", ouvrirParle), bt("Retour au quartier", "gros", function () { if (EN && EN.p.indexOf("place") >= 0) { MEM.en = EN = null; garder(); } sortir(); })])]);
}
function plScene(c, f) { var d, ph = ENQ[PL.d.e] && !ENQ[PL.d.e].sans ? (function () { var b = {}; b[PL.d.e] = PL.ch; return V3OK ? photoPlace(b) : ""; })() : ""; if (ph) { d = "<image href='" + ph + "' x='0' y='0' width='700' height='320' preserveAspectRatio='xMidYMid slice'/>"; f.forEach(function (x, i) { d += "<svg x='" + (10 + i * 68) + "' y='" + (236 + i % 2 * 10) + "' width='74' height='84' viewBox='0 0 120 134'>" + buste(x.p, x.ok ? 2 : (i % 3 ? 0 : -1)).replace(/<svg[^>]*>/, ""); }); return "<svg viewBox='0 0 700 320' role='img' aria-label='" + c.n.replace(/'/g, "&#39;") + "'>" + d + "</svg>"; } d = R(-600, 0, 1900, 330, "#dff1fb") + C(610, 56, 28, "#fbe08a") + P("M-600 214 Q0 170 340 214 T1300 206 V400 H-600Z", "#cfe6c2"); d += "<svg x='250' y='46' width='190' height='190' viewBox='0 0 64 64'>" + (OBJ[c.o] || OBJ.cadeau) + "</svg>"; f.forEach(function (x, i) { d += "<svg x='" + (18 + i * 67) + "' y='" + (222 + i % 2 * 12) + "' width='70' height='80' viewBox='0 0 120 134'>" + buste(x.p, x.ok ? 2 : (i % 3 ? 0 : -1)).replace(/<svg[^>]*>/, ""); }); return "<svg viewBox='0 0 700 320' role='img' aria-label='" + c.n.replace(/'/g, "&#39;") + "'>" + d + "</svg>"; }
function plFoire() {
  var d = PL.d, k = comptes(d), n = d.gens.length;
  if (!PL.fait) { rendre(PL.z, [h("p.consigne", "Le rouge est sorti " + k[0] + " fois sur " + n + ". Le panneau promettait une fois sur deux. Que fait-on?"), h("div.trois.grandit", PL_FOIRE.map(function (x, i) { return h("button.porte", { on: function () { PL.ch = i; plAnnoncer(); } }, [des(obj(x[1]), "seul"), h("b", x[0])]); })), h("div.actions", [bt("On en parle", "", ouvrirParle)])]); return; }
  rendre(PL.z, [h("div.centre.grandit", [des(gens("gaston", PL.ch ? 2 : -1), "buste"), h("p.grand", PL_FOIRE[PL.ch][2]), PL.ch == 2 ? des(roueSvg(["rouge", "bleu", "rouge", "jaune", "rouge", "vert", "rouge", "bleu"]), "petiteR") : null, h("p.question", PL.ch ? "Un jeu difficile peut-il être honnête? Quelle est la différence avec un jeu équitable?" : "Pourquoi certaines personnes croient-elles quand même au panneau?")]), h("div.actions", [bt("Changer de décision", "", function () { PL.fait = false; if (EN) { delete EN.dec; } plMaj(); }), bt("Retour au quartier", "gros", function () { MEM.en = EN = null; garder(); sortir(); })])]);
}
/* une photo de la place telle qu'elle serait avec ce choix */
function photoPlace(b) { var p = ""; try { V3.bati(b); p = V3.photo("place", 1050, 480); V3.bati(MEM.bati || {}); } catch (e) { p = ""; } return p; }

/* ---------- CURRICULUM, DISCUSSION ET FICHES ---------- */
/* Programme-cadre de mathématiques de l'Ontario (2020), domaine D. Données */
var CUR = {
 "1D1.1": "trier et classer des ensembles de données portant sur des personnes ou des objets en fonction d'un attribut et décrire les critères de classement utilisés.",
 "1D1.2": "collecter des données au moyen d'observations, d'expériences et d'entrevues pour répondre à des questions d'intérêt concernant un seul élément d'information, enregistrer les données en utilisant des méthodes d'enregistrement de son choix, et organiser les données dans des tableaux de dénombrement.",
 "1D1.3": "représenter des ensembles de données, en utilisant la correspondance un à un, à l'aide de diagrammes concrets et de diagrammes à pictogrammes comprenant des sources, des titres et des étiquettes appropriés.",
 "1D1.4": "ordonner, en fonction de leur fréquence, de la plus élevée à la plus faible, des catégories de données appartenant à divers ensembles de données présentées dans des tableaux de dénombrement, des diagrammes concrets ou des diagrammes à pictogrammes.",
 "1D1.5": "analyser divers ensembles de données présentées de différentes façons, y compris dans des tableaux de dénombrement, des diagrammes concrets et des diagrammes à pictogrammes, en se posant des questions au sujet des données, en y répondant et en tirant des conclusions, et ensuite formuler des arguments persuasifs et prendre des décisions éclairées.",
 "1D2.1": "utiliser le vocabulaire mathématique, y compris des termes comme « impossible », « possible » et « certain » pour exprimer la probabilité que des événements se produisent, et s'appuyer sur cette probabilité pour faire des prédictions et prendre des décisions éclairées.",
 "1D2.2": "formuler et vérifier des prédictions sur la probabilité que les catégories d'un ensemble de données d'une population aient les mêmes fréquences si les données sont collectées auprès d'une population différente mais de la même taille.",
 "2D1.1": "trier et classer des ensembles de données portant sur des personnes ou des objets en fonction de deux attributs, en utilisant des tableaux et des logigrammes, y compris des diagrammes de Venn et de Carroll.",
 "2D1.2": "collecter des données au moyen d'observations, d'expériences et d'entrevues pour répondre à des questions d'intérêt concernant deux éléments d'information, et organiser ces données à l'aide de tableaux de dénombrement à double entrée.",
 "2D1.3": "représenter des ensembles de données, en utilisant la correspondance un à un, à l'aide de diagrammes concrets, de diagrammes à pictogrammes, de lignes de dénombrement et de diagrammes à bandes, comprenant des sources, des titres et des étiquettes appropriés.",
 "2D1.4": "déterminer le ou les modes de divers ensembles de données présentées dans des diagrammes concrets, des diagrammes à pictogrammes, des lignes de dénombrement, des diagrammes à bandes et des tableaux, et expliquer ce que ces valeurs indiquent au sujet des données.",
 "2D1.5": "analyser divers ensembles de données présentées de différentes façons, y compris dans des logigrammes, des lignes de dénombrement et des diagrammes à bandes, en se posant des questions au sujet des données, en y répondant et en tirant des conclusions, et ensuite formuler des arguments persuasifs et prendre des décisions éclairées.",
 "2D2.1": "utiliser le vocabulaire mathématique, y compris des termes comme « impossible », « possible » et « certain » pour exprimer la probabilité que des événements complémentaires se produisent et s'appuyer sur cette probabilité pour faire des prédictions et prendre des décisions éclairées.",
 "2D2.2": "formuler et vérifier des prédictions sur la probabilité que le ou les modes d'un ensemble de données reste le même si les données sont collectées auprès d'une population différente.",
 "3D1.1": "trier et classer des ensembles de données portant sur des personnes ou des objets en fonction de deux ou trois attributs, en utilisant des tableaux et des logigrammes, y compris des diagrammes de Venn et de Carroll, et des diagrammes en arbre.",
 "3D1.2": "collecter des données au moyen d'observations, d'expériences et d'entrevues pour répondre à des questions d'intérêt concernant les données qualitatives et quantitatives, et organiser les données à l'aide de tableaux de fréquences.",
 "3D1.3": "représenter des ensembles de données, en utilisant la correspondance un à plusieurs, à l'aide de diagrammes à pictogrammes et de diagrammes à bandes comprenant des sources, des titres, des étiquettes et des échelles appropriés.",
 "3D1.4": "déterminer la moyenne et le ou les modes de divers ensembles de données représentées à l'aide de nombres naturels, et expliquer ce que chacune de ces valeurs indique au sujet des données.",
 "3D1.5": "analyser divers ensembles de données présentées de différentes façons, y compris dans des tableaux de fréquences et des diagrammes à différentes échelles, en se posant des questions au sujet des données, en y répondant et en tirant des conclusions, et ensuite formuler des arguments persuasifs et prendre des décisions éclairées.",
 "3D2.1": "utiliser le vocabulaire mathématique, y compris des termes comme « impossible », « peu probable », « équiprobable », « très probable » et « certain » pour exprimer la probabilité que des événements se produisent et s'appuyer sur cette probabilité pour faire des prédictions et prendre des décisions éclairées.",
 "3D2.2": "formuler et vérifier des prédictions sur la probabilité que la moyenne et le ou les modes d'un ensemble de données restent les mêmes si les données sont collectées auprès d'une population différente.",
 "4D1.1": "décrire la différence entre les données qualitatives et les données quantitatives, et fournir des exemples de leur utilisation dans divers contextes.",
 "4D1.2": "collecter des données provenant de sources primaires et secondaires pour répondre à des questions d'intérêt concernant la comparaison entre deux ou plusieurs ensembles de données et organiser ces données à l'aide de tableaux de fréquences et de diagrammes à tiges et à feuilles.",
 "4D1.3": "choisir le diagramme le plus approprié pour représenter divers ensembles de données à partir d'une variété de diagrammes, y compris des diagrammes à bandes multiples; représenter ces données à l'aide de diagrammes comprenant des sources, des titres, des étiquettes et des échelles appropriés; et justifier son choix.",
 "4D1.4": "créer une infographie pour représenter un ensemble de données de façon appropriée, y compris à l'aide de tableaux de fréquences, de diagrammes à tiges et à feuilles et de diagrammes à bandes multiples, ainsi qu'en incorporant d'autres renseignements pertinents qui permettent de raconter une histoire au sujet des données.",
 "4D1.5": "déterminer la moyenne, la médiane et le ou les modes de divers ensembles de données représentées à l'aide de nombres naturels, et expliquer ce que chacune de ces valeurs indique au sujet des données.",
 "4D1.6": "examiner divers ensembles de données présentées de différentes façons, y compris dans des diagrammes à tiges et à feuilles et des diagrammes à bandes multiples, en se posant des questions au sujet des données, en y répondant et en tirant des conclusions, et ensuite formuler des arguments persuasifs et prendre des décisions éclairées.",
 "4D2.1": "utiliser le vocabulaire mathématique, y compris des termes comme « impossible », « peu probable », « équiprobable », « très probable » et « certain » pour exprimer la probabilité que des événements se produisent, la représenter sur une ligne de probabilité et s'appuyer sur cette probabilité pour faire des prédictions et prendre des décisions éclairées.",
 "4D2.2": "formuler et vérifier des prédictions sur la probabilité que la moyenne, la médiane et le ou les modes d'un ensemble de données restent les mêmes si les données sont collectées auprès d'une population différente.",
 "5D1.1": "expliquer l'importance de diverses techniques d'échantillonnage pour collecter des données à partir d'un échantillon représentatif d'une population.",
 "5D1.2": "collecter des données en utilisant des techniques d'échantillonnage appropriées pour répondre à des questions d'intérêt portant sur une population, et organiser les données dans des tableaux de fréquences relatives.",
 "5D1.3": "choisir le diagramme le plus approprié pour représenter divers ensembles de données à partir d'une variété de diagrammes, y compris des diagrammes à bandes empilées; représenter ces données à l'aide de diagrammes comprenant des sources, des titres, des étiquettes et des échelles appropriés; et justifier son choix.",
 "5D1.4": "créer une infographie pour représenter un ensemble de données de façon appropriée, y compris à l'aide de tableaux de fréquences relatives et de diagrammes à bandes empilées, ainsi qu'en incorporant d'autres renseignements pertinents qui permettent de raconter une histoire au sujet des données.",
 "5D1.5": "déterminer la moyenne, la médiane et le ou les modes de divers ensembles de données représentées à l'aide de nombres naturels et de nombres décimaux, et expliquer ce que chacune de ces valeurs indique concernant les données.",
 "5D1.6": "examiner divers ensembles de données présentées de diverses façons, y compris à l'aide de diagrammes à bandes empilées et de diagrammes trompeurs, en se posant des questions au sujet des données et en y répondant, en remettant en question des idées reçues et en tirant des conclusions, et ensuite formuler des arguments persuasifs et prendre des décisions éclairées.",
 "5D2.1": "utiliser des fractions pour exprimer la probabilité que des événements se produisent, la représenter sur une ligne de probabilité et s'appuyer sur cette probabilité pour faire des prédictions et prendre des décisions éclairées.",
 "5D2.2": "déterminer et comparer les probabilités théoriques et expérimentales qu'un événement se produise.",
 "6D1.1": "décrire la différence entre les données discrètes et les données continues, et en fournir des exemples.",
 "6D1.2": "collecter des données qualitatives et des données quantitatives discrètes et continues pour répondre à des questions d'intérêt portant sur une population, et organiser les ensembles de données de façon appropriée, y compris à l'aide d'intervalles.",
 "6D1.3": "choisir le diagramme le plus approprié pour représenter divers ensembles de données à partir d'une variété de diagrammes, y compris des histogrammes et des diagrammes à ligne brisée; représenter des données à l'aide de diagrammes comprenant des sources, des titres, des étiquettes et des échelles appropriés; et justifier son choix.",
 "6D1.4": "créer une infographie pour représenter un ensemble de données de façon appropriée, y compris à l'aide de tableaux, d'histogrammes et de diagrammes à ligne brisée, ainsi qu'en incorporant d'autres renseignements pertinents qui permettent de raconter une histoire au sujet des données.",
 "6D1.5": "déterminer l'étendue comme mesure de dispersion et les mesures de tendances centrales de divers ensembles de données, et utiliser ces renseignements pour comparer deux ensembles de données ou plus.",
 "6D1.6": "examiner divers ensembles de données présentées de différentes façons, y compris à l'aide d'histogrammes, de diagrammes à ligne brisée et de diagrammes trompeurs, en se posant des questions au sujet des données et en y répondant, en remettant en question des idées reçues, et en tirant des conclusions, et ensuite formuler des arguments persuasifs et prendre des décisions éclairées.",
 "6D2.1": "utiliser des fractions, des nombres décimaux et des pourcentages pour exprimer la probabilité que des événements se produisent, la représenter sur une ligne de probabilité et s'appuyer sur cette probabilité pour faire des prédictions et prendre des décisions éclairées.",
 "6D2.2": "déterminer et comparer les probabilités théoriques et expérimentales que deux événements indépendants se produisent."
};
var COUV = { tri: ["1D1.1", "2D1.1", "3D1.1", "4D1.1", "6D1.1"], kiosque: ["1D1.2", "2D1.2", "3D1.2", "4D1.2", "5D1.1", "5D1.2", "6D1.2"], atelier: ["1D1.3", "1D1.4", "2D1.3", "3D1.3", "4D1.3", "4D1.4", "5D1.3", "5D1.4", "6D1.3", "6D1.4"], balance: ["2D1.4", "3D1.4", "4D1.5", "5D1.5", "6D1.5"], journal: ["1D1.5", "2D1.5", "3D1.5", "4D1.6", "5D1.6", "6D1.6"], roulotte: ["1D2.1", "2D2.1", "3D2.1", "4D2.1", "5D2.1", "6D2.1"], foire: ["1D2.1", "2D2.1", "3D2.1", "4D2.1", "5D2.1", "5D2.2", "6D2.1", "6D2.2"], voisin: ["1D2.2", "2D2.2", "3D2.2", "4D2.2"], place: ["1D1.5", "2D1.5", "3D1.5", "4D1.6", "5D1.6", "6D1.6"] };
var PROF = {
  kiosque: { parle: ["Aurait-on eu les mêmes réponses en interrogeant d'autres personnes?", "Comment être certain de n'oublier personne et de ne compter personne deux fois?", "En quoi la façon de poser la question peut-elle changer la réponse?"],
    fais: ["Noter ensemble quelques réponses, puis laisser Léna terminer.", "En 5e et 6e, faire deux sondages : un à l'aréna seulement, un partout. Comparer.", "Mener ensuite un vrai sondage dans l'école et l'entrer dans « Ma classe »."],
    sait: ["À l'aréna, la patinoire est très populaire. Un échantillon pris là seulement mènera à une décision que le quartier n'aime pas.", "« Comparer au quartier » montre la part de chaque lieu dans la population de 400 habitués, à côté de sa part dans l'échantillon.", "La question « Une belle patinoire toute neuve… » pousse vers une réponse : les résultats s'en ressentent.", "Les habitants sont inventés et tirés au hasard : chaque sondage est différent."],
    fiche: { 1: [["Pose une question à 10 personnes. Note chaque réponse par un trait.", "tab", ["Réponse", "Traits", "Nombre"], 4], ["Quelle réponse revient le plus souvent?", 1]], 2: [["Pose une question à deux groupes. Note chaque réponse par un trait.", "tab", ["Réponse", "Groupe 1", "Groupe 2", "Total"], 4], ["Qu'est-ce que tu remarques?", 3]], 3: [["Écris ta question, puis organise tes données.", "tab", ["Réponse", "Fréquence"], 5], ["Que t'apprennent ces données?", 3]], 4: [["Organise les âges de 12 personnes en tiges et feuilles.", "tab", ["Tiges", "Feuilles"], 5], ["Quelle question peut-on poser sur ces données? Réponds-y.", 4]], 5: [["Décris ton échantillon.", "tab", ["Qui?", "Combien?", "Où?"], 2], ["Ton échantillon représente-t-il bien la population? Explique.", 3], ["Organise tes données.", "tab", ["Réponse", "Fréquence", "Fréquence relative"], 4]], 6: [["Organise les âges par intervalles.", "tab", ["Intervalle", "Fréquence"], 5], ["Pourquoi as-tu choisi ces intervalles?", 3], ["Quelle partie de la population manque à ton échantillon?", 3]] } },
  tri: { parle: ["Comment as-tu décidé où placer cet objet?", "Un objet peut-il aller à deux endroits? Comment le montrer?", "Quel diagramme montre le mieux ce tri? Pourquoi?"],
    fais: ["Trier d'abord de vrais objets de la classe.", "Trier à l'écran, puis demander aux élèves de nommer la règle.", "Inventer un nouvel objet qui irait dans une case vide."],
    sait: ["Pendant une enquête, on trie les personnes du sondage. Autrement, on trie les objets perdus.", "« Se porte sur soi » : tuque, mitaine, foulard et bas. Les autres objets ne se portent pas.", "En 4e, on distingue les données qualitatives et quantitatives. En 6e, les données discrètes et continues.", "Un âge est souvent traité comme une donnée discrète en années, mais le temps écoulé est continu. C'est une belle discussion."],
    fiche: { 1: [["Dessine quatre objets de chaque côté.", "tab", ["Ils vont ensemble", "Ils ne vont pas avec les autres"], 3], ["Quelle est ta règle?", 2]], 2: [["Trie des objets dans ce tableau.", "tab", ["", "Oui", "Non"], ["Attribut 1 :", "Attribut 2 :"]], ["Dessine un diagramme de Venn pour les mêmes objets.", 7]], 3: [["Choisis trois attributs. Dessine un diagramme en arbre.", 10], ["Quelle branche est vide? Invente un objet qui y irait.", 3]], 4: [["Classe des exemples tirés de ta vie.", "tab", ["Données qualitatives", "Données quantitatives"], 4], ["Comment expliques-tu la différence?", 4]], 6: [["Classe des exemples tirés de ta vie.", "tab", ["Données discrètes", "Données continues"], 4], ["Comment expliques-tu la différence?", 4]] } },
  atelier: { parle: ["Une personne qui n'était pas là comprendrait-elle ce diagramme?", "Que se passerait-il si on changeait l'échelle?", "Pourquoi ce diagramme convient-il mieux qu'un autre à ces données?"],
    fais: ["Lire le tableau et prédire l'allure du diagramme.", "Construire les hauteurs, puis ajouter le titre, les étiquettes et la source.", "De la 4e à la 6e, monter l'infographie et l'imprimer pour le corridor."],
    sait: ["L'atelier exige un titre neutre : un titre qui donne une opinion est refusé.", "Certains choix de diagramme sont possibles mais moins bons; d'autres ne conviennent pas. L'explication s'affiche.", "Les données viennent du kiosque pendant une enquête."],
    fiche: { 1: [["Fais un diagramme à pictogrammes avec tes données.", 12], ["Écris les réponses de la plus fréquente à la moins fréquente.", 2]], 2: [["Fais un diagramme à bandes. Ajoute un titre et des étiquettes.", 13], ["D'où viennent tes données?", 1]], 3: [["Choisis une échelle et construis ton diagramme.", 13], ["Pourquoi as-tu choisi cette échelle?", 2]], 4: [["Construis un diagramme à bandes multiples.", 12], ["Pourquoi ce diagramme convient-il à tes données?", 3]], 5: [["Construis un diagramme à bandes empilées.", 12], ["Qu'est-ce qu'on voit mieux avec des bandes empilées? Moins bien?", 3]], 6: [["Construis un histogramme.", 12], ["Quelle est la différence entre un histogramme et un diagramme à bandes?", 3]] } },
  balance: { parle: ["Qu'arrive-t-il à la moyenne si on ajoute une très grande valeur? Et à la médiane?", "Peut-on avoir une moyenne qu'aucune personne n'a donnée?", "Quelle mesure décrit le mieux ce groupe?"],
    fais: ["Prédire où placer le pivot avant de dévoiler la moyenne.", "Ajouter une valeur extrême et observer ce qui bouge.", "Relever un défi en équipe : plusieurs réponses sont possibles."],
    sait: ["Le partage égal (3e et 4e) prépare la moyenne : le total ne change pas, on le redistribue.", "La planche est en équilibre quand le pivot est exactement sur la moyenne.", "Aucun mode : toutes les valeurs apparaissent une seule fois. Deux modes : c'est possible.", "En 3e et 4e, les valeurs sont choisies pour que la moyenne soit un nombre naturel."],
    fiche: { 2: [["Note les données et entoure le mode.", 4], ["Que nous apprend le mode?", 3]], 3: [["Partage également et trouve la moyenne.", "tab", ["Mes données", "Total", "Nombre de données", "Moyenne"], 2], ["Explique ce qu'est la moyenne avec un dessin.", 6]], 4: [["Trouve les trois mesures.", "tab", ["Mes données en ordre", "Mode", "Médiane", "Moyenne"], 2], ["Construis 7 données dont la médiane est 4 et la moyenne est 5.", 4]], 5: [["Trouve les trois mesures.", "tab", ["Mes données en ordre", "Mode", "Médiane", "Moyenne"], 2], ["Laquelle décrit le mieux tes données? Pourquoi?", 4], ["Change une seule donnée pour faire bouger la moyenne, mais pas la médiane.", 3]], 6: [["Compare deux ensembles.", "tab", ["", "Mode", "Médiane", "Moyenne", "Étendue"], ["Ensemble A", "Ensemble B"]], ["Que peux-tu dire de ces deux groupes? Appuie-toi sur tes nombres.", 6]] } },
  journal: { parle: ["Qu'est-ce que ce diagramme veut nous faire croire?", "Quelle information manque pour se faire une idée juste?", "Où voit-on des diagrammes trompeurs dans la vie de tous les jours?"],
    fais: ["De la 1re à la 4e : voter vrai, faux ou « on ne peut pas le savoir » avant de vérifier.", "En 5e et 6e : trouver la ruse, puis comparer avec la version honnête.", "Passer à « À mon tour de tromper » : c'est en fabriquant une tromperie qu'on la comprend."],
    sait: ["Les pages sont bâties avec les données de l'enquête en cours, sauf si elles sont trop serrées pour la ruse.", "Six ruses : axe qui ne commence pas à zéro, images qui grossissent, bandes de largeurs différentes, choix caché, graduations irrégulières, échantillon minuscule.", "« On ne peut pas le savoir » est une vraie réponse : les données ne disent ni pourquoi, ni ce qui arrivera.", "Le journal et son rédacteur sont inventés."],
    fiche: { 1: [["Regarde un diagramme. Écris une phrase vraie.", 3], ["Écris une phrase fausse. Demande à un ami de la trouver.", 3]], 2: [["Écris deux phrases vraies et une phrase fausse sur un diagramme.", 5], ["Pose une question à laquelle le diagramme ne répond pas.", 3]], 3: [["Vérifie trois titres.", "tab", ["Titre", "Vrai, faux ou on ne sait pas", "Ma preuve"], 3], ["Écris un titre qui dit vrai.", 2]], 4: [["Vérifie trois titres.", "tab", ["Titre", "Vrai, faux ou on ne sait pas", "Ma preuve"], 3], ["Quelle décision peut-on prendre avec ces données?", 4]], 5: [["Démasque trois ruses.", "tab", ["Ce que j'ai cru", "La ruse", "Ce que disent les données"], 3], ["Comment vérifier un diagramme avant de le croire? Donne trois conseils.", 5]], 6: [["Démasque trois ruses.", "tab", ["Ce que j'ai cru", "La ruse", "Ce que disent les données"], 3], ["Trouve un diagramme dans un média. Est-il honnête? Explique.", 5]] } },
  roulotte: { parle: ["« Très probable » veut-il dire que ça va arriver?", "Comment changer le bocal pour rendre la prédiction certaine?", "Quand se sert-on des probabilités pour prendre une décision?"],
    fais: ["Se placer dans la classe sur une ligne imaginaire, d'impossible à certain.", "Placer la prédiction, puis essayer 1 fois et 20 fois.", "Écrire de nouvelles prédictions sur la vie de l'école."],
    sait: ["Certaines cartes viennent des données du sondage en cours.", "En 5e et 6e, toute fraction équivalente est acceptée.", "Pour les cartes de la vie de tous les jours, la discussion compte plus que la réponse.", "Madame Peut-Être se trompe souvent : une probabilité n'annonce pas l'avenir."],
    fiche: { 1: [["Dessine un événement de chaque sorte.", "tab", ["Impossible", "Possible", "Certain"], 3]], 2: [["Écris deux événements de chaque sorte.", "tab", ["Impossible", "Possible", "Certain"], 2], ["Que mettre dans un bocal pour que piger du rouge soit certain?", 3]], 3: [["Trouve un événement pour chaque mot.", "tab", ["Mot", "Événement"], ["Impossible", "Peu probable", "Équiprobable", "Très probable", "Certain"]]], 4: [["Trouve un événement pour chaque mot.", "tab", ["Mot", "Événement"], ["Impossible", "Peu probable", "Équiprobable", "Très probable", "Certain"]], ["Trace une ligne de probabilité et places-y tes événements.", 4]], 5: [["Exprime trois probabilités par une fraction.", "tab", ["Événement", "Fraction", "En mots"], 3], ["Trace une ligne de 0 à 1 et places-y tes fractions.", 4], ["Quelle décision prendrais-tu avec l'une de ces probabilités?", 3]], 6: [["Exprime trois probabilités de trois façons.", "tab", ["Événement", "Fraction", "Nombre décimal", "Pourcentage"], 3], ["Quelle décision prendrais-tu avec l'une de ces probabilités?", 4]] } },
  foire: { parle: ["Pourquoi les résultats ne correspondent-ils pas exactement à la théorie?", "Que remarque-t-on quand on fait beaucoup plus d'essais?", "Un jeu qu'on perd souvent peut-il être équitable?"],
    fais: ["Toujours prédire avant d'essayer. On félicite les bonnes prédictions, pas la chance.", "Augmenter le nombre d'essais et observer l'écart qui rétrécit.", "Terminer par « Inventer mon jeu » et le faire tester par une autre équipe."],
    sait: ["Aucune mise, aucun argent, aucun gros lot : les jeux servent à étudier le hasard.", "Course des chevaux : le 7 a 6 façons sur 36, le 2 et le 12 n'en ont qu'une.", "Le stand de Gaston compte des jeux équitables et d'autres qui ne le sont pas. « Six sommes contre cinq » avantage Gaston, 24 cas contre 12.", "Avec peu d'essais, tout peut arriver : un écart n'est pas une erreur."],
    fiche: { 1: [["Colorie un étang de 8 canards pour que piger un rouge soit certain.", 5], ["Colorie-en un autre pour que ce soit impossible.", 5]], 2: [["Colorie 8 canards. Piger un rouge doit être possible, mais pas certain.", 5], ["Note 10 pêches.", "tab", ["Rouge", "Pas rouge"], 2]], 3: [["Note tes piges au bocal mystère.", "tab", ["Couleur", "Ma prédiction", "Résultat"], 4], ["Que contient le bocal, selon toi? Pourquoi?", 4]], 4: [["Décris un jeu et dis s'il est équitable.", 4], ["Note tes essais.", "tab", ["Toi", "Gaston"], 2], ["Change la règle pour que le jeu soit juste.", 3]], 5: [["Compare la théorie et l'expérience.", "tab", ["Nombre d'essais", "Prévu", "Obtenu", "Écart"], 3], ["Qu'arrive-t-il quand le nombre d'essais augmente?", 4], ["Invente un jeu équitable. Prouve-le.", 4]], 6: [["Deux événements en même temps.", "tab", ["Événement 1", "Événement 2", "Théorie", "Expérience"], 2], ["Dresse la liste de toutes les combinaisons possibles.", 5], ["Compare la théorie et l'expérience.", 4]] } },
  voisin: { parle: ["Pourquoi le mode peut-il changer d'un quartier à l'autre?", "Dans quel cas serais-tu presque certain de ta prédiction?", "Que faudrait-il savoir sur l'autre quartier pour mieux prédire?"],
    fais: ["Prédire à main levée, avec une raison.", "Envoyer Karim, comparer, puis recommencer avec d'autres quartiers.", "Essayer pour vrai avec une autre classe de l'école."],
    sait: ["Les quartiers voisins n'ont pas tous les mêmes goûts que le nôtre.", "L'outil garde le compte des fois où le mode, la moyenne et la médiane restent les mêmes."],
    fiche: { 1: [["Prédis, puis vérifie avec une autre classe.", "tab", ["Réponse", "Ma classe", "L'autre classe"], 4], ["Est-ce pareil?", 2]], 2: [["Le mode est-il le même?", "tab", ["Groupe", "Mode"], ["Ma classe", "L'autre classe"]], ["Ma prédiction et ma raison.", 4]], 3: [["Compare deux groupes.", "tab", ["Groupe", "Mode", "Moyenne"], ["Ma classe", "L'autre classe"]], ["Avais-tu bien prédit? Explique.", 4]], 4: [["Compare deux groupes.", "tab", ["Groupe", "Mode", "Médiane", "Moyenne"], ["Ma classe", "L'autre classe"]], ["Quelle mesure a le plus changé? Pourquoi, selon toi?", 4]] } },
  place: { parle: ["Quelle donnée a pesé le plus lourd dans notre décision?", "Qui est déçu? Aurait-on pu faire autrement?", "Que ferait-on de différent à la prochaine enquête?"],
    fais: ["Chaque équipe défend un choix avec une preuve tirée des données.", "Voter, puis annoncer la décision.", "Si le quartier est déçu, retourner au kiosque et refaire le sondage autrement."],
    sait: ["Le bilan compare la décision à ce que préférait tout le quartier, une information qu'on n'a presque jamais dans la vraie vie.", "La décision reste visible sur la carte du quartier."],
    fiche: { 1: [["Notre décision, en dessin.", 9], ["Parce que…", 2]], 2: [["Notre décision et notre raison.", 4], ["Qu'est-ce que les données nous ont dit?", 4]], 3: [["Notre décision et deux preuves tirées des données.", 6], ["Qui n'est pas d'accord? Que lui répondre?", 4]], 4: [["Écris un court texte pour convaincre la ville. Utilise deux nombres.", 9]], 5: [["Écris une lettre à la ville : ta décision, tes données, les limites de ton échantillon.", 14]], 6: [["Écris une lettre à la ville : ta décision, tes données, les limites de ton échantillon.", 14]] } }
};
function codesDe(id, an) { return COUV[id].filter(function (c) { return !an || c.charAt(0) == an; }); }
function rang(a) { return a == 1 ? "1re" : a + "e"; }
function ouvrirParle() { rendre(el("parleC"), [h("h2", "On en parle"), h("ol", PROF[SC.id].parle.map(function (q) { return h("li", q); }))]); el("dParle").showModal(); }
function ouvrirProf() {
  var A = SC.id && lieuDe(SC.id), z = el("profC"), p, codes;
  if (!A) {
    rendre(z, [h("h2", "Espace enseignant"), h("p", "Une enquête fait voyager les mêmes données d'un lieu à l'autre. On peut aussi ouvrir une seule porte pour travailler un contenu précis : des données sont déjà prêtes. Voici chaque contenu du domaine D du programme-cadre de mathématiques (Ontario, 2020), avec les lieux qui le travaillent.")].concat([1, 2, 3, 4, 5, 6].map(function (a) {
      return h("section", [h("h3", rang(a) + " année")].concat(Object.keys(CUR).filter(function (c) { return c.charAt(0) == a; }).map(function (c) { return h("div.cont", [h("p", [h("b", c.substr(1) + " "), CUR[c]]), h("div.choix", Object.keys(COUV).filter(function (id) { return COUV[id].indexOf(c) >= 0; }).map(function (id) { return bt(lieuDe(id).nom, "", function () { el("dProf").close(); MEM.an = a; garder(); entrer(id, a); }); }))]); }))); })));
  } else {
    p = PROF[A.id]; codes = codesDe(A.id, SC.an);
    rendre(z, [h("h2", A.nom), h("h3", "Contenus d'apprentissage, " + rang(SC.an) + " année")].concat(codes.map(function (c) { return h("p", [h("b", c.substr(1) + " "), CUR[c]]); }), [h("h3", "Déroulement suggéré"), h("ol", p.fais.map(function (t) { return h("li", t); })), h("h3", "Questions pour relancer"), h("ul", p.parle.map(function (t) { return h("li", t); })), h("h3", "Bon à savoir"), h("ul", p.sait.map(function (t) { return h("li", t); })), p.fiche[SC.an] ? h("div.choix", bt("Imprimer la fiche de l'élève", "gros", function () { imprimerFiche(A); })) : null]));
  }
  el("dProf").showModal(); el("dProf").scrollTop = 0;
}
function imprimer() { setTimeout(function () { try { window.print(); } catch (e) { dire("L'impression est bloquée ici."); } }, 60); }
function imprimerFiche(A) {
  var f = PROF[A.id].fiche[SC.an], z = el("papier"), n = 0; z.className = "";
  rendre(z, [h("header", [h("h1", A.nom), h("p", "Nom : ____________________________     Date : ______________")])].concat(f.map(function (q) {
    var i, l = [], rg; n += 1;
    if (q[1] == "tab") { rg = Array.isArray(q[3]) ? q[3] : new Array(q[3] + 1).join("x").split("").map(function () { return ""; }); l.push(h("table", [h("thead", h("tr", q[2].map(function (t) { return h("th", t); }))), h("tbody", rg.map(function (r) { return h("tr", q[2].map(function (t, k) { return h("td", k ? "" : r); })); }))])); }
    else if (q[1] > 6 || SC.an == 1 && q[1] > 4) { l.push(h("div.cadre", { st: "height:" + q[1] * 9 + "mm" })); } else { for (i = 0; i < q[1]; i++) { l.push(h("div.lig")); } }
    return h("section", [h("h2", n + ". " + q[0])].concat(l));
  }), [h("footer", "Quartier Peut-Être. Mathématiques, " + rang(SC.an) + " année, " + codesDe(A.id, SC.an).map(function (c) { return c.substr(1); }).join(", ") + ". Outil conçu par M. Rodrigue Oligny, EAO")]));
  el("dProf").close(); imprimer();
}

/* ---------- LA CARTE DU QUARTIER ET LA NAVIGATION ---------- */
var SC = { id: "", an: 5 };
function lieuDe(id) { return ACT.filter(function (a) { return a.id == id; })[0]; }
function jouee(id) { MEM.vu = MEM.vu || {}; if (!MEM.vu[id]) { MEM.vu[id] = 1; garder(); } }
/* place sur la carte, en pour cent : centre du lieu, bas du dessin, largeur */
var CARTE = { kiosque: [9, 47, 12], tri: [25, 43, 12.5], atelier: [41, 47, 12.5], journal: [57, 43, 12.5], foire: [82, 52, 23], balance: [14, 90, 13], place: [36, 92, 17], roulotte: [60, 90, 13], voisin: [84, 93, 13] };
function pan(x, y, t, c, l, k) { return R(x - l / 2, y, l, 26, c, 6) + T(x, y + 19, t, k || 16, "#ffffff", "font-family='Titan One,sans-serif'"); }
function bande(y, c, x0, l, n) { var i, d = "", w = l / n; for (i = 0; i < n; i++) { d += P("M" + (x0 + i * w) + " " + y + " h" + w + " v18 a" + w / 2 + " " + w / 2 + " 0 0 1 " + (-w) + " 0Z", i % 2 ? "#ffffff" : c); } return d; }
var DESSIN = {
  kiosque: function () { return R(34, 84, 132, 116, "#fff7ea", 4) + R(42, 84, 8, 116, "#e9705f") + R(150, 84, 8, 116, "#e9705f") + R(28, 142, 144, 58, "#e9705f", 5) + R(22, 134, 156, 12, "#b94a3b", 4) + P("M20 66 L100 22 L180 66 V72 H20Z", "#c9503f") + bande(66, "#e9705f", 20, 160, 8) + R(74, 152, 52, 38, "#ffffff", 3) + [[82, 168, 14], [94, 160, 22], [106, 164, 18]].map(function (a) { return R(a[0], a[1], 9, a[2], "#3f7fc4"); }).join("") + "<svg x='76' y='88' width='48' height='50' viewBox='0 0 120 125'>" + gens("lena", 2).replace(/<svg[^>]*>/, "") + pan(100, 34, "Sondages", "#2b2350", 96); },
  tri: function () { return P("M24 90 Q100 26 176 90 V200 H24Z", "#a68bc9") + P("M24 90 Q100 26 176 90 L170 96 Q100 38 30 96Z", "#6a4a93") + R(50, 112, 100, 88, "#4b3570", 3) + [124, 152, 180].map(function (y) { return R(54, y, 92, 5, "#c9b2e6"); }).join("") + "<svg x='58' y='100' width='26' height='26' viewBox='0 0 64 64'>" + perdu("tuque", "rouge", 1).replace(/<svg[^>]*>/, "") + "<svg x='90' y='100' width='26' height='26' viewBox='0 0 64 64'>" + perdu("ballon", "jaune", 0).replace(/<svg[^>]*>/, "") + "<svg x='116' y='100' width='26' height='26' viewBox='0 0 64 64'>" + perdu("gourde", "bleu", 1).replace(/<svg[^>]*>/, "") + "<svg x='62' y='128' width='26' height='26' viewBox='0 0 64 64'>" + perdu("bas", "vert", 1).replace(/<svg[^>]*>/, "") + "<svg x='104' y='128' width='26' height='26' viewBox='0 0 64 64'>" + perdu("sac", "rouge", 0).replace(/<svg[^>]*>/, "") + pan(100, 68, "Objets perdus", "#2b2350", 124, 15); },
  atelier: function () { return R(26, 92, 148, 108, "#ffe1a1", 4) + P("M16 94 L62 40 L62 70 L110 40 V70 L158 40 V70 L184 94Z", "#d99a14") + R(38, 128, 58, 72, "#fffdf6", 3) + [[46, 172, 20, "#e9705f"], [60, 150, 42, "#3f7fc4"], [74, 162, 30, "#4ca35c"]].map(function (a) { return R(a[0], a[1], 11, a[2], a[3]); }).join("") + R(112, 136, 42, 64, "#8a5b0e", 3) + C(146, 170, 3, "#fff") + ["#e9705f", "#3f7fc4", "#4ca35c", "#8a5bb0"].map(function (c, i) { return C(40 + i * 12, 114, 5, c); }).join("") + pan(118, 100, "Atelier", "#2b2350", 78); },
  journal: function () { return R(24, 56, 152, 144, "#b8c3cc", 3) + R(16, 48, 168, 12, "#5d6b78", 3) + [36, 82, 128].map(function (x) { return R(x, 72, 34, 28, "#fff3c4", 2) + P("M" + (x + 17) + " 72 V100", "", "#5d6b78", 3); }).join("") + R(36, 144, 70, 56, "#ffffff", 2) + R(42, 150, 58, 9, ENCRE) + [166, 174, 182].map(function (y) { return R(42, y, 26, 3, "#9fb0bf"); }).join("") + R(74, 186, 6, 8, "#d9403a") + R(83, 178, 6, 16, "#d9403a") + R(92, 164, 6, 30, "#d9403a") + R(122, 144, 38, 56, "#3b4854", 3) + pan(100, 110, "Le Journal louche", "#2b2350", 146, 14.5); },
  foire: function () { var i, a, x, y, d = "", n = 10; for (i = 0; i < n; i++) { a = i / n * Math.PI * 2; x = 142 + 70 * Math.cos(a); y = 84 + 70 * Math.sin(a); d += P("M142 84 L" + x.toFixed(1) + " " + y.toFixed(1), "", "#ffffff", 3); } for (i = 0; i < n; i++) { a = i / n * Math.PI * 2; x = 142 + 70 * Math.cos(a); y = 84 + 70 * Math.sin(a); d += C(x.toFixed(1), y.toFixed(1), 10, ["#d9403a", "#3f7fc4", "#f2b632", "#4ca35c", "#8a5bb0"][i % 5]); } return P("M142 84 L112 200 M142 84 L172 200", "", "#5b4a8a", 7) + "<g class='granderoue'><circle cx='142' cy='84' r='70' fill='#ffffff55' stroke='#5b4a8a' stroke-width='5'/>" + d + "</g>" + C(142, 84, 9, "#2b2350") + P("M4 130 Q52 72 100 130Z", "#d9403a") + P("M22 130 Q52 72 40 130Z M64 130 Q52 72 82 130Z", "#ffffff") + P("M52 100 V84", "", "#5b4a8a", 3) + P("M53 84 L72 90 L53 96Z", "#f2b632") + R(8, 130, 88, 70, "#ffd9d2") + [8, 30, 52, 74].map(function (x) { return R(x, 130, 11, 70, "#d9403a"); }).join("") + P("M34 200 V160 Q52 142 70 160 V200Z", "#2b2350") + pan(52, 122, "La foire", "#2b2350", 88) + R(180, 160, 58, 40, "#f2b632", 4) + bande(150, "#3f7fc4", 176, 66, 5) + "<svg x='194' y='166' width='32' height='32' viewBox='0 0 64 64'>" + canard("#e9705f"); },
  balance: function () { return P("M10 200 Q100 176 190 200Z", "#a9d49b") + P("M100 142 L74 196 H126Z", "#e9705f") + "<g class='tangue'>" + R(12, 132, 176, 12, "#2b2350", 6) + R(24, 108, 24, 24, "#3f8fbf", 4) + R(24, 82, 24, 24, "#3f8fbf", 4) + R(50, 108, 24, 24, "#3f8fbf", 4) + R(154, 108, 24, 24, "#d9607a", 4) + "</g><svg x='128' y='52' width='54' height='60' viewBox='0 0 120 134'>" + gens("samuel", 2).replace(/<svg[^>]*>/, ""); },
  place: function () { var b = MEM.bati || {}, l = ["terrain", "fete", "menu"].filter(function (e) { return b[e] !== undefined; }), d = "<ellipse cx='120' cy='158' rx='116' ry='42' fill='#d9c39a'/><ellipse cx='120' cy='155' rx='104' ry='35' fill='#e8d6b2'/>"; if (!l.length) { return d + P("M34 164 V118 M206 164 V118 M34 130 H206", "", "#a5824a", 5) + R(74, 82, 92, 50, "#fffdf6", 4) + P("M84 132 V160 M156 132 V160", "", "#a5824a", 6) + T(120, 104, "À décider", 16, "#c02f6b", "font-family='Titan One,sans-serif'") + T(120, 123, "ensemble", 14, "#2b2350"); } l.forEach(function (e, i) { d += "<svg x='" + (120 - l.length * 38 + i * 76) + "' y='70' width='76' height='82' viewBox='0 0 64 64'>" + OBJ[ENQ[e].cats[b[e]][1]] + "</svg>"; }); return d; },
  roulotte: function () { return C(54, 182, 17, "#2b2350") + C(54, 182, 7, "#f2b632") + C(146, 182, 17, "#2b2350") + C(146, 182, 7, "#f2b632") + P("M18 82 H182 L174 170 H26Z", "#8a3fa8") + P("M10 84 Q100 28 190 84Z", "#f2b632") + P("M34 82 Q100 44 166 82", "", "#c02f6b", 5) + R(42, 100, 50, 40, "#fff3c4", 20) + C(67, 122, 13, "#bfe3f5") + C(62, 117, 4, "#ffffff") + R(112, 98, 40, 72, "#5b2475", 4) + [[30, 156], [50, 150], [74, 154], [96, 150], [166, 154]].map(function (a) { return C(a[0], a[1], 4, "#fbe08a"); }).join("") + P("M182 130 H198", "", "#2b2350", 6) + pan(100, 56, "Peut-Être?", "#c02f6b", 104); },
  voisin: function () { return P("M0 200 V176 Q100 158 200 176 V200Z", "#8cc4e6") + P("M8 182 Q100 82 192 182", "", "#b9804a", 13) + P("M8 160 Q100 60 192 160", "", "#8a5a2e", 6) + [30, 64, 100, 136, 170].map(function (x) { var t = (x - 8) / 184, y = 160 * (1 - t) * (1 - t) + 120 * t * (1 - t) + 160 * t * t; return P("M" + x + " " + y + " v24", "", "#8a5a2e", 5); }).join("") + "<svg x='76' y='52' width='48' height='54' viewBox='0 0 120 134'>" + gens("karim", 2).replace(/<svg[^>]*>/, "") + R(136, 28, 58, 24, "#2f9d77", 4) + P("M194 26 L204 40 L194 54Z", "#2f9d77") + T(165, 45, "Voisins", 13, "#fff") + P("M150 52 V92", "", "#8a5a2e", 5); }
};
function fondCarte() {
  var d = R(0, 0, 1400, 600, "#fdf6d8") + P("M0 0 H1400 V120 Q1100 70 760 104 T0 96Z", "#d8effa") + P("M0 96 Q200 60 420 98 T820 92 T1400 100 V160 H0Z", "#cfe7c4") + P("M0 130 Q300 104 700 130 T1400 124 V600 H0Z", "#dcefcf"), i;
  d += P("M60 296 C300 240 520 330 760 280 S1080 330 1180 340 C1340 350 1330 440 1180 440 C900 440 860 410 700 470 S300 560 90 540", "", "#f3e3bd", 44) + P("M60 296 C300 240 520 330 760 280 S1080 330 1180 340 C1340 350 1330 440 1180 440 C900 440 860 410 700 470 S300 560 90 540", "", "#ffffff", 3).replace("/>", " stroke-dasharray='4 16'/>");
  [[250, 118, 1], [470, 112, 0.8], [700, 118, 1.1], [905, 116, 0.8], [30, 390, 1.1], [372, 400, 0.9], [676, 380, 1], [1010, 540, 1.1], [330, 588, 0.8], [980, 372, 0.7]].forEach(function (a) { d += R(a[0] - 4, a[1] - 14 * a[2], 8, 22 * a[2], "#9a7650") + C(a[0], a[1] - 32 * a[2], 24 * a[2], "#8fc488") + C(a[0] - 14 * a[2], a[1] - 20 * a[2], 16 * a[2], "#8fc488") + C(a[0] + 14 * a[2], a[1] - 20 * a[2], 16 * a[2], "#7db577"); });
  return "<svg viewBox='0 0 1400 600' preserveAspectRatio='none' aria-hidden='true'>" + d + "</svg>";
}
function dessinerCarte() {
  var an = MEM.an || 0, z = V3OK ? [] : [h("div.fondC", { html: fondCarte() })], bts = {};
  Object.keys(CARTE).forEach(function (id) {
    var A = lieuDe(id), c = CARTE[id], i = EN ? EN.p.indexOf(id) : -1, dans = EN ? i >= 0 : (!an || A.an.indexOf(an) >= 0), W = id == "foire" ? 240 : (id == "place" ? 240 : 200);
    if (V3OK) { bts[id] = h("button.lieu3" + (dans ? "" : ".dort") + (i >= 0 && i == EN.k ? ".suivant" : "") + (i >= 0 && i < EN.k ? ".fait" : ""), { "data-id": id, "aria-label": A.nom, on: function () { versLieu(id); } }, [i >= 0 ? h("i", i < EN.k ? "✓" : String(i + 1)) : null, h("span", COURT[id])]); bts[id].addEventListener("pointerenter", function () { V3.survol(id); }); bts[id].addEventListener("pointerleave", function () { V3.survol(""); }); bts[id].addEventListener("focus", function () { V3.survol(id); }); z.push(bts[id]); return; }
    z.push(h("button.lieuC" + (dans ? "" : ".dort") + (i >= 0 && i == EN.k ? ".suivant" : "") + (i >= 0 && i < EN.k ? ".fait" : ""), { "data-id": id, st: "left:" + c[0] + "%;top:" + c[1] + "%;width:" + c[2] + "%", on: function () { bruit("porte"); entrer(id, EN && i >= 0 ? EN.an : 0); } }, [h("span.dessinL", { html: svg("0 0 " + W + " 200", DESSIN[id]()), "aria-hidden": "true" }), h("span.nomL", [i >= 0 ? h("i", i < EN.k ? "✓" : String(i + 1)) : null, A.nom])]));
  });
  if (V3OK) { rendre(el("noms"), z); V3.boutons(bts); V3.suivant(EN && EN.k < EN.p.length ? EN.p[EN.k] : ""); V3.bati(MEM.bati || {}); if (!el("accueil").hidden) { V3.montrer(); } } else { rendre(el("noms"), z); }
  rendre(el("annees"), [h("span", "Mon année"), h("div.seg", [0, 1, 2, 3, 4, 5, 6].map(function (n) { return bt(n ? rang(n) : "Toutes", "", function () { MEM.an = n; garder(); bruit("pas"); dessinerCarte(); }, { "aria-pressed": an == n ? "true" : "false", disabled: !!EN }); }))]);
  rendre(el("enq"), EN ? [h("p", [h("b", titreEnq()), h("span", EN.k >= EN.p.length ? "Enquête terminée." : "Prochaine étape : " + minus(lieuDe(EN.p[EN.k]).nom))]), EN.k < EN.p.length ? bt("Continuer l'enquête", "gros", function () { entrer(EN.p[EN.k], EN.an); }) : null, bt(EN.k >= EN.p.length ? "Fermer l'enquête" : "Laisser l'enquête", "", function () { MEM.en = EN = null; garder(); dessinerCarte(); })] : [h("p.intro", [h("b", "Une question, des données partout."), h("span", "Mène une enquête ou ouvre une porte.")]), bt("Commencer une enquête", "gros", choisirEnquete)]);
}
function titreEnq() { return EN.id == "classe" ? "Ma classe" : ENQ[EN.id].t; }
/* ---------- le décor 3D : il s'installe après le premier affichage, et l'ancienne carte dessinée prend la relève s'il est impossible ---------- */
var COURT = { kiosque: "Sondages", tri: "Objets perdus", atelier: "Affiches", journal: "Journal louche", foire: "Fête foraine", balance: "Balançoire", place: "La place", roulotte: "Madame Peut-Être", voisin: "Quartier voisin" };
var V3OK = false, PHOTOS = {};
function versLieu(id) { var i = EN ? EN.p.indexOf(id) : -1; if (document.body.dataset.va) { return; } bruit("porte"); document.body.dataset.va = "1"; V3.survol(""); document.body.classList.add("zoome"); V3.entrer(id, function () { document.body.dataset.va = ""; entrer(id, EN && i >= 0 ? EN.an : 0); }); }
function photo(id, w, k, flou) { var c = id + w + "x" + k + JSON.stringify(id == "place" ? MEM.bati || {} : 0); if (!V3OK) { return ""; } if (!PHOTOS[c]) { try { PHOTOS[c] = V3.photo(id, w, k, flou); } catch (e) { PHOTOS[c] = ""; } } return PHOTOS[c]; }
function installer3D() {
  var s = document.createElement("script"), fin = false;
  function plat() { if (fin) { return; } fin = true; el("attente3").hidden = true; document.body.classList.add("plat"); dessinerCarte(); }
  function monter() {
    if (fin) { return; }
    try { V3.creer(el("carte"), { calme: CALME, choisir: versLieu, bati: function () { return MEM.bati || {}; }, img: function (e, i) { return IMG3D[ENQ[e].cats[i][1]]; } }); V3OK = true; } catch (e) { plat(); return; }
    fin = true; el("attente3").hidden = true; dessinerCarte(); if (SC.id) { ambiance(SC.id); }
  }
  s.src = "js/ville3d.js"; s.onerror = plat; s.onload = function () { var f = document.fonts && document.fonts.load ? document.fonts.load("40px 'Titan One'") : null; if (f) { f.then(monter, monter); setTimeout(monter, 2500); } else { monter(); } }; document.body.appendChild(s);
}
/* chaque lieu garde l'ambiance de son coin de rue : sa photo, floutée, en fond */
function ambiance(id) { var p = photo(id, 240, 135, true), v; el("dedans").style.backgroundImage = p ? "url(" + p + ")" : ""; v = photo(id, 320, 200); el("vignette").style.backgroundImage = v ? "url(" + v + ")" : ""; el("vignette").hidden = !v; }
/* ---------- choisir une enquête, ou entrer ses propres données ---------- */
function choisirEnquete() {
  var a = MEM.an || 5, z = el("enqC");
  function dessin() {
    rendre(z, [h("h2", "Quelle enquête mène-t-on?"), h("div.seg.anE", [1, 2, 3, 4, 5, 6].map(function (n) { return bt(rang(n), "", function () { a = n; dessin(); }, { "aria-pressed": a == n ? "true" : "false" }); })),
      h("div.enqs", ["terrain", "fete", "menu", "foire", "mystere"].filter(function (e) { return e != "foire" || a >= 4; }).map(function (e) { var E = ENQ[e]; return h("button.enqB", { on: function () { el("dEnq").close(); MEM.an = a; commencer(e, a); bruit("porte"); entrer(EN.p[0], a); } }, [des(obj({ terrain: "jardin", fete: "gateau", menu: "sandwich", foire: "roue", mystere: "loupe" }[e]), "ico"), h("span", [h("b", E.t), h("em", E.d), h("small", plur(parcours(e, a).length, "étape"))])]); }).concat([h("button.enqB", { on: function () { maClasse(a); } }, [des(obj("crayons"), "ico"), h("span", [h("b", "Ma classe"), h("em", "Entrez les vraies données de votre propre sondage."), h("small", a >= 2 ? "5 étapes" : "4 étapes")])])]))]);
  }
  dessin(); el("dEnq").showModal();
}
function maClasse(a) {
  var c = MEM.cl || { q: "", l: [["", ""], ["", ""], ["", ""], ["", ""], ["", ""]], nq: "", n: "" }, z = el("enqC"), er = h("p.indice");
  function ch(v, p, fn, t) { var i = h("input", { type: "text", value: v, placeholder: p, "aria-label": p, maxlength: t || 60 }); i.addEventListener("input", function () { fn(i.value); MEM.cl = c; garder(); }); return i; }
  rendre(z, [h("h2", "Les données de ma classe"), h("p.mini", "Ces données restent dans ce navigateur. N'écrivez aucun nom d'élève."), ch(c.q, "La question du sondage", function (v) { c.q = v; }), h("div.saisieC", c.l.map(function (x, i) { return h("div", [ch(x[0], "Réponse " + (i + 1), function (v) { x[0] = v; }, 24), ch(x[1], "Combien?", function (v) { x[1] = v; }, 3)]); })),
    a >= 2 ? h("div.optN", [h("p", "Facultatif, pour la balançoire : une question dont la réponse est un nombre de 0 à 10."), ch(c.nq, "Exemple : combien de livres as-tu lus ce mois-ci?", function (v) { c.nq = v; }), ch(c.n, "Les réponses séparées par des espaces : 3 5 2 0 4", function (v) { c.n = v; }, 300)]) : null, er,
    h("div.choix", [bt("Retour", "", function () { el("dEnq").close(); choisirEnquete(); }), bt("Commencer", "gros", function () {
      var l = c.l.map(function (x) { return [x[0].trim(), parseInt(x[1], 10)]; }).filter(function (x) { return x[0] && x[1] > 0; }), g = [], nb = c.n.split(/[^0-9]+/).filter(function (x) { return x !== ""; }).map(Number).filter(function (x) { return x <= 10; }), cs = ["#e9705f", "#3f7fc4", "#4ca35c", "#d99a14", "#8a5bb0"], ob = ["pomme", "ballon", "livre", "puzzle", "coeur"], nums = a >= 2 && nb.length >= 5;
      if (l.length < 2 || !c.q.trim()) { er.textContent = "Il faut une question et au moins deux réponses avec leur nombre."; bruit("non"); return; } if (somme(l, function (x) { return x[1]; }) > 200) { er.textContent = "Le total doit être de 200 réponses ou moins."; return; }
      if (l.length < 3) { l.push(["Autre", 0]); }
      l.forEach(function (x, i) { for (var k = 0; k < x[1]; k++) { g.push({ l: 0, c: i, a: 0, n: 0, v: null }); } }); g = melanger(g); g.forEach(function (p, i) { p.n = nums ? nb[i % nb.length] : 0; });
      el("dEnq").close(); MEM.an = a; commencer("classe", a, { e: "classe", q: c.q.trim(), nq: c.nq.trim() || "Combien?", nn: "en réponse", cats: l.map(function (x, i) { return { n: x[0], o: ob[i], c: cs[i], dit: x[0] }; }), gens: g, src: "Sondage de notre classe", sans: 0, maison: 1, nums: nums ? 1 : 0 }); bruit("porte"); entrer(EN.p[0], a); }) ])]);
  if (!el("dEnq").open) { el("dEnq").showModal(); }
}
/* ---------- le fil de l'enquête et le carnet ---------- */
function majFil() {
  var z = el("fil"); z.hidden = !(EN && EN.p.indexOf(SC.id) >= 0); el("bCarnet").hidden = !SC.id; if (z.hidden) { return; }
  rendre(z, [h("b", titreEnq())].concat(EN.p.map(function (id, i) { return bt((i < EN.k ? "✓ " : "") + lieuDe(id).nom.replace(/^(Les|La|Le|L') ?/, "").replace(/^./, function (c) { return c.toUpperCase(); }), "", function () { if (i <= EN.k) { entrer(id, EN.an); } }, { disabled: i > EN.k, "aria-pressed": id == SC.id ? "true" : "false" }); })));
}
function ouvrirCarnet() {
  var d = donnees(), v = d.gens.map(function (p) { return p.n; }), k = comptes(d), foi = EN && EN.id == "foire" && !EN.d, nums = !(d.maison && !d.nums);
  if (EN && !EN.d) { rendre(el("carnetC"), [h("h2", "Le carnet de données"), h("p", foi ? "Le carnet est vide. Les données viendront de la roue de Gaston." : "Le carnet est vide. Les données viendront du kiosque à sondages.")]); el("dCarnet").showModal(); return; }
  rendre(el("carnetC"), [h("h2", "Le carnet de données"), h("p", d.q), h("div.carnetG", [h("table.donnees.serre", [h("thead", h("tr", [h("th", "Réponse"), h("th", "Fréquence")])), h("tbody", d.cats.map(function (c, i) { return h("tr", [h("td", [des(obj(c.o), "ico"), c.n]), h("td", String(k[i]))]); }))]), nums && !d.sans && SC.an >= 2 ? h("div", [h("b", d.nq), h("p", v.slice(0, 30).join(", ") + (v.length > 30 ? "…" : ""))]) : null]), h("p.mini", "Source : " + d.src)]); el("dCarnet").showModal();
}
/* ---------- entrer, sortir ---------- */
function entrer(id, an) {
  var A = lieuDe(id), a, enq; if (!A) { sortir(); return; }
  enq = EN && EN.p.indexOf(id) >= 0; a = an || (enq ? EN.an : 0) || MEM.an || 5; if (A.an.indexOf(a) < 0 && !enq) { a = A.an.slice().sort(function (x, y) { return Math.abs(x - a) - Math.abs(y - a); })[0]; }
  if (enq && a != EN.an) { a = EN.an; }
  if (enq && !EN.d && EN.id != "foire" && id != "kiosque") { id = "kiosque"; A = lieuDe(id); } if (enq && !EN.d && EN.id == "foire" && ["atelier", "journal", "place"].indexOf(id) >= 0) { id = "foire"; A = lieuDe(id); }
  SC.id = id; SC.an = a; FO = null; document.body.className = "dans"; document.body.style.setProperty("--c", A.coul); document.body.style.setProperty("--cf", teinte(A.coul, -0.42)); document.body.style.setProperty("--cp", teinte(A.coul, 0.88)); document.body.style.setProperty("--cm", teinte(A.coul, 0.62));
  el("accueil").hidden = true; el("dedans").hidden = false; el("nomAct").textContent = A.nom; el("hote").innerHTML = gens(A.qui, 2);
  rendre(el("niveaux"), A.an.length < 2 || enq ? [] : A.an.map(function (n) { return bt(rang(n), "", function () { MEM.an = n; garder(); entrer(id, n); }, { "aria-pressed": n == a ? "true" : "false", "aria-label": rang(n) + " année" }); })); el("niveaux").hidden = A.an.length < 2 || enq;
  if (V3OK) { V3.cacher(); } ambiance(id); el("scene").scrollTop = 0; el("scene").textContent = ""; majFil(); A.lancer(el("scene"), a); try { history.replaceState(null, "", "#" + id); } catch (e) { return; }
}
function sortir() { SC.id = ""; FO = null; document.body.className = ""; el("accueil").hidden = false; el("dedans").hidden = true; dessinerCarte(); try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { return; } }
function lireAdresse() { var id = location.hash.substr(1); if (lieuDe(id)) { if (SC.id != id) { entrer(id); } } else if (SC.id) { sortir(); } }
(function () {
  var d = document, r = d.documentElement;
  el("bRetour").addEventListener("click", sortir); chaque(".bProf", function (b) { b.addEventListener("click", ouvrirProf); }); el("bParle").addEventListener("click", ouvrirParle); el("bCarnet").addEventListener("click", ouvrirCarnet);
  chaque(".bSon", function (b) { function m() { chaque(".bSon", function (x) { x.textContent = SON.oui ? "Son ouvert" : "Son fermé"; x.setAttribute("aria-pressed", SON.oui ? "true" : "false"); }); } m(); b.addEventListener("click", function () { SON.oui = !SON.oui; MEM.son = SON.oui; garder(); m(); bruit("sou"); }); });
  chaque(".bPlein", function (b) { b.addEventListener("click", function () { var p; if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; } try { p = (r.requestFullscreen || r.webkitRequestFullscreen).call(r); if (p && p.catch) { p.catch(function () { dire("Le plein écran est bloqué ici."); }); } } catch (e) { dire("Le plein écran est bloqué ici."); } }); });
  ["fullscreenchange", "webkitfullscreenchange"].forEach(function (n) { d.addEventListener(n, function () { chaque(".bPlein", function (b) { b.textContent = d.fullscreenElement || d.webkitFullscreenElement ? "Quitter le plein écran" : "Plein écran"; }); }); });
  chaque("dialog", function (g) { g.querySelector(".fermer").addEventListener("click", function () { g.close(); }); g.addEventListener("click", function (e) { if (e.target === g) { g.close(); } }); });
  window.addEventListener("hashchange", lireAdresse); dessinerCarte(); lireAdresse(); installer3D();
})();

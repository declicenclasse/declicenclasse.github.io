/* RUE TRENTE-SOUS, la littératie financière de la 1re à la 6e année. Outil conçu par M. Rodrigue Oligny, EAO */
var NB = String.fromCharCode(160), CALME = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
function el(id) { return document.getElementById(id); }
function choisir(l) { return l[Math.floor(Math.random() * l.length)]; }
function hasard(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function melanger(l) { var r = l.slice(), i, j, t; for (i = r.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
function entre(v, a, b) { return Math.max(a, Math.min(b, v)); }
function somme(l, f) { var s = 0; l.forEach(function (x) { s += f ? f(x) : x; }); return s; }
function chaque(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
var CLE = "rue.trente.sous.v1", MEM = (function () { try { return JSON.parse(window.localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } })();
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
/* ---------- argent : tout se calcule en cents entiers ---------- */
function milliers(n) { var s = String(n), r = ""; while (s.length > 3) { r = NB + s.slice(-3) + r; s = s.slice(0, -3); } return s + r; }
function argent(c, plein) { var n = c < 0, d, r; c = Math.abs(Math.round(c)); d = Math.floor(c / 100); r = c % 100; return (n ? "−" : "") + milliers(d) + (r || plein ? "," + (r < 10 ? "0" : "") + r : "") + NB + "$"; }
function sous(c) { return c < 100 ? c + NB + "¢" : argent(c); }
function piastre(d) { return argent(d * 100); }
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
function perso(p, hum) {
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
/* ---------- la monnaie : formes et couleurs seulement, les vraies pièces restent en classe ---------- */
var NOMARG = { 5: "cinq cents", 10: "dix cents", 25: "vingt-cinq cents", 50: "cinquante cents", 100: "un dollar", 200: "deux dollars", 500: "cinq dollars", 1000: "dix dollars", 2000: "vingt dollars", 5000: "cinquante dollars", 10000: "cent dollars" };
var RAYON = { 5: 21, 10: 18, 25: 24, 50: 27, 100: 26.5, 200: 28 }, COULB = { 500: "#9cc3ee", 1000: "#c6a3df", 2000: "#97d1a3", 5000: "#ef9f97", 10000: "#d9b88a" };
function sou(v) {
  var r, d;
  if (v < 500) { r = RAYON[v]; if (v == 200) { d = C(30, 30, r, "#cfd7de") + C(30, 30, r * 0.66, "#e9bd4b"); } else if (v == 100) { d = P("M30 3.5 L41 7 L50 14 L55.5 24 L55.5 36 L50 46 L41 53 L30 56.5 L19 53 L10 46 L4.5 36 L4.5 24 L10 14 L19 7Z", "#e9bd4b"); } else { d = C(30, 30, r, "#cfd7de") + "<circle cx='30' cy='30' r='" + (r - 3) + "' fill='none' stroke='#9fadb9' stroke-width='1.4'/>"; } return svg("0 0 60 60", d + T(30, v < 100 ? 35 : 36, v < 100 ? v + "¢" : (v / 100) + "$", v == 10 ? 13 : 15, ENCRE)); }
  return svg("0 0 120 58", R(1, 1, 118, 56, COULB[v], 5) + R(84, 1, 18, 56, "#ffffff66") + "<rect x='5' y='5' width='110' height='48' rx='3' fill='none' stroke='#ffffffaa' stroke-width='2'/>" + C(26, 29, 14, "#ffffff77") + T(58, 38, (v / 100) + "$", 25, ENCRE));
}
function pieceB(v, fn, cls) { return h("button.piece" + (v >= 500 ? ".papier" : "") + (cls ? "." + cls : ""), { on: fn, html: sou(v), "aria-label": NOMARG[v], st: "--d:1" }); }
function pieceS(v, cls) { return h("span.piece" + (v >= 500 ? ".papier" : "") + (cls ? "." + cls : ""), { html: sou(v), role: "img", "aria-label": NOMARG[v], st: "--d:1" }); }
/* pavé numérique réutilisable */
function pave(cb) { return h("div.pave", ["7", "8", "9", "4", "5", "6", "1", "2", "3", "←", "0", "OK"].map(function (t) { return bt(t, t == "OK" ? "ok" : "", function () { cb(t); }, { "aria-label": t == "←" ? "Effacer un chiffre" : t }); })); }

/* ---------- TRENTE JOURS : vivre un mois avec un budget ---------- */
var ACT = [];
var TJ = null, TJ_MOIS = [];
var TJ_CAS = {
  theo: {
    nom: "Théo, 19 ans", qui: "theo", dit: "Je travaille à la boulangerie et je partage un appartement. Ma paye arrive deux fois par mois.", type: "Revenu régulier",
    rev: [[1, 900, "Paye", 900], [15, 900, "Paye", 900]], fixes: [[2, "Loyer", 650, "maison"], [6, "Téléphone", 45, "telephone"], [12, "Transport", 95, "souliers"], [20, "Électricité et Internet", 60, "frigo"]],
    env: { vie: ["Épicerie", "pomme"], plaisir: ["Plaisirs", "billet"], imprevu: ["Imprévus", "parapluie"], don: ["Dons", "coeur"], epargne: ["Épargne", "tirelire"] },
    sem: [[4, 92], [11, 104], [18, 88], [25, 108]], semT: "L'épicerie de la semaine", but: ["Un vélo d'occasion", 250, "velo"], pas: 10,
    ev: [
      ["souliers", "Les souliers de travail de Théo sont percés.", ["En acheter des neufs", 85, "imprevu", 0, "Les pieds au sec pour longtemps."], ["Les faire réparer", 35, "imprevu", 0, "Le cordonnier leur donne une deuxième vie."], ["Attendre le mois prochain", 0, "", -2, "Il pleut. Ses bas sont trempés toute la semaine."]],
      ["gateau", "Son ami Karim fête ses 20 ans.", ["Le restaurant avec le groupe", 45, "plaisir", 2, "Une belle soirée, et l'addition qui vient avec."], ["Préparer un gâteau maison", 12, "plaisir", 2, "Karim en parle encore."], ["Ne pas y aller", 0, "", -2, "Théo reste seul chez lui."]],
      ["pain", "La patronne lui offre un samedi de travail de plus.", ["Accepter", -110, "", -1, "Un peu fatigué, mais le compte remonte."], ["Se reposer", 0, "", 1, "Une grasse matinée, ça fait du bien."]],
      ["coeur", "Le quartier ramasse des denrées pour la banque alimentaire.", ["Donner 20 $", 20, "don", 1, "Son don remplit deux sacs."], ["Donner deux heures de son temps", 0, "", 1, "On peut aussi donner autre chose que de l'argent."], ["Pas cette fois-ci", 0, "", 0, "Théo garde l'idée pour plus tard."]],
      ["billet", "Son groupe préféré passe en ville.", ["Acheter un billet", 60, "plaisir", 3, "Il chante à tue-tête toute la soirée."], ["Écouter le concert gratuit au parc", 0, "", 1, "Un autre groupe, une belle découverte."]],
      ["telephone", "Des écouteurs « à moitié prix, aujourd'hui seulement »!", ["Les acheter", 70, "plaisir", 1, "Ils sont beaux. Les anciens marchaient encore."], ["Attendre une semaine avant de décider", 0, "", 0, "Sept jours plus tard, il n'y pense plus."]],
      ["frigo", "Le réfrigérateur de l'appartement ne refroidit plus.", ["Payer sa part de la réparation", 55, "imprevu", 0, "Le lait est sauvé."], ["Se débrouiller avec une glacière", 15, "imprevu", -1, "Il faut acheter de la glace tous les jours."]],
      ["livre", "Une formation en pâtisserie pourrait mener à une meilleure paye.", ["S'inscrire", 80, "epargne", 1, "Il apprend à faire des croissants. La suite viendra peut-être.", "investissement", [27, 0.65, 90, "La formation porte fruit : la patronne augmente sa paye!", "La formation est finie. L'augmentation viendra peut-être plus tard."]], ["Garder son argent", 0, "", 0, "Ce sera pour une autre fois."]]
    ]
  },
  maika: {
    nom: "Maïka, 13 ans", qui: "maika", dit: "Je garde des enfants et je tonds des pelouses. Je ne sais jamais tout à fait combien je vais gagner.", type: "Revenu irrégulier",
    rev: [[2, 45, "Gardiennage", 45], [9, 30, "Pelouse", 30], [16, 40, "Gardiennage", [25, 40, 55]], [23, 35, "Pelouse", [0, 35, 35, 50]]], fixes: [[5, "Abonnement de musique", 11, "guitare"], [19, "Cotisation du club d'échecs", 14, "affiche"]],
    env: { vie: ["Collations", "muffin"], plaisir: ["Plaisirs", "billet"], imprevu: ["Imprévus", "parapluie"], don: ["Dons", "coeur"], epargne: ["Épargne", "tirelire"] },
    sem: [[4, 6], [11, 8], [18, 5], [25, 7]], semT: "Les collations de la semaine", but: ["Une planche à neige usagée", 45, "neige"], pas: 5,
    ev: [
      ["billet", "Ses amis vont au cinéma samedi.", ["Le billet et le maïs soufflé", 22, "plaisir", 2, "Un film drôle et un gros format."], ["Le billet seulement", 13, "plaisir", 2, "Elle apporte sa bouteille d'eau."], ["Proposer une soirée film à la maison", 4, "plaisir", 2, "Tout le monde apporte une couverture."]],
      ["velo", "Une crevaison! Son vélo ne roule plus.", ["Le faire réparer à l'atelier", 20, "imprevu", 0, "Réparé en une heure."], ["Acheter une trousse et apprendre", 9, "imprevu", 1, "Deux essais, et ça tient!"], ["Laisser le vélo au garage", 0, "", -2, "Elle marche 25 minutes pour aller travailler."]],
      ["cadeau", "C'est l'anniversaire de sa grand-mère.", ["Offrir des fleurs", 15, "plaisir", 1, "Grand-maman les met près de la fenêtre."], ["Fabriquer un album de photos", 6, "plaisir", 2, "Elle le regarde page par page."], ["L'appeler longtemps", 0, "", 1, "Une heure de rires au téléphone."]],
      ["console", "Dans son jeu, un costume spécial est offert pour deux jours.", ["L'acheter", 12, "plaisir", 1, "Il brille. Personne ne l'a remarqué."], ["Le laisser passer", 0, "", 0, "Le jeu est aussi amusant sans lui."]],
      ["coeur", "L'école ramasse des fonds pour un refuge d'animaux.", ["Donner 5 $", 5, "don", 1, "De quoi nourrir un chat pendant quelques jours."], ["Tenir la table de la collecte", 0, "", 1, "Elle donne son heure de dîner."], ["Pas cette fois-ci", 0, "", 0, "Une autre collecte aura lieu au printemps."]],
      ["affiche", "Elle peut imprimer des affiches pour trouver de nouveaux clients.", ["Imprimer 30 affiches", 10, "epargne", 0, "Elle les pose à la bibliothèque et à l'aréna.", "investissement", [28, 0.7, 30, "Une nouvelle famille l'a appelée grâce à son affiche!", "Personne n'a encore appelé. Ça arrive."]], ["En parler aux voisins", 0, "", 0, "Deux voisins gardent son nom en note."]],
      ["telephone", "L'écran de son téléphone se fissure.", ["Poser une pellicule de protection", 8, "imprevu", 0, "La fissure ne grandit plus."], ["Le remplacer tout de suite", 38, "imprevu", 1, "Il est comme neuf."], ["Vivre avec", 0, "", -1, "Elle lit entre les lignes."]],
      ["chapeau", "Elle peut vendre ses anciens patins.", ["Les vendre", -18, "", 0, "Une petite de 2e année en avait justement besoin."], ["Les donner à sa cousine", 0, "", 1, "Sa cousine les porte déjà dans le salon.", "don"]]
    ]
  },
  troupe: {
    nom: "Jade et la troupe des Tréteaux", qui: "troupe", dit: "Je tiens la caisse de notre troupe de théâtre. Les billets se vendent seulement à la fin du mois.", type: "Budget d'un groupe",
    rev: [[1, 200, "Aide du conseil d'école", 200], [10, 120, "Vente de biscuits", [90, 120, 140]], [22, 280, "Vente des billets", [220, 280, 320]]], fixes: [[8, "Affiches", 40, "affiche"], [20, "Location des projecteurs", 130, "ballon"]],
    env: { vie: ["Collations", "banane"], plaisir: ["Costumes", "chapeau"], imprevu: ["Imprévus", "parapluie"], don: ["Dons", "coeur"], epargne: ["Épargne", "tirelire"] },
    sem: [[5, 18], [12, 22], [19, 20], [26, 16]], semT: "Les collations des répétitions", but: ["Une sortie au théâtre pour le groupe", 120, "billet"], pas: 10,
    ev: [
      ["chapeau", "Il faut six chapeaux pour la scène du bal.", ["Les louer", 60, "plaisir", 1, "Magnifiques. Il faut les rendre lundi."], ["Les fabriquer en équipe", 22, "plaisir", 2, "Carton, feutrine et beaucoup de colle."], ["Demander aux familles", 0, "", 1, "Neuf chapeaux arrivent le lendemain!"]],
      ["pinceau", "Le décor de la forêt manque de vie.", ["Acheter un décor imprimé", 75, "plaisir", 1, "Très beau, très vite."], ["Acheter de la peinture", 28, "plaisir", 2, "Chacun peint son arbre."], ["Jouer sans décor", 0, "", -1, "Le public devra tout imaginer."]],
      ["outil", "Un projecteur de l'école est brisé.", ["Le faire réparer", 50, "imprevu", 0, "La lumière revient."], ["En emprunter un à la bibliothèque", 0, "", 0, "Il faut le rapporter en bon état."]],
      ["biscuit", "Des parents proposent une deuxième vente de biscuits.", ["Acheter les ingrédients", 25, "epargne", 0, "Quatre douzaines sortent du four.", "investissement", [25, 0.8, 65, "La vente de biscuits a rapporté 65 $!", "Il pleuvait. La vente de biscuits n'a presque rien rapporté."]], ["Se concentrer sur le spectacle", 0, "", 0, "Une chose à la fois."]],
      ["coeur", "La troupe peut remettre une partie de ses profits à un organisme.", ["Remettre 30 $", 30, "don", 2, "L'organisme viendra voir le spectacle."], ["Inviter des aînés gratuitement", 0, "", 1, "Douze spectateurs de plus, et de grands sourires."], ["Décider après le spectacle", 0, "", 0, "La question reviendra."]],
      ["gateau", "C'est la dernière répétition. On fête?", ["Commander de la pizza", 55, "plaisir", 2, "Il n'en reste pas une pointe."], ["Chacun apporte un plat", 0, "", 2, "Le plus beau buffet du mois."]],
      ["telephone", "Quelqu'un propose de filmer le spectacle.", ["Engager un vidéaste", 90, "plaisir", 1, "Un film de grande qualité."], ["Filmer avec un téléphone", 0, "", 0, "L'image bouge un peu, le souvenir est là."]]
    ]
  }
};
var TJ_ENV = ["vie", "plaisir", "imprevu", "don", "epargne"], TJ_COUL = { vie: "#4ca35c", plaisir: "#d9607a", imprevu: "#3f7fc4", don: "#e14b63", epargne: "#e0a021" };
var TJ_MOTS = ["revenu", "dépense", "épargne", "investissement", "don"];
var TJ_DEF = { "revenu": "l'argent qui entre", "dépense": "l'argent qui sort pour payer quelque chose", "épargne": "l'argent qu'on garde pour plus tard", "investissement": "l'argent qu'on place dans un projet en espérant en recevoir davantage", "don": "ce qu'on offre sans rien demander en retour" };
ACT.push({ id: "trente", nom: "Trente jours", court: "Vivre un mois avec un budget et des imprévus", an: [4, 5], coul: "#e0a021", lancer: function (z, an) { TJ = { an: an, ph: "cas", z: z }; tjMaj(); } });
function tjTotalRev(c) { return somme(c.rev, function (r) { return r[1]; }); }
function tjFixes(c) { return somme(c.fixes, function (r) { return r[2]; }); }
function tjReste() { return TJ.dispo - somme(TJ_ENV, function (e) { return TJ.bud[e]; }); }
function tjChoisir(id) {
  var c = TJ_CAS[id]; TJ.id = id; TJ.c = c; TJ.ph = "budget"; TJ.dispo = tjTotalRev(c) - tjFixes(c); TJ.bud = {}; TJ_ENV.forEach(function (e) { TJ.bud[e] = 0; }); tjMaj();
}
function tjPartir() {
  var c = TJ.c, pris = {}, libres = [], j, evs, jours;
  TJ.ph = "mois"; TJ.j = 0; TJ.solde = 0; TJ.moral = 6; TJ.env = {}; TJ.dep = {}; TJ.journal = []; TJ.vir = 0; TJ.carte = null; TJ.vu = {}; TJ.revReel = 0; TJ.rouge = false;
  TJ_ENV.forEach(function (e) { TJ.env[e] = TJ.bud[e]; TJ.dep[e] = 0; });
  TJ.cal = {}; function poser(jr, o) { (TJ.cal[jr] = TJ.cal[jr] || []).push(o); pris[jr] = 1; }
  c.rev.forEach(function (r) { poser(r[0], { k: "rev", t: r[2], m: Array.isArray(r[3]) ? choisir(r[3]) : r[3], p: r[1], o: "tirelire" }); });
  c.fixes.forEach(function (f) { poser(f[0], { k: "fixe", t: f[1], m: f[2], o: f[3] }); });
  c.sem.forEach(function (s) { poser(s[0], { k: "sem", t: c.semT, m: s[1], o: c.env.vie[1] }); });
  for (j = 3; j <= 29; j++) { if (!pris[j]) { libres.push(j); } }
  evs = melanger(c.ev).slice(0, TJ.an == 4 ? 6 : 7); jours = melanger(libres).slice(0, evs.length).sort(function (a, b) { return a - b; });
  /* un investissement doit arriver assez tôt pour qu'on en voie la suite */
  evs.sort(function (a, b) { return (a[2][5] == "investissement" ? 0 : 1) - (b[2][5] == "investissement" ? 0 : 1); });
  if (evs[0][2][5] == "investissement") { evs = [evs[1], evs[0]].concat(evs.slice(2)); }
  evs.forEach(function (e, i) { poser(jours[i], { k: "ev", e: e, o: e[0] }); });
  tjMaj();
}
function tjAvancer() {
  var t = TJ;
  if (t.carte || t.bouge) { return; }
  t.bouge = true;
  (function pas() {
    if (TJ !== t) { return; }
    if (t.j >= 30) { t.bouge = false; tjFin(); return; }
    t.j += 1; bruit("pas");
    if (t.cal[t.j]) { t.bouge = false; t.file = t.cal[t.j].slice(); tjSuite(); return; }
    tjMaj(); setTimeout(pas, CALME ? 40 : 190);
  })();
}
function tjSuite() {
  var o = TJ.file.shift(), d;
  if (!o) { TJ.carte = null; tjMaj(); return; }
  TJ.carte = { o: o, fini: false };
  if (o.k == "rev") { TJ.solde += o.m; TJ.revReel += o.m; d = o.m - o.p; TJ.carte.fini = true; TJ.carte.txt = o.m === 0 ? "Le contrat est annulé. On comptait sur " + piastre(o.p) + "." : (d ? "On prévoyait " + piastre(o.p) + ". " + (d > 0 ? "C'est " + piastre(d) + " de plus." : "Il manque " + piastre(-d) + ".") : "Le montant prévu est arrivé."); TJ.carte.mot = "revenu"; if (o.m) { bruit("sou"); } tjNoter(o.t, o.m); if (d > 0) { TJ.env.imprevu += d; TJ.carte.txt += " Le surplus va dans " + TJ.c.env.imprevu[0] + "."; } if (d < 0) { TJ.carte.trou = -d; } }
  if (o.k == "fixe") { TJ.solde -= o.m; TJ.carte.fini = true; TJ.carte.txt = "Cette dépense fixe était prévue au budget."; TJ.carte.mot = "dépense"; tjNoter(o.t, -o.m); }
  if (o.k == "sem") { TJ.carte.pay = { m: o.m, e: "vie", t: o.t }; TJ.carte.txt = "Il faut " + piastre(o.m) + " cette semaine."; TJ.carte.mot = "dépense"; if (TJ.env.vie >= o.m) { tjPayer("vie", o.m); tjNoter(o.t, -o.m); TJ.carte.fini = true; TJ.carte.pay = null; } }
  if (o.k == "suite") { TJ.carte.fini = true; TJ.carte.txt = o.txt; TJ.carte.mot = o.m ? "revenu" : ""; if (o.m) { TJ.solde += o.m; TJ.revReel += o.m; TJ.env.epargne += o.m; bruit("bon"); tjNoter(o.t, o.m); } }
  tjRouge(); tjMaj();
}
function tjNoter(t, m) { TJ.journal.push([TJ.j, t, m]); }
function tjPayer(e, m) { TJ.env[e] -= m; TJ.dep[e] += m; TJ.solde -= m; if (m) { bruit("sou"); } }
function tjRouge() { if (TJ.solde < 0 && !TJ.rouge) { TJ.rouge = true; TJ.moral = Math.max(0, TJ.moral - 1); TJ.carte.rouge = true; } if (TJ.solde >= 0) { TJ.rouge = false; } }
function tjDecider(ch) {
  var k = TJ.carte, m = ch[1];
  if (m > 0 && TJ.env[ch[2]] < m) { k.pay = { m: m, e: ch[2], t: ch[0], ch: ch }; tjMaj(); return; }
  if (m > 0) { tjPayer(ch[2], m); } if (m < 0) { TJ.solde -= m; TJ.revReel -= m; TJ.env.epargne -= m; bruit("sou"); }
  tjConclure(ch);
}
function tjConclure(ch) {
  var k = TJ.carte, m = ch[1], s;
  k.pay = null; k.fini = true; k.txt = ch[4]; k.ch = ch[0]; TJ.moral = entre(TJ.moral + ch[3], 0, 10); k.d = ch[3];
  k.mot = ch[5] || (m > 0 ? (ch[2] == "don" ? "don" : "dépense") : (m < 0 ? "revenu" : ""));
  tjNoter(ch[0], -m);
  if (ch[6]) { s = ch[6]; (TJ.cal[s[0]] = TJ.cal[s[0]] || []).push(Math.random() < s[1] ? { k: "suite", t: "Le fruit de l'investissement", m: s[2], txt: s[3], o: "plante" } : { k: "suite", t: "Et l'investissement?", m: 0, txt: s[4], o: "plante" }); if (TJ.j >= s[0]) { TJ.cal[s[0]].pop(); } }
  tjRouge(); tjMaj();
}
/* il manque de l'argent dans l'enveloppe : l'élève décide d'où il vient */
function tjPiger(e) {
  var p = TJ.carte.pay, manque = p.m - TJ.env[p.e], x = Math.min(manque, TJ.env[e]);
  TJ.env[e] -= x; TJ.env[p.e] += x; TJ.vir += 1;
  if (TJ.env[p.e] >= p.m) { tjPayer(p.e, p.m); if (p.ch) { tjConclure(p.ch); return; } tjNoter(p.t, -p.m); TJ.carte.pay = null; TJ.carte.fini = true; TJ.carte.txt = "C'est payé, en prenant dans une autre enveloppe."; tjRouge(); }
  tjMaj();
}
function tjSeLaisserFaire() { var p = TJ.carte.pay, x = TJ.env[p.e]; tjPayer(p.e, x); if (x) { tjNoter(p.t, -x); } TJ.moral = Math.max(0, TJ.moral - 2); TJ.carte.pay = null; TJ.carte.fini = true; TJ.carte.d = -2; TJ.carte.txt = "On se contente de " + piastre(x) + ". La semaine sera plus maigre."; tjRouge(); tjMaj(); }
function tjBoucher(e) { var m = TJ.carte.trou, x = Math.min(m, TJ.env[e]); TJ.env[e] -= x; TJ.vir += 1; TJ.carte.trou = m - x; tjMaj(); }
function tjFin() { var b = TJ.c.but; TJ.ph = "bilan"; TJ_MOIS.push({ n: TJ.c.nom, ep: Math.max(0, TJ.env.epargne), but: b[1], dep: somme(["vie", "plaisir", "imprevu"], function (e) { return TJ.dep[e]; }), don: TJ.dep.don, moral: TJ.moral, solde: TJ.solde }); jouee("trente"); bruit("bon"); tjMaj(); }
function tjMorale(m) { return m >= 8 ? 2 : (m >= 5 ? 1 : (m >= 3 ? 0 : -1)); }
function tjBocal(e, v, max, plus) {
  var c = TJ_COUL[e], x = TJ.c.env[e], ht = max ? entre(v / max, 0, 1) * 62 : 0;
  return h("div.bocal", [h("div.verre", { html: svg("0 0 90 100", R(20, 4, 50, 10, "#b9c7d3", 4) + "<rect x='8' y='16' width='74' height='80' rx='14' fill='#ffffff' stroke='#b9c7d3' stroke-width='3'/>" + (ht > 0 ? "<rect x='12' y='" + (92 - ht) + "' width='66' height='" + ht + "' rx='" + Math.min(10, ht / 2) + "' fill='" + c + "'/>" : "")) }), des(obj(x[1]), "icob"), h("b", x[0]), h("strong", piastre(v))].concat(plus || []));
}
function tjCalendrier() {
  var i, l = [], a = TJ.cal;
  for (i = 1; i <= 30; i++) { (function (i) { var o = (a[i] || [])[0], cache = o && i > TJ.j && o.k == "ev"; l.push(h("div.jour" + (i == TJ.j ? ".ici" : (i < TJ.j ? ".passe" : "")) + (o && !cache ? "." + o.k : ""), [h("i", String(i)), i == TJ.j ? des(gens(TJ.c.qui, tjMorale(TJ.moral)), "jeton") : (o && !cache ? des(obj(o.o)) : null)])); })(i); }
  return h("div.calendrier", l);
}
function tjMaj() {
  var z = TJ.z, c = TJ.c, l = [], r;
  if (TJ.ph == "cas") {
    rendre(z, [h("p.consigne", "Avec qui passez-vous le mois?"), h("div.trois.grandit", Object.keys(TJ_CAS).map(function (id) { var x = TJ_CAS[id]; return h("button.porte", { on: function () { tjChoisir(id); } }, [des(gens(x.qui, 1), "buste"), h("b", x.nom), h("em", x.type), h("span", x.dit)]); }))]);
    return;
  }
  if (TJ.ph == "budget") {
    r = tjReste();
    l = [h("p.consigne", "Avant le mois : préparez le budget"), h("div.budget.grandit", [
      h("div.feuille", [des(gens(c.qui, 1), "buste petit"), h("table.compte", [h("tbody", c.rev.map(function (x) { return h("tr", [h("td", x[2] + " (jour " + x[0] + ")" + (Array.isArray(x[3]) ? ", environ" : "")), h("td.plus", "+ " + piastre(x[1]))]); }).concat(c.fixes.map(function (x) { return h("tr", [h("td", x[1]), h("td", "− " + piastre(x[2]))]); }), [h("tr.total", [h("td", "À répartir"), h("td", piastre(TJ.dispo))])]))])]),
      h("div.repartir", [h("p.but", [des(obj(c.but[2]), "ico"), "L'objectif d'épargne : " + c.but[0].toLowerCase() + ", " + piastre(c.but[1])]),
        h("div.bocaux", TJ_ENV.map(function (e) { return tjBocal(e, TJ.bud[e], TJ.dispo * 0.6, h("div.pasapas", [bt("−", "", function () { TJ.bud[e] = Math.max(0, TJ.bud[e] - c.pas); bruit("pas"); tjMaj(); }, { "aria-label": "Moins pour " + c.env[e][0], disabled: TJ.bud[e] <= 0 }), bt("+", "", function () { TJ.bud[e] += Math.min(c.pas, tjReste()); bruit("sou"); tjMaj(); }, { "aria-label": "Plus pour " + c.env[e][0], disabled: r <= 0 })])); })),
        h("p.reste" + (r ? "" : ".pret"), r ? "Il reste " + piastre(r) + " à répartir." : "Chaque dollar a sa place.")])]),
      h("div.actions", [bt("Changer de personnage", "", function () { TJ.ph = "cas"; tjMaj(); }), r == TJ.dispo ? null : bt("Tout remettre à zéro", "", function () { TJ_ENV.forEach(function (e) { TJ.bud[e] = 0; }); tjMaj(); }), bt("Commencer le mois", "gros", tjPartir, { disabled: r !== 0 })])];
    rendre(z, l); return;
  }
  if (TJ.ph == "mois") {
    rendre(z, [h("div.mois.grandit", [tjCalendrier(), h("div.vie", [h("div.etat", [h("span.solde" + (TJ.solde < 0 ? ".rouge" : ""), ["Dans le compte ", h("b", piastre(TJ.solde))]), h("span.moral", ["Moral ", h("i.barre", { role: "img", "aria-label": TJ.moral + " sur 10" }, h("u", { st: "width:" + TJ.moral * 10 + "%" }))])]), h("div.bocaux.serre", TJ_ENV.map(function (e) { return tjBocal(e, TJ.env[e], Math.max(TJ.bud[e], TJ.env[e], 1)); })), tjCarte()])])]);
    return;
  }
  tjBilan();
}
/* enveloppes trop vides pour tous les choix : on peut s'en passer */
function tjOptions(e) { var l = e.slice(2), t = somme(TJ_ENV, function (k) { return TJ.env[k]; }); return l.every(function (ch) { return ch[1] > t; }) ? l.concat([["S'en passer", 0, "", -1, "Les enveloppes sont vides : on fait sans ce mois-ci."]]) : l; }
function tjCarte() {
  var k = TJ.carte, o, p, l, ok;
  if (!k) { return h("div.carte.vide", [h("p", TJ.j === 0 ? "Le mois commence. Chaque case du calendrier est un jour." : "Jour " + TJ.j), bt(TJ.j >= 30 ? "Voir le bilan du mois" : "Avancer", "gros", tjAvancer, { disabled: !!TJ.bouge })]); }
  o = k.o; p = k.pay;
  l = [des(obj(o.o), "gico"), h("div.dedans", [h("h3", o.k == "ev" ? o.e[1] : o.t + (o.m ? " : " + piastre(o.m) : ""))])];
  if (p) {
    ok = TJ_ENV.filter(function (e) { return e != p.e && TJ.env[e] > 0; });
    l[1].appendChild(h("p", "Il manque " + piastre(p.m - TJ.env[p.e]) + " dans l'enveloppe " + TJ.c.env[p.e][0] + ". Où prend-on l'argent?"));
    l[1].appendChild(h("div.choix", ok.map(function (e) { return bt(TJ.c.env[e][0] + " (" + piastre(TJ.env[e]) + ")", "", function () { tjPiger(e); }); }).concat([p.ch ? bt("Changer d'idée", "leger", function () { k.pay = null; tjMaj(); }) : bt("Se contenter de moins", "leger", tjSeLaisserFaire)])));
  } else if (!k.fini) {
    l[1].appendChild(h("div.choix", tjOptions(o.e).map(function (ch) { return h("button", { on: function () { tjDecider(ch); } }, [h("span", ch[0]), h("b", ch[1] > 0 ? "− " + piastre(ch[1]) : (ch[1] < 0 ? "+ " + piastre(-ch[1]) : "0" + NB + "$"))]); })));
  } else if (k.trou && TJ_ENV.some(function (e) { return TJ.env[e] > 0; })) {
    l[1].appendChild(h("p", k.txt + " De quelle enveloppe retire-t-on " + piastre(k.trou) + "?"));
    l[1].appendChild(h("div.choix", TJ_ENV.filter(function (e) { return TJ.env[e] > 0; }).map(function (e) { return bt(TJ.c.env[e][0] + " (" + piastre(TJ.env[e]) + ")", "", function () { tjBoucher(e); }); })));
  } else {
    l[1].appendChild(h("p", (k.ch ? k.ch + ". " : "") + k.txt + (k.d ? (k.d > 0 ? " Le moral monte." : " Le moral baisse.") : "")));
    if (k.rouge) { l[1].appendChild(h("p.alerte", "Le compte est vide avant la prochaine entrée d'argent. Il faut emprunter à un proche en attendant.")); }
    if (TJ.an == 4 && k.mot && !k.motOk) {
      l[1].appendChild(h("p.mini", k.motNon ? "Pas tout à fait. Rappel : " + k.motNon + ", c'est " + TJ_DEF[k.motNon] + "." : "Quel mot décrit ce mouvement d'argent?"));
      l[1].appendChild(h("div.choix.mots", TJ_MOTS.map(function (m) { return bt(m, "", function () { if (m == k.mot) { k.motOk = true; bruit("bon"); } else { k.motNon = m; bruit("non"); } tjMaj(); }); })));
    } else {
      if (k.motOk) { l[1].appendChild(h("p.mini", "Oui : " + k.mot + ", " + TJ_DEF[k.mot] + ".")); }
      l[1].appendChild(h("div.choix", [bt("Continuer", "gros", function () { TJ.carte = null; if (TJ.file && TJ.file.length) { tjSuite(); } else { tjMaj(); tjAvancer(); } })]));
    }
  }
  return h("div.carte", l);
}
function tjBilan() {
  var c = TJ.c, ep = Math.max(0, TJ.env.epargne), b = c.but, ok = ep >= b[1], mx = Math.max.apply(null, TJ_ENV.map(function (e) { return Math.max(TJ.bud[e], e == "epargne" ? ep : TJ.dep[e]); })) || 1;
  rendre(TJ.z, [h("p.consigne", "Le bilan du mois"), h("div.bilan.grandit", [
    h("div.fiche", [des(gens(c.qui, tjMorale(TJ.moral)), "buste"), h("h3", ok ? "L'objectif est atteint!" : "Il manque " + piastre(b[1] - ep) + " pour l'objectif."), h("p", b[0] + " : " + piastre(ep) + " sur " + piastre(b[1])), h("p", "Argent changé d'enveloppe : " + TJ.vir + " fois. " + (TJ.solde < 0 ? "Le mois finit avec une dette de " + piastre(-TJ.solde) + "." : "Dans le compte : " + piastre(TJ.solde) + "."))]),
    h("div.compare", [h("div.legende", [h("span.prevu", "Prévu"), h("span.reel", "Réel")])].concat(TJ_ENV.map(function (e) { var v = e == "epargne" ? ep : TJ.dep[e]; return h("div.rang", [h("b", c.env[e][0]), h("div", [h("i.prevu", { st: "width:" + (TJ.bud[e] / mx * 78) + "%" }), h("span", piastre(TJ.bud[e]))]), h("div", [h("i.reel", { st: "width:" + (v / mx * 78) + "%;background:" + TJ_COUL[e] }), h("span", piastre(v))])]); }))),
    TJ_MOIS.length > 1 ? h("div.essais", [h("h3", "Les mois déjà vécus"), h("table", [h("thead", h("tr", ["", "Dépenses", "Dons", "Épargne", "Moral"].map(function (t) { return h("th", t); }))), h("tbody", TJ_MOIS.slice(-5).map(function (m, i) { return h("tr", [h("td", m.n.split(",")[0].replace(" et la troupe des Tréteaux", "")), h("td", piastre(m.dep)), h("td", piastre(m.don)), h("td", piastre(m.ep) + " / " + piastre(m.but)), h("td", m.moral + "/10")]); }))])]) : null
  ]), h("div.actions", [bt("Revivre le même mois autrement", "", function () { tjChoisir(TJ.id); }), bt("Changer de personnage", "", function () { TJ.ph = "cas"; tjMaj(); }), bt("On en parle", "gros", ouvrirParle)])]);
}

/* ---------- LE GRAND MARCHÉ : prix à l'unité, commission et passage à la caisse ---------- */
var MA = null;
/* duel : [nom, dessin, unité, [quantité, étiquette, prix en cents] x3, question de discussion] */
var MA_DUELS = {
  4: [
    ["Des muffins", "muffin", "muffin", [4, "4 muffins", 800], [6, "6 muffins", 900], [12, "12 muffins", 2400], "La grosse boîte était-elle un piège?"],
    ["Des ballons", "ballon", "ballon", [1, "1 ballon", 300], [4, "4 ballons", 1000], [10, "10 ballons", 2000], "Et si on a besoin d'un seul ballon?"],
    ["Des crayons feutres", "crayons", "crayon", [8, "8 crayons", 400], [10, "10 crayons", 600], [20, "20 crayons", 800], "Quelle autre chose que le prix pourrait compter?"],
    ["Des pommes", "pomme", "kilogramme", [1, "1 kg", 400], [3, "3 kg", 900], [5, "5 kg", 2000], "Qu'arrive-t-il si une partie des pommes se gâte?"],
    ["Des entrées à la piscine", "plage", "entrée", [1, "1 entrée", 500], [5, "5 entrées", 2000], [10, "10 entrées", 4500], "Pour qui le carnet de 10 serait-il quand même utile?"],
    ["Des biscuits", "biscuit", "biscuit", [12, "12 biscuits", 600], [30, "30 biscuits", 1200], [40, "40 biscuits", 2000], "Le mot « économique » sur une boîte prouve-t-il quelque chose?"],
    ["Des briques de jus", "jus", "brique", [3, "3 briques", 300], [8, "8 briques", 400], [20, "20 briques", 1200], "Comment as-tu comparé 3 briques et 8 briques?"]
  ],
  5: [
    ["Du jus d'orange", "jus", "litre", [1, "1 L", 229], [2, "2 L", 398], [1.6, "8 briques de 200 ml", 400], "Pour la boîte à lunch, quel format choisirais-tu? Pourquoi?"],
    ["Du yogourt", "yogourt", "100 g", [6.5, "650 g", 455], [9.6, "16 pots de 60 g", 864], [15, "1,5 kg", 900], "Que paie-t-on de plus avec les petits pots?"],
    ["Des crayons de couleur", "crayons", "crayon", [12, "12 crayons", 300], [24, "24 crayons", 528], [48, "48 crayons", 1200], "Pourquoi le plus gros format n'est-il pas toujours le meilleur achat?"],
    ["Du savon à lessive", "savon", "brassée", [32, "32 brassées", 960], [50, "50 brassées", 1250], [100, "100 brassées", 2800], "Sur l'étiquette, quel renseignement est le plus utile pour comparer?"],
    ["Du riz", "riz", "100 g", [9, "900 g", 360], [20, "2 kg", 700], [80, "8 kg", 2000], "Une personne qui vit seule devrait-elle acheter 8 kg?"],
    ["Du fromage", "fromage", "100 g", [2, "200 g", 500], [4, "400 g", 880], [4, "2 × 200 g en rabais", 840], "Le rabais serait-il encore avantageux si on jetait la moitié du fromage?"],
    ["Des billets de manège", "billet", "tour", [1, "1 tour", 350], [10, "10 tours", 3000], [25, "25 tours", 7000], "Tu as le temps pour 6 tours. Que fais-tu?"],
    ["La location de patins", "neige", "heure", [1, "1 heure", 600], [3, "3 heures", 1500], [8, "La journée (8 heures)", 2800], "Le tarif à la journée est-il avantageux si on patine 2 heures?"],
    ["Des croustilles", "chips", "100 g", [0.5, "50 g", 175], [2, "200 g", 440], [1.5, "6 sachets de 25 g", 450], "Pourquoi les petits sachets coûtent-ils plus cher?"]
  ]
};
/* commission : besoins avec leurs formats [étiquette, quantité, prix, taux de taxe] */
var MA_MISSIONS = {
  4: [
    { t: "La fête de la classe", d: "24 élèves, un après-midi de juin.", bud: 4000, dessin: "ballon", b: [
      ["Des muffins", "muffin", 24, "muffins", [["Boîte de 6", 6, 500], ["Boîte de 12", 12, 800], ["Boîte de 20", 20, 1500]]], ["Du jus", "jus", 24, "verres", [["Bouteille (8 verres)", 8, 300], ["Cruche (12 verres)", 12, 400], ["À l'unité", 1, 100]]],
      ["Des ballons", "ballon", 20, "ballons", [["Sac de 10", 10, 300], ["Sac de 25", 25, 500], ["À l'unité", 1, 100]]], ["Des assiettes", "assiette", 24, "assiettes", [["Paquet de 8", 8, 200], ["Paquet de 20", 20, 400], ["Paquet de 50", 50, 700]]]] },
    { t: "L'atelier d'art", d: "Une murale à peindre avec toute l'école.", bud: 6000, dessin: "pinceau", b: [
      ["Des pinceaux", "pinceau", 30, "pinceaux", [["Paquet de 5", 5, 400], ["Paquet de 10", 10, 700], ["Seau de 40", 40, 2500]]], ["Des crayons", "crayons", 48, "crayons", [["Boîte de 12", 12, 300], ["Boîte de 24", 24, 500], ["Boîte de 48", 48, 1200]]],
      ["Des serviettes", "serviette", 60, "serviettes", [["Paquet de 20", 20, 200], ["Paquet de 50", 50, 400], ["Paquet de 100", 100, 900]]], ["Des grandes feuilles", "affiche", 12, "feuilles", [["À l'unité", 1, 200], ["Paquet de 4", 4, 600], ["Rouleau (15 feuilles)", 15, 2100]]]] }
  ],
  5: [
    { t: "La fête de fin d'année", d: "24 élèves, un après-midi de juin.", bud: 4500, dessin: "ballon", b: [
      ["Des croustilles", "chips", 24, "portions", [["Sac (10 portions)", 10, 449, 13], ["Sac familial (15 portions)", 15, 599, 13], ["Boîte de 24 sachets", 24, 1199, 13]]], ["Des pommes", "pomme", 24, "pommes", [["À l'unité", 1, 65, 0], ["Sac de 8", 8, 379, 0], ["Sac de 12", 12, 549, 0]]],
      ["De la boisson gazeuse", "soda", 24, "verres", [["Bouteille (8 verres)", 8, 249, 13], ["12 canettes", 12, 749, 13], ["24 canettes", 24, 1099, 13]]], ["Des assiettes", "assiette", 24, "assiettes", [["Paquet de 8", 8, 199, 13], ["Paquet de 20", 20, 399, 13], ["Paquet de 50", 50, 699, 13]]]] },
    { t: "La soupe de l'amitié", d: "40 bols de soupe à servir au quartier.", bud: 4000, dessin: "carotte", b: [
      ["Des carottes", "carotte", 5, "kg", [["Sac de 1 kg", 1, 229, 0], ["Sac de 2,5 kg", 2.5, 449, 0], ["Sac de 5 kg", 5, 949, 0]]], ["Des pommes de terre", "patate", 6, "kg", [["Sac de 2 kg", 2, 399, 0], ["Sac de 3 kg", 3, 549, 0], ["Sac de 5 kg", 5, 799, 0]]],
      ["Du pain", "pain", 40, "tranches", [["Baguette (12 tranches)", 12, 299, 0], ["Miche (20 tranches)", 20, 389, 0], ["Pain de campagne (16 tranches)", 16, 525, 0]]], ["Des serviettes", "serviette", 40, "serviettes", [["Paquet de 20", 20, 189, 13], ["Paquet de 50", 50, 379, 13], ["Paquet de 100", 100, 829, 13]]],
      ["Du savon à vaisselle", "savon", 1, "bouteille", [["Petit format", 1, 279, 13], ["Grand format", 1, 499, 13]]]] },
    { t: "Le coin lecture", d: "Un nouveau coin douillet pour la classe.", bud: 22000, dessin: "livre", b: [
      ["Des coussins", "coussin", 6, "coussins", [["À l'unité", 1, 1299, 13], ["Paquet de 2", 2, 2299, 13], ["Paquet de 4", 4, 4799, 13]]], ["Des livres", "livre", 10, "livres", [["À l'unité", 1, 999, 5], ["Lot de 5", 5, 4250, 5], ["Lot de 10", 10, 8900, 5]]],
      ["Des plantes", "plante", 3, "plantes", [["À l'unité", 1, 749, 13], ["Trio", 3, 1995, 13]]], ["Des affiches", "affiche", 4, "affiches", [["À l'unité", 1, 450, 13], ["Paquet de 4", 4, 1600, 13], ["Paquet de 6", 6, 2550, 13]]]] }
  ]
};
ACT.push({ id: "marche", nom: "Le grand marché", court: "Trouver le meilleur achat et passer à la caisse", an: [4, 5], coul: "#2f8f6b", lancer: function (z, an) { MA = { z: z, an: an, ph: "menu", file: melanger(MA_DUELS[an]), n: 0, mis: null }; maMaj(); } });
function maDuel() { MA.ph = "duel"; MA.d = MA.file[MA.n % MA.file.length]; MA.ch = -1; MA.vu = false; MA.ordre = melanger([0, 1, 2]); MA.ind = false; maMaj(); }
function maMeilleur(d) { var u = [3, 4, 5].map(function (i) { return d[i][2] / d[i][0]; }); return u.indexOf(Math.min.apply(null, u)); }
function maMission(m) { MA.ph = "panier"; MA.m = m; MA.pan = m.b.map(function (b) { return b[4].map(function () { return 0; }); }); MA.est = null; MA.tx = {}; maMaj(); }
function maQte(i) { return somme(MA.m.b[i][4].map(function (f, j) { return f[1] * MA.pan[i][j]; })); }
function maLignes() { var l = []; MA.m.b.forEach(function (b, i) { b[4].forEach(function (f, j) { var n = MA.pan[i][j]; if (n) { l.push({ i: i, j: j, n: n, t: b[0].replace(/^(Des|Du|De la) /, ""), f: f[0], p: f[2], m: f[2] * n, x: f[3] || 0 }); } }); }); return l; }
function maTotaux() { var l = maLignes(), s = somme(l, function (x) { return x.m; }), t13 = somme(l, function (x) { return x.x == 13 ? x.m : 0; }), t5 = somme(l, function (x) { return x.x == 5 ? x.m : 0; }), a = Math.round(t13 * 0.13), b = Math.round(t5 * 0.05); return { s: s, t13: t13, t5: t5, a: a, b: b, tot: s + (MA.an == 5 ? a + b : 0) }; }
function maMaj() { ({ menu: maMenu, duel: maVueDuel, panier: maPanier, estime: maEstime, taxes: maTaxes, ticket: maTicket })[MA.ph](); }
function maMenu() {
  rendre(MA.z, [h("p.consigne", "Que fait-on au marché aujourd'hui?"), h("div.trois.grandit.menuM", [h("button.porte", { on: function () { maDuel(); } }, [des(obj("chips") + obj("yogourt") + obj("savon"), "trio"), h("b", "Le duel des formats"), h("span", "Trois formats du même produit. Lequel est le meilleur achat?")])].concat(MA_MISSIONS[MA.an].map(function (m) { return h("button.porte", { on: function () { maMission(m); } }, [des(obj(m.dessin), "seul"), h("b", m.t), h("span", m.d), h("em", "Budget : " + argent(m.bud))]); })))]);
}
function maVueDuel() {
  var d = MA.d, best = maMeilleur(d), us = [3, 4, 5].map(function (i) { return d[i][2] / d[i][0]; }), mx = Math.max.apply(null, us), qx = Math.max(d[3][0], d[4][0], d[5][0]);
  rendre(MA.z, [h("p.consigne", d[0] + " : quel format est le meilleur achat?"),
    h("div.etal.grandit", MA.ordre.map(function (i) {
      var f = d[3 + i], q = 74 + 66 * Math.sqrt(f[0] / qx);
      return h("div.format" + (MA.vu && i == best ? ".bon" : ""), [
        h("button.produit", { on: function () { if (!MA.vu) { MA.ch = i; bruit("pas"); maMaj(); } }, "aria-pressed": MA.ch == i ? "true" : "false" }, [des(obj(d[1]), "", "width:" + q + "px;height:" + q + "px"), h("b", f[1]), h("span.etiq", argent(f[2], true))]),
        MA.vu ? h("div.unite", [h("p", argent(f[2], true) + " ÷ " + nombre(f[0])), h("i", { st: "width:" + (us[i] / mx * 100) + "%" }), h("strong", argent(us[i], true) + " par " + d[2])]) : null]);
    })),
    MA.vu ? h("div.retour", [h("p", (MA.ch < 0 ? "" : (MA.ch == best ? "Bien vu! " : "Le prix total peut tromper. ")) + "À l'unité, le meilleur prix est « " + d[3 + best][1] + " »."), h("p.question", d[6])]) : (MA.ind ? h("div.retour", h("p", "Indice : ramène les trois formats à la même unité, " + (d[2] == "100 g" ? "une portion de 100 g" : (/^(entrée|brique|brassée|heure)$/.test(d[2]) ? "une " : "un ") + d[2]) + ".")) : null),
    h("div.actions", [bt("Retour au marché", "", function () { MA.ph = "menu"; maMaj(); }), MA.vu || MA.ind ? null : bt("Un indice", "", function () { MA.ind = true; maMaj(); }), MA.vu ? bt("Un autre duel", "gros", function () { MA.n += 1; if (MA.n >= 3) { jouee("marche"); } maDuel(); }) : bt("Comparer les prix à l'unité", "gros", function () { MA.vu = true; bruit(MA.ch == best ? "bon" : "sou"); maMaj(); }, { disabled: MA.ch < 0 })])]);
}
function maPanier() {
  var m = MA.m, pret = m.b.every(function (b, i) { return maQte(i) >= b[2]; });
  rendre(MA.z, [h("p.consigne", [m.t + ". " + m.d + " ", h("b", "Budget : " + argent(m.bud))]),
    h("div.rayons.grandit", m.b.map(function (b, i) {
      var q = maQte(i), ok = q >= b[2];
      return h("div.rayon", [h("div.besoin" + (ok ? ".ok" : ""), [des(obj(b[1]), "ico"), h("div", [h("b", b[0]), h("strong", nombre(q) + " / " + b[2] + " " + b[3])])]),
        h("div.formats", b[4].map(function (f, j) { return h("div.fmt" + (MA.pan[i][j] ? ".pris" : ""), [h("span", f[0]), h("b", argent(f[2], MA.an == 5)), h("div.pasapas", [bt("−", "", function () { MA.pan[i][j] -= 1; bruit("pas"); maMaj(); }, { disabled: !MA.pan[i][j], "aria-label": "Retirer " + b[0] + " " + f[0] }), h("output", String(MA.pan[i][j])), bt("+", "", function () { MA.pan[i][j] += 1; bruit("pas"); maMaj(); }, { "aria-label": "Ajouter " + b[0] + " " + f[0], disabled: MA.pan[i][j] >= 40 })])]); }))]);
    })),
    h("div.actions", [bt("Retour au marché", "", function () { MA.ph = "menu"; maMaj(); }), bt("Passer à la caisse", "gros", function () { MA.ph = "estime"; if (MA.est === null) { MA.est = Math.round(m.bud / 200) * 100; } maMaj(); }, { disabled: !pret })])]);
}
function maEstime() {
  var l = maLignes(), pas = MA.m.bud > 15000 ? 500 : 100;
  function bouge(k) { return function () { MA.est = entre(MA.est + k * pas, 0, 99900); bruit("pas"); maMaj(); }; }
  rendre(MA.z, [h("p.consigne", "Avant de payer : à peu près combien cela va-t-il coûter?" + (MA.an == 5 ? " Pense aux taxes." : "")), h("div.comptoir.grandit", [
    h("table.compte", h("tbody", l.map(function (x) { return h("tr", [h("td", x.n + " × " + x.t + ", " + x.f.toLowerCase()), h("td", argent(x.p, MA.an == 5))]); }))),
    h("div.estime", [h("p", "Notre estimation"), h("strong", argent(MA.est)), h("div.pasapas.large", [bt("− " + argent(pas * 10), "", bouge(-10)), bt("− " + argent(pas), "", bouge(-1)), bt("+ " + argent(pas), "", bouge(1)), bt("+ " + argent(pas * 10), "", bouge(10))])])]),
    h("div.actions", [bt("Retour aux rayons", "", function () { MA.ph = "panier"; maMaj(); }), bt(MA.an == 5 ? "Repérer les articles taxés" : "Imprimer le reçu", "gros", function () { MA.ph = MA.an == 5 ? "taxes" : "ticket"; MA.tx = {}; MA.txv = false; maMaj(); })])]);
}
function maTaxes() {
  var b = MA.m.b, juste = b.every(function (x, i) { return !!MA.tx[i] == (x[4][0][3] > 0); });
  rendre(MA.z, [h("p.consigne", "Touchez les produits sur lesquels on paie une taxe de vente."), h("div.taxes.grandit", b.map(function (x, i) { var t = x[4][0][3], bon = !!MA.tx[i] == (t > 0); return h("button.taxe" + (MA.txv ? (bon ? ".juste" : ".faux") : ""), { "aria-pressed": MA.tx[i] ? "true" : "false", on: function () { if (MA.txv) { return; } MA.tx[i] = !MA.tx[i]; bruit("pas"); maMaj(); } }, [des(obj(x[1]), "ico"), h("b", x[0]), h("span", MA.txv ? (t == 13 ? "Taxé à 13 %" : (t == 5 ? "Taxé à 5 % seulement" : "Aucune taxe")) : (MA.tx[i] ? "Taxé" : "Sans taxe"))]); })),
    MA.txv ? h("div.retour", h("p", (juste ? "Tout est juste! " : "") + "En Ontario, la taxe de vente harmonisée (TVH) est de 13 %. Les aliments de base comme les fruits, les légumes et le pain ne sont pas taxés. Les grignotines, les boissons gazeuses et les articles ménagers le sont." + (b.some(function (x) { return x[4][0][3] == 5; }) ? " Pour les livres, l'Ontario remet sa part de 8 % : il reste 5 %." : ""))) : null,
    h("div.actions", [bt("Retour", "", function () { MA.ph = "estime"; maMaj(); }), MA.txv ? bt("Imprimer le reçu", "gros", function () { MA.ph = "ticket"; maMaj(); }) : bt("Vérifier", "gros", function () { MA.txv = true; bruit(juste ? "bon" : "non"); maMaj(); })])]);
}
function maTicket() {
  var m = MA.m, l = maLignes(), t = maTotaux(), e = MA.est - t.tot, r = m.bud - t.tot, k = 0, five = MA.an == 5, bil;
  function lig(a, b, c) { k += 1; return h("tr" + (c ? "." + c : ""), { st: "animation-delay:" + (CALME ? 0 : k * 0.28) + "s" }, [h("td", a), h("td", b)]); }
  jouee("marche"); bruit("sou");
  bil = r >= 0 ? "Le budget est respecté. Il reste " + argent(r) + "." : "Le budget est dépassé de " + argent(-r) + ".";
  rendre(MA.z, [h("p.consigne", m.t + " : le reçu"), h("div.comptoir.grandit", [
    h("div.recu", [h("h3", "Le grand marché"), h("table", h("tbody", l.map(function (x) { return lig(x.n + " × " + x.t + " (" + x.f.toLowerCase() + ")" + (five && x.x ? " T" : ""), argent(x.m, true)); }).concat([lig("Sous-total", argent(t.s, true), "st")], five ? [t.t13 ? lig("TVH 13 % sur " + argent(t.t13, true), argent(t.a, true)) : null, t.t5 ? lig("TPS 5 % sur " + argent(t.t5, true), argent(t.b, true)) : null] : [], [lig("Total", argent(t.tot, true), "tt")])))]),
    h("div.apres", [h("p.grand", bil), h("p", "Votre estimation : " + argent(MA.est) + ". " + (e === 0 ? "C'est exactement le total!" : "Un écart de " + argent(Math.abs(e)) + (Math.abs(e) <= t.tot * 0.1 ? ", très proche." : "."))), five && t.a ? h("p", "Les " + argent(t.a, true) + " de TVH vont aux gouvernements : 5 parts sur 13 au Canada, 8 parts sur 13 à l'Ontario.") : null, five ? null : maMonnaie(t.tot), h("p.question", "Quel changement ferait baisser le total sans manquer de rien?")])]),
    h("div.actions", [bt("Modifier le panier", "", function () { MA.ph = "panier"; maMaj(); }), bt("Une autre commission", "", function () { MA.ph = "menu"; maMaj(); }), bt("On en parle", "gros", ouvrirParle)])]);
}
function maMonnaie(tot) { var don = Math.ceil(tot / 2000) * 2000, d; if (don == tot) { return null; } d = h("div.monnaieM", [h("p", "On paie avec " + (don / 2000) + " billet" + (don > 2000 ? "s" : "") + " de 20 $. Combien reçoit-on?"), bt("Dévoiler", "", function (ev) { var b = ev.currentTarget; b.parentNode.replaceChild(h("strong", argent(don) + " − " + argent(tot) + " = " + argent(don - tot)), b); bruit("sou"); })]); return d; }

/* ---------- LA VILLE À BÂTIR : trois gouvernements, des taxes, des services ---------- */
var VI = null;
var VI_GOUV = [
  { id: "m", nom: "La municipalité", taxe: "Impôt foncier", expl: "payé par les propriétaires de maisons, d'immeubles et de commerces", c: "#2f8f6b" },
  { id: "p", nom: "L'Ontario", taxe: "Impôt sur le revenu et 8 % de TVH", expl: "sur les salaires et sur la plupart des achats", c: "#3f7fc4" },
  { id: "f", nom: "Le Canada", taxe: "Impôt sur le revenu et 5 % de TVH", expl: "sur les salaires et sur la plupart des achats", c: "#d9503f" }
];
var VI_SERV = [
  { g: "m", n: "Eau et déchets", c: "l'eau et les déchets" }, { g: "m", n: "Rues et pompiers", c: "les rues et les pompiers" }, { g: "m", n: "Parcs et bibliothèque", c: "les parcs et la bibliothèque" },
  { g: "p", n: "Écoles", c: "les écoles" }, { g: "p", n: "Hôpitaux", c: "les hôpitaux" }, { g: "p", n: "Autoroutes", c: "les autoroutes" },
  { g: "f", n: "Garde côtière", c: "la garde côtière" }, { g: "f", n: "Parcs nationaux", c: "les parcs nationaux" }, { g: "f", n: "Aide aux familles et aux aînés", c: "l'aide aux familles et aux aînés" }
];
var VI_NIV = [["Bas", 2], ["Moyen", 4], ["Élevé", 5]], VI_ETAT = ["fermé", "fragile", "en bon état", "excellent"];
/* citoyens : services qui comptent pour eux, sensibilité aux taxes */
var VI_GENS = [["samuel", [3, 2], 0], ["odette", [4, 8], 1], ["karim", [1, 5], 1], ["wen", [6, 0], 0], ["amina", [3, 4], 0], ["gaston", [7, 1], 2]];
var VI_MOTS = {
  0: ["L'eau goûte drôle et les bacs débordent.", "L'eau est claire et la collecte passe à l'heure."], 1: ["Il y a un nid-de-poule devant chez moi!", "Les rues sont déneigées avant le déjeuner."], 2: ["La bibliothèque est fermée. Où est-ce qu'on lit?", "J'ai emprunté cinq livres et joué au parc."],
  3: ["Le toit de mon école coule.", "Mon école a une nouvelle bibliothèque et un labo."], 4: ["J'ai attendu huit heures à l'hôpital.", "On m'a soignée tout de suite."], 5: ["L'autoroute est pleine de trous, je suis en retard.", "Je livre mes légumes sans détour."],
  6: ["Personne ne surveille le fleuve en cas d'accident.", "La garde côtière a secouru un voilier hier."], 7: ["Les sentiers du parc national sont barrés.", "J'ai vu un orignal au parc national!"], 8: ["L'aide n'arrive plus. Le mois est difficile.", "L'aide arrive chaque mois, ça me rassure."]
};
var VI_EVEN = [
  { t: "Une tempête de verglas abîme les rues.", s: 1, o: "neige" }, { t: "Trente nouvelles familles s'installent. Les classes sont pleines.", s: 3, o: "maison" }, { t: "Une vague de grippe remplit l'hôpital.", s: 4, o: "coeur" },
  { t: "Un feu de forêt touche un parc national.", s: 7, o: "plante" }, { t: "Une conduite d'eau éclate au centre-ville.", s: 0, o: "savon" }, { t: "Une inondation emporte un bout d'autoroute.", s: 5, o: "plage" }
];
var VI_TRI = [
  ["L'impôt foncier", "m", "Il dépend de la valeur des propriétés de la ville."], ["La TPS de 5 %", "f", "C'est la partie fédérale de la TVH, sur la plupart des achats."], ["La part de 8 % de la TVH", "p", "En Ontario, 5 % et 8 % donnent la TVH de 13 %."], ["Les droits de douane", "f", "Une taxe sur certains produits qui arrivent d'un autre pays."],
  ["L'impôt sur le revenu", "pf", "La province et le Canada en reçoivent chacun une part."], ["Les pompiers", "m", "Chaque municipalité organise son service d'incendie."], ["Le déneigement de ta rue", "m", "Les rues de la ville relèvent de la municipalité."], ["Les bibliothèques publiques", "m", "La municipalité en paie la plus grande part."],
  ["Les écoles", "p", "L'éducation relève des provinces."], ["Les hôpitaux", "p", "La province les gère. Le Canada l'aide à les financer."], ["Les passeports", "f", "Le Canada les remet à ses citoyens."], ["Les parcs nationaux", "f", "Parcs Canada en prend soin."]
];
ACT.push({ id: "ville", nom: "La ville à bâtir", court: "Percevoir des taxes et financer des services", an: [5], coul: "#5f86a8", lancer: function (z) { VI = { z: z, ph: "menu" }; viMaj(); } });
function viMaj() { ({ menu: viMenu, tri: viTri, annee: viAnnee, bilan: viBilan })[VI.ph](); }
function viMenu() {
  rendre(VI.z, [h("p.consigne", "Une petite ville, trois gouvernements et des choix à faire."), h("div.paysage.grandit", { html: viPaysage([2, 2, 2, 2, 2, 2, 2, 2, 2]) }),
    h("div.trois.bas2", [h("button.porte.plate", { on: function () { VI.ph = "tri"; VI.file = melanger(VI_TRI); VI.k = 0; VI.rep = null; VI.pt = 0; viMaj(); } }, [h("b", "Qui s'occupe de quoi?"), h("span", "Remettre 12 taxes et services au bon gouvernement.")]), h("button.porte.plate", { on: viDebut }, [h("b", "Diriger pendant quatre ans"), h("span", "Seul ou en trois équipes, une par gouvernement.")])])]);
}
function viTri() {
  var c = VI.file[VI.k], fin = !c;
  if (fin) { jouee("ville"); rendre(VI.z, [h("div.centre.grandit", [h("p.grand", VI.pt + " sur " + VI.file.length + " du premier coup."), h("p", "Certains services sont partagés entre plusieurs gouvernements. C'est souvent ce qui rend les décisions difficiles.")]), h("div.actions", [bt("Retour à la ville", "", function () { VI.ph = "menu"; viMaj(); }), bt("Diriger pendant quatre ans", "gros", viDebut)])]); return; }
  rendre(VI.z, [h("p.consigne", "Quel gouvernement s'en occupe? (" + (VI.k + 1) + " sur " + VI.file.length + ")"), h("div.centre.grandit", [h("p.cartel", c[0]), VI.rep ? h("p" + (VI.rep.ok ? ".juste" : ".indice"), VI.rep.ok ? "Oui! " + c[2] : "Pas celui-là. Essaie encore.") : h("p", " ")]),
    h("div.trois.bas2", VI_GOUV.map(function (g) { return bt(g.nom, "gouv", function () { if (VI.rep && VI.rep.ok) { return; } var ok = c[1].indexOf(g.id) >= 0; if (ok && !VI.rep) { VI.pt += 1; } VI.rep = { ok: ok }; bruit(ok ? "bon" : "non"); viMaj(); }, { st: "--c:" + g.c, disabled: !!(VI.rep && VI.rep.ok) }); })),
    h("div.actions", [bt("Retour à la ville", "", function () { VI.ph = "menu"; viMaj(); }), bt("Carte suivante", "gros", function () { VI.k += 1; VI.rep = null; viMaj(); }, { disabled: !(VI.rep && VI.rep.ok) })])]);
}
function viDebut() { VI.ph = "annee"; VI.an = 1; VI.etat = [2, 1, 1, 2, 1, 1, 1, 1, 2]; VI.res = [0, 0, 0]; VI.niv = [1, 1, 1]; VI.mise = VI_SERV.map(function () { return 0; }); VI.hist = []; VI.evs = melanger(VI_EVEN).slice(0, 3); VI.rep = false; VI.nouv = null; viMaj(); }
function viBourse(g) { return VI_NIV[VI.niv[g]][1] + VI.res[g] - somme(VI_SERV, function (s) { return s.g == VI_GOUV[g].id ? VI.mise[VI_SERV.indexOf(s)] : 0; }); }
function viContent(i) { var c = VI_GENS[i], s = VI.etat[c[1][0]] + VI.etat[c[1][1]], tx = somme(VI.niv, function (n) { return n - 1; }); return s - Math.max(0, tx) * c[2] * 0.7; }
function viHumeur(v) { return v >= 5 ? 2 : (v >= 3.6 ? 1 : (v >= 2.5 ? 0 : -1)); }
function viParole(i) {
  var c = VI_GENS[i], a = c[1][0], b = c[1][1], tx = somme(VI.niv, function (n) { return n - 1; }), pire = VI.etat[a] <= VI.etat[b] ? a : b, best = pire == a ? b : a;
  if (c[2] && tx >= 2) { return "Les taxes sont élevées. J'espère que ça en vaut la peine!"; }
  return VI.etat[pire] <= 1 ? VI_MOTS[pire][0] : VI_MOTS[VI.etat[best] >= 2 ? best : pire][1];
}
function viFinAnnee() {
  var ev = VI.evs[VI.an - 1], g, txt = null;
  VI_SERV.forEach(function (s, i) { VI.etat[i] = entre(VI.etat[i] + VI.mise[i] - 1, 0, 3); });
  VI_GOUV.forEach(function (G, i) { VI.res[i] = Math.min(4, viBourse(i)); });
  if (ev) { g = VI_GOUV.map(function (x) { return x.id; }).indexOf(VI_SERV[ev.s].g); if (VI.res[g] > 0) { VI.res[g] -= 1; txt = ev.t + [" La réserve de la municipalité", " La réserve de l'Ontario", " La réserve du Canada"][g] + " paie les réparations."; } else { VI.etat[ev.s] = Math.max(0, VI.etat[ev.s] - 1); txt = ev.t + " Aucune réserve : le service en souffre."; } }
  VI.nouv = { t: txt || "Une année sans surprise dans la ville.", o: ev ? ev.o : "affiche" };
  VI.hist.push({ e: VI.etat.slice(), n: VI.niv.slice(), c: somme(VI_GENS.map(function (x, i) { return entre(viContent(i), 0, 6); })) / 6 });
  VI.rep = true; bruit("porte"); viMaj();
}
function viSuite() { VI.mise = VI_SERV.map(function () { return 0; }); VI.rep = false; VI.nouv = null; if (VI.an >= 4) { VI.ph = "bilan"; jouee("ville"); } else { VI.an += 1; } viMaj(); }
function viAnnee() {
  rendre(VI.z, [h("div.paysage.petitP", { html: viPaysage(VI.etat) }), h("div.sousville", [h("b.an", "Année " + VI.an + " sur 4"), h("span", VI.rep ? "Voici ce que l'année a donné." : "Choisissez les taxes, puis répartissez les pièces. Pour un service : 0 pièce, il baisse; 1, il se maintient; 2, il s'améliore.")]),
    VI.rep ? h("div.reactions.grandit", [h("div.journal", [des(obj(VI.nouv.o), "ico"), h("p", VI.nouv.t)]), h("div.foule", VI_GENS.map(function (c, i) { return h("div.citoyen", [des(gens(c[0], viHumeur(viContent(i))), "buste mini"), h("div", [h("b", GENS[c[0]].n), h("p", "« " + viParole(i) + " »")])]); }))]) :
      h("div.gouvs.grandit", VI_GOUV.map(function (G, g) {
        var r = viBourse(g);
        return h("section.gv", { st: "--c:" + G.c }, [h("h3", [G.nom, h("span.mini", G.taxe)]), h("div.niveaux", VI_NIV.map(function (n, k) { return bt(n[0], "", function () { VI.niv[g] = k; VI_SERV.forEach(function (s, i) { while (s.g == G.id && VI.mise[i] && viBourse(g) < 0) { VI.mise[i] -= 1; } }); bruit("pas"); viMaj(); }, { "aria-pressed": VI.niv[g] == k ? "true" : "false" }); })),
          h("p.bourse", [h("span", { role: "img", "aria-label": r + " pièces", html: new Array(r + 1).join("<i></i>") }), r + (r > 1 ? " pièces" : " pièce") + (VI.res[g] ? ", dont " + VI.res[g] + " en réserve" : "")])].concat(VI_SERV.map(function (s, i) {
            return s.g != G.id ? null : h("div.serv", [h("div", [h("b", s.n), h("span.jauge.e" + VI.etat[i], { role: "img", "aria-label": VI_ETAT[VI.etat[i]], html: "<i></i><i></i><i></i>" }), h("em", VI_ETAT[VI.etat[i]])]), h("div.pasapas", [bt("−", "", function () { VI.mise[i] -= 1; bruit("pas"); viMaj(); }, { disabled: !VI.mise[i], "aria-label": "Retirer une pièce : " + s.n }), h("output", String(VI.mise[i])), bt("+", "", function () { VI.mise[i] += 1; bruit("sou"); viMaj(); }, { disabled: r < 1 || VI.mise[i] >= 3, "aria-label": "Ajouter une pièce : " + s.n })])]);
          })));
      })),
    h("div.actions", [bt("Quitter la mairie", "", function () { VI.ph = "menu"; viMaj(); }), VI.rep ? bt(VI.an >= 4 ? "Voir le bilan des quatre ans" : "Année suivante", "gros", viSuite) : bt("Terminer l'année " + VI.an, "gros", viFinAnnee)])]);
}
function viBilan() {
  var f = VI.hist[3];
  rendre(VI.z, [h("div.paysage.petitP", { html: viPaysage(VI.etat) }), h("p.consigne", "Quatre ans plus tard"), h("div.bilan.grandit", [
    h("div.essais", [h("table", [h("thead", h("tr", [h("th", "")].concat([1, 2, 3, 4].map(function (n) { return h("th", "An " + n); })))), h("tbody", VI_GOUV.map(function (G, g) { return h("tr", [h("td", "Taxes, " + ["municipalité", "Ontario", "Canada"][g])].concat(VI.hist.map(function (x) { return h("td", VI_NIV[x.n[g]][0].toLowerCase()); }))); }).concat([h("tr", [h("td", "Services en bon état")].concat(VI.hist.map(function (x) { return h("td", x.e.filter(function (v) { return v >= 2; }).length + " sur 9"); }))), h("tr", [h("td", "Satisfaction")].concat(VI.hist.map(function (x) { return h("td", { html: "<i class='barre'><u style='width:" + Math.round(x.c / 6 * 100) + "%'></u></i>" }); })))]))])]),
    h("div.foule", VI_GENS.map(function (c, i) { return h("div.citoyen", [des(gens(c[0], viHumeur(viContent(i))), "buste mini"), h("div", [h("b", GENS[c[0]].n), h("p", "« " + viParole(i) + " »")])]); }))]),
    h("div.actions", [bt("Recommencer avec d'autres choix", "", viDebut), bt("On en parle", "gros", ouvrirParle)])]);
}
/* le paysage : neuf lieux, chacun en quatre états */
function viPaysage(e) {
  var d = R(-900, -300, 3000, 700, "#e3f2fb") + C(1090, 46, 24, "#fbe08a") + P("M-900 150 H0 Q160 88 330 140 T660 130 T980 128 T1200 150 H2100 V400 H-900Z", "#cfe6d2") + P("M880 190 Q980 176 1200 186 H2100 V400 H880Z", "#8cc4e6"), g = "#cfd6dc";
  function col(i, c) { return e[i] === 0 ? g : (e[i] == 1 ? teinte(c, 0.45) : c); }
  function ferme(x, y, w, i) { return e[i] === 0 ? P("M" + x + " " + y + " l" + w + " " + (w * 0.62) + " M" + (x + w) + " " + y + " l" + (-w) + " " + (w * 0.62), "", "#8a7257", 5) : ""; }
  function fanion(x, y, c, i) { return e[i] == 3 ? P("M" + x + " " + y + " v-26", "", "#6d8597", 3) + P("M" + x + " " + (y - 26) + " l20 6 l-20 8Z", c) : ""; }
  function arbre(x, y, k, c) { return R(x - 3, y - 14 * k, 6, 14 * k, "#8a6a48") + C(x, y - 26 * k, 15 * k, c); }
  var i, k, s = "";
  /* parcs nationaux : montagnes */
  s += P("M900 176 L960 84 L1000 136 L1040 72 L1110 176Z", col(7, "#7da2b8")) + (e[7] >= 2 ? P("M960 84 L945 107 L957 112 L966 104 L975 104Z M1040 72 L1024 98 L1038 103 L1049 95 L1057 98Z", "#ffffff") : "");
  for (i = 0; i < [1, 3, 5, 8][e[7]]; i++) { k = 894 + i * 29; s += P("M" + k + " 180 l12 -34 l12 34Z", e[7] == 1 ? "#a9b98a" : "#3f8f6b"); }
  /* autoroute */
  s += P("M-900 196 H870", "", e[5] === 0 ? "#b9b4ac" : "#8d9aa6", 17) + (e[5] > 0 ? P("M-900 196 H860", "", "#ffffff", 2.4).replace("/>", " stroke-dasharray='16 14'/>") : "") + (e[5] < 2 ? [120, 340, 600, 760].slice(0, e[5] ? 2 : 4).map(function (x) { return "<ellipse cx='" + x + "' cy='197' rx='13' ry='5' fill='#5b534b'/>"; }).join("") : "") + (e[5] == 3 ? R(420, 180, 40, 13, "#e9705f", 4) + R(700, 180, 30, 13, "#f2b632", 4) : "");
  /* château d'eau et bacs */
  s += P("M58 176 L66 120 M102 176 L94 120 M62 148 H98", "", "#8fa3b2", 5) + R(48, 78, 64, 46, col(0, "#54a8d8"), 14) + P("M44 80 L80 56 L116 80Z", col(0, "#3f7fc4")) + ferme(60, 88, 40, 0) + fanion(80, 57, "#54a8d8", 0) + (e[0] < 2 ? C(124, 172, 7, "#6b5d4b") + C(136, 174, 6, "#83745f") + C(130, 164, 6, "#6b5d4b") : R(122, 158, 13, 20, "#3f7fc4", 2) + R(138, 158, 13, 20, "#4ca35c", 2));
  /* caserne */
  s += R(172, 108, 92, 70, col(1, "#e14b43"), 3) + R(242, 72, 22, 106, col(1, "#c93d36"), 2) + R(182, 134, 24, 44, "#fff", 2) + R(212, 134, 24, 44, "#fff", 2) + ferme(180, 136, 58, 1) + fanion(253, 72, "#f2b632", 1) + (e[1] == 1 ? P("M184 176 l9 -7 l8 6 l9 -8", "", "#5b534b", 3) : "");
  /* bibliothèque et parc */
  s += R(300, 116, 96, 62, col(2, "#f1ddb8"), 2) + P("M292 118 L348 86 L404 118Z", col(2, "#8a5bb0")) + [312, 334, 356, 378].map(function (x) { return R(x, 122, 8, 56, "#ffffffaa"); }).join("") + ferme(318, 126, 58, 2) + fanion(348, 87, "#8a5bb0", 2);
  for (i = 0; i < [0, 1, 2, 4][e[2]]; i++) { s += arbre(418 + i * 21, 178, 0.9, "#4ca35c"); }
  /* école */
  s += R(516, 106, 112, 72, col(3, "#e9a35c"), 2) + P("M508 108 L572 72 L636 108Z", col(3, "#b9503f")) + R(562, 146, 20, 32, "#5a3820", 2) + [526, 594].map(function (x) { return R(x, 120, 24, 22, e[3] ? "#d6effb" : "#9aa6b0", 2); }).join("") + C(572, 96, 8, "#ffffff") + ferme(530, 112, 78, 3) + fanion(572, 73, "#3f8f6b", 3) + (e[3] == 3 ? R(632, 128, 44, 50, "#f2c06a", 2) + R(642, 138, 24, 16, "#d6effb") : "");
  /* hôpital */
  s += R(704, 74, 100, 104, col(4, "#ffffff"), 3) + R(704, 74, 100, 10, col(4, "#3f7fc4"), 3) + (e[4] ? R(748, 90, 12, 34, "#e14b43") + R(737, 101, 34, 12, "#e14b43") : "") + [714, 780].map(function (x) { return R(x, 92, 14, 14, "#bfe3f5") + R(x, 114, 14, 14, "#bfe3f5") + R(x, 136, 14, 14, "#bfe3f5"); }).join("") + R(744, 148, 20, 30, "#7fb2d6", 2) + ferme(716, 100, 76, 4) + fanion(754, 74, "#e14b43", 4) + (e[4] == 3 ? R(808, 118, 36, 60, "#eaf4fa", 2) + R(816, 128, 20, 12, "#bfe3f5") : "");
  /* garde côtière */
  s += P("M930 212 H1060 L1042 236 H948Z", col(6, "#d9503f")) + R(962, 192, 56, 20, col(6, "#ffffff"), 2) + R(976, 176, 24, 16, col(6, "#ffffff"), 2) + ferme(970, 190, 40, 6) + fanion(988, 176, "#d9503f", 6) + (e[6] >= 2 ? P("M900 242 q14 -6 28 0 t28 0 t28 0 t28 0 t28 0 t28 0", "", "#ffffff", 3) : "");
  /* maisons et aide */
  for (i = 0; i < 5; i++) { k = 60 + i * 168; s += R(k, 216, 40, 30, i < [0, 2, 4, 5][e[8]] ? ["#f6cf74", "#f0a9b6", "#a9d6c4", "#b7c9ec", "#f3b48c"][i] : g, 2) + P("M" + (k - 6) + " 218 L" + (k + 20) + " 200 L" + (k + 46) + " 218Z", i < [0, 2, 4, 5][e[8]] ? "#a5523f" : "#a9b3bb") + R(k + 15, 230, 10, 16, "#5b4636") + (i < [0, 2, 4, 5][e[8]] ? P("M" + (k + 60) + " 232 c-8 -6 -7 -13 -2 -13 c2 0 2 1 2 2 c0 -1 1 -2 3 -2 c5 0 5 7 -3 13Z", "#e14b63") : ""); }
  return "<svg viewBox='0 28 1200 226' role='img' aria-label='La ville et ses services' preserveAspectRatio='xMidYMax meet'>" + d + s + "</svg>";
}

/* ---------- LA CAISSE DU DÉPANNEUR : reconnaître, payer, rendre la monnaie ---------- */
var CA = null;
var CA_PETIT = [["une pomme", "pomme"], ["une banane", "banane"], ["un biscuit", "biscuit"], ["une carotte", "carotte"], ["un ballon", "ballon"]];
var CA_ART = [["des muffins", "muffin"], ["du jus", "jus"], ["des biscuits", "biscuit"], ["des croustilles", "chips"], ["du yogourt", "yogourt"], ["du pain", "pain"], ["du lait", "lait"], ["des ballons", "ballon"], ["des crayons", "crayons"], ["un livre", "livre"], ["une plante", "plante"], ["du fromage", "fromage"]];
var CA_GROS = [["un vélo", "velo"], ["une guitare", "guitare"], ["des souliers", "souliers"], ["une console", "console"], ["des coussins", "coussin"], ["un parapluie", "parapluie"]];
var CA_CLIENTS = ["odette", "karim", "lena", "gaston", "zoe", "samuel", "amina", "victor", "wen"];
ACT.push({ id: "caisse", nom: "La caisse du dépanneur", court: "Reconnaître l'argent, payer et rendre la monnaie", an: [1, 2, 3, 4], coul: "#e9705f", lancer: function (z, an) { CA = { z: z, an: an, sorte: "sous", n: 0, q: melanger(CA_CLIENTS), bons: 0 }; caClient(); } });
var CA_TIROIR = { sous: [5, 10, 25, 50, 100, 200], dollars: [100, 200, 500, 1000, 2000, 5000, 10000], tout: [5, 10, 25, 100, 200, 500, 1000, 2000, 5000] };
var CA_NOMS = { 5: "la pièce de 5" + NB + "¢", 10: "la pièce de 10" + NB + "¢", 25: "la pièce de 25" + NB + "¢", 50: "la pièce de 50" + NB + "¢", 100: "la pièce de 1" + NB + "$", 200: "la pièce de 2" + NB + "$", 500: "le billet de 5" + NB + "$", 1000: "le billet de 10" + NB + "$", 2000: "le billet de 20" + NB + "$", 5000: "le billet de 50" + NB + "$" };
function caClient() {
  var a, k, l, p, b, art = choisir(CA.an == 4 ? CA_ART : (CA.sorte == "sous" ? CA_PETIT : (CA.an == 2 ? CA_GROS : CA_ART)));
  CA.qui = CA.q[CA.n % CA.q.length]; CA.main = []; CA.fini = false; CA.msg = ""; CA.hum = 1; CA.facons = []; CA.pav = ""; CA.et = 0; CA.est = null; CA.art = [art]; CA.aide = false;
  if (CA.an == 1) {
    k = ["nom", "payer", "plus", "payer"][CA.n % 4]; l = CA.sorte == "sous" ? [5, 10, 25, 50] : [100, 200, 500, 1000, 2000, 5000]; CA.mode = k;
    if (k == "nom") { CA.cible = choisir(l); CA.offre = melanger(l).slice(0, 4); if (CA.offre.indexOf(CA.cible) < 0) { CA.offre[0] = CA.cible; } CA.offre = melanger(CA.offre); }
    if (k == "plus") { CA.offre = melanger(l).slice(0, 2); CA.cible = Math.max(CA.offre[0], CA.offre[1]); }
    if (k == "payer") { CA.prix = CA.sorte == "sous" ? hasard(2, 10) * 5 : hasard(3, 50) * 100; }
  } else if (CA.an == 2) { CA.mode = "facons"; CA.prix = CA.sorte == "sous" ? hasard(6, 40) * 5 : hasard(12, 200) * 100; }
  else if (CA.an == 3) { CA.mode = "rendre"; if (CA.sorte == "sous") { p = hasard(3, 19) * 5; b = p < 50 && Math.random() < 0.5 ? 100 : (Math.random() < 0.5 ? 100 : 200); } else { p = Math.random() < 0.5 ? hasard(3, 46) * 100 : hasard(15, 190) * 10; b = [500, 1000, 2000, 5000].filter(function (x) { return x > p; })[0]; } CA.prix = p; CA.billet = b; }
  else { CA.mode = "total"; l = melanger(CA_ART).slice(0, hasard(3, 4)); CA.art = l; CA.prixs = l.map(function () { return hasard(2, 14) * 100; }); CA.prix = somme(CA.prixs); CA.billet = [2000, 5000, 10000].filter(function (x) { return x > CA.prix; })[0] || 10000; }
  caMaj();
}
/* 1re et 2e année, pièces en cents : tout reste en cents (125 ¢), comme au programme (F1.1) */
function caSous(c) { return CA.an <= 2 && CA.sorte == "sous" ? c + NB + "¢" : sous(c); }
function caTas() { return somme(CA.main); }
function caListe() { return CA.main.slice().sort(function (a, b) { return b - a; }); }
function caDit() {
  var a = CA.art[0][0];
  if (CA.mode == "nom") { return "Peux-tu me montrer " + CA_NOMS[CA.cible] + "?"; }
  if (CA.mode == "plus") { return "Lequel des deux vaut le plus?"; }
  if (CA.mode == "payer") { return "Je voudrais " + a + ". Ça coûte " + caSous(CA.prix) + ". Aide-moi à payer juste."; }
  if (CA.mode == "facons") { return "Voici " + a + " à " + caSous(CA.prix) + ". Trouve trois façons différentes de payer juste."; }
  if (CA.mode == "rendre") { return "Je prends " + a + " à " + caSous(CA.prix) + ". Voici " + caSous(CA.billet) + "."; }
  return CA.et === 0 ? "Combien pour le tout?" : "Voici " + argent(CA.billet) + ". Combien me rends-tu?";
}
function caTirer(v) {
  if (CA.fini) { return; }
  if (CA.mode == "nom" || CA.mode == "plus") { if (v == CA.cible) { caBravo(CA.mode == "plus" ? caSous(v) + ", c'est plus que " + caSous(Math.min(CA.offre[0], CA.offre[1])) + "." : "Oui, c'est " + CA_NOMS[v] + "."); } else { CA.hum = 0; CA.msg = (v >= 500 ? "Celui-ci, c'est " : "Celle-ci, c'est ") + CA_NOMS[v] + (CA.mode == "plus" ? ". L'autre vaut davantage." : "."); bruit("non"); caMaj(); } return; }
  if (CA.main.length >= 24) { dire("Le comptoir est plein. Utilise de plus grosses valeurs."); return; }
  CA.main.push(v); CA.msg = ""; CA.hum = 1; bruit("sou"); caMaj();
}
function caBravo(t) { CA.fini = true; CA.hum = 2; CA.msg = t; CA.bons += 1; if (CA.bons >= 3) { jouee("caisse"); } bruit("bon"); caMaj(); }
function caVerifier() {
  var s = caTas(), but = CA.mode == "rendre" || CA.mode == "total" ? CA.billet - CA.prix : CA.prix, cle;
  if (s != but) { CA.hum = 0; bruit("non"); CA.msg = s < but ? "Il en manque encore." : "C'est un peu trop."; CA.aide = true; caMaj(); return; }
  if (CA.mode == "facons") {
    cle = caListe().join(",");
    if (CA.facons.indexOf(cle) >= 0) { CA.msg = "Tu as déjà trouvé cette façon. Change une pièce ou un billet."; CA.hum = 0; bruit("non"); caMaj(); return; }
    CA.facons.push(cle); CA.main = []; if (CA.facons.length >= 3) { caBravo("Trois façons, et toujours " + caSous(CA.prix) + "!"); return; } CA.hum = 2; CA.msg = "Une autre façon?"; bruit("sou"); caMaj(); return;
  }
  caBravo(CA.mode == "payer" ? "Le compte est juste. Merci!" : caSous(CA.prix) + " + " + caSous(but) + " = " + caSous(CA.billet) + ". Merci!");
}
function caMaj() {
  var g = [], but = CA.billet - CA.prix, s = caTas(), rend = CA.mode == "rendre" || (CA.mode == "total" && CA.et == 1), tir, choix = [];
  if (CA.an < 4) { choix = [bt(CA.an == 3 ? "Avec des cents" : "Pièces en cents", "", function () { CA.sorte = "sous"; caClient(); }, { "aria-pressed": CA.sorte == "sous" ? "true" : "false" }), bt(CA.an == 3 ? "Dollars et cents" : "Dollars", "", function () { CA.sorte = "dollars"; caClient(); }, { "aria-pressed": CA.sorte == "sous" ? "false" : "true" })]; }
  g.push(h("div.bulleC", [h("p", caDit()), CA.msg ? h("p.reponse" + (CA.hum == 2 ? ".juste" : ".indice"), CA.msg) : null]));
  if (CA.mode == "nom" || CA.mode == "plus") { g.push(h("div.plateau.grands", CA.offre.map(function (v) { return pieceB(v, function () { caTirer(v); }, CA.fini && v == CA.cible ? "trouve" : ""); }))); }
  else if (CA.mode == "total" && CA.et === 0) {
    g.push(h("div.totalC", [h("div.pav", [h("output.ecran", CA.pav ? CA.pav + NB + "$" : "?"), pave(function (t) {
      if (t == "←") { CA.pav = CA.pav.slice(0, -1); } else if (t == "OK") { if (Number(CA.pav) * 100 == CA.prix) { CA.et = 1; CA.msg = CA.prixs.map(function (x) { return x / 100; }).join(" + ") + " = " + CA.prix / 100 + ". C'est bien ça."; CA.hum = 2; bruit("bon"); } else { CA.hum = 0; CA.msg = "Regroupe d'abord deux prix faciles, puis ajoute les autres."; bruit("non"); } } else if (CA.pav.length < 3) { CA.pav += t; bruit("pas"); } caMaj(); })])]));
  } else {
    if (rend && CA.an == 3 && CA.est === null) {
      g.push(h("div.estimC", [h("p", "D'abord, estime : environ combien vas-tu rendre?"), h("div.choix", caEstimes(but).map(function (v) { return bt("Environ " + caSous(v), "", function () { CA.est = v; CA.msg = ""; bruit("pas"); caMaj(); }); }))]));
    } else {
      g.push(h("div.plateau", [h("div.tas", CA.main.length ? CA.main.map(function (v, i) { return h("button.rends", { on: function () { if (!CA.fini) { CA.main.splice(i, 1); bruit("pas"); caMaj(); } }, "aria-label": "Retirer " + NOMARG[v] }, pieceS(v)); }) : h("p.mini", rend ? "Prends dans le tiroir la monnaie à rendre." : "Prends l'argent dans le tiroir.")),
        rend ? caMonte(s) : h("output.somme", s ? caSous(s) : " ")]));
      if (CA.facons.length) { g.push(h("div.facons", CA.facons.map(function (f) { return h("div", f.split(",").map(function (v) { return pieceS(Number(v), "pte"); })); }))); }
    }
  }
  tir = CA.mode == "nom" || CA.mode == "plus" || (CA.mode == "total" && CA.et === 0) ? null : h("div.tiroir", { "aria-label": "Le tiroir-caisse" }, (CA.an == 4 ? [100, 200, 500, 1000, 2000, 5000] : (CA.an == 3 ? (CA.sorte == "sous" ? [5, 10, 25, 100] : CA_TIROIR.tout.slice(0, 8)) : (CA.sorte == "sous" ? (CA.an == 1 ? [5, 10, 25, 50] : [5, 10, 25, 50, 100, 200]) : CA_TIROIR.dollars.slice(0, CA.an == 1 ? 6 : 7)))).map(function (v) { return pieceB(v, function () { caTirer(v); }); }));
  rendre(CA.z, [h("div.depan", [h("div.client", [des(gens(CA.qui, CA.hum), "buste"), h("div.achats", CA.art.map(function (a, i) { return CA.mode == "nom" || CA.mode == "plus" ? null : h("div", [des(obj(a[1]), "ico"), h("b.etiq", CA.prixs && CA.mode == "total" ? argent(CA.prixs[i]) : caSous(CA.prix))]); })), rend ? h("div.donne", [h("span", "Il te donne".replace("Il", GENS[CA.qui].n)), pieceS(CA.billet)]) : null]), h("div.zoneC", g)]), tir,
    h("div.actions", [h("div.seg", choix), tir && !CA.fini && CA.main.length ? bt("Vider le comptoir", "", function () { CA.main = []; CA.msg = ""; caMaj(); }) : null, CA.fini ? bt("Client suivant", "gros", function () { CA.n += 1; caClient(); }) : (tir && !(rend && CA.an == 3 && CA.est === null) ? bt(CA.mode == "facons" ? "Garder cette façon" : "Donner", "gros", caVerifier, { disabled: !CA.main.length }) : bt("Passer ce client", "", function () { CA.n += 1; caClient(); }))])]);
}
/* rendre la monnaie en montant à partir du prix */
function caMonte(s) { return h("div.monte", [h("span", ["Prix ", h("b", caSous(CA.prix))]), h("i", "+"), h("span", ["Monnaie ", h("b", s ? caSous(s) : "…")]), CA.fini || CA.aide ? h("i", "=") : null, CA.fini || CA.aide ? h("span", h("b", caSous(CA.prix + s))) : null]); }
function caEstimes(b) { var g = b <= 100 ? [10, 30] : (b <= 300 ? [50, 100] : (b <= 1000 ? [100, 300] : [500, 1000])), p = g[0], k = g[1], r = Math.max(p, Math.round(b / p) * p); return [r, r + k, r > k ? r - k : r + 2 * k].sort(function (x, y) { return x - y; }); }

/* ---------- LA BOULE DE NEIGE : épargner ou emprunter ---------- */
var BN = null;
var BN_CAS = [
  { t: "La console de jeux", o: "console", p: 40000, d: "Elle fait envie tout de suite.", g: 0, joie: "Rosalie joue dès aujourd'hui." },
  { t: "La souffleuse à neige", o: "souffleuse", p: 60000, d: "Avec elle, on peut déneiger les entrées des voisins et gagner 50 $ par mois.", g: 5000, joie: "Rosalie déneige les entrées dès cette semaine." },
  { t: "Le voyage à la plage", o: "plage", p: 80000, d: "Les amis partent bientôt.", g: 0, joie: "Rosalie part avec ses amis." }
];
ACT.push({ id: "boule", nom: "La boule de neige", court: "Épargner d'abord ou acheter à crédit", an: [5, 6], coul: "#3f7fc4", lancer: function (z, an) { BN = { z: z, an: an, ph: "cas", taux: 2, hist: [] }; bnMaj(); } });
function bnPartir(c) { BN.c = c; BN.ph = "jeu"; BN.m = 0; BN.dette = c.p; BN.paye = 4000; BN.epar = 0; BN.int = 0; BN.verse = 0; BN.lig = [[c.p, 0]]; BN.fL = 0; BN.fR = 0; BN.gain = 0; BN.txt = c.joie + " Elle doit " + argent(c.p) + ". Ludovic, lui, commence à épargner."; bnMaj(); }
function bnMois() {
  var i, v, B = BN;
  if (B.fL && B.fR) { return; }
  B.m += 1; B.txt = "";
  if (!B.fR) {
    i = Math.round(B.dette * B.taux / 100); B.int += i; B.dette += i; B.di = i; v = Math.min(B.paye, B.dette); B.dette -= v; B.verse += v; B.gain += B.c.g;
    B.txt = "Intérêts : + " + argent(i, true) + ". Paiement : − " + argent(v, true) + ". " + (v > i ? "La boule fond." : (v == i ? "La boule ne bouge pas : le paiement couvre seulement les intérêts." : "La boule grossit!"));
    if (B.dette <= 0) { B.fR = B.m; B.txt = "Rosalie a fini de payer, au mois " + B.m + "."; }
  }
  if (!B.fL) { B.epar += B.paye; if (B.epar >= B.c.p) { B.fL = B.m; B.txt += " Ludovic a assez d'argent et achète sans dette."; } }
  B.lig.push([Math.max(0, B.dette), B.fL && B.m >= B.fL ? B.c.p : B.epar]);
  if (B.fL && B.fR) { bruit("bon"); jouee("boule"); B.hist.push({ t: B.c.t, x: B.taux, m: B.fR, i: B.int, p: B.verse, g: B.gain }); } else { bruit("pas"); }
}
function bnMaj() {
  var B = BN, c = B.c, r, fini;
  if (B.ph == "cas") { rendre(B.z, [h("p.consigne", "Rosalie et Ludovic veulent la même chose. Rosalie achète à crédit, Ludovic épargne d'abord."), h("div.trois.grandit", BN_CAS.map(function (x) { return h("button.porte", { on: function () { bnPartir(x); } }, [des(obj(x.o), "seul"), h("b", x.t), h("em", argent(x.p)), h("span", x.d)]); }))]); return; }
  fini = B.fL && B.fR; r = 16 + 74 * Math.sqrt(Math.max(0, B.dette) / Math.max(c.p, B.dette, 1)) * Math.min(1.25, Math.sqrt(Math.max(c.p, B.dette) / c.p));
  rendre(B.z, [h("p.consigne", [c.t + ", " + argent(c.p) + " ", h("b", "Mois " + B.m)]),
    h("div.pente.grandit", [h("div.scene2", { html: bnScene(r) }), h("div.graphe", { html: bnGraphe() })]),
    h("div.boulebas", [h("div.reglages", [h("div", [h("span", "Montant mis de côté chaque mois, par chacun"), h("div.seg", [500, 1000, 2000, 4000, 8000, 12000].map(function (v) { return bt(argent(v), "", function () { B.paye = v; bruit("pas"); bnMaj(); }, { "aria-pressed": B.paye == v ? "true" : "false", disabled: !!fini }); }))]),
      h("div", [h("span", "Taux d'intérêt par mois (" + B.taux + " $ par tranche de 100 $" + (B.an == 6 ? ", " + nombre(B.taux * 12) + " % par année" : "") + ")"), h("div.seg", [1, 2, 3].map(function (v) { return bt(v + NB + "%", "", function () { B.taux = v; bnMaj(); }, { "aria-pressed": B.taux == v ? "true" : "false", disabled: B.m > 0 }); }))])]),
      h("div.recit", [h("p", B.txt), fini ? bnFin() : null])]),
    h("div.actions", [bt("Un autre achat", "", function () { B.ph = "cas"; bnMaj(); }), B.m ? bt("Recommencer", "", function () { bnPartir(c); }) : null, fini ? bt("On en parle", "gros", ouvrirParle) : bt("Six mois", "", function () { var i; for (i = 0; i < 6 && B.m < 240; i++) { bnMois(); } bnMaj(); }, { disabled: B.m >= 240 }), fini ? null : bt("Mois suivant", "gros", function () { bnMois(); bnMaj(); }, { disabled: B.m >= 240 })])]);
}
function bnFin() { var B = BN, d = B.fL - B.fR; return h("p.grand", "Rosalie a payé " + argent(B.verse, true) + ", dont " + argent(B.int, true) + " en intérêts. Ludovic a payé " + argent(B.c.p) + ", mais il a attendu " + plur(B.fL, "mois", "mois") + "." + (B.c.g ? " Pendant ces " + B.fR + " mois, la souffleuse a rapporté " + argent(B.gain) + " à Rosalie." : "")); }
function bnScene(r) {
  r = Math.min(r, 100); var B = BN, x = 214 + r * 0.92, f = B.fR, y = 226 - r * 0.92, max = B.c.p, e = Math.min(1, B.epar / max), d;
  d = R(-600, -500, 1900, 1200, "#e6f3fb") + P("M-600 214 H0 Q170 150 330 226 T640 206 H1300 V900 H-600Z", "#ffffff") + P("M-600 214 H0 Q170 150 330 226 T640 206 H1300", "", "#c9deeb", 4);
  [[40, 176, 1], [92, 164, 0.8], [600, 200, 1.1]].forEach(function (a) { d += P("M" + (a[0] - 20 * a[2]) + " " + a[1] + " L" + a[0] + " " + (a[1] - 52 * a[2]) + " L" + (a[0] + 20 * a[2]) + " " + a[1] + "Z", "#4f9d86"); });
  d += "<svg x='132' y='96' width='88' height='98' viewBox='0 0 120 134'>" + gens("rosalie", f ? 2 : (r > 88 ? -1 : (r > 50 ? 0 : 1))).replace(/<svg[^>]*>/, "") + "";
  if (!f) { d += C(x, y, r, "#f7fbfe") + "<circle cx='" + x + "' cy='" + y + "' r='" + r + "' fill='none' stroke='#a9cbe0' stroke-width='4'/>" + P("M" + (x - r * 0.6) + " " + (y + r * 0.3) + " A" + r * 0.7 + " " + r * 0.7 + " 0 0 0 " + (x + r * 0.4) + " " + (y + r * 0.6), "", "#c9deeb", 4) + T(x, y + 3, argent(B.dette, true), Math.max(15, Math.min(23, r / 3)), "#c0392f") + (r > 40 ? T(x, y + 24, "à rembourser", 12, "#5d7587") : ""); } else { d += T(286, 190, "Dette réglée!", 22, "#2f8f6b"); }
  d += "<svg x='420' y='104' width='88' height='98' viewBox='0 0 120 134'>" + gens("ludovic", B.fL ? 2 : 1).replace(/<svg[^>]*>/, "");
  d += "<rect x='530' y='100' width='56' height='100' rx='12' fill='#ffffff' stroke='#a9c3d4' stroke-width='3'/>" + (e > 0 ? "<rect x='534' y='" + (196 - 92 * e) + "' width='48' height='" + 92 * e + "' rx='8' fill='#f2b632'/>" : "") + T(558, 92, argent(Math.min(B.epar, max)), 17, "#7a5a08");
  d += "<svg x='153' y='26' width='46' height='46' viewBox='0 0 64 64'>" + OBJ[B.c.o] + "</svg>";
  if (B.fL) { d += "<svg x='441' y='32' width='46' height='46' viewBox='0 0 64 64'>" + OBJ[B.c.o] + "</svg>"; }
  return svg("0 0 640 280", d + T(176, 90, "Rosalie", 16, ENCRE) + T(464, 98, "Ludovic", 16, ENCRE)).replace("aria-hidden='true'", "role='img' aria-label='Rosalie pousse une dette de " + argent(B.dette) + ". Ludovic a épargné " + argent(B.epar) + ".'");
}
function bnGraphe() {
  var B = BN, n = Math.max(12, B.m), mx = Math.max.apply(null, B.lig.map(function (l) { return Math.max(l[0], l[1]); }).concat([B.c.p])) * 1.02, pg = [10000, 20000, 25000, 50000, 100000, 200000, 500000, 1000000, 5000000, 10000000].filter(function (q) { return mx / q <= 5; })[0] || mx / 4, w = 380, ht = 280, d = "", i;
  function X(i) { return 52 + i / n * (w - 78); } function Y(v) { return ht - 42 - v / mx * (ht - 76); }
  for (i = 0; i * pg <= mx; i++) { d += P("M52 " + Y(pg * i) + " H" + (w - 18), "", "#dbe6ee", 1.5) + T(26, Y(pg * i) + 4, milliers(Math.round(pg * i / 100)) + "$", 12, "#5d7587"); }
  for (i = 0; i <= n; i += Math.ceil(n / 6)) { d += T(X(i), ht - 22, String(i), 12, "#5d7587"); }
  d += T(w / 2 + 14, ht - 5, "mois", 12, "#5d7587");
  function ligne(k, c) { return P(B.lig.map(function (l, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(l[k]).toFixed(1); }).join(" "), "", c, 4) + C(X(B.m), Y(B.lig[B.m][k]), 6, c); }
  return svg("0 0 " + w + " " + ht, d + ligne(1, "#d99a14") + ligne(0, "#c0392f") + T(120, 18, "Dette de Rosalie", 13, "#c0392f") + T(280, 18, "Épargne de Ludovic", 13, "#93690a"));
}

/* ---------- PAR OÙ PASSE L'ARGENT? : modes de paiement et de transfert ---------- */
var PA = null;
/* mode : nom, dessin, rapidité 1-3, frais, trace, risque, avantage, désavantage */
var PA_MODES = {
  comptant: { n: "Argent comptant", o: "coeur", par: "de main à main", v: 3, f: "Aucuns", tr: 0, a: "Simple et accepté presque partout en personne.", d: "Si on le perd, on ne peut pas le récupérer. Il ne laisse pas de preuve sans reçu.", c: "#2f8f6b" },
  debit: { n: "Carte de débit", o: "carte", par: "l'institution financière", v: 3, f: "Parfois, selon le compte", tr: 1, a: "L'argent sort tout de suite du compte : on dépense ce qu'on a.", d: "Il faut protéger son numéro secret et surveiller son solde.", c: "#3f7fc4" },
  credit: { n: "Carte de crédit", o: "carte", par: "la compagnie de crédit", v: 3, f: "Des intérêts si on ne paie pas tout à temps", tr: 1, a: "Pratique en ligne, avec une certaine protection en cas de fraude.", d: "C'est un emprunt. La dette grossit si on ne la rembourse pas au complet.", c: "#8a5bb0" },
  virement: { n: "Virement électronique", o: "tel", par: "les deux institutions financières", v: 3, f: "Parfois, selon le compte", tr: 1, a: "Rapide, avec un courriel ou un numéro de téléphone.", d: "Une fois déposé, il ne s'annule plus. Il faut vérifier l'adresse.", c: "#35a9a5" },
  depot: { n: "Dépôt direct", o: "banque", par: "les deux institutions financières", v: 3, f: "Aucuns pour la personne qui reçoit", tr: 1, a: "L'argent arrive tout seul à la date prévue.", d: "Il faut donner les renseignements de son compte à un organisme de confiance.", c: "#5f86a8" },
  facture: { n: "Paiement de facture en ligne", o: "tel", par: "l'institution financière", v: 2, f: "Habituellement aucuns", tr: 1, a: "Se fait de la maison et peut être programmé à l'avance.", d: "Peut prendre quelques jours : il ne faut pas attendre à la dernière minute.", c: "#c2558f" },
  cheque: { n: "Chèque", o: "cheque", par: "les deux institutions financières", v: 1, f: "Le prix des chèques", tr: 1, a: "Peut être remis en main propre ou posté, avec une preuve écrite.", d: "Lent. S'il n'y a pas assez d'argent dans le compte, il est refusé avec des frais.", c: "#b9803a" },
  mandat: { n: "Transfert international", o: "avion", par: "une entreprise de transfert", v: 2, f: "Frais d'envoi et de change", tr: 1, a: "Rejoint des personnes dans d'autres pays, même sans compte pareil.", d: "Les frais varient beaucoup d'une entreprise à l'autre : il faut comparer.", c: "#e9705f" },
  cadeau: { n: "Carte-cadeau", o: "carte", par: "le magasin", v: 3, f: "Aucuns", tr: 0, a: "On ne peut pas dépenser plus que ce qu'il y a dessus.", d: "Bonne seulement à certains endroits. Perdue, elle est comme de l'argent comptant.", c: "#e0a021" }
};
/* situation : texte, de, vers, années, réponses { mode: [0 non, 1 oui mais, 2 oui, raison] } */
var PA_SIT = [
  { t: "Acheter deux muffins à la vente de l'école, 3 $.", a: ["lena", "Léna"], b: ["o:muffin", "La vente de muffins"], y: [4, 5, 6], r: { comptant: [2, "C'est rapide, et la table n'a besoin d'aucun appareil."], debit: [1, "Seulement si la table a un terminal."], credit: [1, "Seulement avec un terminal, et c'est un emprunt pour un muffin."], cheque: [0, "Personne n'écrit un chèque de 3 $ pour un muffin : trop long à encaisser."], virement: [1, "Possible, mais il faut l'adresse de la classe et beaucoup d'étapes pour 3 $."], cadeau: [0, "Une carte-cadeau ne sert qu'au magasin qui l'a vendue."] } },
  { t: "Commander un livre sur le site d'une librairie, 24 $.", a: ["karim", "Karim"], b: ["o:livre", "La librairie en ligne"], y: [4, 5, 6], r: { comptant: [0, "On ne glisse pas un billet dans un écran, et on ne poste pas d'argent comptant."], debit: [1, "Certains sites acceptent la carte de débit, d'autres non."], credit: [2, "Accepté presque partout en ligne. Il faut rembourser à temps."], cadeau: [2, "Parfait si la carte vient de cette librairie."], virement: [1, "Peu de magasins en ligne l'acceptent."], cheque: [0, "Le site n'attend pas une lettre."] } },
  { t: "Faire l'épicerie de la semaine, 118 $.", a: ["gaston", "Gaston"], b: ["o:pain", "L'épicerie"], y: [4, 5, 6], r: { comptant: [2, "Ça fonctionne, et on voit l'argent diminuer. Il faut avoir la somme sur soi."], debit: [2, "Le montant sort du compte tout de suite."], credit: [2, "Ça fonctionne si on rembourse tout à la date prévue."], cadeau: [1, "Seulement une carte de cette épicerie, et avec assez d'argent dessus."], cheque: [1, "Peu d'épiceries les acceptent encore."], virement: [0, "La caisse n'est pas organisée pour en recevoir."] } },
  { t: "Rembourser 12 $ à une amie qui habite dans une autre ville.", a: ["zoe", "Zoé"], b: ["amina", "Amina"], y: [5, 6], r: { comptant: [1, "Il faut attendre de se revoir. Poster des billets est risqué."], virement: [2, "Rapide, avec son courriel ou son numéro de téléphone."], cheque: [1, "Ça marche, mais il faut un timbre et de la patience."], credit: [0, "Une personne n'a pas de terminal de paiement."], depot: [1, "Possible, mais elle devrait donner les renseignements de son compte."], mandat: [1, "Possible, mais les frais seraient trop élevés pour 12 $."] } },
  { t: "Verser la paye de 40 employés toutes les deux semaines.", a: ["o:pain", "La boulangerie"], b: ["theo", "Les employés"], y: [5, 6], r: { comptant: [1, "Beaucoup d'argent à transporter et à compter, avec peu de preuves."], depot: [2, "Tout le monde est payé en même temps, à la date prévue."], cheque: [2, "Ça se fait encore. Il faut les imprimer et les encaisser un à un."], virement: [1, "Quarante virements à envoyer un par un. Pas très pratique."], credit: [0, "On ne paie pas un salaire avec une carte de crédit."], mandat: [0, "Des frais pour chaque employé, sans raison."] } },
  { t: "Payer la facture d'électricité, 96 $, d'ici cinq jours.", a: ["odette", "Odette"], b: ["o:frigo", "La compagnie d'électricité"], y: [5, 6], r: { facture: [2, "Fait de la maison, avec un numéro de confirmation."], cheque: [1, "Le courrier pourrait arriver en retard."], comptant: [1, "Seulement à certains comptoirs, en personne."], credit: [1, "Certaines compagnies l'acceptent, parfois avec des frais."], virement: [0, "La compagnie ne saurait pas à quel compte client l'associer."], cadeau: [0, "Une vraie compagnie ne demande jamais d'être payée en cartes-cadeaux. C'est un signe de fraude!"] } },
  { t: "Envoyer 100 $ à un grand-père qui vit dans un autre pays.", a: ["samuel", "Samuel"], b: ["gaston", "Le grand-père"], y: [5, 6], r: { mandat: [2, "C'est fait pour ça. On compare les frais avant d'envoyer."], virement: [1, "Il sert surtout entre comptes canadiens. Vers un autre pays, ce n'est pas toujours possible."], comptant: [0, "Une enveloppe pleine d'argent peut se perdre en route."], cheque: [1, "Très lent, et sa banque pourrait le refuser."], credit: [0, "Le grand-père n'a pas de terminal de paiement."], depot: [1, "Possible par sa banque, avec des frais et des délais."] } },
  { t: "Faire un don de 25 $ à un refuge pour animaux.", a: ["wen", "Wen"], b: ["o:coeur", "Le refuge"], y: [5, 6], r: { comptant: [2, "On demande un reçu pour garder une preuve."], credit: [2, "Facile sur le site du refuge."], virement: [2, "Beaucoup d'organismes ont une adresse pour les dons."], cheque: [2, "Le nom de l'organisme y est écrit, c'est une bonne preuve."], debit: [2, "Possible sur place, avec un terminal."], cadeau: [1, "Utile si le refuge achète dans ce magasin. On demande avant."] } },
  { t: "Vendre son vélo 80 $ à une personne qu'on ne connaît pas.", a: ["victor", "L'acheteur"], b: ["maika", "Maïka"], y: [6], r: { comptant: [2, "Elle a l'argent avant de remettre le vélo. Un adulte l'accompagne."], virement: [2, "Elle attend que l'argent soit déposé avant de remettre le vélo."], cheque: [1, "Risqué : il pourrait être refusé quelques jours plus tard."], credit: [0, "Maïka n'a pas de terminal."], cadeau: [0, "Impossible de vérifier ce qu'il y a dessus. Méfiance!"], depot: [0, "Elle ne donne pas les renseignements de son compte à un inconnu."] } },
  { t: "Une compagnie de téléphone écrit : « Payez 200 $ en cartes-cadeaux aujourd'hui, sinon on coupe votre ligne. »", a: ["odette", "Odette"], b: ["o:telephone", "Un message étrange"], y: [5, 6], fraude: 1, r: { cadeau: [0, "C'est une fraude! Aucune vraie compagnie ne demande ça."], virement: [0, "C'est une fraude. L'argent serait perdu."], credit: [0, "C'est une fraude. On ne donne jamais son numéro de carte."], rien: [2, "Bon réflexe : ne rien payer, en parler à un adulte de confiance et appeler la vraie compagnie."] } }
];
PA_MODES.rien = { n: "Ne rien envoyer", o: "stop", par: "", v: 0, f: "Aucuns", tr: 0, a: "On prend le temps de vérifier.", d: "Un message pressant fait peur, c'est voulu.", c: "#c0392f" };
ACT.push({ id: "passe", nom: "Par où passe l'argent?", court: "Choisir comment payer ou envoyer de l'argent", an: [4, 5, 6], coul: "#8a5bb0", lancer: function (z, an) { PA = { z: z, an: an, n: 0, l: melanger(PA_SIT.filter(function (s) { return s.y.indexOf(an) >= 0; })) }; paSit(); } });
function paSit() { PA.s = PA.l[PA.n % PA.l.length]; PA.m = null; PA.essais = []; PA.ordre = melanger(Object.keys(PA.s.r)); paMaj(); }
function paQui(q) { return q.indexOf("o:") == 0 ? "<svg x='15' y='18' width='90' height='90' viewBox='0 0 64 64'>" + (OBJ[q.substr(2)]) + "</svg>" : gens(q, 1).replace(/<svg[^>]*>/, "<svg x='0' y='0' width='120' height='134' viewBox='0 0 120 134'>"); }
function paIcone(o, c) {
  var d = { carte: R(6, 14, 52, 36, c, 6) + R(6, 22, 52, 8, "#ffffffaa") + R(12, 38, 18, 5, "#ffffffaa", 2), tel: R(18, 5, 28, 54, c, 6) + R(22, 12, 20, 36, "#ffffff", 2) + P("M26 30 H38 M33 25 L38 30 L33 35", "", c, 3), banque: P("M6 26 L32 9 L58 26Z", c) + [13, 28, 43].map(function (x) { return R(x, 29, 8, 20, c); }).join("") + R(7, 51, 50, 6, c), cheque: R(5, 15, 54, 34, "#ffffff", 3) + "<rect x='5' y='15' width='54' height='34' rx='3' fill='none' stroke='" + c + "' stroke-width='3.4'/>" + P("M12 26 H34 M12 33 H28 M38 41 q3 -7 6 0 t6 -2", "", c, 3), avion: P("M6 34 L58 12 L44 54 L32 40 L22 50 L24 36Z", c), stop: P("M22 6 H42 L58 22 V42 L42 58 H22 L6 42 V22Z", c) + R(16, 28, 32, 8, "#ffffff", 2) };
  return o == "coeur" ? sou(2000) : svg("0 0 64 64", d[o]);
}
function paMaj() {
  var s = PA.s, m = PA.m, M = m && PA_MODES[m], r = m && s.r[m], v, bons = Object.keys(s.r).filter(function (k) { return s.r[k][0] == 2; });
  v = r ? (s.fraude && m == "rien" ? "Exactement!" : ["Ça ne fonctionne pas ici.", "Ça peut fonctionner, mais…", "Ça fonctionne!"][r[0]]) : "";
  rendre(PA.z, [h("p.consigne", s.t), h("div.trajet", { html: paTrajet(s, m) }),
    r ? h("div.verdict.v" + r[0], [h("div", [h("h3", v), h("p", r[1])]), m == "rien" ? null : h("dl", [h("dt", "Rapidité"), h("dd", ["", "Plusieurs jours", "Un à quelques jours", "Tout de suite ou presque"][M.v]), h("dt", "Frais"), h("dd", M.f), h("dt", "Preuve"), h("dd", M.tr ? "Oui, une trace reste" : "Non, sauf avec un reçu")]), PA.an == 6 || m == "rien" ? h("div", [h("p", "Avantage : " + M.a), h("p", "Désavantage : " + M.d)]) : null]) : h("p.attente", "Quel chemin l'argent peut-il prendre? Plusieurs réponses peuvent être bonnes."),
    h("div.modes", PA.ordre.map(function (k) { var x = PA_MODES[k], e = PA.essais.indexOf(k) >= 0; return h("button.mode" + (e ? ".v" + s.r[k][0] : ""), { on: function () { PA.m = k; if (!e) { PA.essais.push(k); } bruit(s.r[k][0] == 2 ? "bon" : (s.r[k][0] ? "sou" : "non")); if (PA.essais.length == 3) { jouee("passe"); } paMaj(); }, "aria-pressed": m == k ? "true" : "false", st: "--c:" + x.c }, [des(paIcone(x.o, x.c), "ico" + (x.o == "coeur" ? ".large" : "")), h("b", x.n)]); })),
    h("div.actions", [h("p.mini", PA.essais.length ? PA.essais.filter(function (k) { return s.r[k][0] == 2; }).length + " bon" + (bons.length > 1 ? "s" : "") + " chemin" + (bons.length > 1 ? "s" : "") + " sur " + bons.length : ""), bt("On en parle", "", ouvrirParle), bt("Situation suivante", "gros", function () { PA.n += 1; paSit(); })])]);
}
function paTrajet(s, m) {
  var M = m && PA_MODES[m], r = m && s.r[m], c = M ? M.c : "#b9c7d3", d, ok = r && r[0] > 0, direct = M && M.par == "de main à main", via = M && !direct && m != "rien", chemin = direct || !via ? "M190 96 Q500 40 810 96" : "M190 96 C300 40 400 60 500 78 C600 96 700 40 810 96", fin;
  d = "<svg x='40' y='22' width='120' height='134'>" + paQui(s.a[0]) + "</svg><svg x='840' y='22' width='120' height='134'>" + paQui(s.b[0]) + "</svg>" + T(100, 176, s.a[1], 17, ENCRE) + T(900, 176, s.b[1], 17, ENCRE);
  if (m != "rien") { d += "<path d='" + chemin + "' fill='none' stroke='" + c + "' stroke-width='" + (m ? 7 : 4) + "' stroke-linecap='round'" + (r && r[0] == 2 ? "" : " stroke-dasharray='3 15'") + "/>"; }
  if (via) { d += R(420, 44, 160, 74, "#ffffff", 14) + "<rect x='420' y='44' width='160' height='74' rx='14' fill='none' stroke='" + c + "' stroke-width='4'/>" + "<svg x='476' y='48' width='46' height='40'>" + paIcone("banque", c).replace("<svg", "<svg width='46' height='40'") + "</svg>" + T(500, 107, M.par.replace("les deux institutions financières", "deux institutions").replace("l'institution financière", "une institution").replace("la compagnie de crédit", "compagnie de crédit").replace("une entreprise de transfert", "entreprise").replace("le magasin", "le magasin"), 14, ENCRE); }
  if (m && m != "rien") { fin = ok ? 1 : 0.42; d += "<g>" + C(0, 0, 19, "#f2c14b") + "<circle r='14' fill='none' stroke='#c98f17' stroke-width='2.5'/>" + T(0, 7, "$", 19, "#7a5a08") + (CALME ? "<animateMotion dur='0.01s' fill='freeze' path='" + chemin + "' keyPoints='" + fin + ";" + fin + "' keyTimes='0;1' calcMode='linear'/>" : "<animateMotion dur='" + [0, 3.4, 2.4, 1.3][M.v] + "s' fill='freeze' path='" + chemin + "' keyPoints='0;" + fin + "' keyTimes='0;1' calcMode='linear' begin='indefinite'/>") + "</g>"; if (!ok) { d += T(500, via ? 146 : 122, "L'argent ne se rend pas.", 17, "#c0392f"); } }
  if (m == "rien") { d += "<svg x='455' y='38' width='90' height='90'>" + paIcone("stop", "#c0392f") + "</svg>"; }
  setTimeout(function () { chaque(".trajet animateMotion[begin]", function (a) { try { a.beginElement(); } catch (e) { return; } }); }, 30);
  return "<svg viewBox='0 0 1000 184' role='img' aria-label='" + (s.a[1] + " envoie de l&#39;argent à " + s.b[1]).replace(/'/g, "&#39;") + "'>" + d + "</svg>";
}

/* ---------- LE CAP : un objectif, un plan, un compte et douze mois de navigation ---------- */
var CP = null;
var CP_BUTS = [
  { t: "Une planche à neige", k: "Objectif d'épargne", o: "neige", p: 52000 }, { t: "Un camp de musique", k: "Objectif d'épargne", o: "guitare", p: 58000 }, { t: "Gagner de quoi lancer un petit service de tonte de pelouse", k: "Objectif de revenu", o: "outil", p: 55000 }
];
var CP_PLAN = [
  ["date", "Écrire l'objectif avec un montant et une date", "On sait exactement où l'on va."], ["dabord", "Mettre l'argent de côté dès qu'il arrive", "On épargne avant de dépenser."], ["noter", "Noter ses dépenses chaque semaine", "On repère les petites fuites."],
  ["parler", "En parler à quelqu'un de confiance", "On est encouragé les jours difficiles."], ["plus", "Chercher une façon de gagner un peu plus", "On avance plus vite."], ["etapes", "Se donner de petites étapes à fêter", "On garde sa motivation."]
];
var CP_COMPTES = [
  { n: "Compte Rivière", tx: 0.5, fr: 0, ret: 0, d: "Aucuns frais. On retire son argent quand on veut." }, { n: "Compte Marée", tx: 3, fr: 300, ret: 0, d: "Le taux le plus élevé, avec des frais chaque mois." }, { n: "Compte Phare", tx: 2.4, fr: 0, ret: 500, d: "Aucuns frais mensuels, mais 5 $ à chaque retrait." }
];
/* événement : texte, dessin, facteur (aide ou obstacle), parade du plan, choix [texte, effet en cents, note] */
var CP_EV = [
  { t: "Un ami t'invite au parc d'attractions.", o: "billet", f: "Les tentations", s: -1, par: "date", pm: "Ton objectif est écrit et daté : tu y penses avant de répondre.", c: [["Y aller et tout dépenser", -6500, "Belle journée. Le cap s'éloigne un peu."], ["Y aller avec un petit budget", -3000, "Tu apportes ton dîner et tu t'amuses autant."], ["Proposer une journée gratuite à la plage", 0, "Ton ami trouve l'idée excellente."]] },
  { t: "Un jeu est en solde pour 24 heures.", o: "console", f: "La publicité pressante", s: -1, par: "etapes", pm: "Ta prochaine petite étape est toute proche : tu résistes mieux.", c: [["L'acheter", -4500, "Il rejoint les trois autres jeux pas encore finis."], ["Attendre 24 heures", 0, "Le lendemain, l'envie est passée."]] },
  { t: "Ton vélo a besoin d'une réparation.", o: "velo", f: "Les imprévus", s: -1, par: "noter", pm: "Tu avais noté tes dépenses : tu avais prévu un petit coussin de 20 $.", pg: 2000, c: [["Le faire réparer", -4000, "Il est comme neuf."], ["Le réparer avec un adulte", -1500, "Tu sais maintenant changer un câble de frein."]] },
  { t: "Ta tante t'offre de l'argent pour ta fête.", o: "cadeau", f: "L'aide de l'entourage", s: 1, c: [["Tout mettre dans le compte", 5000, "Le vent est avec toi."], ["En garder la moitié", 2500, "Un peu maintenant, un peu pour plus tard."]] },
  { t: "On te propose de garder un chien tout le mois.", o: "coeur", f: "Un revenu de plus", s: 1, par: "plus", pm: "Tu cherchais déjà du travail : tu as négocié 15 $ de plus.", pg: 1500, c: [["Accepter", 6000, "Deux promenades par jour, beau temps, mauvais temps."], ["Refuser, tu as trop d'activités", 0, "Le temps aussi est une ressource."]] },
  { t: "Tu as oublié de mettre ton argent de côté ce mois-ci.", o: "tirelire", f: "Les habitudes", s: -1, par: "dabord", pm: "Impossible chez toi : l'argent est mis de côté dès qu'il arrive.", pg: 4500, c: [["Tant pis pour ce mois-ci", -4500, "Le bateau n'avance pas."], ["Couper dans les collations", -2000, "Tu rattrapes plus de la moitié."]] },
  { t: "Tu te décourages. L'objectif semble loin.", o: "parapluie", f: "La motivation", s: -1, par: "parler", pm: "Tu en parles à ta personne de confiance, qui te rappelle le chemin parcouru.", pg: 3000, c: [["T'offrir une grosse gâterie", -3500, "Ça console un soir."], ["Regarder le chemin parcouru", 0, "Tu es plus proche que tu le croyais."]] },
  { t: "Une vente-débarras a lieu dans ta rue.", o: "affiche", f: "Les occasions", s: 1, c: [["Vendre tes vieux jouets", 3500, "Un petit voisin repart avec ton camion rouge."], ["Aller magasiner", -1200, "Une lampe en forme de cactus!"]] },
  { t: "Le prix de ce que tu veux vient d'augmenter.", o: "billet", f: "Les prix qui changent", s: -1, prix: 3000, c: [["Garder le cap", 0, "L'objectif est maintenant un peu plus loin."], ["Chercher un modèle usagé", 5000, "En bon état, et 50 $ de moins à trouver."]] }
];
var CP_PRETS = [{ n: "La Caisse du Quai", tx: 7, fr: 0 }, { n: "La Banque Boréale", tx: 5, fr: 6000 }, { n: "Le crédit du magasin", tx: 24, fr: 0 }];
ACT.push({ id: "cap", nom: "Le cap", court: "Atteindre un objectif et comparer les taux d'intérêt", an: [6], coul: "#35a9a5", lancer: function (z) { CP = { z: z, ph: "but", mont: 100000, mois: 12, ep: 50000 }; cpMaj(); } });
function cpMaj() { ({ but: cpBut, plan: cpPlan, compte: cpCompte, mer: cpMer, port: cpPort, taux: cpTaux })[CP.ph](); }
function cpVers(p) { return function () { CP.ph = p; cpMaj(); }; }
function cpBut() {
  rendre(CP.z, [h("p.consigne", "Quel cap veux-tu atteindre en 12 mois?"), h("div.trois.grandit", CP_BUTS.map(function (b) { return h("button.porte", { on: function () { CP.b = b; CP.plan = []; CP.ph = "plan"; cpMaj(); } }, [des(obj(b.o), "seul"), h("em", b.k), h("b", b.t), h("span", argent(b.p))]); })), h("div.actions", [bt("Le comptoir des taux", "", cpVers("taux"))])]);
}
function cpPlan() {
  rendre(CP.z, [h("p.consigne", CP.b.t + ", " + argent(CP.b.p) + ". Choisis trois étapes pour ton plan."), h("div.plans.grandit", CP_PLAN.map(function (p) { var on = CP.plan.indexOf(p[0]) >= 0; return h("button.plan", { "aria-pressed": on ? "true" : "false", disabled: !on && CP.plan.length >= 3, on: function () { if (on) { CP.plan.splice(CP.plan.indexOf(p[0]), 1); } else { CP.plan.push(p[0]); } bruit("pas"); cpMaj(); } }, [h("b", p[1]), h("span", p[2])]); })), h("div.actions", [bt("Changer de cap", "", cpVers("but")), bt("Choisir un compte", "gros", cpVers("compte"), { disabled: CP.plan.length != 3 })])]);
}
function cpAn(c, s) { return Math.round(s * c.tx / 100) - c.fr * 12; }
function cpCompte() {
  rendre(CP.z, [h("p.consigne", "Dans quel compte places-tu ton argent?"), h("div.trois.grandit", CP_COMPTES.map(function (c, i) { return h("button.porte.compteC", { "aria-pressed": CP.cp === i ? "true" : "false", on: function () { CP.cp = i; bruit("pas"); cpMaj(); } }, [h("b", c.n), h("strong", nombre(c.tx) + NB + "%"), h("em", "d'intérêt par année"), h("span", "Frais mensuels : " + argent(c.fr)), h("span", "Frais de retrait : " + argent(c.ret)), h("span", c.d)]); })),
    h("div.retour", h("p", "Un taux d'intérêt de 3 % par année veut dire : 3 $ gagnés pour chaque tranche de 100 $ laissée un an dans le compte. Les frais, eux, sortent du compte.")), h("div.actions", [bt("Revoir mon plan", "", cpVers("plan")), bt("Lever l'ancre", "gros", cpPartir, { disabled: CP.cp === undefined })])]);
}
function cpPartir() { CP.ph = "mer"; CP.m = 0; CP.s = 0; CP.int = 0; CP.frais = 0; CP.but = CP.b.p; CP.ev = melanger(CP_EV).slice(0, 8); CP.jr = {}; melanger([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 8).sort(function (a, b) { return a - b; }).forEach(function (m, i) { CP.jr[m] = CP.ev[i]; }); CP.log = []; CP.e = null; CP.res = null; CP.par = null; CP.texte = "Tu déposes 45 $ par mois. Le voyage dure 12 mois."; cpMaj(); }
function cpMois() {
  var c = CP_COMPTES[CP.cp], i, e;
  CP.m += 1; CP.res = null; CP.par = null; i = Math.round(CP.s * c.tx / 1200); CP.s += i; CP.int += i; CP.s -= Math.min(c.fr, CP.s + 4500); CP.frais += c.fr; CP.s += 4500; CP.texte = "Dépôt de 45 $."; e = CP.jr[CP.m];
  if (e) { CP.e = e; if (e.prix) { CP.but += e.prix; } if (e.par && CP.plan.indexOf(e.par) >= 0) { CP.par = e.pm; if (e.pg) { CP.s += e.pg; } } if (e.par == "dabord" && CP.par) { CP.s -= e.pg; CP.e = null; CP.res = e.pm; CP.log.push([e.f + " (bien géré)", 1, 0]); } }
  bruit(e ? "porte" : "pas"); cpMaj();
}
function cpDecider(x) {
  var c = CP_COMPTES[CP.cp], v = x[1], e = CP.e; if (e.prix && v > 0) { CP.but -= v; v = 0; }
  if (v < 0) { v = -Math.min(-v, CP.s); CP.s += v; if (c.ret && v) { CP.frais += Math.min(c.ret, CP.s); CP.s -= Math.min(c.ret, CP.s); } } else { CP.s += v; }
  CP.log.push([e.f + (e.s < 0 && (e.prix ? x[1] > 0 : x[1] >= 0) ? " (bien géré)" : (e.prix ? ", " + argent(e.prix) + " de plus à trouver" : "")), e.prix && !x[1] ? -1 : (x[1] > 0 || (x[1] === 0 && e.s < 0) ? 1 : (x[1] < 0 ? -1 : 0)), v + (CP.par && e.pg ? e.pg : 0)]); CP.res = x[2] + (c.ret && v < 0 ? " Frais de retrait : " + argent(c.ret) + "." : ""); CP.e = null; bruit(v < 0 ? "non" : "sou"); cpMaj();
}
function cpCarte() {
  var p = entre(CP.s / CP.but, 0, 1), W = 1000, x, y, d, i, ch = "M60 170 C200 60 300 230 460 150 S690 70 846 112";
  d = R(-900, 0, 2800, 230, "#d5eef2") + P("M-900 0 H1900 V34 H" + W + " Q820 70 640 36 T300 44 T0 30 H-900Z", "#cfe6c8") + P("M-900 230 H1900 V200 H" + W + " Q800 176 560 206 T180 204 T0 210 H-900Z", "#cfe6c8");
  for (i = 0; i < 9; i++) { d += P("M" + (90 + i * 97) + " " + (i % 2 ? 186 : 78) + " q9 -7 18 0 t18 0", "", "#a9d6de", 3); }
  d += "<path d='" + ch + "' fill='none' stroke='#ffffff' stroke-width='6' stroke-linecap='round' stroke-dasharray='2 16'/>";
  d += R(928, 52, 22, 58, "#ffffff") + R(928, 66, 22, 12, "#d9503f") + R(928, 90, 22, 12, "#d9503f") + R(924, 40, 30, 14, "#f2b632", 3) + P("M922 41 L939 26 L956 41Z", "#d9503f") + T(938, 140, argent(CP.but), 17, ENCRE);
  d += "<g id='bateau' data-p='" + p + "'><g transform='translate(-32 -52)'>" + OBJ.bateau + "</g>" + T(0, 26, argent(CP.s, true), 17, "#0f5f5c") + "</g>";
  x = document.createElementNS("http://www.w3.org/2000/svg", "path"); x.setAttribute("d", ch); y = x.getPointAtLength(x.getTotalLength() * p);
  return "<svg viewBox='0 0 1000 230' role='img' aria-label='" + argent(CP.s) + " sur " + argent(CP.but) + "'>" + d.replace("<g id='bateau'", "<g id='bateau' transform='translate(" + y.x.toFixed(1) + " " + y.y.toFixed(1) + ")'") + "</svg>";
}
function cpMer() {
  var e = CP.e;
  rendre(CP.z, [h("p.consigne", [CP.b.t + " ", h("b", CP.m ? "Mois " + CP.m + " sur 12" : "Départ")]), h("div.mer", { html: cpCarte() }),
    h("div.carte.grandit", e ? [des(obj(e.o), "gico"), h("div.dedans", [h("h3", e.t), CP.par ? h("p.juste", "Ton plan t'aide. " + CP.par) : (e.prix ? h("p", "Il faut " + argent(e.prix) + " de plus.") : null), h("div.choix", e.c.map(function (x) { return h("button", { on: function () { cpDecider(x); } }, [h("span", x[0]), h("b", x[1] ? (x[1] > 0 ? "+ " : "− ") + argent(Math.abs(x[1])) : "0" + NB + "$")]); }))])] : [h("div.dedans", [h("p", CP.res || CP.texte), h("p.mini", "Intérêts gagnés : " + argent(CP.int, true) + ". Frais payés : " + argent(CP.frais, true) + ".")])]),
    h("div.actions", [bt("Changer de cap", "", cpVers("but")), CP.m >= 12 && !e ? bt("Arriver au port", "gros", function () { jouee("cap"); bruit("bon"); CP.ph = "port"; cpMaj(); }) : bt("Mois suivant", "gros", cpMois, { disabled: !!e })])]);
}
function cpPort() {
  var ok = CP.s >= CP.but, a = CP.log.filter(function (l) { return l[1] > 0; }), b = CP.log.filter(function (l) { return l[1] < 0; }), c = CP_COMPTES[CP.cp];
  function col(t, l, k) { return h("div.fact." + k, [h("h3", t)].concat(l.length ? l.map(function (x) { return h("p", x[0] + (x[2] ? " : " + (x[2] > 0 ? "+ " : "− ") + argent(Math.abs(x[2])) : "")); }) : [h("p", "Rien cette fois-ci.")])); }
  rendre(CP.z, [h("p.consigne", ok ? "Terre! L'objectif est atteint." : "Le port est en vue : il manque " + argent(CP.but - CP.s, true) + "."), h("div.mer", { html: cpCarte() }), h("div.facteurs.grandit", [col("Ce qui a aidé", a, "aide"), col("Ce qui a ralenti", b, "frein"), h("div.fact", [h("h3", c.n), h("p", "Intérêts gagnés : " + argent(CP.int, true)), h("p", "Frais payés : " + argent(CP.frais, true)), h("p", CP.int >= CP.frais ? "Ce compte a fait grandir ton argent." : "Les frais ont mangé plus que les intérêts.")])]),
    h("div.actions", [bt("Refaire le voyage autrement", "", cpVers("plan")), bt("Le comptoir des taux", "", cpVers("taux")), bt("On en parle", "gros", ouvrirParle)])]);
}
/* paiements mensuels égaux, intérêt calculé chaque mois sur ce qui reste à payer */
function cpPret(p) { var i = p.tx / 1200, n = CP.mois, m = Math.round(CP.mont * i / (1 - Math.pow(1 + i, -n))), s = CP.mont, tot = 0, k, it; for (k = 1; k <= n; k++) { it = Math.round(s * i); s += it; if (k == n) { tot += s; s = 0; } else { s -= m; tot += m; } } return { m: m, tot: tot + p.fr, cout: tot + p.fr - CP.mont }; }
function cpTaux() {
  var z1 = h("div"), z2 = h("div");
  /* seuls les résultats changent : la glissière reste sous le doigt */
  function resultats() {
    var pr = CP_PRETS.map(cpPret), mx = Math.max.apply(null, pr.map(function (x) { return x.cout; })), me = Math.min.apply(null, pr.map(function (x) { return x.cout; })), cs = CP_COMPTES.map(function (c) { return cpAn(c, CP.ep); }), mc = Math.max.apply(null, cs.map(Math.abs).concat([1])), bc = Math.max.apply(null, cs);
    rendre(z1, CP_COMPTES.map(function (c, i) { return h("div.lt" + (cs[i] == bc ? ".bon" : ""), [h("b", c.n), h("span", nombre(c.tx) + " %, frais de " + argent(c.fr) + " par mois"), h("i", { st: "width:" + Math.abs(cs[i]) / mc * 60 + "%;background:" + (cs[i] < 0 ? "#d9503f" : "#35a9a5") }), h("strong", (cs[i] < 0 ? "− " : "+ ") + argent(Math.abs(cs[i]), true))]); }));
    rendre(z2, CP_PRETS.map(function (p, i) { return h("div.lt" + (pr[i].cout == me ? ".bon" : ""), [h("b", p.n), h("span", p.tx + " % par année" + (p.fr ? ", frais de dossier de " + argent(p.fr) : ", aucuns frais de dossier") + ". Paiement : " + argent(pr[i].m, true) + " par mois"), h("i", { st: "width:" + pr[i].cout / mx * 60 + "%;background:#e08a4a" }), h("strong", "coûte " + argent(pr[i].cout, true))]); }));
  }
  function gliss(t, v, a, b, pas, fn, aff) { var s = h("strong", aff()), i = h("input", { type: "range", min: a, max: b, step: pas, value: v }); i.addEventListener("input", function () { fn(Number(i.value)); s.textContent = aff(); resultats(); }); return h("label.gliss", [h("span", t), s, i]); }
  resultats();
  rendre(CP.z, [h("p.consigne", "Le comptoir des taux : quand on épargne, la banque nous paie. Quand on emprunte, c'est nous qui payons."), h("div.taux2.grandit", [
    h("section", [h("h3", "Placer son argent un an"), gliss("Montant placé", CP.ep, 10000, 200000, 10000, function (v) { CP.ep = v; }, function () { return argent(CP.ep); }), z1]),
    h("section", [h("h3", "Emprunter"), h("div.deuxG", [gliss("Montant emprunté", CP.mont, 20000, 300000, 10000, function (v) { CP.mont = v; }, function () { return argent(CP.mont); }), gliss("Durée", CP.mois, 6, 36, 6, function (v) { CP.mois = v; }, function () { return CP.mois + " mois"; })]), z2])]),
    h("div.actions", [h("p.mini", "Institutions, taux et frais inventés pour l'activité."), bt("Choisir un cap", "gros", cpVers("but"))])]);
}

/* ---------- LA PLACE DU TROC : commerce, prêt, emprunt et don ---------- */
var TC = null;
var TC_R = { bois: ["Bois", "bois"], ble: ["Blé", "ble"], poisson: ["Poisson", "poisson"], outils: ["Outils", "marteau"], sous: ["Sous", ""] };
var TC_EQ = [
  { n: "Les Pins", c: "#3f8f6b", r: "bois", but: "Un pont couvert", b: { bois: 2, outils: 2, ble: 1 } }, { n: "Les Moissons", c: "#d99a14", r: "ble", but: "Une boulangerie", b: { ble: 2, bois: 2, poisson: 1 } },
  { n: "La Baie", c: "#3f7fc4", r: "poisson", but: "Un quai neuf", b: { poisson: 2, bois: 1, outils: 2 } }, { n: "Les Ateliers", c: "#c2558f", r: "outils", but: "Une grande cantine", b: { outils: 2, ble: 2, poisson: 2 } }
];
var TC_EV = [["Une tempête emporte deux poissons de La Baie.", 2, "poisson", -2], ["La récolte est magnifique : un blé de plus pour Les Moissons.", 1, "ble", 1], ["Un feu brûle deux réserves de bois des Pins.", 0, "bois", -2], ["Une machine brise : Les Ateliers perdent un outil.", 3, "outils", -1], ["Les insectes mangent deux blés des Moissons.", 1, "ble", -2]];
ACT.push({ id: "troc", nom: "La place du troc", court: "Échanger, prêter, emprunter et donner entre villages", an: [6], coul: "#d9607a", lancer: function (z) { TC = { z: z }; tcDebut(); } });
function tcDebut() { TC.j = 1; TC.eq = TC_EQ.map(function (e) { var s = { sous: 2 }; s[e.r] = 3; return { s: s, d: {}, fait: false }; }); TC.offre = [{}, {}, {}, {}]; TC.vers = -1; TC.log = []; TC.dettes = []; TC.ev = melanger(TC_EV); TC.txt = "Chaque village a un projet, mais aucun n'a tout ce qu'il faut. Touchez une ressource pour la déposer sur la place."; TC.fin = false; TC.entraide = {}; tcMaj(); }
function tcA(i, r) { return (TC.eq[i].s[r] || 0) - (TC.offre[i][r] || 0); }
function tcNb(o) { return somme(Object.keys(o), function (k) { return o[k]; }); }
function tcOffrants() { return [0, 1, 2, 3].filter(function (i) { return tcNb(TC.offre[i]); }); }
function tcPose(i, r) { var o = tcOffrants(); if (o.length >= 2 && o.indexOf(i) < 0) { dire("Un échange se fait entre deux villages à la fois."); return; } TC.offre[i][r] = (TC.offre[i][r] || 0) + 1; TC.vers = -1; bruit("pas"); tcMaj(); }
function tcListe(o) { return Object.keys(o).filter(function (k) { return o[k]; }).map(function (k) { return o[k] + " " + (k == "sous" ? (o[k] > 1 ? "sous" : "sou") : (k == "outils" && o[k] == 1 ? "outil" : ((k == "poisson" || k == "ble") && o[k] > 1 ? TC_R[k][0].toLowerCase() + "s" : TC_R[k][0].toLowerCase()))); }).join(" et "); }
function tcDonne(a, b, o) { Object.keys(o).forEach(function (k) { TC.eq[a].s[k] -= o[k]; TC.eq[b].s[k] = (TC.eq[b].s[k] || 0) + o[k]; }); }
function tcNote(k, t) { TC.log.unshift([k, t, TC.j]); TC.txt = t; TC.offre = [{}, {}, {}, {}]; TC.vers = -1; bruit("sou"); tcMaj(); }
function tcEchange() { var o = tcOffrants(), a = o[0], b = o[1], x = TC.offre[a], y = TC.offre[b]; tcDonne(a, b, x); tcDonne(b, a, y); tcNote("commerce", TC_EQ[a].n + " et " + TC_EQ[b].n + " font du commerce : " + tcListe(x) + " contre " + tcListe(y) + "."); }
function tcDon(k) { var a = tcOffrants()[0], b = TC.vers, x = TC.offre[a]; if (b == 4) { Object.keys(x).forEach(function (r) { TC.eq[a].s[r] -= x[r]; TC.entraide[r] = (TC.entraide[r] || 0) + x[r]; }); tcNote("don", TC_EQ[a].n + " : un don de " + tcListe(x) + " à la Coop d'entraide."); return; } tcDonne(a, b, x); if (k == "prêt") { TC.dettes.push({ de: b, a: a, o: x }); } tcNote(k, k == "prêt" ? TC_EQ[a].n + " : un prêt de " + tcListe(x) + ". " + TC_EQ[b].n + " : le même emprunt, à remettre avant la fin." : TC_EQ[a].n + " : un don de " + tcListe(x) + ". Rien n'est attendu en retour."); }
function tcRembourse(d) { var ok = Object.keys(d.o).every(function (k) { return (TC.eq[d.de].s[k] || 0) >= d.o[k]; }); if (!ok) { dire(TC_EQ[d.de].n + " : pas encore assez de ressources pour rembourser."); return; } tcDonne(d.de, d.a, d.o); TC.dettes.splice(TC.dettes.indexOf(d), 1); tcNote("remboursement", TC_EQ[d.de].n + " : " + tcListe(d.o) + " remis. La dette est réglée."); }
function tcCoop(r, i) { var don = {}; don[r] = 1; TC.entraide[r] -= 1; TC.eq[i].s[r] = (TC.eq[i].s[r] || 0) + 1; tcNote("don", "La Coop d'entraide aide " + TC_EQ[i].n + " : " + tcListe(don) + "."); }
function tcPeut(i) { var b = TC_EQ[i].b; return !TC.eq[i].fait && Object.keys(b).every(function (k) { return (TC.eq[i].s[k] || 0) >= b[k]; }); }
function tcBatir(i) { var b = TC_EQ[i].b; Object.keys(b).forEach(function (k) { TC.eq[i].s[k] -= b[k]; }); TC.eq[i].fait = true; TC.offre = [{}, {}, {}, {}]; TC.txt = TC_EQ[i].but + " : c'est construit!"; bruit("bon"); if (TC.eq.every(function (e) { return e.fait; }) && !TC.dettes.length) { tcFin(); return; } tcMaj(); }
function tcJour() { var e; if (TC.j >= 6) { tcFin(); return; } TC.j += 1; TC.offre = [{}, {}, {}, {}]; TC.eq.forEach(function (q, i) { var r = TC_EQ[i].r; q.s[r] = (q.s[r] || 0) + 1; }); e = TC.ev[(TC.j - 2) % TC.ev.length]; TC.eq[e[1]].s[e[2]] = Math.max(0, (TC.eq[e[1]].s[e[2]] || 0) + e[3]); TC.txt = "Jour " + TC.j + ". Chaque village produit une ressource. " + e[0]; bruit("porte"); tcMaj(); }
function tcFin() { TC.fin = true; jouee("troc"); bruit("bon"); tcMaj(); }
function tcJeton(r, n, fn, titre) { return h("button.res", { on: fn, disabled: !fn || n < 1, "aria-label": titre || (TC_R[r][0] + ", " + n) }, [des(r == "sous" ? sou(100) : obj(TC_R[r][1])), h("b", String(n))]); }
function tcMaj() {
  var o = tcOffrants(), centre, seul = o.length == 1 ? o[0] : -1, types = ["commerce", "prêt", "don"];
  if (TC.fin) {
    rendre(TC.z, [h("p.consigne", plur(TC.eq.filter(function (e) { return e.fait; }).length, "projet construit", "projets construits") + " sur 4, en " + plur(TC.j, "jour") + (TC.dettes.length ? ". Il reste " + plur(TC.dettes.length, "dette") + " à régler." : ". Aucune dette.")), h("div.facteurs.grandit", types.map(function (t) { var l = TC.log.filter(function (x) { return x[0] == t; }); return h("div.fact", [h("h3", (t == "commerce" ? "Commerce" : (t == "prêt" ? "Prêts et emprunts" : "Dons")) + " : " + l.length)].concat(l.slice(0, 7).map(function (x) { return h("p", "Jour " + x[2] + ". " + x[1]); }))); })), h("div.actions", [bt("Rejouer", "", tcDebut), bt("On en parle", "gros", ouvrirParle)])]); return;
  }
  centre = h("div.placeC", [h("div.annonce", [h("b", "Jour " + TC.j + " sur 6"), h("p", TC.txt)]),
    h("div.table", o.length ? o.map(function (i) { return h("div.lot", { st: "--c:" + TC_EQ[i].c }, [h("b", TC_EQ[i].n), h("div.ligne", Object.keys(TC.offre[i]).filter(function (r) { return TC.offre[i][r]; }).map(function (r) { return tcJeton(r, TC.offre[i][r], function () { TC.offre[i][r] -= 1; bruit("pas"); tcMaj(); }, "Reprendre : " + TC_R[r][0]); }))]); }) : h("p.mini", "La place est libre.")),
    o.length == 2 ? h("div.choix", bt("Conclure l'échange", "gros", tcEchange)) : (seul >= 0 ? h("div", [h("p.mini", "Pour qui? Ou déposez l'offre d'un deuxième village."), h("div.choix", [0, 1, 2, 3, 4].filter(function (i) { return i != seul; }).map(function (i) { return bt(i == 4 ? "La Coop d'entraide" : TC_EQ[i].n, "", function () { TC.vers = i; bruit("pas"); tcMaj(); }, { "aria-pressed": TC.vers == i ? "true" : "false" }); })), TC.vers >= 0 ? h("div.choix", [bt("Donner", "gros", function () { tcDon("don"); }), TC.vers < 4 ? bt("Prêter", "gros", function () { tcDon("prêt"); }) : null]) : null]) : null),
    TC.dettes.length ? h("div.dettes", TC.dettes.map(function (d) { return h("p", [TC_EQ[d.de].n + (TC_EQ[d.de].n.indexOf("Les") == 0 ? " doivent " : " doit ") + tcListe(d.o) + " à " + TC_EQ[d.a].n + ". ", bt("Rembourser", "leger", function () { tcRembourse(d); })]); })) : null,
    tcNb(TC.entraide) ? h("div.coop", [h("b", "La Coop d'entraide")].concat(Object.keys(TC.entraide).filter(function (r) { return TC.entraide[r]; }).map(function (r) { return h("div.ligne", [tcJeton(r, TC.entraide[r], null), h("span", "pour"), h("div.choix", [0, 1, 2, 3].map(function (i) { return bt(TC_EQ[i].n, "leger", function () { tcCoop(r, i); }); }))]); }))) : null]);
  rendre(TC.z, [h("div.place.grandit", [0, 1, 2, 3].map(tcVillage).concat([centre])), h("div.actions", [bt("Recommencer", "", tcDebut), bt(TC.j >= 6 ? "Voir le bilan" : "Jour suivant", "gros", tcJour)])]);
}
function tcVillage(i) {
  var E = TC_EQ[i], q = TC.eq[i];
  return h("section.village.p" + i + (q.fait ? ".fait" : ""), { st: "--c:" + E.c }, [h("h3", E.n), h("div.ligne", ["bois", "ble", "poisson", "outils", "sous"].map(function (r) { return q.s[r] === undefined && !tcA(i, r) ? null : tcJeton(r, tcA(i, r), function () { tcPose(i, r); }, E.n + " offre : " + TC_R[r][0]); })),
    q.fait ? h("p.juste", E.but + ", construit!") : h("div.projet", [h("span", E.but + " :"), h("div.besoins", Object.keys(E.b).map(function (r) { var a = Math.min(q.s[r] || 0, E.b[r]); return h("span" + (a >= E.b[r] ? ".ok" : ""), { "aria-label": TC_R[r][0] + ", " + a + " sur " + E.b[r] }, [des(obj(TC_R[r][1])), a + "/" + E.b[r]]); })), tcPeut(i) ? bt("Construire", "gros", function () { tcBatir(i); }) : null])]);
}

/* ---------- CURRICULUM, DISCUSSION ET FICHES ---------- */
/* Programme-cadre de mathématiques de l'Ontario (2020), domaine F. Littératie financière */
var CUR = {
  "1F1.1": "nommer les pièces de monnaie canadienne jusqu'à 50 ¢ et des pièces de monnaie et des billets jusqu'à 50 $, et comparer leur valeur.",
  "2F1.1": "déterminer différentes façons d'arriver au même montant d'argent en monnaie canadienne jusqu'à 200 ¢ avec diverses combinaisons de pièces de monnaie, et jusqu'à 200 $ avec différentes combinaisons de pièces de 1 $ et de 2 $ et de billets de 5 $, 10 $, 20 $, 50 $ et 100 $.",
  "3F1.1": "estimer et calculer la monnaie à rendre pour diverses transactions monétaires simples en argent comptant, comportant des montants en dollars et des montants de moins de un dollar.",
  "4F1.1": "déterminer divers modes de paiement qui peuvent être utilisés pour acheter des biens et des services.",
  "4F1.2": "estimer et calculer le coût de transactions comprenant plusieurs articles dont les valeurs sont en dollars, en excluant les taxes de vente, ainsi que le montant de monnaie nécessaire lorsque le paiement est effectué en argent comptant, en utilisant le calcul mental.",
  "4F1.3": "expliquer les concepts de dépense, d'épargne, de revenu, d'investissement et de don, et déterminer les principaux éléments à considérer dans la prise de décisions simples.",
  "4F1.4": "expliquer la relation entre les dépenses et l'épargne, et décrire comment les comportements en matière de dépenses et d'épargne peuvent varier d'une personne à l'autre.",
  "4F1.5": "décrire des façons de déterminer si le prix d'une chose est raisonnable et par conséquent constitue un bon achat.",
  "5F1.1": "décrire différentes façons de transférer de l'argent entre des personnes, des organismes ou des entreprises.",
  "5F1.2": "estimer et calculer le coût de transactions comprenant plusieurs articles dont le prix est exprimé en dollars et en cents, en incluant les taxes de vente, à l'aide de diverses stratégies.",
  "5F1.3": "établir des exemples de budgets simples afin de gérer des finances dans diverses situations de revenu et de dépenses.",
  "5F1.4": "expliquer les concepts de crédit et de dette, et décrire l'impact potentiel du crédit et de la dette sur les décisions financières.",
  "5F1.5": "calculer des prix unitaires pour divers biens et services, et déterminer quels prix représentent l'achat le plus avantageux.",
  "5F1.6": "décrire les types de taxes qui sont perçues par les divers ordres de gouvernement au Canada, et expliquer comment les recettes fiscales sont utilisées pour fournir des services à la communauté.",
  "6F1.1": "décrire les avantages et les désavantages de divers modes de paiement qui peuvent être utilisés pour acheter des biens et des services.",
  "6F1.2": "déterminer divers types d'objectifs financiers, y compris des objectifs d'épargne et de revenu, et présenter quelques étapes importantes nécessaires à leur atteinte.",
  "6F1.3": "déterminer et décrire divers facteurs qui peuvent aider ou entraver l'atteinte d'objectifs financiers.",
  "6F1.4": "expliquer le concept de taux d'intérêt et déterminer les types de taux d'intérêt et de frais associés à différents comptes et prêts offerts par diverses banques et autres institutions financières.",
  "6F1.5": "décrire le commerce, le prêt, l'emprunt et le don comme différents moyens de répartir des ressources financières et autres entre les individus et les organismes."
};
var COUV = { "1F1.1": ["caisse"], "2F1.1": ["caisse"], "3F1.1": ["caisse"], "4F1.1": ["passe"], "4F1.2": ["caisse", "marche"], "4F1.3": ["trente"], "4F1.4": ["trente"], "4F1.5": ["marche"], "5F1.1": ["passe"], "5F1.2": ["marche"], "5F1.3": ["trente"], "5F1.4": ["boule"], "5F1.5": ["marche"], "5F1.6": ["ville"], "6F1.1": ["passe"], "6F1.2": ["cap"], "6F1.3": ["cap"], "6F1.4": ["cap", "boule"], "6F1.5": ["troc"] };
/* pour chaque activité : discussion, déroulement, à savoir, fiche [consigne, nombre de lignes ou tableau] */
var PROF = {
  caisse: {
    parle: ["Comment sais-tu qu'une petite pièce peut valoir plus qu'une grande?", "Quelle façon de payer utilise le moins de pièces? Quand voudrait-on en utiliser beaucoup?", "Comment vérifier la monnaie sans faire de soustraction?"],
    fais: ["Servir deux clients en grand groupe, avec les vraies pièces à la main.", "Laisser les élèves servir à deux : l'un est client, l'autre est à la caisse.", "Comparer les stratégies : compter en montant, partir du plus gros billet."],
    sait: ["Les pièces et les billets dessinés sont simplifiés. Il est important de manipuler la vraie monnaie ou des reproductions scolaires en parallèle.", "La pièce de 50 ¢ existe toujours, mais elle circule très peu.", "Les prix sont des multiples de 5 ¢ : la pièce de 1 ¢ n'est plus distribuée depuis 2013."],
    fiche: { 1: [["Trace et nomme trois pièces de monnaie.", "tab", ["Dessin", "Nom", "Valeur"], 3], ["Laquelle vaut le plus? Comment le sais-tu?", 2]], 2: [["Choisis un montant. Trouve trois façons différentes de le payer.", "tab", ["Montant", "Pièces et billets utilisés"], 3], ["Quelle façon préfères-tu? Pourquoi?", 2]], 3: [["Note trois ventes que tu as faites.", "tab", ["Prix", "Argent reçu", "Mon estimation", "Monnaie rendue"], 3], ["Explique à un nouvel employé comment rendre la monnaie.", 4]], 4: [["Note deux ventes que tu as faites.", "tab", ["Prix des articles", "Total", "Argent reçu", "Monnaie"], 2], ["Comment as-tu additionné les prix dans ta tête?", 4]] }
  },
  marche: {
    parle: ["Le meilleur prix à l'unité est-il toujours le meilleur achat pour toi?", "Qu'est-ce qui nous pousse à choisir le gros format ou l'article en rabais?", "Notre estimation était-elle assez bonne pour décider avant d'arriver à la caisse?"],
    fais: ["Faire deux duels ensemble. Chacun vote avant de voir les prix à l'unité.", "Remplir le panier d'une commission en équipe, puis comparer les paniers.", "Estimer le total, puis imprimer le reçu et expliquer l'écart."],
    sait: ["En Ontario, la TVH est de 13 % : 5 % pour le Canada et 8 % pour la province.", "Les aliments de base (fruits, légumes, pain, lait, viande) sont détaxés. Les grignotines, les bonbons et les boissons gazeuses sont taxés.", "Pour les livres et les vêtements d'enfants, l'Ontario remet sa part à la caisse : il reste 5 %.", "Les prix sont inventés pour l'activité. Une circulaire de l'épicerie du quartier prolonge bien la tâche."],
    fiche: { 4: [["Choisis un duel. Compare les trois formats.", "tab", ["Format", "Prix", "Mon calcul", "Prix d'un seul"], 3], ["Lequel achèterais-tu? Donne deux raisons, dont une qui ne parle pas du prix.", 4]], 5: [["Choisis un duel. Compare les trois formats.", "tab", ["Format", "Prix", "Mon calcul", "Prix à l'unité"], 3], ["Dans quelle situation le meilleur prix à l'unité serait-il un mauvais achat?", 3], ["Mon panier : note le sous-total, la partie taxée, la taxe et le total.", 3]] }
  },
  trente: {
    parle: ["Quelle enveloppe a manqué d'argent en premier? Aurait-on pu le prévoir?", "Quelle dépense a donné le plus de bonheur pour le moins d'argent?", "Deux équipes ont le même revenu et finissent le mois autrement. Pourquoi?"],
    fais: ["Préparer le budget en grand groupe : chaque répartition doit être défendue.", "Vivre le mois. Avant chaque choix, une équipe parle pour, une autre contre.", "Comparer le prévu et le réel, puis revivre le même mois avec un autre budget."],
    sait: ["Les personnages sont inventés. On parle de leurs choix, jamais de l'argent des familles de la classe.", "Trois situations de revenu : régulier (Théo), irrégulier (Maïka) et de groupe (Jade).", "En 4e année, chaque événement est suivi du mot juste : revenu, dépense, épargne, investissement ou don.", "Le tableau « Les mois déjà vécus » garde les cinq derniers essais tant que la page reste ouverte."],
    fiche: { 4: [["Donne un exemple tiré du mois pour chaque mot.", "tab", ["Mot", "Exemple"], ["Revenu", "Dépense", "Épargne", "Investissement", "Don"]], ["Compare ta façon de dépenser et d'épargner à celle d'une autre équipe.", 4]], 5: [["Ton budget : ce que tu avais prévu et ce qui est arrivé.", "tab", ["Enveloppe", "Prévu", "Réel", "Écart"], 5], ["Si tu recommençais le mois, que changerais-tu dans ton budget? Pourquoi?", 4]] }
  },
  boule: {
    parle: ["À quel moment la boule a-t-elle grossi au lieu de fondre? Pourquoi?", "Dans quelle situation emprunter pouvait-il être un choix raisonnable?", "Qu'est-ce que Ludovic a perdu en attendant? Et qu'a-t-il gagné?"],
    fais: ["Avant de partir, prédire qui finira en premier et combien coûteront les intérêts.", "Avancer mois par mois, puis essayer un paiement très petit.", "Reprendre avec la souffleuse : l'emprunt rapporte-t-il plus qu'il ne coûte?"],
    sait: ["Chaque mois, l'intérêt est calculé sur ce qui reste à payer, arrondi au cent, puis le paiement est soustrait.", "À 2 % par mois, un paiement de 5 $ sur une dette de 400 $ ne couvre même pas les 8 $ d'intérêts : la dette grandit.", "Beaucoup de cartes de crédit demandent autour de 20 % par année, soit un peu moins de 2 % par mois.", "La dette n'est pas présentée comme une faute : c'est un outil qui a un coût."],
    fiche: { 5: [["Note deux essais avec des paiements différents.", "tab", ["Paiement par mois", "Nombre de mois", "Intérêts payés", "Total payé"], 2], ["Explique les mots crédit et dette à un élève de 4e année.", 4], ["Conseillerais-tu à Rosalie d'acheter à crédit? Défends ta réponse.", 3]], 6: [["Garde le même paiement et change le taux.", "tab", ["Taux par mois", "Nombre de mois", "Intérêts payés", "Total payé"], 3], ["Quel effet le taux a-t-il sur le coût? Appuie-toi sur tes nombres.", 4]] }
  },
  ville: {
    parle: ["Quel service a-t-il été le plus difficile de laisser tomber? Pourquoi?", "Pourquoi a-t-on besoin de trois gouvernements plutôt que d'un seul?", "Peut-on satisfaire tout le monde en même temps?"],
    fais: ["Commencer par « Qui s'occupe de quoi? » pour situer les trois ordres de gouvernement.", "Former trois équipes : la municipalité, l'Ontario et le Canada. Chacune décide de ses taxes et de ses services.", "Après chaque année, un élève devient journaliste et résume ce qui a changé."],
    sait: ["Le jeu simplifie la réalité : plusieurs services sont financés par plus d'un gouvernement. Par exemple, le Canada aide les provinces à payer la santé.", "En Ontario, une partie de l'impôt foncier sert aussi à financer l'éducation.", "Un locataire participe à l'impôt foncier de façon indirecte, dans son loyer.", "Il n'y a pas de bon niveau de taxes. L'activité invite à décrire des conséquences, pas à défendre un parti."],
    fiche: { 5: [["Trois ordres de gouvernement, leurs taxes et leurs services.", "tab", ["Gouvernement", "Une taxe ou un impôt", "Deux services"], ["Municipal", "Provincial", "Fédéral"]], ["Raconte une décision difficile de ton équipe et ce qu'elle a changé pour un citoyen.", 5], ["Que deviendrait ta journée si plus personne ne payait de taxes?", 3]] }
  },
  passe: {
    parle: ["Quels chemins laissent une preuve? Quand est-ce important?", "Pourquoi un même moyen est-il bon dans une situation et mauvais dans une autre?", "Comment reconnaître une demande d'argent louche?"],
    fais: ["Lire la situation et laisser les équipes choisir un chemin en silence.", "Essayer aussi les mauvais chemins : ils font comprendre les autres.", "Dresser une affiche de classe : un moyen, un avantage, une précaution."],
    sait: ["Un virement électronique ne peut plus être annulé une fois l'argent déposé.", "Les frais dépendent du compte et de l'institution : les réponses disent « parfois » pour cette raison.", "Plusieurs réponses sont bonnes. L'important est la raison donnée.", "Les élèves n'ont pas à dire quels moyens leur famille utilise."],
    fiche: { 4: [["Trois achats et un mode de paiement pour chacun.", "tab", ["Achat", "Mode de paiement", "Pourquoi?"], 3], ["Quel mode de paiement ne fonctionne pas en ligne? Explique.", 3]], 5: [["Décris trois façons de transférer de l'argent.", "tab", ["De qui à qui?", "Moyen", "Par où passe l'argent?"], 3], ["Choisis une situation. Compare deux chemins possibles.", 4]], 6: [["Compare trois modes de paiement.", "tab", ["Mode", "Un avantage", "Un désavantage"], 3], ["Quel mode conseillerais-tu à quelqu'un qui commence à travailler? Pourquoi?", 4]] }
  },
  cap: {
    parle: ["Quel facteur t'a le plus aidé? Lequel t'a le plus ralenti?", "Le compte au taux le plus élevé est-il toujours le meilleur?", "Qu'est-ce qu'un prêt à petit taux peut cacher?"],
    fais: ["Choisir un cap et défendre les trois étapes du plan.", "Naviguer douze mois. Noter ce qui aide et ce qui ralentit.", "Terminer au comptoir des taux : trouver un montant et une durée où le meilleur prêt change."],
    sait: ["Le dépôt est de 45 $ par mois, donc 540 $ en un an, avant les événements.", "L'intérêt mensuel est le douzième du taux annuel, appliqué au solde.", "Au comptoir, le prêt à 5 % avec 60 $ de frais coûte souvent plus que le prêt à 7 % sans frais.", "Les institutions, les taux et les frais sont inventés. On peut les comparer aux vrais taux affichés en ligne."],
    fiche: { 6: [["Mon objectif et mon plan.", "tab", ["Objectif et montant", "Trois étapes importantes"], 1], ["Les facteurs du voyage.", "tab", ["Ce qui m'a aidé", "Ce qui m'a ralenti"], 3], ["Explique ce qu'est un taux d'intérêt, pour un compte et pour un prêt.", 4]] }
  },
  troc: {
    parle: ["Quand vaut-il mieux prêter que donner?", "Un échange était-il injuste? Comment le savoir?", "À quoi sert un organisme comme la Coop d'entraide?"],
    fais: ["Former quatre équipes, une par village. Les négociations se font à voix haute avant de toucher l'écran.", "À chaque transaction, nommer ce qu'on fait : commerce, prêt, emprunt ou don.", "Au bilan, chercher quel moyen a débloqué la situation."],
    sait: ["Chaque village produit une seule ressource : personne ne réussit seul.", "Un prêt pour l'un est un emprunt pour l'autre. Il doit être remis avant la fin.", "Le jeu dure 6 jours et peut se jouer seul, en dirigeant les quatre villages."],
    fiche: { 6: [["Une transaction de chaque sorte.", "tab", ["Sorte", "Qui?", "Quoi?", "Pourquoi?"], ["Commerce", "Prêt et emprunt", "Don"]], ["Dans la vraie vie, donne un exemple où un organisme prête, donne ou échange.", 4]] }
  }
};
function codesDe(id, an) { return Object.keys(COUV).filter(function (c) { return COUV[c].indexOf(id) >= 0 && (!an || c.charAt(0) == an); }); }
function rang(a) { return a == 1 ? "1re" : a + "e"; }
function ouvrirParle() {
  var A = actDe(SC.id), d = el("dParle");
  rendre(el("parleC"), [h("h2", "On en parle"), h("ol", PROF[A.id].parle.map(function (q) { return h("li", q); }))]); d.showModal();
}
function ouvrirProf() {
  var A = SC.id && actDe(SC.id), z = el("profC"), p;
  if (!A) {
    rendre(z, [h("h2", "Espace enseignant"), h("p", "Chaque contenu de littératie financière du programme-cadre de mathématiques (Ontario, 2020), avec les activités qui le travaillent.")].concat([1, 2, 3, 4, 5, 6].map(function (a) {
      return h("section", [h("h3", rang(a) + " année")].concat(Object.keys(COUV).filter(function (c) { return c.charAt(0) == a; }).map(function (c) { return h("div.cont", [h("p", [h("b", c.substr(1) + " "), CUR[c]]), h("div.choix", COUV[c].map(function (id) { return bt(actDe(id).nom, "", function () { el("dProf").close(); MEM.an = a; garder(); entrer(id); }); }))]); }))); })));
  } else {
    p = PROF[A.id];
    rendre(z, [h("h2", A.nom), h("h3", "Contenus d'apprentissage, " + rang(SC.an) + " année")].concat(codesDe(A.id, SC.an).map(function (c) { return h("p", [h("b", c.substr(1) + " "), CUR[c]]); }), [h("h3", "Déroulement suggéré"), h("ol", p.fais.map(function (t) { return h("li", t); })), h("h3", "Questions pour relancer"), h("ul", p.parle.map(function (t) { return h("li", t); })), h("h3", "Bon à savoir"), h("ul", p.sait.map(function (t) { return h("li", t); })), h("div.choix", bt("Imprimer la fiche de l'élève", "gros", function () { imprimerFiche(A); }))]));
  }
  el("dProf").showModal(); z.parentNode.scrollTop = 0;
}
function imprimerFiche(A) {
  var f = PROF[A.id].fiche[SC.an], z = el("papier"), n = 0;
  rendre(z, [h("header", [h("h1", A.nom), h("p", "Nom : ____________________________     Date : ______________")])].concat(f.map(function (q) {
    var i, l = [], rg;
    n += 1;
    if (q[1] == "tab") { rg = Array.isArray(q[3]) ? q[3] : new Array(q[3] + 1).join("x").split("").map(function () { return ""; }); l.push(h("table", [h("thead", h("tr", q[2].map(function (t) { return h("th", t); }))), h("tbody", rg.map(function (r) { return h("tr", q[2].map(function (t, k) { return h("td", k ? "" : r); })); }))])); }
    else { for (i = 0; i < q[1]; i++) { l.push(h("div.lig")); } }
    return h("section", [h("h2", n + ". " + q[0])].concat(l));
  }), [h("footer", "Rue Trente-Sous. Mathématiques, " + rang(SC.an) + " année, " + codesDe(A.id, SC.an).map(function (c) { return c.substr(1); }).join(", ") + ". Outil conçu par M. Rodrigue Oligny, EAO")]));
  el("dProf").close(); setTimeout(function () { try { window.print(); } catch (e) { dire("L'impression est bloquée ici."); } }, 60);
}

/* ---------- LA RUE ET LA NAVIGATION ---------- */
var SC = { id: "", an: 5 };
var ORDRE = ["caisse", "marche", "trente", "boule", "ville", "passe", "cap", "troc"];
function actDe(id) { return ACT.filter(function (a) { return a.id == id; })[0]; }
function jouee(id) { MEM.vu = MEM.vu || {}; if (!MEM.vu[id]) { MEM.vu[id] = 1; garder(); } }
/* façades : boîte de 200 sur 420, le sol est à 420 */
function enseigne(y, t, c, k, larg) { var l = larg || 164; return R(100 - l / 2, y, l, 34, c, 5) + T(100, y + 25, t, k || 21, "#ffffff", "font-family='Caprasimo,serif'"); }
function auvent(y, c, x0, l) { var i, d = "", n = 8, w = l / n; for (i = 0; i < n; i++) { d += P("M" + (x0 + i * w) + " " + y + " h" + w + " v30 a" + w / 2 + " " + w / 2 + " 0 0 1 " + (-w) + " 0Z", i % 2 ? "#ffffff" : c); } return d; }
function vitre(x, y, w, k, r) { return "<rect class='vitre' x='" + x + "' y='" + y + "' width='" + w + "' height='" + k + "' rx='" + (r || 3) + "'/>"; }
function porteF(x, y, w, c) { return R(x, y, w, 420 - y, c, 3) + vitre(x + 7, y + 9, w - 14, (420 - y) * 0.52) + C(x + w - 8, y + (420 - y) * 0.72, 3, "#ffffff"); }
function mini(o, x, y, k) { return "<svg x='" + x + "' y='" + y + "' width='" + k + "' height='" + k + "' viewBox='0 0 64 64'>" + OBJ[o] + "</svg>"; }
var FACADES = {
  caisse: function () { return R(14, 158, 172, 262, "#ee7f70", 4) + R(6, 146, 188, 16, "#c9503f", 3) + [34, 116].map(function (x) { return R(x - 4, 178, 58, 56, "#ffffff", 3) + vitre(x, 182, 50, 48) + P("M" + (x + 25) + " 182 V230", "", "#ffffff", 4) + R(x - 4, 234, 58, 10, "#4ca35c", 4) + [6, 20, 34, 46].map(function (k) { return C(x + k, 232, 5, "#fbe08a"); }).join(""); }).join("") + enseigne(252, "Dépanneur", "#17324d", 24) + auvent(290, "#e14b43", 20, 160) + vitre(26, 336, 96, 66) + mini("pomme", 32, 370, 30) + mini("lait", 62, 368, 32) + mini("chips", 92, 368, 32) + porteF(134, 336, 42, "#17324d"); },
  marche: function () { return P("M6 420 V262 Q100 128 194 262 V420Z", "#2f8f6b") + "<path class='vitre' d='M26 262 Q100 160 174 262Z'/>" + P("M100 206 V262 M62 222 V262 M138 222 V262", "", "#2f8f6b", 5) + enseigne(266, "Marché", "#17324d", 25) + R(16, 306, 168, 114, "#dff0e4") + auvent(306, "#2f8f6b", 16, 168) + [22, 74, 126].map(function (x, i) { return R(x, 380, 48, 34, "#b9804a", 3) + mini(["pomme", "carotte", "banane"][i], x + 2, 352, 26) + mini(["pomme", "carotte", "banane"][i], x + 22, 354, 26); }).join(""); },
  trente: function () { var i, d = R(24, 44, 152, 376, "#f2c14b", 4) + R(16, 34, 168, 14, "#c98f17", 3) + R(120, 8, 20, 28, "#c98f17"); for (i = 0; i < 30; i++) { d += "<rect class='vitre" + ((i * 7) % 4 ? "" : " eteint") + "' x='" + (36 + (i % 6) * 22) + "' y='" + (62 + Math.floor(i / 6) * 42) + "' width='16' height='28' rx='2'/>"; } return d + enseigne(284, "30 jours", "#17324d", 23, 140) + porteF(80, 330, 40, "#8a5b0e") + R(34, 352, 34, 40, "#c98f17", 3) + vitre(38, 356, 26, 32) + R(132, 352, 34, 40, "#c98f17", 3) + vitre(136, 356, 26, 32); },
  boule: function () { return R(12, 206, 176, 214, "#6fa3dc", 4) + P("M4 210 L30 160 H170 L196 210Z", "#35629c") + P("M22 176 Q60 158 100 168 T178 176 L170 158 H30Z", "#ffffff") + C(128, 116, 48, "#ffffff") + "<circle cx='128' cy='116' r='48' fill='none' stroke='#b5d3e6' stroke-width='4'/>" + P("M96 132 A36 36 0 0 0 140 150", "", "#cfe3f0", 5) + enseigne(222, "Boule de neige", "#17324d", 19) + auvent(262, "#3f7fc4", 20, 160) + vitre(78, 308, 98, 92) + mini("console", 84, 360, 38) + mini("velo", 126, 350, 46) + porteF(28, 308, 42, "#35629c"); },
  ville: function () { return R(8, 224, 184, 196, "#dfe7ec", 2) + R(0, 214, 200, 14, "#a9bccb", 2) + R(74, 92, 52, 124, "#dfe7ec") + P("M66 94 L100 44 L134 94Z", "#4d8c86") + P("M100 46 V14", "", "#6d8597", 4) + P("M102 14 L128 21 L102 30Z", "#e14b43") + C(100, 126, 20, "#ffffff") + "<circle cx='100' cy='126' r='20' fill='none' stroke='#6d8597' stroke-width='4'/>" + P("M100 114 V126 L109 131", "", ENCRE, 3.4) + vitre(88, 164, 24, 36, 12) + P("M46 262 L100 232 L154 262Z", "#c3d1db") + enseigne(262, "Hôtel de ville", "#17324d", 20) + [28, 58, 128, 158].map(function (x) { return R(x, 302, 14, 100, "#ffffff"); }).join("") + porteF(80, 312, 40, "#4d8c86") + R(8, 400, 184, 8, "#c3d1db") + R(0, 408, 200, 12, "#a9bccb"); },
  passe: function () { return R(14, 116, 172, 304, "#a583c9", 4) + R(4, 104, 192, 16, "#6b4390", 3) + P("M0 176 H46 Q62 176 62 160 V146 Q62 132 78 132 H200", "", "#ffffff", 13) + P("M0 176 H46 Q62 176 62 160 V146 Q62 132 78 132 H200", "", "#d9c6ec", 7) + C(24, 176, 7, "#f2c14b") + C(118, 132, 7, "#f2c14b") + C(168, 132, 7, "#f2c14b") + [30, 84, 138].map(function (x) { return vitre(x, 192, 34, 50, 17); }).join("") + enseigne(256, "Virements", "#17324d", 24) + auvent(296, "#8a5bb0", 20, 160) + vitre(26, 342, 90, 58) + mini("telephone", 34, 358, 38) + "<svg x='66' y='362' width='46' height='26' viewBox='0 0 120 58'>" + sou(2000).replace(/<svg[^>]*>/, "") + porteF(130, 342, 42, "#6b4390"); },
  cap: function () { return P("M118 420 L128 70 H172 L182 420Z", "#ffffff") + P("M126 140 H174 L176 196 H124.5Z M121 300 H179 L180.5 352 H119.6Z", "#e9705f") + R(120, 60, 60, 12, "#17324d", 2) + vitre(130, 26, 40, 34) + P("M124 28 L150 2 L176 28Z", "#e9705f") + vitre(142, 220, 18, 30, 9) + R(8, 236, 118, 184, "#5dbfba", 4) + P("M0 240 L20 200 H112 L132 240Z", "#24807c") + enseigne(250, "Le cap", "#17324d", 25, 104).replace(/x='48'/, "x='14'").replace("x='100' y='275'", "x='66' y='275'") + auvent(290, "#35a9a5", 14, 106) + vitre(60, 336, 58, 62) + mini("bateau", 66, 352, 46) + porteF(18, 336, 36, "#24807c"); },
  troc: function () { return P("M16 250 Q100 158 184 250Z", "#d9607a") + P("M44 250 Q100 158 72 250Z M100 204 Q112 210 128 250 H100Z", "#f0a3b3") + P("M100 206 V178", "", "#6d8597", 4) + P("M101 178 L126 186 L101 194Z", "#f2b632") + [24, 168].map(function (x) { return R(x, 250, 10, 170, "#b04560"); }).join("") + enseigne(250, "Troc", "#17324d", 25, 176) + P("M34 290 Q68 312 100 290 Q132 312 166 290", "", "#b04560", 3) + [[50, "#f2b632"], [68, "#3f7fc4"], [86, "#4ca35c"], [114, "#3f7fc4"], [132, "#f2b632"], [150, "#4ca35c"]].map(function (a) { return P("M" + (a[0] - 7) + " 298 h14 l-7 15Z", a[1]); }).join("") + R(34, 372, 132, 48, "#b9804a", 3) + R(28, 364, 144, 12, "#8a5a2e", 3) + mini("bois", 38, 330, 36) + mini("ble", 72, 328, 36) + mini("poisson", 102, 332, 34) + mini("marteau", 132, 330, 34); }
};
function dessinerRue() {
  var an = MEM.an || 0;
  rendre(el("rue"), ORDRE.map(function (id) {
    var A = actDe(id), ouvert = !an || A.an.indexOf(an) >= 0, a = A.an;
    return h("button.magasin" + (ouvert ? "" : ".ferme"), { on: function (e) { versPorte(e.currentTarget, id); }, "data-id": id }, [h("span.facade", { html: svg("0 0 200 420", FACADES[id]()).replace("<svg ", "<svg preserveAspectRatio='xMidYMax meet' "), "aria-hidden": "true" }), h("span.trottoir", [h("b", A.nom), h("span", A.court), h("em", (a.length > 1 ? rang(a[0]) + (a.length > 2 ? " à " : " et ") + rang(a[a.length - 1]) : rang(a[0])) + " année")])]);
  }));
  rendre(el("annees"), [h("span", "Mon année"), h("div.seg", [0, 1, 2, 3, 4, 5, 6].map(function (n) { return bt(n ? rang(n) : "Toutes", "", function () { MEM.an = n; garder(); bruit("pas"); dessinerRue(); }, { "aria-pressed": an == n ? "true" : "false" }); }))]);
}
/* la pièce roule jusqu'à la porte choisie */
function versPorte(b, id) {
  var p = el("piece25"), r = b.getBoundingClientRect(), z = el("accueil").getBoundingClientRect(), f = b.querySelector(".facade").getBoundingClientRect(), x = r.left - z.left + r.width / 2 - 22;
  if (p.dataset.va) { return; } bruit("porte"); if (CALME) { entrer(id); return; }
  p.dataset.va = "1"; p.style.top = (f.bottom - z.top - 40) + "px"; p.style.transition = "transform .55s cubic-bezier(.3,.7,.3,1)"; p.style.transform = "translateX(" + x + "px) rotate(" + Math.round(x * 2.6) + "deg)";
  setTimeout(function () { p.dataset.va = ""; entrer(id); }, 600);
}
function placerPiece() { var p = el("piece25"), f = document.querySelector(".facade"), z = el("accueil").getBoundingClientRect(); if (!f || !z.width) { return; } p.style.transition = "none"; p.style.transform = "translateX(8px)"; p.style.top = (f.getBoundingClientRect().bottom - z.top - 40) + "px"; }
function entrer(id, an) {
  var A = actDe(id), a; if (!A) { sortir(); return; }
  a = an || MEM.an || 5; if (A.an.indexOf(a) < 0) { a = A.an.slice().sort(function (x, y) { return Math.abs(x - a) - Math.abs(y - a); })[0]; }
  SC.id = id; SC.an = a; document.body.className = "dans"; document.body.style.setProperty("--c", A.coul); document.body.style.setProperty("--cf", teinte(A.coul, -0.42)); document.body.style.setProperty("--cp", teinte(A.coul, 0.86)); document.body.style.setProperty("--cm", teinte(A.coul, 0.6));
  el("accueil").hidden = true; el("dedans").hidden = false; el("nomAct").textContent = A.nom;
  rendre(el("niveaux"), A.an.length < 2 ? [] : A.an.map(function (n) { return bt(rang(n), "", function () { MEM.an = n; garder(); entrer(id, n); }, { "aria-pressed": n == a ? "true" : "false", "aria-label": rang(n) + " année" }); })); el("niveaux").hidden = A.an.length < 2;
  el("scene").scrollTop = 0; el("scene").textContent = ""; A.lancer(el("scene"), a); try { history.replaceState(null, "", "#" + id); } catch (e) { return; }
}
function sortir() { SC.id = ""; TJ = null; document.body.className = ""; el("accueil").hidden = false; el("dedans").hidden = true; dessinerRue(); placerPiece(); try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { return; } }
function lireAdresse() { var id = location.hash.substr(1); if (actDe(id)) { if (SC.id != id) { entrer(id); } } else if (SC.id) { sortir(); } }
(function () {
  var d = document, r = d.documentElement;
  el("bRetour").addEventListener("click", sortir); chaque(".bProf", function (b) { b.addEventListener("click", ouvrirProf); }); el("bParle").addEventListener("click", ouvrirParle);
  chaque(".bSon", function (b) { function m() { chaque(".bSon", function (x) { x.textContent = SON.oui ? "Son ouvert" : "Son fermé"; x.setAttribute("aria-pressed", SON.oui ? "true" : "false"); }); } m(); b.addEventListener("click", function () { SON.oui = !SON.oui; MEM.son = SON.oui; garder(); m(); bruit("sou"); }); });
  chaque(".bPlein", function (b) { b.addEventListener("click", function () { var p; if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; } try { p = (r.requestFullscreen || r.webkitRequestFullscreen).call(r); if (p && p.catch) { p.catch(function () { dire("Le plein écran est bloqué ici."); }); } } catch (e) { dire("Le plein écran est bloqué ici."); } }); });
  ["fullscreenchange", "webkitfullscreenchange"].forEach(function (n) { d.addEventListener(n, function () { chaque(".bPlein", function (b) { b.textContent = d.fullscreenElement || d.webkitFullscreenElement ? "Quitter le plein écran" : "Plein écran"; }); }); });
  chaque("dialog", function (g) { g.querySelector(".fermer").addEventListener("click", function () { g.close(); }); g.addEventListener("click", function (e) { if (e.target === g) { g.close(); } }); });
  window.addEventListener("hashchange", lireAdresse); window.addEventListener("resize", placerPiece);
  el("piece25").innerHTML = sou(25); dessinerRue(); lireAdresse(); placerPiece(); if (d.fonts && d.fonts.ready) { d.fonts.ready.then(placerPiece); }
})();

/* TINTAMARRE, la salle de musique de la classe. Outil conçu par M. Rodrigue Oligny, EAO */
var NB = String.fromCharCode(160), PI2 = Math.PI * 2, salle = "", CALME = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
var TEXTE = "Atkinson Hyperlegible Next, sans-serif", TITRE = "Gabarito, Atkinson Hyperlegible Next, sans-serif";
function el(id) { return document.getElementById(id); }
function lire(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
function ecrire(k, v) { try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
function choisir(l) { return l[Math.floor(Math.random() * l.length)]; }
function melanger(l) { var r = l.slice(), i, j, t; for (i = r.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
function piger(l, avant) { var i; do { i = Math.floor(Math.random() * l.length); } while (i == avant && l.length > 1); return i; }
function presse(b, oui) { b.setAttribute("aria-pressed", oui ? "true" : "false"); }
function chaque(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
function creer(tag, cls, txt) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (txt !== undefined) { e.textContent = txt; } return e; }
function bouton(txt, cls, fn) { var b = creer("button", cls, txt); b.type = "button"; b.addEventListener("click", function () { fn(b); }); return b; }
function entre(v, a, b) { return Math.max(a, Math.min(b, v)); }
var minuterieAvis = null;
function dire(txt) { var a = el("avis"); a.textContent = txt; a.className = "vu"; clearTimeout(minuterieAvis); minuterieAvis = setTimeout(function () { a.className = ""; }, 5200); }

/* ---------- les huit tubes : code de couleurs habituel des tubes musicaux ---------- */
var TUBES = [
  { m: 60, n: "do", c: "#e5252a", e: "#ffffff", cm: 63 }, { m: 62, n: "ré", c: "#f5821f", e: "#1b1b3a", cm: 56 }, { m: 64, n: "mi", c: "#fbd914", e: "#1b1b3a", cm: 50 }, { m: 65, n: "fa", c: "#a5cf3b", e: "#1b1b3a", cm: 47 },
  { m: 67, n: "sol", c: "#00845a", e: "#ffffff", cm: 42 }, { m: 69, n: "la", c: "#5a3c9c", e: "#ffffff", cm: 37 }, { m: 71, n: "si", c: "#d92f8a", e: "#ffffff", cm: 33 }, { m: 72, n: "do aigu", c: "#e5252a", e: "#ffffff", cm: 31 }
];
var DIATO = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 }, NOMS12 = ["do", "do#", "ré", "mib", "mi", "fa", "fa#", "sol", "lab", "la", "sib", "si"];
function mod12(m) { return ((m % 12) + 12) % 12; }
function coulMidi(m) { var k = DIATO[mod12(m)]; return k === undefined ? "#7b8199" : TUBES[k].c; }
function encreMidi(m) { var k = DIATO[mod12(m)]; return k === undefined ? "#ffffff" : TUBES[k].e; }
function nomMidi(m) { return NOMS12[mod12(m)]; }
function plier(m) { while (m < 60) { m += 12; } while (m > 72) { m -= 12; } return m; }
function tubeDe(m) { var i; m = plier(m); for (i = 0; i < 8; i++) { if (TUBES[i].m == m) { return i; } } return -1; }
function coulLame(k) { return coulMidi(lamesPetits().midi[k]); }
function encreSur(hex) { var i; for (i = 0; i < 8; i++) { if (TUBES[i].c == hex) { return TUBES[i].e; } } return "#1b1b3a"; }

/* ---------- le son ---------- */
var MUS = { son: true, ac: null, sortie: null, souffle: null, instr: "piano", tempo: 100, lecture: null };
function audio() {
  var C, comp, i, d;
  if (!MUS.ac) {
    try {
      C = window.AudioContext || window.webkitAudioContext; MUS.ac = new C();
      comp = MUS.ac.createDynamicsCompressor(); MUS.sortie = MUS.ac.createGain(); MUS.sortie.gain.value = MUS.son ? 0.75 : 0;
      MUS.sortie.connect(comp); comp.connect(MUS.ac.destination);
      MUS.souffle = MUS.ac.createBuffer(1, Math.floor(MUS.ac.sampleRate * 0.4), MUS.ac.sampleRate);
      d = MUS.souffle.getChannelData(0);
      for (i = 0; i < d.length; i++) { d[i] = Math.random() * 2 - 1; }
    } catch (e) { MUS.ac = null; }
  }
  if (MUS.ac && MUS.ac.state == "suspended") { try { MUS.ac.resume(); } catch (e2) {} }
  return MUS.ac;
}
function sonPret() { var ac = audio(); if (!ac) { dire("Cet appareil ne peut pas jouer de son ici."); } return ac; }
function nouveauBus() { var g = MUS.ac.createGain(); g.connect(MUS.sortie); return g; }
function couperBus(bus) { try { bus.gain.setTargetAtTime(0, MUS.ac.currentTime, 0.03); } catch (e) {} setTimeout(function () { try { bus.disconnect(); } catch (e2) {} }, 400); }
function majLecteur() { var L = MUS.lecture; el("bJouerR").textContent = (L && L.type == "rythme") ? "Arrêter" : "Écouter ma partition"; }
function arreterMusique() {
  var Lc = MUS.lecture;
  if (!Lc) { return; }
  MUS.lecture = null;
  (Lc.minuteries || []).forEach(function (m) { clearTimeout(m); });
  if (Lc.bus) { couperBus(Lc.bus); }
  if (Lc.fin) { Lc.fin(); }
  RY.joue = -1; dessinerPortee(); PM.joue = -1; redessinerPetits(); majLecteur();
}
function finPrevue(Lc, s) { Lc.minuteries = Lc.minuteries || []; Lc.minuteries.push(setTimeout(function () { if (MUS.lecture === Lc) { arreterMusique(); } }, s * 1000)); }

/* ---------- le transport : une horloge en temps musicaux, qui suit le tempo et peut boucler ---------- */
var TR = null;
function trPos() { if (!TR) { return 0; } if (TR.pause) { return TR.aPause; } return TR.a0 + (MUS.ac.currentTime - TR.t0) * TR.tempo / 60; }
function trTemps() { var A = trPos(); if (!TR) { return 0; } return TR.debut + (A < 0 || !TR.boucle ? A : A % TR.duree); }
function trJouer(o) {
  var ac = sonPret();
  if (!ac) { return null; }
  trStop(true); arreterMusique();
  o.duree = o.fin - o.debut; o.bus = nouveauBus(); o.t0 = ac.currentTime + 0.12; o.a0 = -(o.decompte || 0); o.tour = 0; o.i = 0; o.pause = false; o.clic = o.a0;
  o.evts = o.evts.filter(function (e) { return e.b >= o.debut - 0.001 && e.b < o.fin - 0.001; }).sort(function (a, b) { return a.b - b.b; });
  TR = o; o.min = setInterval(trAvance, 25); trAvance(); return o;
}
function trAvance() {
  var o = TR, ac = MUS.ac, A, lim, e, a, t;
  if (!o || o.pause) { return; }
  A = trPos(); lim = A + 0.14 * o.tempo / 60;
  while (o.clic < 0 && o.clic <= lim) { t = Math.max(ac.currentTime, o.t0 + (o.clic - o.a0) * 60 / o.tempo); jouerNote(o.bus, "batons", 0, t, 0.05, Math.abs(o.clic + o.decompte) < 0.01 ? 0.9 : 0.6); o.clic += 1; }
  while (o.evts.length) {
    if (o.i >= o.evts.length) { if (!o.boucle) { break; } o.i = 0; o.tour++; }
    e = o.evts[o.i]; a = o.tour * o.duree + e.b - o.debut;
    if (a > lim) { break; }
    e.f(Math.max(ac.currentTime, o.t0 + (a - o.a0) * 60 / o.tempo), 60 / o.tempo, o.bus); o.i++;
  }
  if (!o.boucle && A >= o.duree + (o.queue || 0.4)) { trStop(); if (o.fini) { o.fini(); } }
}
function trTempo(v) { if (TR) { TR.a0 = trPos(); TR.t0 = MUS.ac.currentTime; TR.tempo = v; if (TR.pause) { TR.a0 = TR.aPause; } } }
function trPause() { if (!TR) { return; } if (TR.pause) { TR.a0 = TR.aPause; TR.t0 = MUS.ac.currentTime + 0.05; TR.pause = false; } else { TR.aPause = trPos(); TR.pause = true; } }
function trStop(muet) { var o = TR; if (!o) { return; } TR = null; clearInterval(o.min); couperBus(o.bus); if (o.arret && !muet) { o.arret(); } }

function trTour() { return TR && TR.boucle ? Math.max(0, Math.floor(trPos() / TR.duree)) : 0; }
function coupFait(c) { return c.fait !== undefined && c.fait === trTour(); }

/* ---------- dessin ---------- */
function toileNette(c) {
  var r = c.getBoundingClientRect(), k = Math.min(2, window.devicePixelRatio || 1), w = Math.max(10, Math.round(r.width * k)), h = Math.max(10, Math.round(r.height * k)), x = c.getContext("2d");
  if (c.width != w || c.height != h) { c.width = w; c.height = h; }
  x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, r.width, r.height); return { x: x, L: r.width, H: r.height };
}
function rond(x, a, b, l, h, r) { r = Math.max(0, Math.min(r, l / 2, h / 2)); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + l, b, a + l, b + h, r); x.arcTo(a + l, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + l, b, r); x.closePath(); }
function teinte(hex, f) { var n = parseInt(hex.substr(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (v) { return Math.round(f > 0 ? v + (255 - v) * f : v * (1 + f)); }); return "rgb(" + c.join(",") + ")"; }
/* un tube debout, vu de face : corps, reflet, ouverture */
function dessinerTube(x, cx, y, l, h, coul, vif) {
  var g = x.createLinearGradient(cx - l / 2, 0, cx + l / 2, 0), e = l * 0.16;
  g.addColorStop(0, teinte(coul, -0.16)); g.addColorStop(0.22, teinte(coul, vif ? 0.55 : 0.28)); g.addColorStop(0.45, teinte(coul, vif ? 0.2 : 0)); g.addColorStop(1, teinte(coul, -0.22));
  x.fillStyle = g; x.beginPath(); x.moveTo(cx - l / 2, y); x.lineTo(cx - l / 2, y + h); x.ellipse(cx, y + h, l / 2, e, 0, Math.PI, 0, true); x.lineTo(cx + l / 2, y); x.closePath(); x.fill();
  x.fillStyle = teinte(coul, -0.5); x.beginPath(); x.ellipse(cx, y, l / 2, e, 0, 0, PI2); x.fill();
  x.strokeStyle = teinte(coul, vif ? 0.6 : 0.2); x.lineWidth = Math.max(2, l * 0.05); x.stroke();
}
function ajuster(x, txt, max, taille, poids, fam) { do { x.font = poids + " " + taille + "px " + fam; taille -= 1; } while (x.measureText(txt).width > max && taille > 9); return taille + 1; }

/* une boucle d'affichage par salle */
var RENDUS = {};
(function () { function tour() { requestAnimationFrame(tour); if (RENDUS[salle]) { RENDUS[salle](); } } requestAnimationFrame(tour); })();
/* ===== base extraite de l'Atelier Tourbillon : moteur de son, écriture sur portée, petits musiciens ===== */
function enveloppe(g, t, att, tenue, rel, niveau) {
  var haut = t + Math.max(att + 0.01, tenue);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(niveau, t + att);
  g.gain.setValueAtTime(niveau, haut); g.gain.exponentialRampToValueAtTime(0.0001, haut + rel);
  return haut + rel + 0.05;
}
function frappe(g, t, niveau, chute) {
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(niveau, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + chute);
  return t + chute + 0.05;
}
function demarrer(liste, t, fin) { liste.forEach(function (o) { o.start(t); o.stop(fin); }); }
function jouerNote(dest, sorte, midi, quand, duree, force) {
  var ac = MUS.ac, f = 440 * Math.pow(2, (midi - 69) / 12), g = ac.createGain(), o1, o2, g2, fl, lfo, gl, fin, src;
  g.connect(dest);
  if (sorte == "cordes") {
    o1 = ac.createOscillator(); o2 = ac.createOscillator(); fl = ac.createBiquadFilter(); lfo = ac.createOscillator(); gl = ac.createGain();
    o1.type = "sawtooth"; o2.type = "sawtooth"; o1.frequency.value = f; o2.frequency.value = f; o2.detune.value = 9;
    fl.type = "lowpass"; fl.frequency.value = Math.min(6000, 1200 + f * 2.2); fl.Q.value = 0.6;
    lfo.frequency.value = 5.4; gl.gain.value = f * 0.005; lfo.connect(gl); gl.connect(o1.frequency); gl.connect(o2.frequency);
    o1.connect(fl); o2.connect(fl); fl.connect(g);
    fin = enveloppe(g, quand, 0.07, duree, 0.22, force * 0.2);
    demarrer([o1, o2, lfo], quand, fin);
  } else if (sorte == "bois") {
    o1 = ac.createOscillator(); o2 = ac.createOscillator(); g2 = ac.createGain(); fl = ac.createBiquadFilter();
    o1.type = "triangle"; o2.type = "sine"; o1.frequency.value = f; o2.frequency.value = f * 2; g2.gain.value = 0.22;
    fl.type = "lowpass"; fl.frequency.value = 2600;
    o1.connect(fl); o2.connect(g2); g2.connect(fl); fl.connect(g);
    fin = enveloppe(g, quand, 0.05, duree, 0.1, force * 0.5);
    demarrer([o1, o2], quand, fin);
  } else if (sorte == "cuivres") {
    o1 = ac.createOscillator(); o2 = ac.createOscillator(); g2 = ac.createGain(); fl = ac.createBiquadFilter();
    o1.type = "sawtooth"; o2.type = "square"; o1.frequency.value = f; o2.frequency.value = f; g2.gain.value = 0.25;
    fl.type = "lowpass"; fl.Q.value = 3; fl.frequency.setValueAtTime(350, quand); fl.frequency.linearRampToValueAtTime(Math.min(7000, 900 + f * 4), quand + 0.08);
    o1.connect(fl); o2.connect(g2); g2.connect(fl); fl.connect(g);
    fin = enveloppe(g, quand, 0.035, duree, 0.12, force * 0.19);
    demarrer([o1, o2], quand, fin);
  } else if (sorte == "tambour") {
    o1 = ac.createOscillator(); o1.type = "sine";
    o1.frequency.setValueAtTime(165, quand); o1.frequency.exponentialRampToValueAtTime(48, quand + 0.16);
    o1.connect(g); fin = frappe(g, quand, force * 0.95, 0.32); demarrer([o1], quand, fin);
  } else if (sorte == "caisse") {
    src = ac.createBufferSource(); src.buffer = MUS.souffle; fl = ac.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = 2200; fl.Q.value = 0.7;
    o1 = ac.createOscillator(); o1.type = "triangle"; o1.frequency.value = 200; g2 = ac.createGain(); g2.gain.value = 0.5;
    src.connect(fl); fl.connect(g); o1.connect(g2); g2.connect(g);
    fin = frappe(g, quand, force * 0.6, 0.16); demarrer([src, o1], quand, fin);
  } else if (sorte == "clochette") {
    o1 = ac.createOscillator(); o2 = ac.createOscillator(); g2 = ac.createGain();
    o1.type = "sine"; o2.type = "sine"; o1.frequency.value = f * 2; o2.frequency.value = f * 5.52; g2.gain.value = 0.3;
    o1.connect(g); o2.connect(g2); g2.connect(g);
    fin = frappe(g, quand, force * 0.32, 1.0); demarrer([o1, o2], quand, fin);
  } else if (sorte == "triangle") {
    o1 = ac.createOscillator(); o2 = ac.createOscillator(); g2 = ac.createGain();
    o1.type = "sine"; o2.type = "sine"; o1.frequency.value = f; o2.frequency.value = f * 2.4; g2.gain.value = 0.4;
    o1.connect(g); o2.connect(g2); g2.connect(g);
    fin = frappe(g, quand, force * 0.3, Math.max(0.1, duree)); demarrer([o1, o2], quand, fin);
  } else if (sorte == "maracas") {
    src = ac.createBufferSource(); src.buffer = MUS.souffle; src.loop = true; fl = ac.createBiquadFilter(); fl.type = "highpass"; fl.frequency.value = 5200;
    src.connect(fl); fl.connect(g);
    fin = enveloppe(g, quand, 0.012, duree, 0.05, force * 0.4); demarrer([src], quand, fin);
  } else if (sorte == "batons") {
    o1 = ac.createOscillator(); o2 = ac.createOscillator(); g2 = ac.createGain();
    o1.type = "sine"; o2.type = "sine"; o1.frequency.value = midi ? f : 1150; o2.frequency.value = (midi ? f : 1150) * 1.51; g2.gain.value = 0.5;
    o1.connect(g); o2.connect(g2); g2.connect(g);
    fin = frappe(g, quand, force * 0.55, 0.07); demarrer([o1, o2], quand, fin);
  } else if (sorte == "pince") {
    o1 = ac.createOscillator(); fl = ac.createBiquadFilter(); o1.type = "sawtooth"; o1.frequency.value = f;
    fl.type = "lowpass"; fl.Q.value = 1; fl.frequency.setValueAtTime(Math.min(6000, f * 9), quand); fl.frequency.exponentialRampToValueAtTime(Math.max(200, f * 1.5), quand + Math.max(0.1, duree) * 0.8);
    o1.connect(fl); fl.connect(g);
    fin = frappe(g, quand, force * 0.4, Math.max(0.1, duree)); demarrer([o1], quand, fin);
  } else if (sorte == "piano") {
    o1 = ac.createOscillator(); o2 = ac.createOscillator(); g2 = ac.createGain(); fl = ac.createBiquadFilter();
    o1.type = "triangle"; o2.type = "sawtooth"; o1.frequency.value = f; o2.frequency.value = f; o2.detune.value = 4; g2.gain.value = 0.22;
    fl.type = "lowpass"; fl.frequency.setValueAtTime(Math.min(7000, f * 7), quand); fl.frequency.exponentialRampToValueAtTime(Math.max(300, f * 2), quand + Math.max(0.1, duree));
    o1.connect(fl); o2.connect(g2); g2.connect(fl); fl.connect(g);
    fin = frappe(g, quand, force * 0.5, Math.max(0.1, duree)); demarrer([o1, o2], quand, fin);
  } else {
    o1 = ac.createOscillator(); o2 = ac.createOscillator(); g2 = ac.createGain();
    o1.type = "sine"; o2.type = "sine"; o1.frequency.value = f; o2.frequency.value = f * 4; g2.gain.value = 0.25;
    o1.connect(g); o2.connect(g2); g2.connect(g);
    fin = frappe(g, quand, force * 0.6, 0.45); demarrer([o1, o2], quand, fin);
  }
}

/* =====================================================================
   VRAIS INSTRUMENTS : des notes enregistrées remplacent les sons de synthèse
   ===================================================================== */
var SONS = { actif: lire("tintamarre.vraisSons") != "non", tampons: {}, demande: {}, pret: 0 };
var NOTESVRAIES = { piano: [36, 48, 55, 60, 67, 72, 79, 84, 96], violon: [55, 60, 64, 69, 72, 76, 81, 84], violoncelle: [36, 43, 48, 55, 60], flute: [60, 64, 69, 72, 76, 81, 84, 88], clarinette: [50, 53, 58, 62, 65, 70, 74], trompette: [53, 60, 63, 67, 70, 74, 77, 81], xylophone: [67, 72, 79, 84, 91, 96], guitare: [40, 45, 50, 55, 59, 64, 69, 76] };
var PERCUSVRAIES = ["tambour", "caisse", "triangle", "maracas", "batons"];
function chargerSon(nom) {
  if (SONS.demande[nom] || !MUS.ac) { return; }
  SONS.demande[nom] = true;
  fetch("sons/" + nom + ".mp3").then(function (r) { if (!r.ok) { throw new Error("absent"); } return r.arrayBuffer(); })
    .then(function (b) { return new Promise(function (ok, non) { MUS.ac.decodeAudioData(b, ok, non); }); })
    .then(function (t) { SONS.tampons[nom] = t; SONS.pret++; }).catch(function () {});
}
function chargerSons() { Object.keys(NOTESVRAIES).forEach(function (i) { NOTESVRAIES[i].forEach(function (m) { chargerSon(i + "-" + m); }); }); PERCUSVRAIES.forEach(chargerSon); }
function instrumentVrai(sorte, midi) {
  if (sorte == "cordes") { return midi >= 60 ? "violon" : "violoncelle"; }
  if (sorte == "bois") { return midi >= 60 ? "flute" : "clarinette"; }
  if (sorte == "cuivres") { return "trompette"; }
  if (sorte == "pince") { return "guitare"; }
  if (sorte == "xylo") { return "xylophone"; }
  return NOTESVRAIES[sorte] ? sorte : "";
}
function vraieNote(dest, sorte, midi, quand, duree, force) {
  var ac = MUS.ac, i = instrumentVrai(sorte, midi), t, taux = 1, s, g, libre, fin, m, niveau;
  if (i) {
    m = NOTESVRAIES[i].filter(function (n) { return SONS.tampons[i + "-" + n]; }).sort(function (a, b) { return Math.abs(a - midi) - Math.abs(b - midi); })[0];
    if (m === undefined || Math.abs(m - midi) > 14) { return false; }
    t = SONS.tampons[i + "-" + m]; taux = Math.pow(2, (midi - m) / 12);
  } else if (PERCUSVRAIES.indexOf(sorte) >= 0) { t = SONS.tampons[sorte]; if (sorte == "batons" && midi == 96) { return false; } }
  if (!t) { return false; }
  s = ac.createBufferSource(); g = ac.createGain(); s.buffer = t; s.playbackRate.value = taux; s.connect(g); g.connect(dest);
  niveau = Math.max(0.0002, force) * (i ? 1.5 : 1.1); libre = !i || i == "piano" || i == "guitare" || i == "xylophone";
  quand = Math.max(quand, ac.currentTime); fin = quand + Math.max(0.09, libre ? Math.max(duree, i == "xylophone" || !i ? 0.5 : duree * 1.05) : duree);
  g.gain.setValueAtTime(0.0001, quand); g.gain.linearRampToValueAtTime(niveau, quand + 0.008); g.gain.setValueAtTime(niveau, Math.max(quand + 0.01, fin - 0.02)); g.gain.exponentialRampToValueAtTime(0.0001, fin + (libre ? 0.25 : 0.14));
  s.start(quand); s.stop(fin + 0.3); return true;
}
(function () {
  var vieux = jouerNote, vieilAudio = audio;
  jouerNote = function (dest, sorte, midi, quand, duree, force) { if (SONS.actif && vraieNote(dest, sorte, midi, quand, duree, force)) { return; } vieux(dest, sorte, midi, quand, duree, force); };
  audio = function () { var ac = vieilAudio(); if (ac && !SONS.lance) { SONS.lance = true; chargerSons(); } return ac; };
})();

/* ---------- instruments ajoutés, et le son du tube frappé ---------- */
NOTESVRAIES.hautbois = [60, 65, 70, 75, 80]; NOTESVRAIES.basson = [36, 42, 48, 54, 60]; NOTESVRAIES.saxophone = [52, 57, 62, 67, 72, 77]; NOTESVRAIES.cor = [43, 49, 55, 61, 67];
NOTESVRAIES.trombone = [40, 46, 52, 58, 64]; NOTESVRAIES.tuba = [29, 35, 41, 47, 53]; NOTESVRAIES.contrebasse = [31, 36, 41, 47, 52]; NOTESVRAIES.harpe = [48, 55, 62, 69, 76, 84];
PERCUSVRAIES = PERCUSVRAIES.concat(["cymbale", "tambourin", "castagnettes", "grosse", "mains"]);
var DOSAGE = { contrebasse: 0.62, harpe: 0.55, hautbois: 0.6, basson: 0.55, saxophone: 0.55, trombone: 0.55, tuba: 0.6, xylophone: 0.6 };
var REPLI = { hautbois: "bois", basson: "bois", saxophone: "bois", flute: "bois", clarinette: "bois", cor: "cuivres", trombone: "cuivres", tuba: "cuivres", trompette: "cuivres", violon: "cordes", violoncelle: "cordes", contrebasse: "cordes", harpe: "pince", guitare: "pince", xylophone: "xylo", cymbale: "caisse", tambourin: "maracas", castagnettes: "batons", grosse: "tambour", mains: "caisse" };
/* les enregistrements sont réunis en deux paquets, pour déposer peu de fichiers sur le site */
var PAQUETS = {}, INDEXS = {"batons":["base",0,16553],"caisse":["base",16553,16553],"castagnettes":["base",33106,3805],"cymbale":["base",36911,19688],"grosse":["base",56599,1715],"mains":["base",58314,5895],"maracas":["base",64209,16553],"piano-36":["base",80762,29301],"piano-48":["base",110063,29301],"piano-55":["base",139364,29301],"piano-60":["base",168665,29301],"piano-67":["base",197966,29301],"piano-72":["base",227267,29301],"piano-79":["base",256568,29301],"piano-84":["base",285869,29301],"piano-96":["base",315170,20106],"tambour":["base",335276,16553],"tambourin":["base",351829,6313],"triangle":["base",358142,16553],"xylophone-67":["base",374695,10075],"xylophone-72":["base",384770,10075],"xylophone-79":["base",394845,10075],"xylophone-84":["base",404920,10075],"xylophone-91":["base",414995,10075],"xylophone-96":["base",425070,10075],"basson-36":["orchestre",0,21359],"basson-42":["orchestre",21359,21359],"basson-48":["orchestre",42718,21359],"basson-54":["orchestre",64077,21359],"basson-60":["orchestre",85436,21359],"clarinette-50":["orchestre",106795,26166],"clarinette-53":["orchestre",132961,26166],"clarinette-58":["orchestre",159127,26166],"clarinette-62":["orchestre",185293,26166],"clarinette-65":["orchestre",211459,26166],"clarinette-70":["orchestre",237625,26166],"clarinette-74":["orchestre",263791,26166],"contrebasse-31":["orchestre",289957,21150],"contrebasse-36":["orchestre",311107,21150],"contrebasse-41":["orchestre",332257,21150],"contrebasse-47":["orchestre",353407,21150],"contrebasse-52":["orchestre",374557,21150],"cor-43":["orchestre",395707,21359],"cor-49":["orchestre",417066,21359],"cor-55":["orchestre",438425,21359],"cor-61":["orchestre",459784,21359],"cor-67":["orchestre",481143,21359],"flute-60":["orchestre",502502,26166],"flute-64":["orchestre",528668,26166],"flute-69":["orchestre",554834,26166],"flute-72":["orchestre",581000,26166],"flute-76":["orchestre",607166,26166],"flute-81":["orchestre",633332,26166],"flute-84":["orchestre",659498,26166],"flute-88":["orchestre",685664,26166],"guitare-40":["orchestre",711830,23031],"guitare-45":["orchestre",734861,23031],"guitare-50":["orchestre",757892,23031],"guitare-55":["orchestre",780923,23031],"guitare-59":["orchestre",803954,23031],"guitare-64":["orchestre",826985,23031],"guitare-69":["orchestre",850016,23031],"guitare-76":["orchestre",873047,12582],"harpe-48":["orchestre",885629,21359],"harpe-55":["orchestre",906988,21359],"harpe-62":["orchestre",928347,21359],"harpe-69":["orchestre",949706,21359],"harpe-76":["orchestre",971065,18016],"harpe-84":["orchestre",989081,13836],"hautbois-60":["orchestre",1002917,21359],"hautbois-65":["orchestre",1024276,21359],"hautbois-70":["orchestre",1045635,21359],"hautbois-75":["orchestre",1066994,21359],"hautbois-80":["orchestre",1088353,21359],"saxophone-52":["orchestre",1109712,21359],"saxophone-57":["orchestre",1131071,21150],"saxophone-62":["orchestre",1152221,21359],"saxophone-67":["orchestre",1173580,21359],"saxophone-72":["orchestre",1194939,21359],"saxophone-77":["orchestre",1216298,21359],"trombone-40":["orchestre",1237657,21150],"trombone-46":["orchestre",1258807,21359],"trombone-52":["orchestre",1280166,21359],"trombone-58":["orchestre",1301525,21359],"trombone-64":["orchestre",1322884,21359],"trompette-60":["orchestre",1344243,26166],"trompette-53":["orchestre",1370409,26166],"trompette-70":["orchestre",1396575,26166],"trompette-63":["orchestre",1422741,26166],"trompette-67":["orchestre",1448907,26166],"trompette-74":["orchestre",1475073,26166],"trompette-77":["orchestre",1501239,26166],"trompette-81":["orchestre",1527405,26166],"tuba-29":["orchestre",1553571,21150],"tuba-35":["orchestre",1574721,21359],"tuba-41":["orchestre",1596080,21150],"tuba-47":["orchestre",1617230,21150],"tuba-53":["orchestre",1638380,21359],"violon-55":["orchestre",1659739,26166],"violon-60":["orchestre",1685905,26166],"violon-64":["orchestre",1712071,26166],"violon-69":["orchestre",1738237,26166],"violon-72":["orchestre",1764403,26166],"violon-76":["orchestre",1790569,26166],"violon-81":["orchestre",1816735,26166],"violon-84":["orchestre",1842901,26166],"violoncelle-36":["orchestre",1869067,26166],"violoncelle-43":["orchestre",1895233,26166],"violoncelle-48":["orchestre",1921399,25539],"violoncelle-55":["orchestre",1946938,23867],"violoncelle-60":["orchestre",1970805,26166]};
chargerSon = function (nom) {
  var I = INDEXS[nom];
  if (SONS.demande[nom] || !MUS.ac || !I) { return; }
  SONS.demande[nom] = true;
  if (!PAQUETS[I[0]]) { PAQUETS[I[0]] = fetch("sons/" + I[0] + ".bin").then(function (r) { if (!r.ok) { throw new Error("absent"); } return r.arrayBuffer(); }); }
  PAQUETS[I[0]].then(function (b) { return new Promise(function (ok, non) { MUS.ac.decodeAudioData(b.slice(I[1], I[1] + I[2]), ok, non); }); })
    .then(function (t) { SONS.tampons[nom] = t; SONS.pret++; }).catch(function () {});
};
function chargerInstrument(i) { if (NOTESVRAIES[i]) { NOTESVRAIES[i].forEach(function (m) { chargerSon(i + "-" + m); }); } else { chargerSon(i); } }
chargerSons = function () { chargerInstrument("piano"); chargerInstrument("xylophone"); PERCUSVRAIES.forEach(chargerSon); };
function sonTube(dest, midi, quand, force) {
  var ac = MUS.ac, f = 440 * Math.pow(2, (midi - 69) / 12), g = ac.createGain(), fin, bruit = ac.createBufferSource(), fl = ac.createBiquadFilter(), gb = ac.createGain();
  g.connect(dest);
  [[1, 1, 0.55], [2.01, 0.42, 0.26], [3.03, 0.2, 0.15], [4.08, 0.1, 0.09]].forEach(function (p) {
    var o = ac.createOscillator(), a = ac.createGain(); o.type = "sine"; o.frequency.setValueAtTime(f * p[0] * 1.012, quand); o.frequency.exponentialRampToValueAtTime(f * p[0], quand + 0.04);
    o.connect(a); a.connect(g); fin = frappe(a, quand, force * 0.62 * p[1], p[2]); o.start(quand); o.stop(fin);
  });
  bruit.buffer = MUS.souffle; fl.type = "bandpass"; fl.frequency.value = Math.min(1500, f * 2.4); fl.Q.value = 0.8; bruit.connect(fl); fl.connect(gb); gb.connect(g); fin = frappe(gb, quand, force * 0.5, 0.045); bruit.start(quand); bruit.stop(fin);
}
(function () {
  var avant = jouerNote;
  jouerNote = function (dest, sorte, midi, quand, duree, force) {
    var i;
    if (sorte == "tube") { sonTube(dest, midi, Math.max(quand, MUS.ac.currentTime), force); return; }
    i = instrumentVrai(sorte, midi); if (i) { chargerInstrument(i); force *= DOSAGE[i] || 1; }
    if (vraieNote(dest, sorte, midi, quand, duree, force)) { return; }
    avant(dest, REPLI[sorte] || sorte, midi, quand, duree, force);
  };
})();

var VALEURS = [["ronde", "Ronde", 4, false], ["blanchep", "Blanche pointée", 3, false], ["blanche", "Blanche", 2, false], ["noirep", "Noire pointée", 1.5, false], ["noire", "Noire", 1, false],
  ["croche", "Croche", 0.5, false], ["pause", "Pause", 4, true], ["demipause", "Demi-pause", 2, true], ["soupir", "Soupir", 1, true], ["demisoupir", "Demi-soupir", 0.5, true]];
var NUANCES = [["p", "p", "Piano" + NB + ": on joue doux."], ["mf", "mf", "Mezzo forte" + NB + ": on joue moyennement fort."], ["f", "f", "Forte" + NB + ": on joue fort."], ["cresc", "", "Crescendo" + NB + ": de plus en plus fort."], ["decresc", "", "Decrescendo" + NB + ": de plus en plus doux."]];
var ALTERATIONS = [[0, "Aucune"], [1, "Dièse"], [-1, "Bémol"]];
var COMPTINES = [
  "Flo-con blanc, flo-con lé-ger, viens dan-ser sur mon nez",
  "Tam-bour bat, tam-bour rit, tout le mon-de dan-se i-ci",
  "La pluie tom-be, plic et ploc, sur le toit de mon é-co-le",
  "Un o-ri-gnal en pa-tins glis-se, glis-se ce ma-tin",
  "Pe-tit chat gris dort sous la lu-ne",
  "Le vent souf-fle dans les pins, la fo-rêt chan-te sans fin"
];
var MIDI_PORTEE = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81];
var NOMS_PORTEE = ["do", "ré", "mi", "fa", "sol", "la", "si", "do", "ré", "mi", "fa", "sol", "la"];
var RY = { temps: 4, valeur: "noire", alter: 0, nuance: "mf", notes: [], texte: COMPTINES[0], joue: -1, comptine: 0 };
var PX0 = 40, PCLEF = 150, PMW = (1440 - 80 - 150) / 4, PTOP = [150, 440], ENCRE = "#1b1b3a";
var portee = el("portee"), rctx = portee.getContext("2d");
function valeurDe(id) { var i; for (i = 0; i < VALEURS.length; i++) { if (VALEURS[i][0] == id) { return VALEURS[i]; } } return VALEURS[4]; }
function direTemps(n) {
  if (n == 0.5) { return "un demi-temps"; }
  if (n == Math.floor(n)) { return n + " temps"; }
  return Math.floor(n) + " temps et demi";
}
function disposerRythme() {
  var items = [], mes = 0, pos = 0, i, n, V;
  for (i = 0; i < RY.notes.length; i++) {
    n = RY.notes[i]; V = valeurDe(n.v);
    if (pos + V[2] > RY.temps + 0.001) { mes++; pos = 0; }
    items.push({ n: n, V: V, mes: mes, pos: pos, i: i, x: PX0 + PCLEF + (mes % 4) * PMW + 36 + (pos / RY.temps) * (PMW - 50), top: PTOP[Math.floor(mes / 4) % 2] });
    pos += V[2];
    if (pos >= RY.temps - 0.001) { mes++; pos = 0; }
  }
  return { items: items, mes: mes, pos: pos };
}
function syllabes(txt) {
  var r = [];
  txt.split(" ").forEach(function (mot) {
    if (!mot) { return; }
    var bouts = mot.split("-").filter(function (b) { return b.length > 0; });
    bouts.forEach(function (b, i) { r.push(b + (i < bouts.length - 1 ? "-" : "")); });
  });
  return r;
}
function cleDeSol(c, x, top) {
  c.save(); c.translate(x, top); c.lineWidth = 4; c.lineCap = "round"; c.lineJoin = "round";
  c.beginPath(); c.moveTo(3, 68);
  c.bezierCurveTo(-6, 68, -10, 58, -3, 52);
  c.bezierCurveTo(6, 46, 18, 54, 16, 68);
  c.bezierCurveTo(14, 82, -4, 88, -16, 78);
  c.bezierCurveTo(-28, 68, -24, 46, -10, 30);
  c.bezierCurveTo(0, 18, 12, 6, 12, -10);
  c.bezierCurveTo(12, -22, 4, -30, -1, -22);
  c.bezierCurveTo(-6, -14, -4, -4, -2, 8);
  c.lineTo(8, 92);
  c.bezierCurveTo(10, 104, 0, 110, -8, 104);
  c.stroke();
  c.beginPath(); c.arc(-8, 100, 5.5, 0, PI2); c.fill();
  c.restore();
}
function dessinerSilence(c, x, top, id) {
  c.lineCap = "round"; c.lineJoin = "round";
  if (id == "pause") { c.fillRect(x - 13, top + 20, 26, 10); }
  else if (id == "demipause") { c.fillRect(x - 13, top + 30, 26, 10); }
  else if (id == "soupir") {
    c.lineWidth = 5; c.beginPath(); c.moveTo(x - 4, top + 13); c.lineTo(x + 6, top + 27); c.lineTo(x - 5, top + 41); c.lineTo(x + 5, top + 53); c.stroke();
    c.lineWidth = 3.5; c.beginPath(); c.moveTo(x + 5, top + 53); c.bezierCurveTo(x - 8, top + 46, x - 13, top + 60, x - 1, top + 68); c.stroke();
  } else {
    c.beginPath(); c.arc(x - 6, top + 30, 5, 0, PI2); c.fill();
    c.lineWidth = 3; c.beginPath(); c.moveTo(x - 6, top + 34); c.quadraticCurveTo(x + 3, top + 36, x + 8, top + 27); c.lineTo(x - 1, top + 60); c.stroke();
  }
}
function dessinerNote(c, x, y, id, haut, sansCrochet, surLigne) {
  var plein = (id == "noire" || id == "noirep" || id == "croche"), sx, sy;
  c.lineCap = "round";
  c.save(); c.translate(x, y);
  if (id == "ronde") { c.beginPath(); c.ellipse(0, 0, 13, 8, 0, 0, PI2); c.lineWidth = 4; c.stroke(); }
  else {
    c.rotate(-0.35); c.beginPath();
    if (plein) { c.ellipse(0, 0, 12.5, 8.5, 0, 0, PI2); c.fill(); }
    else { c.ellipse(0, 0, 11, 7, 0, 0, PI2); c.lineWidth = 3.2; c.stroke(); }
  }
  c.restore();
  if (id != "ronde") {
    sx = haut ? x + 11.5 : x - 11.5; sy = haut ? y - 62 : y + 62;
    c.lineWidth = 2.8; c.beginPath(); c.moveTo(sx, haut ? y - 3 : y + 3); c.lineTo(sx, sy); c.stroke();
    if (id == "croche" && !sansCrochet) {
      c.lineWidth = 3.2; c.beginPath(); c.moveTo(sx, sy);
      if (haut) { c.bezierCurveTo(sx + 4, sy + 18, sx + 20, sy + 22, sx + 14, sy + 42); }
      else { c.bezierCurveTo(sx + 4, sy - 18, sx + 20, sy - 22, sx + 14, sy - 42); }
      c.stroke();
    }
  }
  if (id == "blanchep" || id == "noirep") { c.beginPath(); c.arc(x + 23, y - (surLigne ? 5 : 0), 3.8, 0, PI2); c.fill(); }
}
function dessinerAlteration(c, x, y, a) {
  c.lineCap = "round"; c.lineWidth = 2.2; c.beginPath();
  if (a == 1) {
    c.moveTo(x - 29, y - 13); c.lineTo(x - 29, y + 14); c.moveTo(x - 23, y - 14); c.lineTo(x - 23, y + 13); c.stroke();
    c.lineWidth = 3.8; c.beginPath(); c.moveTo(x - 33, y - 3); c.lineTo(x - 19, y - 7); c.moveTo(x - 33, y + 7); c.lineTo(x - 19, y + 3); c.stroke();
  } else if (a == -1) {
    c.moveTo(x - 29, y - 21); c.lineTo(x - 29, y + 7); c.stroke();
    c.lineWidth = 2.8; c.beginPath(); c.moveTo(x - 29, y - 2); c.bezierCurveTo(x - 21, y - 10, x - 16, y, x - 29, y + 7); c.stroke();
  } else {
    c.moveTo(x - 29, y - 16); c.lineTo(x - 29, y + 5); c.moveTo(x - 22, y - 5); c.lineTo(x - 22, y + 16); c.stroke();
    c.lineWidth = 3.8; c.beginPath(); c.moveTo(x - 29, y - 4); c.lineTo(x - 22, y - 7); c.moveTo(x - 29, y + 6); c.lineTo(x - 22, y + 3); c.stroke();
  }
}
function dessinerPartition(c, enc, complet) {
  var D = disposerRythme(), nbSys = (complet || D.items.length && D.items[D.items.length - 1].mes >= 4) ? 2 : 1, s, k, top, mx, i, it, nx, y, h, haut, syl = syllabes(RY.texte), is = 0, faisceau = {}, alt = {}, mesAlt = -1, rempli = [], larg, taille, fin, a, b, x1, x2, mot, droite = [-999, -999], sysCour = -1;
  for (i = 0; i < 8; i++) { rempli.push(0); }
  D.items.forEach(function (t) { if (t.mes < 8) { rempli[t.mes] += t.V[2]; } });
  c.lineCap = "butt";
  if (complet && D.mes < 8) {
    c.fillStyle = "#fff3c2"; c.fillRect(PX0 + PCLEF + (D.mes % 4) * PMW + 2, PTOP[Math.floor(D.mes / 4)] - 6, PMW - 4, 92);
  }
  for (s = 0; s < nbSys; s++) {
    top = PTOP[s]; c.strokeStyle = enc; c.fillStyle = enc; c.lineWidth = 2;
    for (k = 0; k < 5; k++) { c.beginPath(); c.moveTo(PX0, top + k * 20); c.lineTo(1440 - PX0, top + k * 20); c.stroke(); }
    c.lineWidth = 2.6; c.beginPath(); c.moveTo(PX0, top); c.lineTo(PX0, top + 80); c.stroke();
    for (k = 0; k < 4; k++) {
      mx = PX0 + PCLEF + (k + 1) * PMW;
      if (k == 3 && s == nbSys - 1) { c.beginPath(); c.moveTo(mx - 10, top); c.lineTo(mx - 10, top + 80); c.stroke(); c.fillRect(mx - 5, top, 6, 80); }
      else { c.beginPath(); c.moveTo(mx, top); c.lineTo(mx, top + 80); c.stroke(); }
    }
    cleDeSol(c, PX0 + 46, top);
    c.font = "800 46px Gabarito, Atkinson Hyperlegible Next, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText(String(RY.temps), PX0 + 112, top + 22); c.fillText("4", PX0 + 112, top + 62);
    if (complet) {
      for (k = 0; k < 4; k++) {
        i = s * 4 + k; mx = PX0 + PCLEF + k * PMW;
        if (rempli[i] > 0 || i == D.mes) {
          c.fillStyle = "#d5d7e6"; c.fillRect(mx + 40, top + 203, PMW - 80, 7);
          c.fillStyle = enc; c.fillRect(mx + 40, top + 203, (PMW - 80) * Math.min(1, rempli[i] / RY.temps), 7);
          c.font = "800 18px Atkinson Hyperlegible Next, sans-serif"; c.textBaseline = "alphabetic";
          c.fillText(rempli[i] >= RY.temps - 0.001 ? "✓ mesure complète" : direTemps(rempli[i]).replace("un demi-temps", "½ temps") + " sur " + RY.temps, mx + PMW / 2, top + 197);
        }
      }
    }
  }
  for (i = 0; i < D.items.length - 1; i++) {
    a = D.items[i]; b = D.items[i + 1];
    if (!faisceau[i] && a.n.v == "croche" && b.n.v == "croche" && a.mes == b.mes && a.pos == Math.floor(a.pos) && Math.abs(b.pos - a.pos - 0.5) < 0.01) { faisceau[i] = 1; faisceau[i + 1] = 2; }
  }
  for (i = 0; i < D.items.length; i++) {
    it = D.items[i]; if (it.mes >= nbSys * 4) { break; }
    top = it.top; nx = it.x; h = it.n.h; y = top + 100 - h * 10;
    c.strokeStyle = (complet && i == RY.joue) ? "#e5252a" : ((!it.V[3] && coulNote(it.n)) || enc); c.fillStyle = c.strokeStyle;
    if (it.mes != mesAlt) { alt = {}; mesAlt = it.mes; }
    if (it.V[3]) { dessinerSilence(c, nx, top, it.n.v); continue; }
    if (h == 0 || h == 12) { c.lineWidth = 2; c.lineCap = "butt"; c.beginPath(); c.moveTo(nx - 20, y); c.lineTo(nx + 20, y); c.stroke(); }
    if (it.n.a != 0 && alt[h] != it.n.a) { dessinerAlteration(c, nx, y, it.n.a); alt[h] = it.n.a; }
    else if (it.n.a == 0 && alt[h]) { dessinerAlteration(c, nx, y, 0); alt[h] = 0; }
    haut = h < 6;
    if (faisceau[i] == 1) { haut = (h + D.items[i + 1].n.h) / 2 < 6; }
    if (faisceau[i] == 2) { haut = (h + D.items[i - 1].n.h) / 2 < 6; }
    dessinerNote(c, nx, y, it.n.v, haut, !!faisceau[i], h % 2 == 0);
    if (faisceau[i] == 2) {
      a = D.items[i - 1]; x1 = a.x + (haut ? 11.5 : -11.5); x2 = nx + (haut ? 11.5 : -11.5);
      c.lineWidth = 7; c.lineCap = "butt"; c.beginPath(); c.moveTo(x1, a.top + 100 - a.n.h * 10 + (haut ? -59 : 59)); c.lineTo(x2, y + (haut ? -59 : 59)); c.stroke();
    }
    if (is < syl.length) {
      mot = syl[is]; is++; if (i != RY.joue) { c.fillStyle = enc; }
      s = Math.floor(it.mes / 4); if (s != sysCour) { sysCour = s; droite = [-999, -999]; }
      taille = 20; c.font = "700 20px Atkinson Hyperlegible Next, sans-serif"; larg = c.measureText(mot).width;
      k = (nx - larg / 2 < droite[0] + 6) ? 1 : 0;
      while (k == 1 && taille > 13 && nx - larg / 2 < droite[1] + 5) { taille--; c.font = "700 " + taille + "px Atkinson Hyperlegible Next, sans-serif"; larg = c.measureText(mot).width; }
      droite[k] = nx + larg / 2;
      c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText(mot, nx, top + 150 + k * 23);
    }
  }
  c.strokeStyle = enc; c.fillStyle = enc;
  if (D.items.length) {
    if (RY.nuance == "cresc" || RY.nuance == "decresc") {
      for (s = 0; s < nbSys; s++) {
        fin = -1; D.items.forEach(function (t) { if (Math.floor(t.mes / 4) == s) { fin = t.mes % 4; } });
        if (fin < 0) { continue; }
        x1 = PX0 + PCLEF + 14; x2 = PX0 + PCLEF + (fin + 1) * PMW - 16; y = PTOP[s] - 60;
        c.lineWidth = 2.8; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath();
        if (RY.nuance == "cresc") { c.moveTo(x2, y - 9); c.lineTo(x1, y); c.lineTo(x2, y + 9); }
        else { c.moveTo(x1, y - 9); c.lineTo(x2, y); c.lineTo(x1, y + 9); }
        c.stroke();
      }
    } else {
      c.font = "italic 700 38px Georgia, serif"; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText(RY.nuance, PX0 + PCLEF + 10, PTOP[0] - 50);
    }
  }
}
function dessinerPortee() {
  if (salle != "composer") { return; }
  rctx.setTransform(1, 0, 0, 1, 0, 0); rctx.fillStyle = "#ffffff"; rctx.fillRect(0, 0, 1440, 680);
  dessinerPartition(rctx, ENCRE, true);
}
function aideRythme(txt) { el("rAide").textContent = txt || "Touche la portée à la hauteur voulue" + NB + ": la note s'ajoute à la suite des autres."; }
function sauverRythme() { ecrire("tintamarre.rythme", JSON.stringify({ temps: RY.temps, notes: RY.notes, texte: RY.texte, nuance: RY.nuance })); }
function ajouterNote(h) {
  var D = disposerRythme(), V = valeurDe(RY.valeur), reste = RY.temps - D.pos, n, apres, ac;
  if (D.mes >= 8) { aideRythme("Ta partition est pleine" + NB + ": 8 mesures. Écoute-la ou retire une note."); return; }
  if (V[2] > RY.temps) { aideRythme("Une " + V[1].toLowerCase() + " dure " + direTemps(V[2]) + NB + ": c'est trop long pour une mesure à " + RY.temps + " temps."); return; }
  if (V[2] > reste + 0.001) { aideRythme("Il reste " + direTemps(reste) + " dans cette mesure. Une " + V[1].toLowerCase() + " dure " + direTemps(V[2]) + NB + ": choisis une valeur plus courte."); return; }
  n = { v: V[0], h: V[3] ? 6 : h, a: V[3] ? 0 : RY.alter };
  RY.notes.push(n); RY.alter = 0; majRythme(); sauverRythme();
  apres = disposerRythme();
  if (apres.mes >= 8) { aideRythme("Bravo, tes 8 mesures sont complètes. Écoute ta partition!"); }
  else if (apres.pos == 0) { aideRythme("Mesure complète" + NB + ": " + RY.temps + " temps sur " + RY.temps + ". La prochaine note ouvre la mesure " + (apres.mes + 1) + "."); }
  else { aideRythme((V[3] ? V[1] : V[1] + " sur le " + NOMS_PORTEE[n.h]) + NB + ": " + direTemps(V[2]) + ". Il reste " + direTemps(RY.temps - apres.pos) + " dans la mesure."); }
  if (!V[3] && MUS.son && audio() && !MUS.lecture) {
    ac = MUS.ac; jouerNote(MUS.sortie, MUS.instr == "percus" ? "xylo" : MUS.instr, MIDI_PORTEE[n.h] + n.a, ac.currentTime + 0.01, Math.min(0.8, V[2] * 0.4), 0.6);
  }
}
portee.addEventListener("pointerdown", function (e) {
  var r = portee.getBoundingClientRect(), y = (e.clientY - r.top) * 680 / r.height, s, h;
  e.preventDefault();
  s = (Math.abs(y - (PTOP[0] + 40)) <= Math.abs(y - (PTOP[1] + 40))) ? 0 : 1;
  if (y < PTOP[s] - 45 || y > PTOP[s] + 125) { aideRythme("Touche sur les cinq lignes de la portée, ou juste au-dessus ou au-dessous."); return; }
  h = Math.max(0, Math.min(12, Math.round((PTOP[s] + 100 - y) / 10)));
  ajouterNote(h);
});
function jouerRythme() {
  var ac = sonPret(), D, pas, t0, bus, Lc, total = 0, sorte;
  if (!ac) { return; }
  arreterMusique();
  D = disposerRythme();
  if (!D.items.length) { aideRythme("Ta partition est vide. Choisis une note, puis touche la portée."); return; }
  pas = 60 / MUS.tempo; t0 = ac.currentTime + 0.12; bus = nouveauBus(); sorte = MUS.instr;
  D.items.forEach(function (t) { total = Math.max(total, t.mes * RY.temps + t.pos + t.V[2]); });
  Lc = { type: "rythme", bus: bus, minuteries: [] }; MUS.lecture = Lc; majLecteur();
  D.items.forEach(function (t) {
    var debut = t.mes * RY.temps + t.pos, part = total > 0 ? debut / total : 0, force = 0.6;
    if (RY.nuance == "p") { force = 0.3; } else if (RY.nuance == "f") { force = 1; }
    else if (RY.nuance == "cresc") { force = 0.22 + part * 0.78; } else if (RY.nuance == "decresc") { force = 1 - part * 0.78; }
    if (!t.V[3]) { jouerNote(bus, sorte, MIDI_PORTEE[t.n.h] + t.n.a, t0 + debut * pas, t.V[2] * pas * 0.9, force); }
    Lc.minuteries.push(setTimeout(function () { if (MUS.lecture === Lc) { RY.joue = t.i; dessinerPortee(); } }, (0.12 + debut * pas) * 1000));
  });
  finPrevue(Lc, 0.12 + total * pas + 0.5);
}
function iconeValeur(V) {
  var c = document.createElement("canvas"), x = c.getContext("2d"), k;
  c.width = 72; c.height = 72; x.strokeStyle = ENCRE; x.fillStyle = ENCRE;
  if (V[3]) {
    x.translate(36, 12); x.scale(0.6, 0.6); x.globalAlpha = 0.35; x.lineWidth = 2.4;
    for (k = 0; k < 5; k++) { x.beginPath(); x.moveTo(-42, k * 20); x.lineTo(42, k * 20); x.stroke(); }
    x.globalAlpha = 1; dessinerSilence(x, 0, 0, V[0]);
  } else {
    x.translate(V[0] == "ronde" ? 36 : 28, V[0] == "ronde" ? 38 : 56); x.scale(0.72, 0.72); dessinerNote(x, 0, 0, V[0], true, false, false);
  }
  return c;
}
function majRythme() {
  var V = valeurDe(RY.valeur);
  Array.prototype.forEach.call(document.querySelectorAll("#chiffrages button"), function (b) { b.setAttribute("aria-pressed", parseInt(b.getAttribute("data-c"), 10) == RY.temps ? "true" : "false"); });
  Array.prototype.forEach.call(document.querySelectorAll("#listeValeurs button"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-v") == RY.valeur ? "true" : "false"); });
  Array.prototype.forEach.call(document.querySelectorAll("#alterations button"), function (b) { b.setAttribute("aria-pressed", parseInt(b.getAttribute("data-a"), 10) == RY.alter ? "true" : "false"); b.disabled = V[3]; });
  Array.prototype.forEach.call(document.querySelectorAll("#nuances button"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-n") == RY.nuance ? "true" : "false"); });
  Array.prototype.forEach.call(document.querySelectorAll("#instrRythme button"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-i") == MUS.instr ? "true" : "false"); });
  el("nomValeur").textContent = V[1] + NB + ": " + direTemps(V[2]) + (V[3] ? " de silence" : "");
  el("bRetirer").disabled = !RY.notes.length; el("bViderR").disabled = !RY.notes.length; el("bVersTubes").disabled = !RY.notes.length; el("bVersKara").disabled = !RY.notes.length;
  dessinerPortee();
}

var PM = { niveau: 1, act: "sons", rythme: [], instr: "tambour", tempo: "lent", puls: true, melodie: [], q: null, etoiles: 0, joue: -1 };
var PTEMPO = { lent: 60, moyen: 92, rapide: 138 };
var PCOUL = ["#e6194b", "#f58231", "#e0b400", "#3cb44b", "#17a2a2", "#1e88e5", "#8e24aa", "#e6194b"];
var PLAMES = { 5: { midi: [60, 62, 64, 67, 69], noms: ["do", "ré", "mi", "sol", "la"] }, 8: { midi: [60, 62, 64, 65, 67, 69, 71, 72], noms: ["do", "ré", "mi", "fa", "sol", "la", "si", "do"] } };
var PINSTR = [["tambour", "Tambour"], ["triangle", "Triangle"], ["maracas", "Maracas"], ["batons", "Bâtons rythmiques"], ["xylophone", "Xylophone"], ["violon", "Violon"], ["guitare", "Guitare"], ["piano", "Piano"]];
var PACTS = [["sons", "Explorer les sons"], ["devine", "Écoute et trouve"], ["rythme", "Mon rythme"], ["melodie", "Ma mélodie"]];
var PICO = {
  aigu: "<path d='M12 20V5M6 11l6-6 6 6'/>", moyenH: "<path d='M4 12h16'/>", grave: "<path d='M12 4v15M6 13l6 6 6-6'/>",
  memeH: "<circle class='p' cx='7' cy='12' r='3'/><circle class='p' cx='17' cy='12' r='3'/>", diffH: "<circle class='p' cx='7' cy='17' r='3'/><circle class='p' cx='17' cy='7' r='3'/>",
  monte: "<path d='M3 20h5v-5h5v-5h5V5h3'/>", descend: "<path d='M3 5h5v5h5v5h5v5h3'/>",
  court: "<circle class='p' cx='12' cy='12' r='3.5'/>", moyenD: "<path d='M8 12h8' stroke-width='5'/>", long: "<path d='M3 12h18' stroke-width='5'/>", silence: "<circle cx='12' cy='12' r='6'/>",
  doux: "<path d='M5 9v6h3l4 4V5L8 9z'/>", moyenI: "<path d='M5 9v6h3l4 4V5L8 9z'/><path d='M15.5 9.5a4 4 0 0 1 0 5'/>", fort: "<path d='M5 9v6h3l4 4V5L8 9z'/><path d='M15.5 9.5a4 4 0 0 1 0 5'/><path d='M18 6.5a8.5 8.5 0 0 1 0 11'/>",
  cresc: "<path d='M20 6L4 12l16 6'/>", decresc: "<path d='M4 6l16 6-16 6'/>",
  lent: "<circle class='p' cx='5' cy='12' r='2.2'/><circle class='p' cx='19' cy='12' r='2.2'/>", moyenT: "<circle class='p' cx='5' cy='12' r='2.2'/><circle class='p' cx='12' cy='12' r='2.2'/><circle class='p' cx='19' cy='12' r='2.2'/>",
  rapide: "<circle class='p' cx='4' cy='12' r='1.8'/><circle class='p' cx='8' cy='12' r='1.8'/><circle class='p' cx='12' cy='12' r='1.8'/><circle class='p' cx='16' cy='12' r='1.8'/><circle class='p' cx='20' cy='12' r='1.8'/>",
  reguliers: "<path d='M4 7v10M9.3 7v10M14.6 7v10M20 7v10'/>", irreguliers: "<path d='M4 7v10M6.5 7v10M15 7v10M20 7v10'/>"
};
function pBattements(b, t, n, ecart) { var i; for (i = 0; i < n; i++) { jouerNote(b, "tambour", 40, t + i * ecart, 0.1, 0.75); } return n * ecart; }
var PSONS = {
  aigu: { n: "Son aigu", d: "Un son aigu, haut comme le chant d'un petit oiseau.", j: function (b, t, g) { jouerNote(b, "piano", 84 + Math.floor(g * 5), t, 0.9, 0.7); return 1; } },
  moyenH: { n: "Son moyen", d: "Un son moyen" + NB + ": ni aigu ni grave.", j: function (b, t, g) { jouerNote(b, "piano", 62 + Math.floor(g * 5), t, 0.9, 0.7); return 1; } },
  grave: { n: "Son grave", d: "Un son grave, bas comme la voix d'un ours.", j: function (b, t, g) { jouerNote(b, "piano", 43 + Math.floor(g * 5), t, 1, 0.9); return 1.1; } },
  memeH: { n: "Même hauteur", d: "Deux sons de la même hauteur.", j: function (b, t, g) { var m = 60 + Math.floor(g * 8); jouerNote(b, "piano", m, t, 0.6, 0.7); jouerNote(b, "piano", m, t + 0.7, 0.6, 0.7); return 1.5; } },
  diffH: { n: "Hauteurs différentes", d: "Deux sons de hauteurs différentes.", j: function (b, t, g) { var m = 62 + Math.floor(g * 6); jouerNote(b, "piano", m, t, 0.6, 0.7); jouerNote(b, "piano", m + (g < 0.5 ? 7 : -7), t + 0.7, 0.6, 0.7); return 1.5; } },
  monte: { n: "Sons qui montent", d: "Des sons ascendants" + NB + ": ils montent du grave vers l'aigu.", j: function (b, t, g) { var m = 60 + Math.floor(g * 4); [0, 2, 4, 5, 7].forEach(function (p, i) { jouerNote(b, "xylo", m + p, t + i * 0.3, 0.3, 0.8); }); return 1.8; } },
  descend: { n: "Sons qui descendent", d: "Des sons descendants" + NB + ": ils descendent de l'aigu vers le grave.", j: function (b, t, g) { var m = 60 + Math.floor(g * 4); [7, 5, 4, 2, 0].forEach(function (p, i) { jouerNote(b, "xylo", m + p, t + i * 0.3, 0.3, 0.8); }); return 1.8; } },
  court: { n: "Son court", d: "Un son court" + NB + ": il s'arrête tout de suite.", j: function (b, t) { jouerNote(b, "bois", 67, t, 0.1, 0.8); return 0.6; } },
  moyenD: { n: "Son moyen", d: "Un son moyen" + NB + ": ni court ni long.", j: function (b, t) { jouerNote(b, "bois", 67, t, 0.7, 0.8); return 1; } },
  long: { n: "Son long", d: "Un son long" + NB + ": il dure longtemps.", j: function (b, t) { jouerNote(b, "bois", 67, t, 2.2, 0.8); return 2.5; } },
  silence: { n: "Silence", d: "Chut! Le silence, c'est quand il n'y a aucun son.", j: function () { return 1.2; } },
  doux: { n: "Son doux", d: "Un son doux, comme un chuchotement.", j: function (b, t) { jouerNote(b, "piano", 67, t, 0.9, 0.1); return 1; } },
  moyenI: { n: "Son moyen", d: "Un son moyen" + NB + ": ni doux ni fort.", j: function (b, t) { jouerNote(b, "piano", 67, t, 0.9, 0.4); return 1; } },
  fort: { n: "Son fort", d: "Un son fort, comme le tonnerre.", j: function (b, t) { jouerNote(b, "piano", 67, t, 0.9, 1.2); return 1; } },
  cresc: { n: "Crescendo", d: "Un crescendo" + NB + ": le son devient de plus en plus fort.", j: function (b, t) { var i; for (i = 0; i < 7; i++) { jouerNote(b, "piano", 67, t + i * 0.3, 0.4, 0.08 + i * 0.18); } return 2.5; } },
  decresc: { n: "Decrescendo", d: "Un decrescendo" + NB + ": le son devient de plus en plus doux.", j: function (b, t) { var i; for (i = 0; i < 7; i++) { jouerNote(b, "piano", 67, t + i * 0.3, 0.4, 1.16 - i * 0.18); } return 2.5; } },
  lent: { n: "Tempo lent", d: "Un tempo lent" + NB + ": les battements avancent comme une tortue.", j: function (b, t) { return pBattements(b, t, 4, 0.95); } },
  moyenT: { n: "Tempo moyen", d: "Un tempo moyen" + NB + ": les battements vont au pas de marche.", j: function (b, t) { return pBattements(b, t, 6, 0.55); } },
  rapide: { n: "Tempo rapide", d: "Un tempo rapide" + NB + ": les battements courent.", j: function (b, t) { return pBattements(b, t, 9, 0.28); } },
  reguliers: { n: "Battements réguliers", d: "Des battements réguliers, toujours pareils, comme une horloge.", j: function (b, t) { return pBattements(b, t, 6, 0.45); } },
  irreguliers: { n: "Battements irréguliers", d: "Des battements irréguliers" + NB + ": ils ne sont pas égaux.", j: function (b, t) { [0, 0.2, 0.95, 1.1, 1.75, 2.0, 2.8].forEach(function (x) { jouerNote(b, "tambour", 40, t + x, 0.1, 0.75); }); return 3; } },
  tambour: { n: "Tambour", d: "Le tambour" + NB + ": on le frappe.", j: function (b, t) { return pBattements(b, t, 3, 0.4); } },
  triangle: { n: "Triangle", d: "Le triangle" + NB + ": on le frappe, et il résonne longtemps.", j: function (b, t) { jouerInstr(b, "triangle", t, 1.5, 0.9); return 1.6; } },
  maracas: { n: "Maracas", d: "Les maracas" + NB + ": on les secoue.", j: function (b, t) { [0, 0.2, 0.4, 0.6, 0.8].forEach(function (x) { jouerInstr(b, "maracas", t + x, 0.07, 0.9); }); return 1.1; } },
  batons: { n: "Bâtons rythmiques", d: "Les bâtons rythmiques" + NB + ": on les frappe l'un contre l'autre.", j: function (b, t) { [0, 0.3, 0.6].forEach(function (x) { jouerInstr(b, "batons", t + x, 0.07, 0.9); }); return 1; } },
  xylophone: { n: "Xylophone", d: "Le xylophone" + NB + ": on frappe ses lames avec des baguettes.", j: function (b, t) { [72, 76, 79].forEach(function (m, i) { jouerNote(b, "xylo", m, t + i * 0.22, 0.3, 0.8); }); return 1; } },
  violon: { n: "Violon", d: "Le violon" + NB + ": on frotte ses cordes avec un archet.", j: function (b, t) { jouerNote(b, "cordes", 67, t, 0.6, 0.9); jouerNote(b, "cordes", 71, t + 0.65, 0.8, 0.9); return 1.8; } },
  guitare: { n: "Guitare", d: "La guitare" + NB + ": on pince ses cordes.", j: function (b, t) { [55, 59, 62, 67].forEach(function (m, i) { jouerNote(b, "pince", m, t + i * 0.16, 1.2, 0.8); }); return 1.8; } },
  piano: { n: "Piano", d: "Le piano" + NB + ": de petits marteaux frappent ses cordes.", j: function (b, t) { [60, 64, 67].forEach(function (m, i) { jouerNote(b, "piano", m, t + i * 0.26, 0.9, 0.7); }); return 1.6; } }
};
function jouerInstr(b, inst, t, d, f) {
  var i, long = d > 0.3;
  if (inst == "tambour" || inst == "batons" || inst == "xylophone") {
    if (!long) { jouerNote(b, inst == "xylophone" ? "xylo" : inst, inst == "xylophone" ? 72 : 0, t, 0.1, f); return; }
    for (i = 0; i * 0.08 < d; i++) { jouerNote(b, inst == "xylophone" ? "xylo" : inst, inst == "xylophone" ? 72 : 0, t + i * 0.08, 0.1, f * (i == 0 ? 1 : 0.55)); }
  }
  else if (inst == "triangle") { jouerNote(b, "triangle", 91, t, long ? Math.max(0.9, d) : 0.12, f); }
  else if (inst == "maracas") { jouerNote(b, "maracas", 0, t, long ? d : 0.07, f); }
  else if (inst == "violon") { jouerNote(b, "cordes", 67, t, long ? d : 0.12, f); }
  else if (inst == "guitare") { jouerNote(b, "pince", 55, t, long ? Math.max(1, d * 1.3) : 0.16, f); }
  else { jouerNote(b, "piano", 60, t, long ? Math.max(1, d * 1.3) : 0.16, f); }
}
function rangsPetits(n) {
  return [
    ["Hauteur", ["aigu"].concat(n > 1 ? ["moyenH"] : [], ["grave"], n > 1 ? ["memeH"] : [], n > 2 ? ["monte", "descend"] : [])],
    ["Durée", ["court"].concat(n > 1 ? ["moyenD"] : [], ["long", "silence"])],
    ["Intensité", ["doux"].concat(n > 1 ? ["moyenI"] : [], ["fort"], n > 2 ? ["cresc", "decresc"] : [])],
    ["Pulsation et tempo", ["lent"].concat(n > 1 ? ["moyenT"] : [], ["rapide", "reguliers", "irreguliers"])],
    ["Timbre", ["tambour", "triangle", "maracas", "batons", "xylophone"].concat(n > 1 ? ["violon", "guitare", "piano"] : [])]
  ];
}
function groupesPetits(n) {
  var g = [
    [n > 1 ? ["aigu", "moyenH", "grave"] : ["aigu", "grave"], n > 1 ? "Le son est-il aigu, moyen ou grave?" : "Le son est-il aigu ou grave?"],
    [n > 1 ? ["court", "moyenD", "long"] : ["court", "long"], n > 1 ? "Le son est-il court, moyen ou long?" : "Le son est-il court ou long?"],
    [n > 1 ? ["doux", "moyenI", "fort"] : ["doux", "fort"], n > 1 ? "Le son est-il doux, moyen ou fort?" : "Le son est-il doux ou fort?"],
    [n > 1 ? ["lent", "moyenT", "rapide"] : ["lent", "rapide"], n > 1 ? "Le tempo est-il lent, moyen ou rapide?" : "Le tempo est-il lent ou rapide?"],
    [["reguliers", "irreguliers"], "Les battements sont-ils réguliers ou irréguliers?"],
    [["tambour", "triangle", "maracas", "batons"], "Quel instrument à percussion entends-tu?"]
  ];
  if (n > 1) { g.push([["violon", "guitare", "piano"], "Quel instrument à cordes entends-tu?"], [["memeH", "diffH"], "Les deux sons ont-ils la même hauteur?"]); }
  if (n > 2) { g.push([["monte", "descend"], "Les sons montent-ils ou descendent-ils?"], [["cresc", "decresc"], "Le son devient-il plus fort ou plus doux?"]); }
  return g;
}
var PQUOI = {
  1: ["En 1re année, on explore les sons aigus et graves, courts et longs, doux et forts, le tempo lent et rapide, et les instruments à percussion.", "Éducation artistique, musique, 1re année" + NB + ": D1.2 et D1.3 (formules rythmiques, pulsation), D3.1 (hauteur, durée, pulsation, intensité), D3.2 (timbre des percussions)."],
  2: ["En 2e année, on ajoute les sons moyens, les sons de même hauteur et les instruments à cordes. On compose une formule de 3 ou 4 sons.", "Éducation artistique, musique, 2e année" + NB + ": D1.2 et D1.3 (formules mélodiques et rythmiques), D3.1 (hauteur, durée, intensité), D3.2 (timbre des cordes)."],
  3: ["En 3e année, on écoute les sons qui montent et qui descendent, le crescendo et le decrescendo, et on lit les notes do à si en clé de sol.", "Éducation artistique, musique, 3e année" + NB + ": D1.2 et D1.3 (formules mélodiques et rythmiques), D3.1 (notes de la gamme en clé de sol). Le timbre des voix (D3.2) se travaille en chantant."]
};
function pBouton(html, cls, fn) { var b = document.createElement("button"); b.innerHTML = html; if (cls) { b.className = cls; } b.addEventListener("click", fn); return b; }
function pRangee(cls) { var d = document.createElement("div"); d.className = cls; return d; }
function pIco(id) { return PICO[id] ? "<svg viewBox='0 0 24 24'>" + PICO[id] + "</svg>" : ""; }
function pAide(txt) { el("pAide").textContent = txt; }
function sauverPetits() { ecrire("tintamarre.petits", JSON.stringify({ niveau: PM.niveau, vue: "petits" })); }
function jouerPetit(id, graine, bouton) {
  var ac = sonPret(), bus, Lc, d;
  if (!ac) { return false; }
  arreterMusique();
  bus = nouveauBus(); d = PSONS[id].j(bus, ac.currentTime + 0.06, graine);
  Lc = { type: "petits", bus: bus }; MUS.lecture = Lc;
  if (bouton) { bouton.className += " joue"; Lc.fin = function () { bouton.className = bouton.className.replace(" joue", ""); }; }
  majLecteur(); finPrevue(Lc, d + 0.25);
  return true;
}
function lamesPetits() { return PLAMES[PM.niveau == 3 ? 8 : 5]; }
function maxMelodie() { return PM.niveau == 2 ? 4 : 8; }
function dessinerFormule(c, enc, complet) {
  var W = 1000, Hh = 220, cw = (W - 80) / 8, pos = 0, i, s, x, y = 100;
  if (complet) {
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, Hh);
    c.strokeStyle = "#d5d7e6"; c.lineWidth = 3; c.lineCap = "round";
    for (i = 0; i < 8; i++) { c.beginPath(); c.moveTo(40 + i * cw + cw / 2, 168); c.lineTo(40 + i * cw + cw / 2, 184); c.stroke(); }
    c.fillStyle = "#5a5c7d"; c.font = "800 17px Atkinson Hyperlegible Next, sans-serif"; c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.fillText("8 battements", W / 2, 210);
    if (!PM.rythme.length) { c.font = "800 26px Atkinson Hyperlegible Next, sans-serif"; c.fillText("Ajoute un son court, un son long ou un silence.", W / 2, y + 8); return; }
  }
  for (i = 0; i < PM.rythme.length; i++) {
    s = PM.rythme[i]; x = 40 + pos * cw + cw / 2;
    c.strokeStyle = (complet && i == PM.joue) ? "#e5252a" : enc; c.fillStyle = c.strokeStyle; c.lineCap = "round";
    if (s == "c") { c.beginPath(); c.arc(x, y, 20, 0, PI2); c.fill(); pos += 1; }
    else if (s == "l") { c.lineWidth = 24; c.beginPath(); c.moveTo(x - cw / 2 + 28, y); c.lineTo(x + cw * 1.5 - 28, y); c.stroke(); pos += 2; }
    else { c.lineWidth = 6; c.beginPath(); c.arc(x, y, 20, 0, PI2); c.stroke(); pos += 1; }
  }
}
function dessinerMelodie(c, enc, complet) {
  var W = 1000, Hh = 220, La = lamesPetits(), n = La.midi.length, i, k, x, y, top = 62, ecart, pts = [];
  if (complet) { c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, Hh); }
  c.textAlign = "center"; c.textBaseline = "alphabetic";
  if (PM.niveau == 3) {
    c.strokeStyle = enc; c.fillStyle = enc; c.lineWidth = 2; c.lineCap = "butt";
    for (i = 0; i < 5; i++) { c.beginPath(); c.moveTo(30, top + i * 20); c.lineTo(W - 30, top + i * 20); c.stroke(); }
    cleDeSol(c, 76, top);
  } else if (complet) {
    c.fillStyle = "#5a5c7d"; c.font = "800 19px Atkinson Hyperlegible Next, sans-serif"; c.textAlign = "left";
    c.fillText("aigu", 24, 38); c.fillText("grave", 24, 196); c.textAlign = "center";
  }
  if (complet && !PM.melodie.length) { c.fillStyle = "#5a5c7d"; c.font = "800 26px Atkinson Hyperlegible Next, sans-serif"; c.fillText("Frappe les lames" + NB + ": ta mélodie se dessine ici.", W / 2 + 30, PM.niveau == 3 ? 205 : 118); return; }
  ecart = (W - 230) / 8;
  for (i = 0; i < PM.melodie.length; i++) {
    k = PM.melodie[i]; x = 170 + i * ecart + ecart / 2;
    y = PM.niveau == 3 ? top + 100 - k * 10 : 186 - k * (150 / (n - 1));
    pts.push([x, y, k]);
  }
  if (PM.niveau != 3 && pts.length > 1) {
    c.strokeStyle = enc; c.globalAlpha = 0.3; c.lineWidth = 4; c.lineJoin = "round"; c.beginPath();
    pts.forEach(function (p, j) { if (j == 0) { c.moveTo(p[0], p[1]); } else { c.lineTo(p[0], p[1]); } });
    c.stroke(); c.globalAlpha = 1;
  }
  pts.forEach(function (p, j) {
    var actif = complet && j == PM.joue;
    if (PM.niveau == 3) {
      if (p[2] == 0) { c.strokeStyle = enc; c.lineWidth = 2; c.beginPath(); c.moveTo(p[0] - 22, p[1]); c.lineTo(p[0] + 22, p[1]); c.stroke(); }
      c.save(); c.translate(p[0], p[1]); c.rotate(-0.35); c.beginPath(); c.ellipse(0, 0, 13.5, 9.5, 0, 0, PI2); c.fillStyle = coulLame(p[2]); c.fill(); c.lineWidth = actif ? 5 : 2.5; c.strokeStyle = actif ? "#e5252a" : enc; c.stroke(); c.restore();
      c.fillStyle = enc; c.font = "800 20px Atkinson Hyperlegible Next, sans-serif"; c.fillText(La.noms[p[2]], p[0], 208);
    } else {
      c.beginPath(); c.arc(p[0], p[1], 19, 0, PI2); c.fillStyle = coulLame(p[2]); c.fill(); c.lineWidth = actif ? 6 : 3; c.strokeStyle = actif ? "#e5252a" : enc; c.stroke();
    }
  });
}
function redessinerPetits() {
  var c = el("pToile");
  if (!c || salle != "petits") { return; }
  if (PM.act == "rythme") { dessinerFormule(c.getContext("2d"), ENCRE, true); }
  else if (PM.act == "melodie") { dessinerMelodie(c.getContext("2d"), ENCRE, true); }
}
function pToile() { var c = document.createElement("canvas"); c.id = "pToile"; c.width = 1000; c.height = 220; return c; }
function petitsSons(corps) {
  rangsPetits(PM.niveau).forEach(function (R) {
    var r = pRangee("pRang"), t = document.createElement("span"), z = pRangee("pBoutons");
    t.textContent = R[0]; r.appendChild(t); r.appendChild(z);
    R[1].forEach(function (id) {
      var S = PSONS[id], b = pBouton(pIco(id) + "<span>" + S.n + "</span>", "", function () { if (jouerPetit(id, Math.random(), b)) { pAide(S.d); } });
      z.appendChild(b);
    });
    corps.appendChild(r);
  });
}
function nouvelleQuestionPetits() {
  var G = groupesPetits(PM.niveau), i = Math.floor(Math.random() * G.length);
  if (PM.q && G[i][1] == PM.q.g[1]) { i = (i + 1) % G.length; }
  PM.q = { g: G[i], id: choisir(G[i][0]), graine: Math.random(), rates: [], trouve: false };
}
function petitsDevine(corps) {
  var Q, titre = document.createElement("p"), ecoute, reps = pRangee("pReponses"), et = pRangee("pEtoiles"), i, h = "";
  if (!PM.q) { nouvelleQuestionPetits(); }
  Q = PM.q;
  titre.className = "pQuestion"; titre.textContent = Q.g[1];
  ecoute = pBouton("<svg viewBox='0 0 24 24'><path d='M5 9v6h3l4 4V5L8 9z'/><path d='M15.5 9.5a4 4 0 0 1 0 5'/><path d='M18 6.5a8.5 8.5 0 0 1 0 11'/></svg><span>Écouter le son</span>", "principal pGros", function () { jouerPetit(Q.id, Q.graine, ecoute); });
  Q.g[0].forEach(function (id) {
    var S = PSONS[id], b = pBouton(pIco(id) + "<span>" + S.n + "</span>", "", function () {
      if (id == Q.id) {
        Q.trouve = true; PM.etoiles++;
        pAide(PM.etoiles >= 5 ? "Cinq étoiles! Tu as de très bonnes oreilles." : "Oui! " + S.d);
      } else { Q.rates.push(id); pAide("Pas tout à fait. Réécoute bien le son, puis essaie encore."); }
      majPetits(true);
    });
    if (Q.trouve && id == Q.id) { b.className = "bon"; b.insertBefore(document.createTextNode("✓ "), b.firstChild); }
    b.disabled = Q.trouve || Q.rates.indexOf(id) >= 0;
    reps.appendChild(b);
  });
  for (i = 0; i < 5; i++) { h += "<svg viewBox='0 0 24 24' class='" + (i < PM.etoiles ? "plein" : "") + "'><path d='M12 3l2.7 5.6 6.1.8-4.5 4.2 1.2 6.1L12 16.7l-5.5 3 1.2-6.1L3.2 9.4l6.1-.8z'/></svg>"; }
  et.innerHTML = h; et.setAttribute("aria-label", PM.etoiles + " étoiles sur 5");
  corps.appendChild(titre); corps.appendChild(ecoute); corps.appendChild(reps); corps.appendChild(et);
  if (Q.trouve) {
    corps.appendChild(pBouton("Écouter un autre son", "pSuite", function () {
      if (PM.etoiles >= 5) { PM.etoiles = 0; }
      nouvelleQuestionPetits(); majPetits(); jouerPetit(PM.q.id, PM.q.graine, null);
    }));
  }
}
function jouerFormulePetits() {
  var ac = sonPret(), pas, t0, bus, Lc, pos = 0, k;
  if (!ac) { return; }
  arreterMusique();
  if (!PM.rythme.length) { pAide("Ta formule est vide. Ajoute d'abord des sons."); return; }
  pas = 60 / PTEMPO[PM.tempo]; t0 = ac.currentTime + 0.1; bus = nouveauBus();
  Lc = { type: "petits", bus: bus, minuteries: [] }; MUS.lecture = Lc; majLecteur();
  PM.rythme.forEach(function (s, i) {
    var debut = pos;
    if (s == "c") { jouerInstr(bus, PM.instr, t0 + debut * pas, 0.1, 0.85); }
    else if (s == "l") { jouerInstr(bus, PM.instr, t0 + debut * pas, 2 * pas * 0.92, 0.85); }
    Lc.minuteries.push(setTimeout(function () { if (MUS.lecture === Lc) { PM.joue = i; redessinerPetits(); } }, (0.1 + debut * pas) * 1000));
    pos += (s == "l") ? 2 : 1;
  });
  if (PM.puls) { for (k = 0; k < pos; k++) { jouerNote(bus, "batons", 96, t0 + k * pas, 0.05, 0.2); } }
  finPrevue(Lc, 0.1 + pos * pas + 0.4);
}
function petitsRythme(corps) {
  var ajout = pRangee("pBoutons pCentre"), actions = pRangee("pBoutons pCentre"), instr = pRangee("pBoutons pCentre"), tempo = pRangee("pBoutons pCentre"), total = 0, b;
  PM.rythme.forEach(function (s) { total += (s == "l") ? 2 : 1; });
  corps.appendChild(pToile());
  [["c", "court", "Son court", 1], ["l", "long", "Son long", 2], ["s", "silence", "Silence", 1]].forEach(function (A) {
    ajout.appendChild(pBouton(pIco(A[1]) + "<span>" + A[2] + "</span>", "pGros", function () {
      if (total + A[3] > 8) { pAide(total >= 8 ? "Ta formule est pleine" + NB + ": 8 battements. Écoute-la!" : "Il reste un seul battement" + NB + ": choisis un son court ou un silence."); return; }
      PM.rythme.push(A[0]); majPetits(true);
      pAide(A[0] == "c" ? "Un point" + NB + ": un son court, sur 1 battement." : (A[0] == "l" ? "Un trait" + NB + ": un son long, qui dure 2 battements." : "Un cercle" + NB + ": un silence, sur 1 battement."));
      if (MUS.son && audio() && !MUS.lecture && A[0] != "s") { jouerInstr(MUS.sortie, PM.instr, MUS.ac.currentTime + 0.01, A[0] == "l" ? 1 : 0.1, 0.8); }
    }));
  });
  actions.appendChild(pBouton("Écouter ma formule", "principal", jouerFormulePetits));
  b = pBouton("Effacer le dernier", "", function () { arreterMusique(); PM.rythme.pop(); majPetits(); }); b.disabled = !PM.rythme.length; actions.appendChild(b);
  b = pBouton("Recommencer", "", function () { arreterMusique(); PM.rythme = []; majPetits(); }); b.disabled = !PM.rythme.length; actions.appendChild(b);
  PINSTR.forEach(function (I, i) {
    if (PM.niveau == 1 && i > 4) { return; }
    var x = pBouton(I[1], "pPetit", function () { PM.instr = I[0]; majPetits(true); if (MUS.son && audio()) { arreterMusique(); jouerInstr(MUS.sortie, I[0], MUS.ac.currentTime + 0.01, 0.1, 0.8); } pAide(PSONS[I[0]].d); });
    x.setAttribute("aria-pressed", PM.instr == I[0] ? "true" : "false"); instr.appendChild(x);
  });
  (PM.niveau == 1 ? ["lent", "rapide"] : ["lent", "moyen", "rapide"]).forEach(function (t) {
    var x = pBouton("Tempo " + t, "pPetit", function () { PM.tempo = t; majPetits(); });
    x.setAttribute("aria-pressed", PM.tempo == t ? "true" : "false"); tempo.appendChild(x);
  });
  b = pBouton("Entendre la pulsation", "pPetit pCoche", function () { PM.puls = !PM.puls; majPetits(); }); b.setAttribute("aria-pressed", PM.puls ? "true" : "false"); tempo.appendChild(b);
  corps.appendChild(ajout); corps.appendChild(actions); corps.appendChild(instr); corps.appendChild(tempo);
}
function jouerMelodiePetits() {
  var ac = sonPret(), La = lamesPetits(), t0, bus, Lc;
  if (!ac) { return; }
  arreterMusique();
  if (!PM.melodie.length) { pAide("Ta mélodie est vide. Frappe d'abord les lames."); return; }
  t0 = ac.currentTime + 0.1; bus = nouveauBus(); Lc = { type: "petits", bus: bus, minuteries: [] }; MUS.lecture = Lc; majLecteur();
  PM.melodie.forEach(function (k, i) {
    jouerNote(bus, "xylo", La.midi[k], t0 + i * 0.5, 0.4, 0.85);
    Lc.minuteries.push(setTimeout(function () { if (MUS.lecture === Lc) { PM.joue = i; redessinerPetits(); } }, (0.1 + i * 0.5) * 1000));
  });
  finPrevue(Lc, 0.1 + PM.melodie.length * 0.5 + 0.4);
}
function petitsMelodie(corps) {
  var La = lamesPetits(), n = La.midi.length, xylo = pRangee("pXylo"), actions = pRangee("pBoutons pCentre"), b;
  La.midi.forEach(function (m, k) {
    var lame = pBouton(PM.niveau == 3 ? "<span>" + La.noms[k] + "</span>" : "", "", function () {
      var avant = PM.melodie.length ? PM.melodie[PM.melodie.length - 1] : -1, txt;
      if (!sonPret()) { return; }
      if (MUS.lecture) { arreterMusique(); }
      jouerNote(MUS.sortie, "xylo", m, MUS.ac.currentTime + 0.005, 0.4, 0.85);
      if (PM.melodie.length >= maxMelodie()) { pAide(PM.niveau == 2 ? "Ta formule a déjà 4 sons. Rejoue-la, ou recommence." : "Ta mélodie a déjà 8 sons. Rejoue-la, ou recommence."); return; }
      PM.melodie.push(k); redessinerPetits(); majBoutonsMelodie();
      if (avant < 0) { txt = PM.niveau == 3 ? "Tu as joué " + La.noms[k] + "." : "Premier son! Frappe une autre lame."; }
      else if (k > avant) { txt = PM.niveau == 3 ? La.noms[k] + NB + ": la mélodie monte. Ce sont des sons ascendants." : "Ce son est plus aigu que celui d'avant."; }
      else if (k < avant) { txt = PM.niveau == 3 ? La.noms[k] + NB + ": la mélodie descend. Ce sont des sons descendants." : "Ce son est plus grave que celui d'avant."; }
      else { txt = PM.niveau == 1 ? "C'est le même son que celui d'avant." : (PM.niveau == 3 ? La.noms[k] + " encore" + NB + ": deux sons de la même hauteur." : "Deux sons de la même hauteur."); }
      pAide(txt.charAt(0).toUpperCase() + txt.substr(1));
    });
    lame.style.background = coulLame(k); lame.style.color = encreSur(coulLame(k)); lame.style.height = Math.round(100 - k * (42 / (n - 1))) + "%";
    lame.setAttribute("aria-label", "Lame " + La.noms[k]);
    xylo.appendChild(lame);
  });
  function majBoutonsMelodie() { Array.prototype.forEach.call(actions.querySelectorAll("button"), function (x, i) { if (i > 0) { x.disabled = !PM.melodie.length; } }); }
  actions.appendChild(pBouton("Rejouer ma mélodie", "principal", jouerMelodiePetits));
  actions.appendChild(pBouton("Effacer le dernier", "", function () { arreterMusique(); PM.melodie.pop(); redessinerPetits(); majBoutonsMelodie(); }));
  actions.appendChild(pBouton("Recommencer", "", function () { arreterMusique(); PM.melodie = []; redessinerPetits(); majBoutonsMelodie(); }));
  majBoutonsMelodie();
  corps.appendChild(xylo); corps.appendChild(pToile()); corps.appendChild(actions);
}
var PAIDES = { sons: "Touche un bouton pour entendre le son.", devine: "Écoute le son, puis touche la bonne réponse.", rythme: "Compose ta formule" + NB + ": un point pour un son court, un trait pour un son long, un cercle pour un silence.", melodie: "Frappe les lames du xylophone" + NB + ": les longues sont graves, les courtes sont aiguës." };
function majPetits(garderAide) {
  var corps = el("pCorps");
  if (salle != "petits") { return; }
  Array.prototype.forEach.call(document.querySelectorAll("#niveaux button"), function (b) { b.setAttribute("aria-pressed", parseInt(b.getAttribute("data-n"), 10) == PM.niveau ? "true" : "false"); });
  Array.prototype.forEach.call(document.querySelectorAll("#pHaut button"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-a") == PM.act ? "true" : "false"); });
  el("petitsQuoi").textContent = PQUOI[PM.niveau][0]; el("petitsRef").textContent = PQUOI[PM.niveau][1];
  corps.innerHTML = ""; corps.className = "a-" + PM.act;
  if (PM.act == "sons") { petitsSons(corps); } else if (PM.act == "devine") { petitsDevine(corps); } else if (PM.act == "rythme") { petitsRythme(corps); } else { petitsMelodie(corps); }
  redessinerPetits();
  if (!garderAide) { pAide(PAIDES[PM.act]); }
}

/* ---------- le répertoire : airs traditionnels du domaine public et petites pièces écrites pour l'outil ----------
   Une note : c d e f g a b, C pour le do aigu, une virgule pour l'octave grave, r pour un silence, puis la durée en temps. */
var CHANSONS = [
  { id: "pains", t: "Les petits pains", o: "Air traditionnel, paroles de l'outil", an: "1re", tempo: 84, ph: [
    ["e d c2 e d c2", "Pe- tits pains, pe- tits pains,", "C C C C"],
    ["c.5 c.5 c.5 c.5 d.5 d.5 d.5 d.5 e d c2", "qui sen- tent si bon le ma- tin, pe- tits pains!", "C G C C"]] },
  { id: "cour", t: "Un tambour dans la cour", o: "Comptine écrite pour l'outil", an: "1re", tempo: 92, ph: [
    ["g g e2 g g e2", "Un tam- bour dans la cour", "C C C C"], ["g.5 g.5 a.5 a.5 g e g g c2", "fait dan- ser les oi- seaux tout au- tour.", "C C G C"],
    ["g g e2 g g e2", "Un grand ours sans chaus- sures", "C C C C"], ["g.5 g.5 a.5 a.5 g e d d c2", "marche a- vec nous et bat la me- sure.", "C C G C"]] },
  { id: "escalier", t: "L'escalier", o: "Pièce écrite pour l'outil", an: "2e", tempo: 96, ph: [
    ["c d e f g a b C", "Je mon- te mar- che par mar- che,", "C F C G"], ["C b a g f e d c", "puis je re- des- cends jus- qu'au do.", "C F F C"],
    ["c e g C C g e c", "Do mi sol do! Do sol mi do!", "C C C C"], ["c d e f g f e d", "Puis je mon- te et re- viens au", "C F C G"], ["c4", "do.", "C C"]] },
  { id: "poules", t: "Quand trois poules vont aux champs", o: "Chanson traditionnelle française", an: "1re", tempo: 100, ph: [
    ["c c g g a a g2", "Quand trois pou- les vont aux champs,", "C C F C"], ["f f e e d d c2", "la pre- miè- re va de- vant.", "F C G C"],
    ["g g f f e e d d", "La deu- xièm' suit la pre- miè- re,", "C G C G"], ["g g f f e e d d", "la troi- siè- me va der- riè- re.", "C G C G"],
    ["c c g g a a g2", "Quand trois pou- les vont aux champs,", "C C F C"], ["f f e e d d c2", "la pre- miè- re va de- vant.", "F C G C"]] },
  { id: "jacques", t: "Frère Jacques", o: "Canon traditionnel français", an: "3e", tempo: 104, canon: 8, ph: [
    ["c d e c c d e c", "Frè- re Jac- ques, Frè- re Jac- ques,", "C C C C"], ["e f g2 e f g2", "dor- mez= vous? Dor- mez= vous?", "C C C C"],
    ["g.5 a.5 g.5 f.5 e c g.5 a.5 g.5 f.5 e c", "Son- nez les ma- ti- nes! Son- nez les ma- ti- nes!", "C C C C"], ["c g, c2 c g, c2", "Ding, dang, dong! Ding, dang, dong!", "C C C C"]] },
  { id: "clair", t: "Au clair de la lune", o: "Chanson traditionnelle française", an: "2e", tempo: 96, ph: [
    ["c c c d e2 d2 c e d d c4", "Au clair de la lu- ne, mon a- mi Pier- rot,", "C C C G C G C C"], ["c c c d e2 d2 c e d d c4", "prê- te= moi ta plu- me pour é- crire un mot.", "C C C G C G C C"],
    ["d d d d a,2 a,2 d c b, a, g,4", "Ma chan- delle est mor- te, je n'ai plus de feu.", "G G F F G G G G"], ["c c c d e2 d2 c e d d c4", "Ou- vre= moi ta por- te pour l'a- mour de Dieu.", "C C C G C G C C"]] },
  { id: "avignon", t: "Sur le pont d'Avignon", o: "Chanson traditionnelle française", an: "3e", tempo: 116, ph: [
    ["c c c2 d d d2", "Sur le pont d'A- vi- gnon,", "C C G G"], ["e f g c b, c d g,", "l'on y dan- se, l'on y dan- se,", "C C G G"],
    ["c c c2 d d d2", "sur le pont d'A- vi- gnon,", "C C G G"], ["e f g c d b, c2", "l'on y dan- se tous en rond.", "C C G C"]] },
  { id: "maman", t: "Ah! vous dirai-je, maman", o: "Chanson française du 18e siècle", an: "2e", tempo: 100, ph: [
    ["c c g g a a g2", "Ah! vous di- rai= je, ma- man,", "C C F C"], ["f f e e d d c2", "ce qui cau- se mon tour- ment?", "F C G C"],
    ["g g f f e e d d", "Pa- pa veut que je rai- son- ne", "C G C G"], ["g g f f e e d d", "com- m'u- ne gran- de per- son- ne.", "C G C G"],
    ["c c g g a a g2", "Moi, je dis que les bon- bons", "C C F C"], ["f f e e d d c2", "va- lent mieux que la rai- son.", "F C G C"]] },
  { id: "alouette", t: "Alouette (refrain)", o: "Chanson traditionnelle du Canada français", an: "4e", tempo: 108, ph: [
    ["c1.5 d.5 e e d.5 c.5 d.5 e.5 c g,", "A- lou- et- te, gen- till' a- lou- et- te,", "C C G C"], ["c1.5 d.5 e e d.5 c.5 d.5 e.5 c2", "a- lou- et- te, je te plu- me- rai.", "C C G C"]] },
  { id: "joie", t: "Hymne à la joie", o: "Ludwig van Beethoven, 1824", an: "4e", tempo: 108, notes: true, ph: [
    ["e e f g g f e d", "", "C C C G"], ["c c d e e1.5 d.5 d2", "", "C C C G"], ["e e f g g f e d", "", "C C C G"], ["c c d e d1.5 c.5 c2", "", "C C G C"],
    ["d d e c d e.5 f.5 e c", "", "G C G C"], ["d e.5 f.5 e d c d g,2", "", "G C C G"], ["e e f g g f e d", "", "C C C G"], ["c c d e d1.5 c.5 c2", "", "C C G C"]] },
  { id: "grelots", t: "Les grelots (Jingle Bells, refrain)", o: "James Lord Pierpont, 1857", an: "4e", tempo: 132, notes: true, ph: [
    ["e e e2 e e e2", "", "C C C C"], ["e g c1.5 d.5 e4", "", "C C C C"], ["f f f1.5 f.5 f e e e.5 e.5", "", "F F C C"], ["e d d e d2 g2", "", "G G G G"],
    ["e e e2 e e e2", "", "C C C C"], ["e g c1.5 d.5 e4", "", "C C C C"], ["f f f1.5 f.5 f e e e.5 e.5", "", "F F C C"], ["g g f d c4", "", "G G C C"]] },
  { id: "accords", t: "Quatre accords en équipe", o: "Pièce d'ensemble écrite pour l'outil", an: "5e", tempo: 92, notes: true, ph: [
    ["e e g2 d d g2", "", "C C G G"], ["c c e2 c c f2", "", "A A F F"], ["e.5 e.5 g g2 d.5 d.5 g g2", "", "C C G G"], ["a a g f e2 c2", "", "F F C C"]] }
];
var ACCORDS = { C: [60, 64, 67], F: [65, 69, 72], G: [62, 67, 71], A: [60, 64, 69] }, FONDAM = { C: 48, F: 41, G: 43, A: 45 }, NOMACC = { C: "do majeur", F: "fa majeur", G: "sol majeur", A: "la mineur" };
var DEGRE = { c: 60, d: 62, e: 64, f: 65, g: 67, a: 69, b: 71, C: 72 };
function analyser(S) {
  var R, pos = 0;
  if (S.fait) { return S.fait; }
  R = { notes: [], phrases: [], accords: [], temps: S.temps || 4 };
  S.ph.forEach(function (P, ip) {
    var syl = P[1] ? P[1].split(" ") : null, k = 0, b0 = pos;
    P[0].split(" ").forEach(function (tk) {
      var m = tk.charAt(0), reste = tk.substr(1), grave = 0, d, midi;
      if (reste.charAt(0) == ",") { grave = 12; reste = reste.substr(1); }
      d = reste ? parseFloat(reste) : 1;
      if (m != "r") { midi = DEGRE[m] - grave; R.notes.push({ b: pos, d: d, m: midi, syl: syl ? (syl[k] || "") : nomMidi(midi), ph: ip, i: R.notes.length }); k++; }
      pos += d;
    });
    if (syl && syl.length != k) { window.console.error("syllabes " + S.id + " phrase " + ip + ": " + syl.length + " pour " + k); }
    (P[2] || "").split(" ").forEach(function (a, j) { if (a) { R.accords.push({ b: b0 + j * 2, a: a }); } });
    if (P[2] && P[2].split(" ").length * 2 != pos - b0) { window.console.error("accords " + S.id + " phrase " + ip); }
    R.phrases.push({ b0: b0, b1: pos });
  });
  R.fin = pos; R.muet = !!S.notes; S.fait = R; return R;
}
function chansonDe(id) { var i; if (id == "perso") { return chansonPerso(); } for (i = 0; i < CHANSONS.length; i++) { if (CHANSONS[i].id == id) { return CHANSONS[i]; } } return CHANSONS[0]; }
/* la partition écrite par l'élève devient une pièce pour les tubes et le karaoké */
function chansonPerso() {
  var D = disposerRythme(), syl = syllabes(RY.texte), k = 0, R = { notes: [], phrases: [], accords: [], temps: RY.temps }, long = 0, i, T = RY.temps;
  if (!RY.notes.some(function (n) { return !valeurDe(n.v)[3]; })) { return null; }
  D.items.forEach(function (t) {
    var b = t.mes * T + t.pos; long = Math.max(long, t.mes + 1);
    if (t.V[3]) { return; }
    R.notes.push({ b: b, d: t.V[2], m: MIDI_PORTEE[t.n.h] + t.n.a, syl: syl[k] || nomMidi(MIDI_PORTEE[t.n.h] + t.n.a), ph: Math.floor(t.mes / 2), i: k }); k++;
  });
  for (i = 0; i < long; i += 2) { R.phrases.push({ b0: i * T, b1: Math.min(long, i + 2) * T }); }
  R.fin = long * T;
  return { id: "perso", t: "Ma composition", o: "Écrite dans la salle Composer", an: "", tempo: MUS.tempo, fait: R };
}
function repertoire() { var p = chansonPerso(); return (p ? [p] : []).concat(CHANSONS); }
function listeChansons(zone, choisie, fn) {
  zone.innerHTML = "";
  repertoire().forEach(function (S) {
    var R = analyser(S), b = bouton("", "piece", function () { fn(S.id); }), t = creer("b", "", S.t), i = creer("span", "", S.o), z = creer("i", "pastilles"), vus = {};
    R.notes.forEach(function (n) { vus[mod12(n.m)] = 1; });
    [0, 2, 4, 5, 7, 9, 11].forEach(function (d) { var p; if (vus[d]) { p = creer("em"); p.style.background = coulMidi(d); z.appendChild(p); } });
    if (S.an) { z.appendChild(creer("small", "", "dès la " + S.an)); } b.appendChild(t); b.appendChild(i); b.appendChild(z); presse(b, S.id == choisie); zone.appendChild(b);
    if (S.id == choisie) { setTimeout(function () { zone.scrollTop = Math.max(0, b.offsetTop - zone.offsetTop - (zone.clientHeight - b.offsetHeight) / 2); }, 0); }
  });
}
function accompagner(dest, a, t, pas, decal, force) {
  jouerNote(dest, "piano", FONDAM[a] + decal, t, 1.8 * pas, force * 0.8);
  ACCORDS[a].forEach(function (m) { jouerNote(dest, "piano", m - 12 + (m < 64 ? 12 : 0) + decal, t + pas, 0.8 * pas, force * 0.42); });
}

/* ---------- salle : jouer avec les tubes ---------- */
var TB = { act: "piece", id: "pains", vue: "tombe", partie: "melodie", equipe: {}, ecoute: true, vitesse: 1, phrase: -1, accomp: false, metro: true, flash: [0, 0, 0, 0, 0, 0, 0, 0], bal: [0, 0, 0, 0, 0, 0, 0, 0], bas: false, marques: null, suite: [], tour: 0, attend: false, niv: 3, cache: false, rec: null, garde: [], essais: 0 };
function frapperTube(k, force, quand) {
  if (!sonPret()) { return; }
  jouerNote(MUS.sortie, "tube", TUBES[k].m - (TB.bas ? 12 : 0), quand || MUS.ac.currentTime, 0.4, force || 0.9);
  TB.flash[k] = 1; TB.bal[k] = 1;
}
function coupsDe(R, partie) {
  var c = [];
  if (partie != "accords") { R.notes.forEach(function (n) { var k = tubeDe(n.m); if (k >= 0) { c.push({ b: n.b, d: n.d, k: k, syl: n.syl.replace("=", "-"), ph: n.ph }); } }); }
  if (partie != "melodie") { R.accords.forEach(function (a) { [0, 1].forEach(function (p) { ACCORDS[a.a].forEach(function (m) { c.push({ b: a.b + p, d: 0.9, k: tubeDe(m), syl: "", ph: 0, acc: a.a }); }); }); }); }
  c = c.filter(function (x, i) { return !c.some(function (y, j) { return j < i && y.k == x.k && Math.abs(y.b - x.b) < 0.01; }); });
  return c;
}
function tubesPiece() { return analyser(chansonDe(TB.id)); }
function tubesJouer() {
  var S = chansonDe(TB.id), R = analyser(S), C = coupsDe(R, TB.partie), ph = R.phrases[TB.phrase], ev, a = ph ? ph.b0 : 0, z = ph ? ph.b1 : R.fin, b, aEquipe = Object.keys(TB.equipe).some(function (k) { return TB.equipe[k]; });
  if (TR) { trStop(); return; }
  TB.marques = [];
  ev = C.map(function (c) {
    var nous = !TB.ecoute && (!aEquipe || TB.equipe[c.k]);
    c.nous = nous;
    return { b: c.b, f: function (t, pas, bus) { if (!nous) { jouerNote(bus, "tube", TUBES[c.k].m, t, 0.4, 0.8); } setTimeout(function () { TB.flash[c.k] = 1; TB.bal[c.k] = 1; }, Math.max(0, (t - MUS.ac.currentTime) * 1000)); } };
  });
  if (TB.metro) { for (b = Math.ceil(a); b < z; b++) { (function (bb) { ev.push({ b: bb, f: function (t, pas, bus) { jouerNote(bus, "batons", 0, t, 0.05, bb % R.temps == 0 ? 0.42 : 0.2); } }); })(b); } }
  if (TB.accomp) { R.accords.forEach(function (x) { ev.push({ b: x.b, f: function (t, pas, bus) { accompagner(bus, x.a, t, pas, 0, 0.55); } }); }); }
  TB.coups = C;
  trJouer({ evts: ev, debut: a, fin: z, tempo: S.tempo * TB.vitesse, decompte: R.temps, boucle: !!ph, fini: tubesBilan, arret: majTubes });
  tubesConsigne(TB.ecoute ? "Écoute et regarde. Quand un tube s'allume, sa note sonne." : (aEquipe ? "Votre équipe joue les tubes choisis. L'application joue les autres." : "À vous! Frappez le tube quand la note touche la ligne."));
  majTubes();
}
function tubesBilan() {
  var n = (TB.coups || []).filter(function (c) { return c.nous; }).length, bons = (TB.marques || []).length;
  if (!TB.ecoute && TB.essais > 0 && n) { tubesConsigne(bons + " notes sur " + n + " au bon moment. " + (bons / n > 0.85 ? "Quelle précision! Essaie un peu plus vite." : "Ralentis la vitesse, ou travaille une phrase à la fois.")); }
  else { tubesConsigne("C'est terminé. " + (TB.ecoute ? "Prêts à jouer? Choisissez «" + NB + "À nous de jouer" + NB + "»." : "Qu'est-ce qui était bien ensemble? Qu'est-ce qu'on reprend?")); }
  TB.essais = 0; majTubes();
}
function toucheTube(k) {
  var A, C, i, best = null, e;
  frapperTube(k);
  if (TB.act == "echo") { echoTouche(k); return; }
  if (TB.act == "libre" && TB.rec) { TB.rec.push([MUS.ac.currentTime - TB.recT, k, TB.bas]); return; }
  if (!TR || TB.ecoute || TB.act != "piece") { return; }
  A = trTemps(); C = TB.coups; TB.essais++;
  for (i = 0; i < C.length; i++) { e = Math.abs(C[i].b - A) * 60 / TR.tempo; if (C[i].k == k && !coupFait(C[i]) && e < 0.22 && (!best || e < best[0])) { best = [e, C[i]]; } }
  if (best) { best[1].fait = trTour(); TB.marques.push(1); TB.eclat = { k: k, t: Date.now() }; }
}
function tubesConsigne(t) { el("tConsigne").textContent = t; }
function majTubes() {
  var S = chansonDe(TB.id) || CHANSONS[0], R = analyser(S), nb = {}, z;
  chaque("#tActs button", function (b) { presse(b, b.getAttribute("data-a") == TB.act); });
  chaque("#tubes [data-pour]", function (d) { d.hidden = d.getAttribute("data-pour").split(" ").indexOf(TB.act) < 0; });
  chaque("#tVue button", function (b) { presse(b, b.getAttribute("data-v") == TB.vue); });
  chaque("#tPartie button", function (b) { presse(b, b.getAttribute("data-v") == TB.partie); b.disabled = b.getAttribute("data-v") != "melodie" && !R.accords.length; });
  presse(el("tEcoute"), TB.ecoute); presse(el("tNous"), !TB.ecoute); presse(el("tMetro"), TB.metro); presse(el("tAccomp"), TB.accomp); el("tAccomp").disabled = !R.accords.length; presse(el("tBas"), TB.bas); presse(el("tCache"), TB.cache);
  el("tJouer").textContent = TR ? "Arrêter" : "Jouer la pièce"; el("tVit").value = Math.round(TB.vitesse * 100); el("tVitTxt").textContent = Math.round(S.tempo * TB.vitesse) + " battements par minute";
  coupsDe(R, TB.partie).forEach(function (c) { nb[c.k] = (nb[c.k] || 0) + 1; });
  z = el("tEquipe"); z.innerHTML = "";
  TUBES.forEach(function (T, k) {
    var b;
    if (!nb[k]) { return; }
    b = bouton("", "jeton", function () { TB.equipe[k] = !TB.equipe[k]; if (TB.equipe[k]) { TB.ecoute = false; } majTubes(); }); b.style.setProperty("--c", T.c); b.style.setProperty("--e", T.e);
    b.appendChild(creer("b", "", T.n)); b.appendChild(creer("small", "", nb[k] + " fois")); b.setAttribute("aria-label", "Tube " + T.n + ", joué " + nb[k] + " fois"); presse(b, !!TB.equipe[k]); z.appendChild(b);
  });
  z = el("tPhrase"); if (z.getAttribute("data-id") != TB.id || TB.id == "perso") { z.innerHTML = ""; [["-1", "Toute la pièce"]].concat(R.phrases.map(function (p, i) { return [String(i), "Phrase " + (i + 1) + ", en boucle"]; })).forEach(function (o) { var x = creer("option", "", o[1]); x.value = o[0]; z.appendChild(x); }); z.setAttribute("data-id", TB.id); }
  z.value = String(TB.phrase); el("tTitre").textContent = S.t;
  el("tNiv").value = String(TB.niv);
}
function choisirPiece(id) { trStop(true); TB.id = id; TB.phrase = -1; TB.equipe = {}; TB.essais = 0; TB.coups = null; if (!analyser(chansonDe(id)).accords.length) { TB.partie = "melodie"; } listeChansons(el("tListe"), id, choisirPiece); majTubes(); tubesConsigne("Il faut les tubes affichés sous «" + NB + "Qui joue quoi" + NB + "». Commencez par écouter la pièce."); }
/* À toi, à moi */
var ECHOS = { 3: [0, 2, 4], 5: [0, 1, 2, 4, 5], 8: [0, 1, 2, 3, 4, 5, 6, 7] };
function echoArret() { (TB.minModele || []).forEach(clearTimeout); TB.minModele = []; clearTimeout(TB.minEcho); clearTimeout(TB.minSuite); TB.attend = false; }
function echoNouveau() { TB.suite = [choisir(ECHOS[TB.niv])]; echoJouer(); }
function echoJouer() {
  if (!sonPret()) { return; }
  echoArret(); TB.tour = 0; tubesConsigne("Écoute" + NB + ": " + TB.suite.length + (TB.suite.length > 1 ? " notes." : " note."));
  TB.minModele = TB.suite.map(function (k, i) { return setTimeout(function () { if (TB.act != "echo" || salle != "tubes") { return; } jouerNote(MUS.sortie, "tube", TUBES[k].m, MUS.ac.currentTime, 0.4, 0.9); if (!TB.cache) { TB.flash[k] = 1; TB.bal[k] = 1; } }, 500 + i * 560); });
  TB.minEcho = setTimeout(function () { TB.attend = true; tubesConsigne("À toi! Rejoue la même chose."); }, 500 + TB.suite.length * 560);
}
function echoTouche(k) {
  if (!TB.attend) { return; }
  if (TB.suite[TB.tour] != k) { TB.attend = false; tubesConsigne("Presque! Réécoute bien les notes."); TB.minSuite = setTimeout(function () { if (TB.act == "echo" && salle == "tubes") { echoJouer(); } }, 1300); return; }
  TB.tour++;
  if (TB.tour == TB.suite.length) { TB.attend = false; tubesConsigne("Oui! " + TB.suite.length + (TB.suite.length > 1 ? " notes" : " note") + " de suite. Une de plus."); TB.suite.push(choisir(ECHOS[TB.niv])); TB.minSuite = setTimeout(function () { if (TB.act == "echo" && salle == "tubes") { echoJouer(); } }, 1200); }
}
/* dessin de la scène */
function tubesVisibles() { return TB.act == "echo" ? ECHOS[TB.niv] : [0, 1, 2, 3, 4, 5, 6, 7]; }
function geoTubes(L, H) {
  var V = tubesVisibles(), l = Math.min(L / V.length, 170), x0 = (L - l * V.length) / 2, piece = TB.act == "piece" && TB.vue == "tombe", y = piece ? H * 0.66 : H * 0.1, h = piece ? H * 0.27 : H * 0.72;
  return { V: V, l: l, x0: x0, y: y, h: h, cx: function (i) { return x0 + l * (i + 0.5); } };
}
RENDUS.tubes = function () {
  var N = toileNette(el("tScene")), x = N.x, L = N.L, H = N.H, G = geoTubes(L, H), k;
  for (k = 0; k < 8; k++) { TB.flash[k] *= 0.9; TB.bal[k] *= 0.955; }
  if (TB.act == "piece" && TB.vue == "papier") { rendrePapier(x, L, H); return; }
  if (TB.act == "piece") { rendreChute(x, L, H, G); }
  G.V.forEach(function (k, i) {
    var T = TUBES[k], cx = G.cx(i) + (CALME ? 0 : Math.sin(Date.now() / 60) * TB.bal[k] * 5), lt = Math.min(G.l * 0.62, 92), h = G.h * T.cm / 63 * (TB.bas ? 1 : 1), vif = TB.flash[k] > 0.12;
    if (TB.act != "piece") { x.strokeStyle = "#aab2c8"; x.lineWidth = 2; x.beginPath(); x.moveTo(G.cx(i), 0); x.lineTo(cx, G.y); x.stroke(); }
    if (vif) { x.globalAlpha = TB.flash[k] * 0.35; x.fillStyle = T.c; x.beginPath(); x.ellipse(cx, G.y + h / 2, lt * 0.95, h * 0.62, 0, 0, PI2); x.fill(); x.globalAlpha = 1; }
    dessinerTube(x, cx, G.y, lt, h, T.c, vif);
    if (TB.bas) { x.fillStyle = "#1b1b3a"; rond(x, cx - lt * 0.56, G.y + h - 6, lt * 1.12, lt * 0.32, 5); x.fill(); }
    x.fillStyle = T.e; x.textAlign = "center"; x.textBaseline = "middle"; ajuster(x, T.n, lt * 0.86, Math.min(30, lt * 0.42), 700, TITRE); x.fillText(T.n, cx, G.y + h * 0.42);
    x.font = "600 14px " + TEXTE; x.globalAlpha = 0.85; x.fillText(String(k + 1), cx, G.y + h * 0.42 + 26); x.globalAlpha = 1;
  });
  x.textBaseline = "alphabetic";
};
function rendreChute(x, L, H, G) {
  var R = tubesPiece(), C = TR && TB.coups ? TB.coups : coupsDe(R, TB.partie), pos = TR ? trTemps() : (R.phrases[TB.phrase] || { b0: 0 }).b0 - 0.4, vis = 5.5, pb = G.y / vis, b, lt = Math.min(G.l * 0.74, 112), aEq = Object.keys(TB.equipe).some(function (k) { return TB.equipe[k]; }), ph = R.phrases[TB.phrase], fin = ph ? ph.b1 : R.fin;
  x.save(); x.beginPath(); x.rect(0, 0, L, G.y); x.clip();
  G.V.forEach(function (k, i) { x.fillStyle = i % 2 ? "#ffffff" : "#eef2f9"; x.fillRect(G.x0 + i * G.l, 0, G.l, G.y); });
  for (b = Math.ceil(pos); b < pos + vis; b++) { x.fillStyle = b % R.temps == 0 ? "#8c96b4" : "#d3d9e8"; x.fillRect(G.x0, G.y - (b - pos) * pb - 1, G.l * G.V.length, b % R.temps == 0 ? 3 : 1.5); }
  C.forEach(function (c) {
    var y = G.y - (c.b - pos) * pb, h = Math.max(30, c.d * pb - 7), T = TUBES[c.k], cx = G.cx(c.k), pale = aEq && !TB.equipe[c.k];
    if (y - h > G.y || y < -10 || c.b < pos - 1 || c.b >= fin) { return; }
    x.globalAlpha = pale ? 0.28 : 1; x.fillStyle = T.c; rond(x, cx - lt / 2, y - h, lt, h, 12); x.fill();
    if (coupFait(c)) { x.lineWidth = 5; x.strokeStyle = "#1b1b3a"; x.stroke(); }
    x.fillStyle = T.e; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "700 " + Math.min(24, lt * 0.32) + "px " + TITRE; x.fillText(T.n, cx, y - Math.min(h / 2, 24)); x.globalAlpha = 1;
  });
  x.restore();
  x.fillStyle = "#1b1b3a"; x.fillRect(G.x0, G.y - 5, G.l * G.V.length, 5);
  if (TR && trPos() < 0) { chiffreDecompte(x, L / 2, G.y * 0.45, Math.ceil(-trPos())); }
}
function chiffreDecompte(x, cx, cy, n) { x.fillStyle = "#1b1b3a"; x.beginPath(); x.arc(cx, cy, 62, 0, PI2); x.fill(); x.fillStyle = "#ffffff"; x.font = "700 76px " + TITRE; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(String(n), cx, cy + 4); }
/* la partition colorée : une phrase par ligne, un carré par temps */
function rendrePapier(x, L, H) {
  var R = tubesPiece(), C = TR && TB.coups ? TB.coups : coupsDe(R, TB.partie), pos = TR ? trTemps() : -9, act = 0, dep, nb = Math.min(R.phrases.length, H > 640 ? 4 : 3), long = 0, m = 18, hl = (H - 12) / nb, i, pb, acc = TB.partie == "accords", deux = TB.partie == "deux";
  R.phrases.forEach(function (p, j) { long = Math.max(long, p.b1 - p.b0); if (pos >= p.b0 && pos < p.b1) { act = j; } });
  if (TB.phrase >= 0) { act = TB.phrase; }
  dep = entre(act - (act % nb), 0, Math.max(0, R.phrases.length - 1)); pb = (L - 2 * m) / long;
  for (i = 0; i < nb; i++) {
    (function (p, ligne) {
      var y = 8 + ligne * hl, hc = Math.min(hl * 0.62, 118), b, yn = y + 20;
      if (!p) { return; }
      for (b = p.b0; b < p.b1; b++) { x.strokeStyle = "#cfd6e6"; x.lineWidth = 2; rond(x, m + (b - p.b0) * pb + 2, yn, pb - 4, hc, 8); x.fillStyle = "#ffffff"; x.fill(); x.stroke(); if ((b - p.b0) % R.temps == 0) { x.fillStyle = "#1b1b3a"; x.fillRect(m + (b - p.b0) * pb - 2, yn - 4, 4, hc + 8); } }
      C.forEach(function (c) {
        var T = TUBES[c.k], X, W, h = hc - 10, yy = yn + 5, j, g, actif;
        if (c.b < p.b0 || c.b >= p.b1) { return; }
        X = m + (c.b - p.b0) * pb + 5; W = Math.max(14, c.d * pb - 10);
        if (acc || (deux && c.acc)) { g = ACCORDS[c.acc || "C"].map(tubeDe); j = g.indexOf(c.k); h = (deux ? hc * 0.4 : hc - 10) / 3; yy = yn + (deux ? hc * 0.58 : 5) + (2 - j) * h; } else if (deux) { h = hc * 0.5; }
        actif = pos >= c.b && pos < c.b + c.d;
        x.fillStyle = T.c; rond(x, X, yy, W, h - 2, 8); x.fill(); if (actif) { x.lineWidth = 6; x.strokeStyle = "#1b1b3a"; x.stroke(); }
        x.fillStyle = T.e; x.textAlign = "center"; x.textBaseline = "middle"; ajuster(x, T.n.replace(" aigu", "'"), W - 6, Math.min(30, h * 0.72), 700, TITRE); x.fillText(T.n.replace(" aigu", "'"), X + W / 2, yy + h / 2);
        if (!c.acc && c.syl && !R.muet) { x.fillStyle = "#1b1b3a"; ajuster(x, c.syl, W + 8, Math.min(22, hl * 0.17), 600, TEXTE); x.textBaseline = "alphabetic"; x.fillText(c.syl, X + W / 2, yn + hc + Math.min(26, hl * 0.2)); }
      });
      if (pos >= p.b0 && pos < p.b1) { x.fillStyle = "#e5252a"; x.beginPath(); b = m + (pos - p.b0) * pb; x.moveTo(b - 10, yn - 16); x.lineTo(b + 10, yn - 16); x.lineTo(b, yn - 2); x.fill(); }
    })(R.phrases[dep + i], i);
  }
  if (TR && trPos() < 0) { chiffreDecompte(x, L / 2, H / 2, Math.ceil(-trPos())); }
}
(function () {
  el("tScene").addEventListener("pointerdown", function (e) {
    var r = el("tScene").getBoundingClientRect(), G = geoTubes(r.width, r.height), i = Math.floor((e.clientX - r.left - G.x0) / G.l);
    if (TB.act == "piece" && TB.vue == "papier") { return; }
    e.preventDefault(); if (i >= 0 && i < G.V.length) { toucheTube(G.V[i]); }
  });
  document.addEventListener("keydown", function (e) { var k = "12345678".indexOf(e.key); if (salle == "tubes" && k >= 0 && !e.repeat && !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.type == "range" ? "" : document.activeElement.tagName)) { toucheTube(k); } });
  chaque("#tActs button", function (b) { b.addEventListener("click", function () { trStop(true); TB.act = b.getAttribute("data-a"); echoArret(); majTubes(); tubesConsigne({ piece: "Choisis une pièce, puis écoute-la.", libre: "Touche les tubes, avec plusieurs doigts si tu veux. Au clavier" + NB + ": les touches 1 à 8.", echo: "Touche «" + NB + "Commencer" + NB + "»" + NB + ": l'application joue, puis c'est ton tour." }[TB.act]); }); });
  chaque("#tVue button", function (b) { b.addEventListener("click", function () { TB.vue = b.getAttribute("data-v"); majTubes(); }); });
  chaque("#tPartie button", function (b) { b.addEventListener("click", function () { trStop(true); TB.partie = b.getAttribute("data-v"); TB.equipe = {}; TB.coups = null; majTubes(); }); });
  el("tJouer").addEventListener("click", tubesJouer);
  el("tEcoute").addEventListener("click", function () { trStop(true); TB.ecoute = true; majTubes(); }); el("tNous").addEventListener("click", function () { trStop(true); TB.ecoute = false; majTubes(); });
  el("tMetro").addEventListener("click", function () { TB.metro = !TB.metro; majTubes(); }); el("tAccomp").addEventListener("click", function () { TB.accomp = !TB.accomp; majTubes(); });
  el("tVit").addEventListener("input", function () { TB.vitesse = parseInt(el("tVit").value, 10) / 100; trTempo(chansonDe(TB.id).tempo * TB.vitesse); majTubes(); });
  el("tPhrase").addEventListener("change", function () { trStop(true); TB.phrase = parseInt(el("tPhrase").value, 10); TB.coups = null; majTubes(); });
  el("tBas").addEventListener("click", function () { TB.bas = !TB.bas; majTubes(); tubesConsigne(TB.bas ? "Avec un capuchon, le même tube sonne une octave plus grave." : "Sans capuchon, le tube retrouve sa note habituelle."); });
  el("tRec").addEventListener("click", function () {
    if (!sonPret()) { return; }
    if (TB.rec) { TB.garde = TB.rec; TB.rec = null; el("tRec").textContent = "Enregistrer"; el("tRejouer").disabled = !TB.garde.length; tubesConsigne(TB.garde.length + " coups enregistrés. Réécoute-les."); }
    else { TB.rec = []; TB.recT = MUS.ac.currentTime; el("tRec").textContent = "Arrêter l'enregistrement"; tubesConsigne("L'application retient ce que tu joues."); }
  });
  el("tRejouer").addEventListener("click", function () { var d; if (!sonPret() || !TB.garde.length) { return; } d = TB.garde[0][0]; TB.garde.forEach(function (n) { setTimeout(function () { if (salle == "tubes") { jouerNote(MUS.sortie, "tube", TUBES[n[1]].m - (n[2] ? 12 : 0), MUS.ac.currentTime, 0.4, 0.9); TB.flash[n[1]] = 1; TB.bal[n[1]] = 1; } }, (n[0] - d) * 1000); }); });
  el("tEcho").addEventListener("click", echoNouveau); el("tReecoute").addEventListener("click", function () { if (TB.suite.length) { echoJouer(); } else { echoNouveau(); } });
  el("tCache").addEventListener("click", function () { TB.cache = !TB.cache; majTubes(); }); el("tNiv").addEventListener("change", function () { TB.niv = parseInt(el("tNiv").value, 10); TB.suite = []; echoArret(); majTubes(); tubesConsigne("Touche «" + NB + "Commencer" + NB + "»" + NB + ": l'application joue, puis c'est ton tour."); });
})();

/* ---------- salle : karaoké ---------- */
var KA = { id: "clair", melodie: true, accomp: true, noms: true, vitesse: 1, ton: 0, canon: 1, micro: null, traces: [], juste: {}, phrase: -1 };
var VOIXC = ["flute", "clarinette", "violon", "piano"];
function karaJouer() {
  var S = chansonDe(KA.id), R = analyser(S), ph = R.phrases[KA.phrase], a = ph ? ph.b0 : 0, z = ph ? ph.b1 : R.fin, ev = [], v, dec = S.canon || 8, n = S.canon && !ph ? KA.canon : 1;
  if (TR) { trStop(); return; }
  if (!sonPret()) { return; }
  KA.traces = []; KA.juste = {}; KA.voix = n; KA.dec = dec;
  for (v = 0; v < n; v++) { (function (w) { if (KA.melodie) { R.notes.forEach(function (o) { ev.push({ b: o.b + w * dec, f: function (t, pas, bus) { jouerNote(bus, VOIXC[w], o.m + KA.ton, t, o.d * pas * 0.93, n > 1 ? 0.45 : 0.55); } }); }); } })(v); }
  if (KA.accomp) { R.accords.forEach(function (x) { ev.push({ b: x.b, f: function (t, pas, bus) { accompagner(bus, x.a, t, pas, KA.ton, 0.6); } }); }); for (v = R.fin; v < R.fin + (n - 1) * dec; v += 2) { (function (b) { ev.push({ b: b, f: function (t, pas, bus) { accompagner(bus, "C", t, pas, KA.ton, 0.5); } }); })(v); } }
  if (!KA.accomp && !KA.melodie) { for (v = a; v < z; v++) { (function (b) { ev.push({ b: b, f: function (t, pas, bus) { jouerNote(bus, "batons", 0, t, 0.05, b % R.temps == 0 ? 0.4 : 0.2); } }); })(v); } }
  v = R.notes.filter(function (o) { return o.b >= a && o.b < z; })[0]; if (v) { jouerNote(MUS.sortie, "piano", v.m + KA.ton, MUS.ac.currentTime + 0.02, 0.9, 0.4); }
  trJouer({ evts: ev, debut: a, fin: ph ? z : z + (n - 1) * dec, tempo: S.tempo * KA.vitesse, decompte: R.temps, boucle: !!ph, fini: karaBilan, arret: majKara }); majKara();
  karaConsigne(n > 1 ? "Chaque groupe commence quand sa ligne s'allume." : "Prends ta respiration pendant le décompte. La première note vient de sonner.");
}
function karaBilan() {
  var R = analyser(chansonDe(KA.id)), n = 0;
  if (KA.micro) { R.notes.forEach(function (o) { var j = KA.juste[o.i]; if (j && j[0] >= Math.max(2, j[1] * 0.35)) { n++; } }); karaConsigne(n + " notes sur " + R.notes.length + " chantées à la bonne hauteur. " + (n / R.notes.length > 0.7 ? "Ta voix suit très bien la mélodie." : "Écoute d'abord la mélodie, puis chante-la doucement sur «" + NB + "la" + NB + "».")); }
  else { karaConsigne("Bravo! On recommence sans la mélodie, avec l'accompagnement seulement?"); }
  majKara();
}
function karaConsigne(t) { el("kConsigne").textContent = t; }
function majKara() {
  var S = chansonDe(KA.id) || CHANSONS[5], R = analyser(S), z = el("kPhrase");
  [["kMelodie", "melodie"], ["kAccomp", "accomp"], ["kNoms", "noms"]].forEach(function (p) { presse(el(p[0]), KA[p[1]]); }); presse(el("kMicro"), !!KA.micro); el("kNoms").disabled = KA.ton != 0;
  el("kJouer").textContent = TR ? "Arrêter" : "Chanter"; el("kVit").value = Math.round(KA.vitesse * 100); el("kVitTxt").textContent = Math.round(S.tempo * KA.vitesse) + " battements par minute"; el("kTon").value = String(KA.ton); el("kTitre").textContent = S.t;
  el("kCanonZ").hidden = !S.canon; el("kCanon").value = String(KA.canon);
  if (z.getAttribute("data-id") != KA.id) { z.innerHTML = ""; [["-1", "Toute la chanson"]].concat(R.phrases.map(function (p, i) { return [String(i), "Phrase " + (i + 1) + ", en boucle"]; })).forEach(function (o) { var x = creer("option", "", o[1]); x.value = o[0]; z.appendChild(x); }); z.setAttribute("data-id", KA.id); }
  z.value = String(KA.phrase);
}
function choisirKara(id) { trStop(true); KA.id = id; KA.phrase = -1; KA.traces = []; KA.juste = {}; listeChansons(el("kListe"), id, choisirKara); majKara(); karaConsigne(analyser(chansonDe(id)).muet ? "Un air sans paroles" + NB + ": on chante le nom des notes." : "Échauffe ta voix, tiens-toi droit, puis touche «" + NB + "Chanter" + NB + "»."); }
function motsDe(R, ip) {
  var mots = [], cour = null;
  R.notes.forEach(function (n) { if (n.ph != ip) { return; } if (!cour) { cour = []; mots.push(cour); } cour.push({ t: n.syl.replace(/-$/, "").replace("=", "-"), n: n }); if (!/[-=]$/.test(n.syl)) { cour = null; } });
  return mots;
}
/* une ligne de paroles, colorée syllabe par syllabe, avec la balle qui saute */
function ligneParoles(x, R, ip, pos, cx, y, max, taille, vive) {
  var M = motsDe(R, ip), esp, tot, X, T = taille, balle = null;
  if (!M.length) { return; }
  do { x.font = "700 " + T + "px " + TITRE; esp = x.measureText(" ").width * 1.15; tot = -esp; M.forEach(function (m) { m.forEach(function (s) { s.l = x.measureText(s.t).width; tot += s.l; }); tot += esp; }); T -= 1; } while (tot > max && T > 12);
  X = cx - tot / 2; x.textAlign = "left"; x.textBaseline = "alphabetic";
  M.forEach(function (m) {
    m.forEach(function (s) {
      var n = s.n, la = vive && pos >= n.b && pos < n.b + n.d, passe = vive && pos >= n.b, f;
      if (la) { x.fillStyle = coulMidi(n.m); x.globalAlpha = 0.28; rond(x, X - 5, y - T * 0.92, s.l + 10, T * 1.24, 10); x.fill(); x.globalAlpha = 1; }
      x.fillStyle = vive ? (passe ? "#1b1b3a" : "#7d86a3") : "#8a93ad"; x.fillText(s.t, X, y);
      if (passe) { f = entre((pos - n.b) / n.d, 0, 1); x.fillStyle = coulMidi(n.m); rond(x, X, y + T * 0.24, s.l * f, 6, 3); x.fill(); }
      if (la) { f = (pos - n.b) / n.d; balle = [X + s.l / 2, y - T * 1.05 - Math.sin(Math.min(1, f) * Math.PI) * 26, coulMidi(n.m)]; }
      X += s.l;
    }); X += esp;
  });
  if (balle) { x.fillStyle = balle[2]; x.beginPath(); x.arc(balle[0], CALME ? y - T * 1.12 : balle[1], 11, 0, PI2); x.fill(); x.lineWidth = 3; x.strokeStyle = "#1b1b3a"; x.stroke(); }
}
RENDUS.karaoke = function () {
  var N = toileNette(el("kScene")), x = N.x, L = N.L, H = N.H, R = analyser(chansonDe(KA.id) || CHANSONS[5]), pos = TR ? trTemps() : -9, ip = Math.max(0, KA.phrase), p, hr, min = 99, max = 0, pb, v, y;
  if (KA.micro && TR) { if (KA.tourVu !== trTour()) { KA.tourVu = trTour(); KA.traces = []; KA.juste = {}; } ecouterVoix(R, pos); }
  if (TR && KA.voix > 1) {
    for (v = 0; v < KA.voix; v++) {
      y = H * (v + 0.5) / KA.voix; hr = pos - v * KA.dec; ip = -1; R.phrases.forEach(function (q, j) { if (hr >= q.b0 && hr < q.b1) { ip = j; } });
      x.fillStyle = v % 2 ? "#ffffff" : "#eef2f9"; x.fillRect(0, H * v / KA.voix, L, H / KA.voix); x.fillStyle = "#5a5c7d"; x.font = "700 20px " + TEXTE; x.textAlign = "left"; x.textBaseline = "alphabetic"; x.fillText("Groupe " + (v + 1), 16, H * v / KA.voix + 28);
      if (ip >= 0) { ligneParoles(x, R, ip, hr, L / 2, y + 22, L - 60, Math.min(58, H / KA.voix * 0.36), true); }
      else { x.textAlign = "center"; x.font = "600 24px " + TEXTE; x.fillStyle = "#7d86a3"; x.fillText(hr < 0 ? "On attend son tour" + (pos >= 0 ? NB + ": " + Math.ceil(-hr) : "") : "C'est fini, on écoute les autres", L / 2, y + 10); }
    }
    if (trPos() < 0) { chiffreDecompte(x, L / 2, H / 2, Math.ceil(-trPos())); }
    return;
  }
  R.phrases.forEach(function (q, j) { if (pos >= q.b0 && pos < q.b1) { ip = j; } });
  p = R.phrases[ip]; R.notes.forEach(function (n) { min = Math.min(min, n.m); max = Math.max(max, n.m); }); min -= 1; max += 1;
  hr = H * 0.52; pb = (L - 60) / (p.b1 - p.b0); y = function (m) { return 26 + (hr - 52) * (max - m) / (max - min); }; v = Math.min(44, (hr - 52) / (max - min) * 1.7);
  for (var b = p.b0; b <= p.b1; b++) { x.fillStyle = (b - p.b0) % R.temps == 0 ? "#b4bdd4" : "#e2e7f1"; x.fillRect(30 + (b - p.b0) * pb - 1, 10, 2, hr - 12); }
  R.notes.forEach(function (n) {
    var X, W, j, ok;
    if (n.ph != ip) { return; }
    X = 30 + (n.b - p.b0) * pb + 3; W = n.d * pb - 6; j = KA.juste[n.i]; ok = j && j[0] >= Math.max(2, j[1] * 0.35);
    x.fillStyle = coulMidi(n.m); x.globalAlpha = pos > n.b + n.d ? 0.55 : 1; rond(x, X, y(n.m) - v / 2, W, v, v / 2); x.fill(); x.globalAlpha = 1;
    if ((pos >= n.b && pos < n.b + n.d) || ok) { x.lineWidth = ok ? 5 : 4; x.strokeStyle = "#1b1b3a"; x.stroke(); }
    if (KA.noms && !KA.ton && v > 13) { x.fillStyle = encreMidi(n.m); x.textAlign = "center"; x.textBaseline = "middle"; ajuster(x, nomMidi(n.m), W - 4, Math.min(24, v * 0.72), 700, TITRE); x.fillText(nomMidi(n.m), X + W / 2, y(n.m) + 1); }
  });
  if (KA.traces.length) { x.fillStyle = "#1b1b3a"; KA.traces.forEach(function (q) { if (q[0] >= p.b0 && q[0] < p.b1) { x.beginPath(); x.arc(30 + (q[0] - p.b0) * pb, entre(y(q[1]), 8, hr), 4.5, 0, PI2); x.fill(); } }); }
  if (pos >= p.b0) { x.fillStyle = "#e5252a"; x.fillRect(30 + (pos - p.b0) * pb - 2, 6, 4, hr - 4); }
  ligneParoles(x, R, ip, pos, L / 2, hr + (H - hr) * 0.47, L - 50, Math.min(76, H * 0.14), true);
  if (R.phrases[ip + 1] && KA.phrase < 0) { ligneParoles(x, R, ip + 1, -9, L / 2, hr + (H - hr) * 0.84, L - 80, Math.min(36, H * 0.066), false); }
  if (TR && trPos() < 0) { chiffreDecompte(x, L / 2, hr * 0.5, Math.ceil(-trPos())); }
};
/* le guide de voix : le micro donne une hauteur, rien n'est enregistré */
function micro(fn) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { dire("Le micro n'est pas offert ici. Il faut une page en https."); fn(false); return; }
  if (KA.demande || !sonPret()) { return; }
  KA.demande = true;
  navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: true } }).then(function (f) {
    KA.demande = false;
    if (salle != "karaoke") { f.getTracks().forEach(function (t) { t.stop(); }); return; }
    var s = MUS.ac.createMediaStreamSource(f), a = MUS.ac.createAnalyser(); a.fftSize = 2048; s.connect(a); KA.micro = { flux: f, src: s, a: a, d: new Float32Array(2048) }; fn(true);
  }).catch(function () { KA.demande = false; dire("Le micro est refusé. Permets-le dans la barre d'adresse, puis réessaie."); fn(false); });
}
function fermerMicro() { if (KA.micro) { KA.micro.flux.getTracks().forEach(function (t) { t.stop(); }); KA.micro.src.disconnect(); KA.micro = null; } }
function hauteurVoix(d, sr) {
  var n = 1024, i, j, e = 0, best = 0, val = 0, c, e2, prec = 0, monte = false, k0 = Math.floor(sr / 900), k1 = Math.min(1000, Math.floor(sr / 90)), v = [];
  for (i = 0; i < n; i++) { e += d[i] * d[i]; }
  if (Math.sqrt(e / n) < 0.012) { return 0; }
  for (j = k0; j <= k1; j++) { c = 0; e2 = 0; for (i = 0; i < n; i += 2) { c += d[i] * d[i + j]; e2 += d[i + j] * d[i + j]; } v.push(c * 2 / Math.sqrt(e * e2 * 2 + 1e-9)); }
  v.forEach(function (x) { val = Math.max(val, x); });
  if (val < 0.75) { return 0; }
  for (i = 1; i < v.length - 1; i++) { if (v[i] > val * 0.92 && v[i] >= v[i - 1] && v[i] >= v[i + 1]) { best = i; break; } }
  if (!best) { return 0; }
  prec = (v[best - 1] - v[best + 1]) / (2 * (v[best - 1] - 2 * v[best] + v[best + 1]) || 1);
  return 69 + 12 * Math.log(sr / (k0 + best + prec) / 440) / Math.LN2;
}
function ecouterVoix(R, pos) {
  var m, n = null, i, f, j;
  for (i = 0; i < R.notes.length; i++) { if (pos >= R.notes[i].b + 0.08 && pos < R.notes[i].b + R.notes[i].d) { n = R.notes[i]; } }
  if (!n) { return; }
  KA.micro.a.getFloatTimeDomainData(KA.micro.d); m = hauteurVoix(KA.micro.d, MUS.ac.sampleRate); j = KA.juste[n.i] || (KA.juste[n.i] = [0, 0]); j[1]++;
  if (!m) { return; }
  f = m - KA.ton; while (f - n.m > 6) { f -= 12; } while (f - n.m < -6) { f += 12; }
  if (Math.abs(f - n.m) < 0.8) { j[0]++; }
  if (KA.traces.length < 4000) { KA.traces.push([pos, f]); }
}
(function () {
  el("kJouer").addEventListener("click", karaJouer);
  [["kMelodie", "melodie"], ["kAccomp", "accomp"], ["kNoms", "noms"]].forEach(function (p) { el(p[0]).addEventListener("click", function () { KA[p[1]] = !KA[p[1]]; if (p[1] != "noms") { trStop(true); } majKara(); }); });
  el("kVit").addEventListener("input", function () { KA.vitesse = parseInt(el("kVit").value, 10) / 100; trTempo(chansonDe(KA.id).tempo * KA.vitesse); majKara(); });
  el("kTon").addEventListener("change", function () { KA.ton = parseInt(el("kTon").value, 10); trStop(true); majKara(); if (KA.ton) { karaConsigne("La chanson est transposée" + NB + ": les noms des notes sont cachés, car ils ne sont plus les mêmes."); } });
  el("kPhrase").addEventListener("change", function () { trStop(true); KA.phrase = parseInt(el("kPhrase").value, 10); majKara(); });
  el("kCanon").addEventListener("change", function () { trStop(true); KA.canon = parseInt(el("kCanon").value, 10); majKara(); });
  el("kMicro").addEventListener("click", function () { if (KA.micro) { fermerMicro(); KA.traces = []; majKara(); return; } micro(function (ok) { if (ok) { karaConsigne("Le micro suit ta voix" + NB + ": les points noirs montrent ta hauteur. Mets tes écouteurs. Rien n'est enregistré."); } majKara(); }); });
})();

/* ---------- salle : jouer avec la caméra (l'image reste dans l'appareil) ---------- */
var CM = { act: "air", moteur: "un", flux: null, video: null, pose: null, pretPose: false, occupe: false, pts: null, vus: 0, image: true, son: "tube", dedans: {}, dernier: {}, flash: {}, chanson: "poules", rang: 0, prec: null, zonesV: {}, corps: { genou: { g: false, d: false }, mains: false, haut: false }, compte: { mains: 0, pied: 0, tambour: 0, cymbale: 0 }, ostinato: null, chef: { cran: -1, t: 0 } };
var CACTS = {
  air: ["Les tubes dans l'air", "Lève les mains et touche les tubes suspendus.", "tubes"],
  sol: ["Le plancher sonore", "Pose tes pieds sur les dalles. Recule jusqu'à ce qu'on voie tes chevilles.", "dalles"],
  corps: ["Percussions du corps", "Frappe dans tes mains, lève un genou puis tape du pied, monte les deux bras.", "corps"],
  chef: ["Le chant des mains", "Ta main droite choisit la hauteur, ta main gauche choisit l'intensité.", "chef"],
  suis: ["Suis la chanson", "Touche le tube qui s'illumine" + NB + ": la chanson avance avec toi.", "tubes"]
};
var PENTA = [0, 1, 2, 4, 5], ECHELLE = [60, 62, 64, 67, 69, 72, 74, 76];
function camConsigne(t) { el("cConsigne").textContent = t; }
function camEtat(t) { el("cEtat").textContent = t; }
function camOuvrir() {
  if (CM.flux) { camFermer(); return; }
  if (CM.demande) { return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { camEtat("La caméra n'est pas offerte ici. Il faut ouvrir l'outil sur le site, en https."); return; }
  sonPret(); CM.demande = true; camEtat("L'appareil demande la permission d'utiliser la caméra.");
  navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 960 }, height: { ideal: 540 }, aspectRatio: { ideal: 1.7778 }, facingMode: "user" }, audio: false }).then(function (f) {
    CM.demande = false;
    if (salle != "camera") { f.getTracks().forEach(function (t) { t.stop(); }); return; }
    CM.flux = f; CM.video = el("cVideo"); CM.video.srcObject = f; CM.video.play(); majCam(); camConsigne(CACTS[CM.act][1]);
    if (CM.moteur == "un") { chargerPose(); } else { camEtat("Détection du mouvement en marche."); }
    camBoucle();
  }).catch(function (e) { CM.demande = false; camEtat(e && e.name == "NotFoundError" ? "Aucune caméra trouvée sur cet appareil." : "La caméra est refusée. Permets-la dans la barre d'adresse, puis réessaie."); });
}
function camFermer() { if (CM.flux) { CM.flux.getTracks().forEach(function (t) { t.stop(); }); CM.flux = null; } if (CM.video) { CM.video.srcObject = null; } CM.pts = null; CM.dedans = {}; if (el("cOuvrir")) { majCam(); camEtat("La caméra est fermée."); } trStop(true); }
function chargerPose() {
  var s;
  if (CM.pretPose || CM.chargePose) { return; }
  CM.chargePose = true; camEtat("Préparation du suivi du corps. La première fois, compte quelques secondes.");
  s = document.createElement("script"); s.src = "js/pose/pose.js";
  s.onload = function () {
    try {
      CM.pose = new window.Pose({ locateFile: function (f) { return "js/pose/" + f; } });
      CM.pose.setOptions({ modelComplexity: 0, smoothLandmarks: true, enableSegmentation: false, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
      CM.pose.onResults(camResultat);
      CM.pose.initialize().then(function () { CM.pretPose = true; camEtat("Place-toi devant la caméra."); }).catch(camRepli);
    } catch (e) { camRepli(); }
  };
  s.onerror = camRepli; document.head.appendChild(s);
}
function camRepli() { CM.chargePose = false; CM.moteur = "tous"; if (CM.act == "corps" || CM.act == "chef") { CM.act = "air"; } majCam(); camEtat("Le suivi du corps ne fonctionne pas sur cet appareil. On détecte plutôt le mouvement."); }
function camBoucle() {
  if (!CM.flux || salle != "camera") { return; }
  if (CM.video.readyState >= 2) {
    if (CM.moteur == "tous") { camMouvement(); }
    else if (CM.pretPose && !CM.occupe) { CM.occupe = true; CM.pose.send({ image: CM.video }).then(function () { CM.occupe = false; }).catch(function () { CM.occupe = false; camRepli(); }); }
  }
  setTimeout(camBoucle, CM.moteur == "tous" ? 45 : 16);
}
function camResultat(r) {
  var P = r.poseLandmarks, i, q;
  if (!P) { CM.pts = null; if (CM.flux) { camEtat("Je ne te vois pas. Recule un peu, face à la caméra."); } return; }
  q = [];
  for (i = 0; i < P.length; i++) { q.push({ x: 1 - P[i].x, y: P[i].y, v: P[i].visibility === undefined ? 1 : P[i].visibility }); }
  if (CM.pts) { q.forEach(function (p, j) { var a = CM.pts[j], f = 0.65; p.x = a.x + (p.x - a.x) * f; p.y = a.y + (p.y - a.y) * f; }); }
  CM.pts = q; CM.vus++;
  if (CM.act == "sol") { camEtat(Math.max(q[27].v, q[28].v) > 0.5 && Math.max(q[27].y, q[28].y) < 1.03 ? "Je vois tes pieds. C'est parti!" : "Recule encore" + NB + ": je ne vois pas tes pieds."); } else { camEtat("Je te vois. À toi de jouer!"); }
  camGestes(q);
}
/* toute l'image reste visible, pour ne jamais couper les pieds : les zones suivent son cadre */
function camCadre(L, H) { var v = CM.video, a = v && v.videoWidth && CM.flux ? v.videoWidth / v.videoHeight : L / H, l = Math.min(L, H * a), h = l / a; return { x: (L - l) / 2, y: (H - h) / 2, l: l, h: h }; }
function camZones() {
  var Z = [], V, l, i, g;
  if (CM.act == "air" || CM.act == "suis") { V = CM.act == "suis" ? [0, 1, 2, 3, 4, 5, 6, 7] : (CM.moteur == "tous" ? PENTA : [0, 1, 2, 3, 4, 5, 6, 7]); l = 0.96 / V.length; for (i = 0; i < V.length; i++) { Z.push({ id: "t" + V[i], k: V[i], x: 0.02 + i * l, l: l, y: 0, h: 0.5 * TUBES[V[i]].cm / 63 }); } }
  if (CM.act == "sol") { l = 0.96 / 5; for (i = 0; i < 5; i++) { g = PENTA[i]; Z.push({ id: "d" + g, k: g, x: 0.02 + i * l, l: l, y: 0.8, h: 0.2 }); } }
  g = ecran(); V = camCadre(g.L, g.H); Z.forEach(function (z) { z.x = (V.x + z.x * V.l) / g.L; z.l = z.l * V.l / g.L; z.y = (V.y + z.y * V.h) / g.H; z.h = z.h * V.h / g.H; });
  return Z;
}
function camSonner(k, force) { if (!MUS.ac) { return; } jouerNote(MUS.sortie, CM.son == "tube" ? "tube" : CM.son, TUBES[k].m + (CM.son == "xylo" ? 12 : 0), MUS.ac.currentTime, 0.7, force || 0.9); }
function camTouche(z, force) {
  var S, n;
  CM.flash[z.id] = 1; CM.dernier[z.id] = Date.now();
  if (CM.act != "suis") { camSonner(z.k, force); return; }
  S = analyser(chansonDe(CM.chanson)); n = S.notes[CM.rang];
  if (n && tubeDe(n.m) == z.k) { camSonner(z.k, 0.95); CM.rang++; if (CM.rang >= S.notes.length) { camConsigne("Bravo! Tu as joué toute la chanson avec tes mains."); setTimeout(function () { CM.rang = 0; }, 2600); } }
}
function ecran() { var r = el("cScene").getBoundingClientRect(); return { L: r.width || 1, H: r.height || 1 }; }
function camGestes(P) {
  var E = ecran(), C = camCadre(E.L, E.H), Z = camZones(), A = {}, ep, tor, i, d, t = Date.now(), K = CM.corps;
  function pt(j) { return { x: (C.x + P[j].x * C.l) / E.L, y: (C.y + P[j].y * C.h) / E.H, v: P[j].v }; }
  A.d = pt(20); A.g = pt(19); A.pd = pt(32); A.pg = pt(31); CM.ecr = A;
  if (CM.act == "air" || CM.act == "suis" || CM.act == "sol") {
    (CM.act == "sol" ? ["pg", "pd"] : ["g", "d"]).forEach(function (m) {
      var p = A[m], dans = null, a = CM.dedans[m];
      if (p.v > 0.4) { Z.forEach(function (z) { if (p.x >= z.x && p.x < z.x + z.l && p.y >= z.y - 0.1 && p.y <= z.y + z.h + (CM.act == "sol" ? 0.15 : 0)) { dans = z; } }); }
      if (!dans) { CM.dedans[m] = null; return; }
      if (!a || a.id != dans.id) { CM.dedans[m] = { id: dans.id, x: p.x, y: p.y, t: t }; if (t - (CM.dernier[dans.id] || 0) > 180) { camTouche(dans); } }
      else if (t - a.t > 380 && Math.abs(p.y - a.y) + Math.abs(p.x - a.x) > 0.055) { CM.dedans[m] = { id: dans.id, x: p.x, y: p.y, t: t }; camTouche(dans); }
    });
    return;
  }
  ep = Math.max(0.03, Math.abs(P[11].x - P[12].x)); tor = Math.max(0.05, (P[23].y + P[24].y - P[11].y - P[12].y) / 2);
  if (CM.act == "corps") {
    d = Math.sqrt(Math.pow((P[15].x - P[16].x) * C.l, 2) + Math.pow((P[15].y - P[16].y) * C.h, 2)) / (ep * C.l);
    if (!K.mains && d < 0.55 && P[15].v > 0.4 && P[16].v > 0.4) { K.mains = true; corpsSon("mains"); } else if (d > 0.95) { K.mains = false; }
    [["g", 23, 25], ["d", 24, 26]].forEach(function (q) {
      var h = (P[q[2]].y - P[q[1]].y) / tor;
      if (P[q[2]].v < 0.4) { return; }
      if (!K.genou[q[0]] && h < 0.45) { K.genou[q[0]] = true; corpsSon("tambour"); } else if (K.genou[q[0]] && h > 0.68) { K.genou[q[0]] = false; corpsSon("pied"); }
    });
    i = P[15].y < P[0].y - tor * 0.12 && P[16].y < P[0].y - tor * 0.12; if (i && !K.haut) { corpsSon("cymbale"); } K.haut = i;
  }
  if (CM.act == "chef") {
    i = Math.round(entre((P[24].y + 0.02 - P[16].y) / (tor * 1.75), 0, 1) * (ECHELLE.length - 1)); CM.chef.force = entre((P[23].y + 0.02 - P[15].y) / (tor * 1.6), 0.08, 1);
    if (P[16].v > 0.4 && P[16].y < P[24].y && (i != CM.chef.cran ? t - CM.chef.t > 140 : t - CM.chef.t > 620)) { CM.chef.cran = i; CM.chef.t = t; jouerNote(MUS.sortie, CM.son == "tube" ? "harpe" : CM.son, ECHELLE[i], MUS.ac.currentTime, 0.7, 0.12 + CM.chef.force * 0.85); }
    if (P[16].y >= P[24].y) { CM.chef.cran = -1; }
  }
}
var CORPS = [["mains", "Mains", "main"], ["tambour", "Genou levé", "genou"], ["pied", "Pied au sol", "pied"], ["cymbale", "Bras en haut", "bras"]];
function corpsSon(q) { CM.compte[q]++; CM.flash[q] = 1; if (MUS.ac) { jouerNote(MUS.sortie, q == "pied" ? "grosse" : (q == "tambour" ? "tambour" : q), 50, MUS.ac.currentTime, 0.4, q == "cymbale" ? 0.6 : 1); } }
/* plusieurs élèves : on compare l'image à la précédente, zone par zone */
function camMouvement() {
  var c = CM.petit || (CM.petit = document.createElement("canvas")), w = 96, h = 72, x, d, g, i, E = ecran(), C = camCadre(E.L, E.H), Z = camZones(), t = Date.now();
  c.width = w; c.height = h; x = c.getContext("2d", { willReadFrequently: true }); x.translate(w, 0); x.scale(-1, 1); x.drawImage(CM.video, 0, 0, w, h); d = x.getImageData(0, 0, w, h).data; g = new Uint8Array(w * h);
  for (i = 0; i < g.length; i++) { g[i] = (d[i * 4] * 3 + d[i * 4 + 1] * 6 + d[i * 4 + 2]) / 10; }
  if (CM.prec) {
    Z.forEach(function (z) {
      var x0 = Math.max(0, Math.floor(((z.x + z.l * 0.12) * E.L - C.x) / C.l * w)), x1 = Math.min(w, Math.ceil(((z.x + z.l * 0.88) * E.L - C.x) / C.l * w)), y0 = Math.max(0, Math.floor((z.y * E.H - C.y) / C.h * h)), y1 = Math.min(h, Math.ceil(((z.y + z.h) * E.H - C.y) / C.h * h)), a, b, n = 0, tot = 0, p;
      for (b = y0; b < y1; b++) { for (a = x0; a < x1; a++) { tot++; if (Math.abs(g[b * w + a] - CM.prec[b * w + a]) > 26) { n++; } } }
      p = tot ? n / tot : 0; CM.zonesV[z.id] = p;
      if (p > 0.13 && !CM.dedans[z.id] && t - (CM.dernier[z.id] || 0) > 320) { CM.dedans[z.id] = true; camTouche(z, entre(0.5 + p, 0.5, 1)); } else if (p < 0.06) { CM.dedans[z.id] = null; }
    });
  }
  CM.prec = g; CM.vus++;
}
/* un ostinato à suivre, au tempo */
var OSTINATOS = [["pied", "mains", "pied", "mains"], ["mains", "mains", "pied", "pied"], ["pied", "pied", "mains", "cymbale"], ["tambour", "pied", "mains", "mains"], ["pied", "mains", "mains", "cymbale"]];
function camOstinato() {
  if (TR) { trStop(); return; }
  CM.ostinato = OSTINATOS[piger(OSTINATOS, OSTINATOS.indexOf(CM.ostinato))];
  trJouer({ evts: CM.ostinato.map(function (q, i) { return { b: i, f: function (t, pas, bus) { jouerNote(bus, "batons", 0, t, 0.05, i ? 0.35 : 0.7); } }; }), debut: 0, fin: 4, tempo: 72, decompte: 4, boucle: true, arret: majCam }); majCam(); camConsigne("Suis les quatre gestes, un par battement, et garde la pulsation.");
}
function majCam() {
  chaque("#cActs button", function (b) { var a = b.getAttribute("data-a"); presse(b, a == CM.act); b.disabled = CM.moteur == "tous" && (a == "corps" || a == "chef"); });
  chaque("#cQui button", function (b) { presse(b, b.getAttribute("data-m") == CM.moteur); }); presse(el("cImage"), CM.image); el("cSon").value = CM.son; el("cOuvrir").textContent = CM.flux ? "Fermer la caméra" : "Ouvrir la caméra";
  el("cAccueil").hidden = !!CM.flux; el("cChansonZ").hidden = CM.act != "suis"; el("cOst").hidden = CM.act != "corps"; el("cOst").textContent = TR ? "Arrêter l'ostinato" : "Suivre un ostinato"; el("cSonZ").hidden = CM.act == "corps";
}
function choisirCam(a) { trStop(true); CM.act = a; CM.rang = 0; CM.dedans = {}; CM.compte = { mains: 0, pied: 0, tambour: 0, cymbale: 0 }; if (CM.moteur == "tous" && (a == "corps" || a == "chef")) { CM.moteur = "un"; if (CM.flux) { chargerPose(); } } majCam(); camConsigne(CACTS[a][1]); }
RENDUS.camera = function () {
  var N = toileNette(el("cScene")), x = N.x, L = N.L, H = N.H, C = camCadre(L, H), S, n = null, P = CM.pts, k;
  for (k in CM.flash) { CM.flash[k] *= 0.88; }
  x.fillStyle = "#e6ebf5"; x.fillRect(0, 0, L, H);
  if (CM.flux && CM.image && CM.video.readyState >= 2) { x.save(); x.translate(C.x + C.l, C.y); x.scale(-1, 1); x.drawImage(CM.video, 0, 0, C.l, C.h); x.restore(); x.fillStyle = "rgba(246,248,252,.28)"; x.fillRect(0, 0, L, H); }
  if (P && CM.moteur == "un") {
    x.strokeStyle = "#1b1b3a"; x.lineWidth = CM.image ? 5 : 12; x.lineCap = "round"; x.lineJoin = "round"; x.globalAlpha = CM.image ? 0.65 : 1;
    [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 31], [28, 32]].forEach(function (s) { var a = P[s[0]], b = P[s[1]]; if (a.v < 0.35 || b.v < 0.35) { return; } x.beginPath(); x.moveTo(C.x + a.x * C.l, C.y + a.y * C.h); x.lineTo(C.x + b.x * C.l, C.y + b.y * C.h); x.stroke(); });
    if (!CM.image) { x.beginPath(); x.arc(C.x + P[0].x * C.l, C.y + P[0].y * C.h, Math.abs(P[7].x - P[8].x) * C.l * 0.75 + 8, 0, PI2); x.fillStyle = "#ffffff"; x.fill(); x.stroke(); }
    x.globalAlpha = 1;
  }
  if (CM.act == "suis") { S = analyser(chansonDe(CM.chanson)); n = S.notes[CM.rang]; }
  if (CM.act == "air" || CM.act == "suis") {
    camZones().forEach(function (z) {
      var T = TUBES[z.k], cx = (z.x + z.l / 2) * L, lt = Math.min(z.l * L * 0.6, 88), f = CM.flash[z.id] || 0, cible = n && tubeDe(n.m) == z.k, h = z.h * H - 14;
      if (cible) { x.fillStyle = T.c; x.globalAlpha = CALME ? 0.4 : 0.3 + 0.2 * Math.sin(Date.now() / 160); rond(x, z.x * L + 3, z.y * H, z.l * L - 6, h + 26, 18); x.fill(); x.globalAlpha = 1; }
      x.globalAlpha = n && !cible ? 0.42 : 0.95; dessinerTube(x, cx + (CALME ? 0 : Math.sin(Date.now() / 50) * f * 6), z.y * H + 8, lt, h, T.c, f > 0.12 || cible); x.globalAlpha = 1;
      x.fillStyle = T.e; x.textAlign = "center"; x.textBaseline = "middle"; ajuster(x, T.n, lt * 0.86, Math.min(28, lt * 0.4), 700, TITRE); x.fillText(T.n, cx, z.y * H + h * 0.7);
    });
    if (S) { k = n ? n.ph : S.phrases.length - 1; x.fillStyle = "#ffffff"; rond(x, L * 0.08, H - 100, L * 0.84, 84, 16); x.fill(); ligneParoles(x, S, k, n ? n.b + 0.01 : 999, L / 2, H - 46, L * 0.78, 40, true); }
  }
  if (CM.act == "sol") {
    camZones().forEach(function (z, i) {
      var T = TUBES[z.k], f = CM.flash[z.id] || 0, x0 = z.x * L, x1 = (z.x + z.l) * L, y0 = z.y * H, y1 = (z.y + z.h) * H - 8, m = L / 2, k2 = 0.9;
      x.fillStyle = T.c; x.globalAlpha = 0.6 + f * 0.4; x.beginPath(); x.moveTo(m + (x0 - m) * k2 + 4, y0 - f * 8); x.lineTo(m + (x1 - m) * k2 - 4, y0 - f * 8); x.lineTo(x1 - 4, y1); x.lineTo(x0 + 4, y1); x.closePath(); x.fill(); x.globalAlpha = 1;
      if (f > 0.1) { x.lineWidth = 8 * f; x.strokeStyle = "#ffffff"; x.stroke(); }
      x.fillStyle = T.e; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "700 30px " + TITRE; x.fillText(T.n, m + ((x0 + x1) / 2 - m) * 0.96, (y0 + y1) / 2);
    });
  }
  if (CM.act == "corps") {
    CORPS.forEach(function (q, i) {
      var l = Math.min(190, L / 4 - 12), X = L / 2 + (i - 1.5) * (l + 10), f = CM.flash[q[0]] || 0, act = TR && CM.ostinato && trPos() >= 0 && CM.ostinato[Math.floor(trTemps())] == q[0];
      x.fillStyle = act ? "#fbd914" : "#ffffff"; rond(x, X - l / 2, 12 - f * 6, l, 92, 16); x.fill(); x.lineWidth = f > 0.1 ? 7 : 2; x.strokeStyle = f > 0.1 ? "#5a3c9c" : "#c4cbdd"; x.stroke();
      x.fillStyle = "#1b1b3a"; x.textAlign = "center"; x.textBaseline = "middle"; ajuster(x, q[1], l - 16, 24, 700, TITRE); x.fillText(q[1], X, 44); x.font = "600 20px " + TITRE; x.fillText(String(CM.compte[q[0]]), X, 80);
    });
    if (TR && CM.ostinato) { CM.ostinato.forEach(function (q, i) { var l = Math.min(200, L / 4 - 14), X = L / 2 + (i - 1.5) * (l + 10), on = trPos() >= 0 && Math.floor(trTemps()) == i; x.fillStyle = on ? "#5a3c9c" : "#ffffff"; rond(x, X - l / 2, H - 92, l, 74, 16); x.fill(); x.fillStyle = on ? "#ffffff" : "#1b1b3a"; x.textAlign = "center"; x.textBaseline = "middle"; ajuster(x, CORPS.filter(function (c) { return c[0] == q; })[0][1], l - 14, 25, 700, TITRE); x.fillText(CORPS.filter(function (c) { return c[0] == q; })[0][1], X, H - 54); }); }
    if (TR && trPos() < 0) { chiffreDecompte(x, L / 2, H / 2, Math.ceil(-trPos())); }
  }
  if (CM.act == "chef") {
    ECHELLE.forEach(function (m, i) { var h = (H - 40) / ECHELLE.length, y = H - 20 - (i + 1) * h, on = CM.chef.cran == i; x.fillStyle = coulMidi(m); x.globalAlpha = on ? 1 : 0.5; rond(x, L - 130 - (on ? 24 : 0), y + 3, 118 + (on ? 24 : 0), h - 6, h / 2); x.fill(); x.globalAlpha = 1; x.fillStyle = encreMidi(m); x.textAlign = "center"; x.textBaseline = "middle"; x.font = "700 " + Math.min(26, h * 0.5) + "px " + TITRE; x.fillText(nomMidi(m), L - 70, y + h / 2); });
    k = CM.chef.force || 0.1; x.fillStyle = "#ffffff"; rond(x, 16, 20, 70, H - 40, 18); x.fill(); x.fillStyle = "#5a3c9c"; rond(x, 22, 26 + (H - 52) * (1 - k), 58, (H - 52) * k, 14); x.fill(); x.fillStyle = "#1b1b3a"; x.font = "700 20px " + TEXTE; x.textAlign = "center"; x.fillStyle = k > 0.96 ? "#ffffff" : "#1b1b3a"; x.fillText("fort", 51, 48); x.fillStyle = k > 0.1 ? "#ffffff" : "#1b1b3a"; x.fillText("doux", 51, H - 46);
  }
  if (P && CM.ecr && CM.moteur == "un" && CM.act != "corps") { (CM.act == "sol" ? ["pg", "pd"] : ["g", "d"]).forEach(function (m) { var p = CM.ecr[m]; if (p.v < 0.4) { return; } x.fillStyle = "#ffffff"; x.beginPath(); x.arc(p.x * L, p.y * H, 17, 0, PI2); x.fill(); x.lineWidth = 6; x.strokeStyle = "#1b1b3a"; x.stroke(); }); }
  x.textBaseline = "alphabetic";
};
(function () {
  Object.keys(CACTS).forEach(function (a) { var b = bouton(CACTS[a][0], "", function () { choisirCam(a); }); b.setAttribute("data-a", a); el("cActs").appendChild(b); });
  chaque("#cQui button", function (b) { b.addEventListener("click", function () { CM.moteur = b.getAttribute("data-m"); CM.pts = null; CM.prec = null; CM.dedans = {}; if (CM.moteur == "tous" && (CM.act == "corps" || CM.act == "chef")) { choisirCam("air"); } if (CM.flux) { if (CM.moteur == "un") { chargerPose(); } else { camEtat("Détection du mouvement en marche. Restez immobiles, puis bougez dans une zone."); } } majCam(); }); });
  el("cOuvrir").addEventListener("click", camOuvrir); el("cOuvrir2").addEventListener("click", camOuvrir);
  el("cImage").addEventListener("click", function () { CM.image = !CM.image; majCam(); });
  el("cSon").addEventListener("change", function () { CM.son = el("cSon").value; if (MUS.ac) { chargerInstrument(CM.son); } });
  el("cOst").addEventListener("click", camOstinato);
  ["poules", "jacques", "maman", "joie", "pains"].forEach(function (id) { var o = creer("option", "", chansonDe(id).t); o.value = id; el("cChanson").appendChild(o); });
  el("cChanson").addEventListener("change", function () { CM.chanson = el("cChanson").value; CM.rang = 0; });
})();

/* ---------- salle : le rythme ---------- */
var FIG = {
  ta: { d: [1], s: "ta", n: "noire" }, titi: { d: [0.5, 0.5], s: "ti-ti", n: "deux croches" }, chut: { d: [-1], s: "chut", n: "soupir" }, taa: { d: [2], s: "ta-a", n: "blanche" }, chutt: { d: [-2], s: "chut-chut", n: "demi-pause" },
  taaa: { d: [3], s: "ta-a-a", n: "blanche pointée" }, taaaa: { d: [4], s: "ta-a-a-a", n: "ronde" }, taiti: { d: [1.5, 0.5], s: "ta-i-ti", n: "noire pointée et croche" }, tiri: { d: [0.25, 0.25, 0.25, 0.25], s: "ti-ri-ti-ri", n: "quatre doubles croches" }, trio: { d: [1 / 3, 1 / 3, 1 / 3], s: "tri-o-let", n: "triolet" }
};
var RNIV = {
  a: { t: "1re et 2e année", f: ["ta", "ta", "titi", "chut"], temps: [4], q: "La noire se dit «" + NB + "ta" + NB + "», les deux croches «" + NB + "ti-ti" + NB + "», et le soupir se tait." },
  b: { t: "3e et 4e année", f: ["ta", "titi", "titi", "chut", "taa", "chutt"], temps: [4, 2], q: "La blanche dure 2 temps" + NB + ": «" + NB + "ta-a" + NB + "». On frappe une seule fois et on la laisse durer." },
  c: { t: "5e année", f: ["ta", "titi", "chut", "taa", "taaa", "taiti"], temps: [3, 4], q: "La noire pointée dure 1 temps et demi. En 3/4, chaque mesure a 3 temps." },
  d: { t: "6e année", f: ["ta", "titi", "tiri", "tiri", "trio", "taiti", "chut", "taa"], temps: [4, 3], q: "Quatre doubles croches tiennent dans un temps. Le triolet partage un temps en trois parts égales." }
};
var RT = { act: "lire", niv: "a", temps: 4, motif: [], syl: true, tempo: 76, frappes: [], mode: "", ecarts: {}, dictee: null, bon: 0, grille: {}, pas: 8, colonne: -1 };
var BOITE = [["mains", "Mains"], ["caisse", "Caisse claire"], ["grosse", "Grosse caisse"], ["maracas", "Maracas"], ["tambourin", "Tambourin"], ["triangle", "Triangle"]];
function dureeFig(f) { return FIG[f].d.reduce(function (a, b) { return a + Math.abs(b); }, 0); }
function nouveauMotif() {
  var N = RNIV[RT.niv], r = [], m, reste, f, essais, bruit = 0;
  for (m = 0; m < 2; m++) { reste = RT.temps; while (reste > 0) { essais = N.f.filter(function (g) { return dureeFig(g) <= reste && !(m == 0 && reste == RT.temps && g.indexOf("chut") == 0) && !(g == r[r.length - 1] && (g.indexOf("chut") == 0 || g == "trio")); }); f = choisir(essais.length ? essais : ["ta"]); r.push(f); reste -= dureeFig(f); if (FIG[f].d[0] > 0) { bruit++; } } }
  return bruit < 4 ? nouveauMotif() : r;
}
function coupsMotif(M) { var b = 0, r = []; M.forEach(function (f, i) { FIG[f].d.forEach(function (d) { if (d > 0) { r.push({ b: b, d: d, f: i }); } b += Math.abs(d); }); }); return r; }
function rConsigne(t) { el("yConsigne").textContent = t; }
function rJouer(mode, M) {
  var C = coupsMotif(M || RT.motif), ev, b, fin = RT.temps * 2;
  RT.mode = mode; RT.frappes = []; RT.ecarts = {}; RT.C = C;
  ev = mode == "frapper" ? [] : C.map(function (c) { return { b: c.b, f: function (t, pas, bus) { jouerNote(bus, "bois", 67, t, c.d * pas * 0.85, 0.7); jouerNote(bus, "mains", 50, t, 0.2, 0.7); } }; });
  if (mode != "dictee" || RT.niv == "a") { for (b = 0; b < fin; b++) { (function (bb) { ev.push({ b: bb, f: function (t, pas, bus) { jouerNote(bus, "batons", 0, t, 0.05, bb % RT.temps == 0 ? 0.45 : 0.22); } }); })(b); } }
  trJouer({ evts: ev, debut: 0, fin: fin, tempo: RT.tempo, decompte: RT.temps, fini: rBilan, arret: majRyt }); majRyt();
}
function rBilan() {
  var n = 0, k; if (RT.mode == "frapper") { for (k in RT.ecarts) { if (Math.abs(RT.ecarts[k]) < 0.11) { n++; } } rConsigne(RT.frappes.length ? n + " frappes justes sur " + RT.C.length + "." + (RT.frappes.length > RT.C.length ? " Attention aux silences" + NB + ": on ne frappe pas." : " Dis les syllabes à voix haute et recommence.") : "Avez-vous gardé la pulsation? Recommencez en disant les syllabes."); }
  else if (RT.mode == "dictee") { rConsigne("Quelle ligne as-tu entendue?"); } else { rConsigne("À vous! Dites les syllabes, puis frappez."); }
  majRyt();
}
function rFrappe() {
  var A, i, best = -1, e = 9, d;
  if (!sonPret()) { return; }
  jouerNote(MUS.sortie, "mains", 50, MUS.ac.currentTime, 0.2, 0.9); RT.coup = Date.now();
  if (!TR || RT.mode != "frapper") { return; }
  A = trPos(); RT.frappes.push(A);
  RT.C.forEach(function (c, j) { d = (A - c.b) * 60 / RT.tempo; if (Math.abs(d) < Math.abs(e) && Math.abs(d) < 0.28) { e = d; best = j; } });
  if (best >= 0 && RT.ecarts[best] === undefined) { RT.ecarts[best] = e; }
}
/* une ligne de rythme dessinée avec les figures de l'atelier */
function dessinerMotif(x, M, X0, Y, larg, haut, pos, montrer) {
  var fin = RT.temps * 2, pb = larg / fin, b = 0, k = haut / 150, i, no = 0;
  x.strokeStyle = "#1b1b3a"; x.fillStyle = "#1b1b3a"; x.lineCap = "butt";
  for (i = 0; i < fin; i++) { x.fillStyle = pos >= i && pos < i + 1 ? "#fff3c2" : (i % 2 ? "#ffffff" : "#f1f4fa"); rond(x, X0 + i * pb + 2, Y, pb - 4, haut * 0.68, 10); x.fill(); }
  x.fillStyle = "#1b1b3a"; [0, RT.temps, fin].forEach(function (t, j) { x.fillRect(X0 + t * pb - (j == 2 ? 6 : 2), Y - 5, j == 2 ? 8 : 4, haut * 0.68 + 10); });
  M.forEach(function (f) {
    var F = FIG[f], bb = b, pts = [], ids = { 1: "noire", 0.5: "croche", 2: "blanche", 3: "blanchep", 4: "ronde", 1.5: "noirep" }, actif = pos >= b && pos < b + dureeFig(f), s;
    F.d.forEach(function (d) { var cx = X0 + (bb + Math.min(0.5, Math.abs(d) / 2)) * pb, cy = Y + haut * 0.5, j; bb += Math.abs(d);
      x.save(); x.translate(cx, cy); s = Math.min(k * 1.02, pb / 92, pb * Math.abs(d) / 28); x.scale(s, s);
      if (d < 0) { x.strokeStyle = "#1b1b3a"; x.fillStyle = "#1b1b3a"; x.translate(0, -58); dessinerSilence(x, 0, 0, d == -1 ? "soupir" : "demipause"); if (d == -2) { x.fillRect(-26, 39, 52, 2.5); } }
      else { j = RT.mode == "frapper" ? RT.ecarts[no] : undefined; x.strokeStyle = j === undefined ? (actif ? "#d92f8a" : "#1b1b3a") : (Math.abs(j) < 0.11 ? "#00845a" : "#c25a00"); x.fillStyle = x.strokeStyle; dessinerNote(x, 0, 0, d < 0.5 ? "noire" : ids[d], true, F.d.length > 1 && d <= 0.5 && f != "taiti", false); pts.push([cx + 11.5 * s, cy - 62 * s, s, j]); no++; }
      x.restore();
      if (d > 0 && j !== undefined) { x.font = "700 15px " + TEXTE; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = Math.abs(j) < 0.11 ? "#00845a" : "#c25a00"; if (F.d.length < 3) { x.fillText(Math.abs(j) < 0.11 ? "juste" : (j < 0 ? "tôt" : "tard"), cx, Y + haut * 0.66); } }
    });
    if (pts.length > 1 && f != "taiti") { x.fillStyle = "#1b1b3a"; for (i = 0; i < (f == "tiri" ? 2 : 1); i++) { x.fillRect(pts[0][0] - 1.4 * pts[0][2], pts[0][1] + i * 12 * pts[0][2] - 2, pts[pts.length - 1][0] - pts[0][0] + 2.8 * pts[0][2], 7 * pts[0][2]); } if (f == "trio") { x.font = "italic 700 " + Math.round(20 * pts[0][2]) + "px Georgia, serif"; x.textAlign = "center"; x.fillText("3", pts[1][0], pts[1][1] - 6 * pts[0][2]); } }
    if (montrer) { x.fillStyle = actif ? "#d92f8a" : "#1b1b3a"; x.textAlign = "center"; x.textBaseline = "alphabetic"; ajuster(x, F.s, dureeFig(f) * pb - 6, Math.min(34, haut * 0.2), 700, TITRE); x.fillText(F.s, X0 + (b + dureeFig(f) / 2) * pb, Y + haut * 0.92); }
    b = bb;
  });
}
RENDUS.rythme = function () {
  var N, x, pos;
  if (RT.act == "boite") { pos = TR ? Math.floor(trTemps() / (RT.temps / RT.pas) + 0.02) : -1; if (pos != RT.colonne) { RT.colonne = pos; chaque("#yGrille [data-c]", function (b) { b.classList.toggle("tete", b.getAttribute("data-c") == String(pos)); }); } return; }
  if (RT.act != "lire") { return; }
  N = toileNette(el("yScene")); x = N.x; pos = TR ? trPos() : -9;
  dessinerMotif(x, RT.motif, 20, (N.H - Math.min(N.H * 0.8, 440)) / 2 + 8, N.L - 40, Math.min(N.H * 0.8, 440), pos, RT.syl);
  if (RT.coup && Date.now() - RT.coup < 160) { x.strokeStyle = "#d92f8a"; x.lineWidth = 8; rond(x, 5, 5, N.L - 10, N.H - 10, 18); x.stroke(); }
  if (TR && pos < 0) { chiffreDecompte(x, N.L / 2, N.H / 2, Math.ceil(-pos)); }
};
function nouvelleDictee() {
  var b = nouveauMotif(), ch = [b], g = 0, m, cle = {};
  cle[b.join()] = 1; while (ch.length < 3 && g < 60) { m = nouveauMotif(); g++; if (!cle[m.join()]) { cle[m.join()] = 1; ch.push(m); } }
  RT.dictee = { bon: b, choix: melanger(ch), faux: [], trouve: false }; RT.mode = "dictee"; RT.ecarts = {}; majRyt(); rConsigne("Écoute le rythme, puis touche la ligne qui lui correspond.");
}
function majDictee() {
  var z = el("yDictee"), D = RT.dictee; z.innerHTML = ""; if (!D) { return; }
  D.choix.forEach(function (M, i) {
    var b = bouton("", "ligneRythme", function () { if (D.trouve) { return; } if (M == D.bon) { D.trouve = true; RT.bon++; rConsigne("Oui! " + RT.bon + (RT.bon > 1 ? " rythmes reconnus." : " rythme reconnu.") + " Comment l'as-tu su?"); } else { D.faux.push(i); rConsigne("Pas celui-là. Réécoute et compte les sons sur chaque temps."); } majRyt(); }), c = creer("canvas");
    b.setAttribute("aria-label", "Ligne " + (i + 1) + NB + ": " + M.map(function (f) { return FIG[f].s; }).join(", ")); b.disabled = D.faux.indexOf(i) >= 0; if (D.trouve && M == D.bon) { b.className += " bon"; } b.appendChild(c); z.appendChild(b);
    setTimeout(function () { var N = toileNette(c); dessinerMotif(N.x, M, 8, 8, N.L - 16, N.H * (RT.syl ? 1 : 1.35), -9, RT.syl); }, 0);
  });
}
function majBoite() {
  var z = el("yGrille"), c, t = document.createDocumentFragment(); z.innerHTML = ""; z.style.setProperty("--n", RT.pas);
  t.appendChild(creer("span", "coin", ""));
  for (c = 0; c < RT.pas; c++) { (function (cc) { var par = RT.pas / RT.temps, s = creer("span", "tempsN" + (cc % par ? "" : " fort"), cc % par ? (par == 2 ? "et" : ["", "ri", "ti", "ri"][cc % 4]) : String(cc / par + 1)); s.setAttribute("data-c", cc); t.appendChild(s); })(c); }
  BOITE.forEach(function (I) {
    t.appendChild(bouton(I[1], "nomI", function () { if (sonPret()) { jouerNote(MUS.sortie, I[0], 81, MUS.ac.currentTime, 0.5, 0.9); } }));
    for (c = 0; c < RT.pas; c++) { (function (cc) { var cle = I[0] + cc, b = bouton("", "pas" + (cc % (RT.pas / RT.temps) ? "" : " fort"), function () { RT.grille[cle] = !RT.grille[cle]; presse(b, RT.grille[cle]); if (RT.grille[cle] && !TR && sonPret()) { jouerNote(MUS.sortie, I[0], 81, MUS.ac.currentTime, 0.3, 0.9); } }); b.setAttribute("data-c", cc); b.setAttribute("aria-label", I[1] + ", case " + (cc + 1)); presse(b, !!RT.grille[cle]); t.appendChild(b); })(c); }
  });
  z.appendChild(t);
}
function boiteJouer() {
  var ev = [], c, u = RT.temps / RT.pas;
  if (TR) { trStop(); return; }
  for (c = 0; c < RT.pas; c++) { (function (cc) { ev.push({ b: cc * u, f: function (t, pas, bus) { BOITE.forEach(function (I) { if (RT.grille[I[0] + cc]) { jouerNote(bus, I[0], 81, t, 0.3, cc % (RT.pas / RT.temps) ? 0.65 : 0.9); } }); } }); })(c); }
  trJouer({ evts: ev, debut: 0, fin: RT.temps, tempo: RT.tempo, boucle: true, arret: majRyt }); majRyt();
}
var MODELES = { marche: [4, 8, { grosse: [0, 4], caisse: [2, 6], tambourin: [0, 2, 4, 6, 7] }, 104], valse: [3, 6, { grosse: [0], mains: [2, 4], triangle: [0] }, 126], rock: [4, 8, { grosse: [0, 4, 5], caisse: [2, 6], maracas: [0, 1, 2, 3, 4, 5, 6, 7] }, 108] };
function majRyt() {
  var n = RNIV[RT.niv];
  chaque("#yActs button", function (b) { presse(b, b.getAttribute("data-a") == RT.act); }); chaque("#rythme [data-pour]", function (d) { d.hidden = d.getAttribute("data-pour").split(" ").indexOf(RT.act) < 0; });
  chaque("#yNiv button", function (b) { presse(b, b.getAttribute("data-n") == RT.niv); }); chaque("#yTemps button", function (b) { var t = parseInt(b.getAttribute("data-t"), 10); presse(b, t == RT.temps); });
  presse(el("ySyl"), RT.syl); el("yQuoi").textContent = n.q; el("yTempo").value = RT.tempo; el("yTempoTxt").textContent = RT.tempo + " battements par minute";
  el("yEcouter").textContent = TR && RT.mode == "ecouter" ? "Arrêter" : "Écouter"; el("yFrapper").textContent = TR && RT.mode == "frapper" ? "Arrêter" : "À nous de frapper"; el("yBoite").textContent = TR ? "Arrêter" : "Faire jouer la boucle";
  if (RT.act == "dictee") { majDictee(); }
}
function rNiveau(n) { trStop(true); RT.niv = n; if (RNIV[n].temps.indexOf(RT.temps) < 0) { RT.temps = RNIV[n].temps[0]; } RT.motif = nouveauMotif(); RT.ecarts = {}; RT.mode = ""; if (RT.act == "dictee") { nouvelleDictee(); } majRyt(); }
(function () {
  Object.keys(RNIV).forEach(function (n) { var b = bouton(RNIV[n].t, "", function () { rNiveau(n); }); b.setAttribute("data-n", n); el("yNiv").appendChild(b); });
  RT.motif = ["ta", "ta", "titi", "ta", "titi", "titi", "ta", "chut"];
  chaque("#yActs button", function (b) { b.addEventListener("click", function () { ouvrirRythme(b.getAttribute("data-a")); }); });
  chaque("#yTemps button", function (b) { b.addEventListener("click", function () { trStop(true); RT.temps = parseInt(b.getAttribute("data-t"), 10); RT.pas = RT.temps * (RT.fines ? 4 : 2); RT.motif = nouveauMotif(); RT.ecarts = {}; if (RT.act == "boite") { majBoite(); } if (RT.act == "dictee") { nouvelleDictee(); } majRyt(); }); });
  el("ySyl").addEventListener("click", function () { RT.syl = !RT.syl; majRyt(); });
  el("yTempo").addEventListener("input", function () { RT.tempo = parseInt(el("yTempo").value, 10); trTempo(RT.tempo); el("yTempoTxt").textContent = RT.tempo + " battements par minute"; });
  el("yEcouter").addEventListener("click", function () { if (TR) { trStop(); return; } rJouer("ecouter"); rConsigne("Écoute et suis les temps du doigt."); });
  el("yFrapper").addEventListener("click", function () { if (TR) { trStop(); return; } rJouer("frapper"); rConsigne("Frappe dans tes mains. À l'ordinateur" + NB + ": barre d'espace, ou touche le grand tableau."); });
  el("yNouveau").addEventListener("click", function () { trStop(true); RT.motif = nouveauMotif(); RT.ecarts = {}; RT.mode = ""; majRyt(); });
  el("yScene").addEventListener("pointerdown", function (e) { e.preventDefault(); rFrappe(); });
  document.addEventListener("keydown", function (e) { if (salle == "rythme" && RT.act == "lire" && e.key == " " && !e.repeat && (TR || document.activeElement.tagName != "BUTTON")) { e.preventDefault(); rFrappe(); } });
  document.addEventListener("keyup", function (e) { if (salle == "rythme" && RT.act == "lire" && e.key == " " && TR) { e.preventDefault(); } });
  el("yDict").addEventListener("click", function () { if (TR) { trStop(true); } if (!RT.dictee) { nouvelleDictee(); } rJouer("dictee", RT.dictee.bon); });
  el("yAutre").addEventListener("click", function () { trStop(true); nouvelleDictee(); });
  el("yBoite").addEventListener("click", boiteJouer); el("yViderB").addEventListener("click", function () { RT.grille = {}; majBoite(); });
  el("yDoubles").addEventListener("click", function () { trStop(true); RT.fines = !RT.fines; RT.pas = RT.temps * (RT.fines ? 4 : 2); RT.grille = {}; presse(el("yDoubles"), RT.fines); majBoite(); });
  chaque("#yModeles button", function (b) { b.addEventListener("click", function () { var M = MODELES[b.getAttribute("data-m")]; trStop(true); RT.temps = M[0]; RT.pas = M[1]; RT.fines = false; RT.tempo = M[3]; RT.grille = {}; Object.keys(M[2]).forEach(function (i) { M[2][i].forEach(function (c) { RT.grille[i + c] = true; }); }); presse(el("yDoubles"), false); majBoite(); majRyt(); boiteJouer(); }); });
})();
function ouvrirRythme(a) { trStop(true); RT.act = a; RT.colonne = -9; if (a == "boite") { RT.pas = RT.temps * (RT.fines ? 4 : 2); presse(el("yDoubles"), !!RT.fines); majBoite(); rConsigne("Touche les cases pour placer des sons, puis fais jouer la boucle."); } else if (a == "dictee") { nouvelleDictee(); } else { rConsigne("Lis le rythme avec les syllabes, puis frappe-le."); } majRyt(); }

/* ---------- salle : les instruments ---------- */
var INS = {
  violon: ["Violon", "cordes", "cordes frottées", "Un archet frotte ses 4 cordes. C'est le plus petit et le plus aigu de sa famille.", 60, "2e"], violoncelle: ["Violoncelle", "cordes", "cordes frottées", "On en joue assis, l'instrument entre les genoux. Sa voix est grave et chaude.", 48, "2e"],
  contrebasse: ["Contrebasse", "cordes", "cordes pincées ou frottées", "Plus haute qu'un adulte, elle donne les sons les plus graves des cordes. Ici, on la pince.", 36, "2e"], guitare: ["Guitare", "cordes", "cordes pincées", "Les doigts pincent ses 6 cordes, et la caisse de bois amplifie le son.", 52, "2e"],
  harpe: ["Harpe", "cordes", "cordes pincées", "On pince ses nombreuses cordes à deux mains. Les plus courtes sont les plus aiguës.", 60, "2e"], piano: ["Piano", "cordes", "cordes frappées", "Chaque touche lance un petit marteau qui frappe des cordes.", 60, "2e"],
  flute: ["Flûte traversière", "bois", "bois, sans anche", "L'air se partage sur le bord d'un trou. Elle est en métal, mais elle fait partie des bois.", 72, "4e"], clarinette: ["Clarinette", "bois", "bois, anche simple", "Une lamelle de roseau, l'anche, vibre contre le bec.", 60, "4e"], hautbois: ["Hautbois", "bois", "bois, anche double", "Deux lamelles de roseau vibrent l'une contre l'autre.", 65, "4e"],
  basson: ["Basson", "bois", "bois, anche double", "Un long tuyau replié, à anche double. C'est la voix grave des bois.", 43, "4e"], saxophone: ["Saxophone", "bois", "bois, anche simple", "Son corps est en laiton, mais son anche en fait un bois.", 60, "4e"],
  trompette: ["Trompette", "cuivres", "cuivres", "Les lèvres vibrent dans l'embouchure. Trois pistons changent la longueur du tuyau.", 60, "4e"], cor: ["Cor", "cuivres", "cuivres", "Un long tube enroulé, avec un grand pavillon où l'on glisse la main.", 53, "4e"], trombone: ["Trombone", "cuivres", "cuivres", "Sa coulisse s'allonge" + NB + ": plus elle est longue, plus le son est grave.", 48, "4e"], tuba: ["Tuba", "cuivres", "cuivres", "Le plus gros et le plus grave des cuivres.", 36, "4e"],
  xylophone: ["Xylophone", "percussions", "percussions, son déterminé", "Des baguettes frappent des lames de bois. Il peut jouer des mélodies.", 72, "1re"], tambour: ["Tambour", "percussions", "percussions, peau", "On frappe une peau tendue, qui vibre.", 0, "1re"], maracas: ["Maracas", "percussions", "percussions, secouées", "On les secoue" + NB + ": des graines frappent les parois.", 0, "1re"], tambourin: ["Tambourin", "percussions", "percussions, peau et cymbalettes", "On le frappe ou on le secoue. Ses petites cymbales tintent.", 0, "1re"],
  triangle: ["Triangle", "percussions", "percussions, métal", "Une tige de métal frappe un triangle suspendu. Le son dure longtemps.", 0, "1re"], cymbale: ["Cymbale", "percussions", "percussions, métal", "Un disque de métal que l'on frappe. Le son éclate et s'éteint lentement.", 0, "1re"], batons: ["Bâtons rythmiques", "percussions", "percussions, bois", "On frappe un bâton contre l'autre. Le son est sec et court.", 0, "1re"]
};
var FAM = { cordes: ["Cordes", "#5a3c9c"], bois: ["Bois", "#00845a"], cuivres: ["Cuivres", "#a34a00"], percussions: ["Percussions", "#c21f24"] };
var ICO = {"violon": "<path fill='currentColor' d='m470.9 26l-23 7.69l-.1 12.66l17.8 17.81l12.7-.1l7.7-23.04zm-32.5 37l-227 210.5l27.2 27L449 73.57zm-39.6-19.33L385.7 56.7l15.6 15.5l13.5-12.53zm53.5 53.59l-12.5 13.54l15.5 15.4l13.1-13zm-79.6-27.52l-13 13.02l14.6 14.61l13.5-12.58zm54.5 54.46l-12.5 13.6l14.5 14.5l13.1-13.1zm-124 39.2c-28.7-17.5-72-25.4-116.3 47.8l-7.2-1.4l-7.3 13c3.8 1 13.5 8.2 12.4 12.1c-3.5 11.3-48.2 64.3-70.6 44.5c-2.9-2.6-5.8-5.7-8-9.6l-14.35 7.9c1.23 10-1.95 13.8-6.38 15.8c-82.975 36.6-64.15 78.6-33.01 126.9l3.11-3c22.09-22.2 43.62-54.6 62.73-82.7l6.1-9.3l13 13l10.1-10.1l-10.8-10.9l18.8-7.3l5.1 5.2l33.3-33.4c-2.9-3-5.9-6-8.9-8.9zm45.5 45.5L239 327l-8.9-8.9l-33.3 33.3l5 5.1l-7.1 18.9l-10.9-11l-10.1 10.2l12.8 12.9l-9.2 6.3c-27.6 18.9-60.6 40.6-82.61 62.7l-3.14 3c48.45 31.2 90.45 50 127.05-33c2-4.4 5.7-7.6 15.8-6.4l7.8-14.3c-3.8-2.3-7-5-9.6-8c-19.8-22.4 33.2-67.2 44.5-70.7c3.9-1.1 11 8.6 12.1 12.4l13-7.1l-1.4-7.2c73.2-44.3 65.4-87.7 47.9-116.3M206.9 295l-33.2 33.3l10.1 10.1l33.3-33.3zm-46.3 46.3l-10.2 10.1l10.2 10.1l10.1-10.1zm-33.4 13c-16.4 24.2-34.63 51-54.84 72l2.97 10.3l10.36 3c21.11-20.1 48.01-38.4 72.11-54.8z'/>", "violoncelle": "<path fill='currentColor' d='m470.9 26l-23 7.69l-.1 12.66l17.8 17.81l12.7-.1l7.7-23.04zm-32.5 37l-227 210.5l27.2 27L449 73.57zm-39.6-19.33L385.7 56.7l15.6 15.5l13.5-12.53zm53.5 53.59l-12.5 13.54l15.5 15.4l13.1-13zm-79.6-27.52l-13 13.02l14.6 14.61l13.5-12.58zm54.5 54.46l-12.5 13.6l14.5 14.5l13.1-13.1zm-124 39.2c-28.7-17.5-72-25.4-116.3 47.8l-7.2-1.4l-7.3 13c3.8 1 13.5 8.2 12.4 12.1c-3.5 11.3-48.2 64.3-70.6 44.5c-2.9-2.6-5.8-5.7-8-9.6l-14.35 7.9c1.23 10-1.95 13.8-6.38 15.8c-82.975 36.6-64.15 78.6-33.01 126.9l3.11-3c22.09-22.2 43.62-54.6 62.73-82.7l6.1-9.3l13 13l10.1-10.1l-10.8-10.9l18.8-7.3l5.1 5.2l33.3-33.4c-2.9-3-5.9-6-8.9-8.9zm45.5 45.5L239 327l-8.9-8.9l-33.3 33.3l5 5.1l-7.1 18.9l-10.9-11l-10.1 10.2l12.8 12.9l-9.2 6.3c-27.6 18.9-60.6 40.6-82.61 62.7l-3.14 3c48.45 31.2 90.45 50 127.05-33c2-4.4 5.7-7.6 15.8-6.4l7.8-14.3c-3.8-2.3-7-5-9.6-8c-19.8-22.4 33.2-67.2 44.5-70.7c3.9-1.1 11 8.6 12.1 12.4l13-7.1l-1.4-7.2c73.2-44.3 65.4-87.7 47.9-116.3M206.9 295l-33.2 33.3l10.1 10.1l33.3-33.3zm-46.3 46.3l-10.2 10.1l10.2 10.1l10.1-10.1zm-33.4 13c-16.4 24.2-34.63 51-54.84 72l2.97 10.3l10.36 3c21.11-20.1 48.01-38.4 72.11-54.8z'/>", "contrebasse": "<path fill='currentColor' d='m470.9 26l-23 7.69l-.1 12.66l17.8 17.81l12.7-.1l7.7-23.04zm-32.5 37l-227 210.5l27.2 27L449 73.57zm-39.6-19.33L385.7 56.7l15.6 15.5l13.5-12.53zm53.5 53.59l-12.5 13.54l15.5 15.4l13.1-13zm-79.6-27.52l-13 13.02l14.6 14.61l13.5-12.58zm54.5 54.46l-12.5 13.6l14.5 14.5l13.1-13.1zm-124 39.2c-28.7-17.5-72-25.4-116.3 47.8l-7.2-1.4l-7.3 13c3.8 1 13.5 8.2 12.4 12.1c-3.5 11.3-48.2 64.3-70.6 44.5c-2.9-2.6-5.8-5.7-8-9.6l-14.35 7.9c1.23 10-1.95 13.8-6.38 15.8c-82.975 36.6-64.15 78.6-33.01 126.9l3.11-3c22.09-22.2 43.62-54.6 62.73-82.7l6.1-9.3l13 13l10.1-10.1l-10.8-10.9l18.8-7.3l5.1 5.2l33.3-33.4c-2.9-3-5.9-6-8.9-8.9zm45.5 45.5L239 327l-8.9-8.9l-33.3 33.3l5 5.1l-7.1 18.9l-10.9-11l-10.1 10.2l12.8 12.9l-9.2 6.3c-27.6 18.9-60.6 40.6-82.61 62.7l-3.14 3c48.45 31.2 90.45 50 127.05-33c2-4.4 5.7-7.6 15.8-6.4l7.8-14.3c-3.8-2.3-7-5-9.6-8c-19.8-22.4 33.2-67.2 44.5-70.7c3.9-1.1 11 8.6 12.1 12.4l13-7.1l-1.4-7.2c73.2-44.3 65.4-87.7 47.9-116.3M206.9 295l-33.2 33.3l10.1 10.1l33.3-33.3zm-46.3 46.3l-10.2 10.1l10.2 10.1l10.1-10.1zm-33.4 13c-16.4 24.2-34.63 51-54.84 72l2.97 10.3l10.36 3c21.11-20.1 48.01-38.4 72.11-54.8z'/>", "guitare": "<path fill='currentColor' d='m491.938 18.813l-17.72 2.375l-89.374 11.968l-6.22.844l-1.562 6.094l-18.5 72.156l-136.187 137.28c-2.094-4.4-4.324-8.708-6.875-12.843c-7.317-11.86-18.338-22.357-34.844-25.687c-6.457-1.303-12.664-1.702-18.53-1.28c-17.602 1.26-32.182 9.775-41.69 22.5c-10.95 14.654-15.87 34.054-15.31 54.405c-36.16 4.516-66.336 31.382-80.657 64.313c-15.608 35.885-11.856 80.956 24.655 111.156c43.28 35.8 88.28 31.622 119.875 11.22c28.593-18.467 47.778-48.14 50.813-74.752c18.615-2.81 38.424-9.03 56.375-17.968c20.474-10.195 38.536-23.433 48.406-40.063l7.625-12.874l-14.908-1.22c-34.56-2.818-53.76-12.87-66.406-26.217l146-147.22l18.938 1.375l6.156.438l2.813-5.5l6.125-11.907l25.03 11.906L464 132.438l-24.53-11.656l7.655-14.874l25.844 12.28l8.03-16.874l-25.313-12.03L464 73.155L491.03 86l8.033-16.875L472.53 56.53l11.22-21.81zm-124.532 111l13.22 13.093l-200.22 201.875a61 61 0 0 0-5.062-5.717a61 61 0 0 0-8.47-7zm-235.47 210.093c10.914-.046 21.837 4.094 30.25 12.438a42.57 42.57 0 0 1 .25 60.406a42.57 42.57 0 0 1-60.405.25a42.575 42.575 0 0 1-.25-60.406c8.345-8.415 19.245-12.64 30.157-12.688z'/>", "harpe": "<path fill='currentColor' d='m120.7 27.53l-28.93 8.56C112.1 187.8 125.6 321.9 183.9 455H228c-40-140.6-84.2-280.4-107.3-427.47m19.9 10.36c2.6 16.05 5.5 32.03 8.7 47.95c9.8 2.67 19.9 6.9 30.1 11.85c18.3 8.71 37.3 19.81 56.1 29.51s37.3 17.9 53.6 21.1c16.4 3.2 29.8 1.7 41.6-7c22.2-16.4 38.4-26.2 51.3-31.4c12.8-5.2 23.3-5.9 31.6-1.8c7.8 4 11.5 11.1 14.2 17.1l5.1-11.3c-7.3-12.9-18.1-21.38-32.9-23.26c-16.2-2.05-38.4 4.06-66 25.66c-14.4 11.3-33 9.7-50.6 2.8c-17.5-6.9-35.7-18.9-54.2-31.64c-18.6-12.74-37.3-26.21-54.8-35.98c-12.3-6.86-23.8-11.66-33.8-13.59m12.8 68.31q7.2 34.5 15.6 68.7v-62.2c-5.4-2.6-10.6-4.8-15.6-6.5M404.8 124c-27 110.6-55.1 223.8-97.7 331h38.6c34.5-94.4 51-203.5 70.3-311.3c-1.8-3.8-3-7.4-4.3-10.4c-2.3-5.3-4.3-8.1-6.3-9.1c-.2-.1-.4-.2-.6-.2M199 128.1v160.4c5.9 21.1 11.9 42.1 18 63.1V137.8c-6.1-3.2-12.1-6.5-18-9.7M361 142q-8.1 5.4-18 12.6V288h1c5.9-20.9 11.5-41.8 17-62.8zm-114 10.8V455h18V160.2c-6-2.2-12-4.7-18-7.4m66 14.3c-5.9.7-11.9.8-18 .2v269.8c6.3-16.4 12.3-32.9 18-49.6zM163.9 473l-15.1 16h214.4l-15.1-16z'/>", "piano": "<path fill='currentColor' d='m376.3 30.6l-63.3 3L61.43 230.9l261.47-51.5c5.8-4.6 10.9-9 15.4-13.1L302 75.6l15.5-6.2l33.7 84.2c55.1-60.2-20.4-71.1 25.1-123M357 168l-13.2 11.9l9.6 24.1c-9.1-.4-19.2-.6-30.5-.7L61.43 254.9s.34 2.2.84 5.5c2.36 15.5-7.73 30.2-23.07 33.6c-8.93 2-16.61 3.7-16.61 3.7l3.95 21.2l334.16 30.5l126-53.9l-.9-43.4c-81.1-8.7-11.4-39.4-114-47zm-16.2 51.3c7.1.1 13.4.4 19 .7l21.5 53.8l-273.6-14.5l209.9-39.9c8.5-.1 16.2-.2 23.2-.1m37.6 2.4c56.8 7.8 14.9 32.1 65 36.5l-44.9 13.5zM83.78 284.8L358.4 307l-18.1 16.1l-280.68-25.9zm-1.35 53.6l13.65 97.1l-3.47 6.2l.36 15.8l17.13 1.6l17.1-6.2v-13.2l-4.8-3.9l9.1-93zM184 350.5V426l105.2 9v-75.2l-16.7-1.5V417l-71.8-6v-59zm209.8 2.7l-29.4 10.9l-24.8-2l15.6 99.4l-3.9 5.1l.8 18l17.1 1.7l15.9-7.4l.3-13.2l-3.9-3.9zm-208.7 89.6l-28.4 9.5l3.1 14.4l102.3 10.1l21-7.4l1.1-18.3z'/>", "flute": "<path fill='currentColor' d='M449.4 26.29c-5.4 2.56-14.6 7-27.2 14.14c-17.6 9.98-37.7 23.64-45.9 34.27c-1.8 2.33-5 10.39-6.8 17.25c-1.2 4.49-1.4 6.02-1.8 8.25l44 44c2.2-.4 3.8-.6 8.3-1.8c6.9-1.8 15-5 17.3-6.8c10.6-8.2 24.3-28.2 34.2-45.79c7.2-12.62 11.6-21.81 14.2-27.24zM435 54.32l22.7 22.63l-12.8 12.74l-22.7-22.63zm-77.1 61.48L42.49 431.3c7.86 3 15.66 8.3 22.77 15.4c7.09 7.1 12.37 14.9 15.42 22.7L396.1 154zm-8.3 30.7h.1a16 16 0 0 1 11.1 4.7a16 16 0 0 1 0 22.6a16 16 0 0 1-22.7 0a16 16 0 0 1 0-22.6a16 16 0 0 1 11.5-4.7m-45.1 45.3a16 16 0 0 1 11 4.6a16 16 0 0 1 0 22.7a16 16 0 0 1-22.6 0a16 16 0 0 1 0-22.7a16 16 0 0 1 11.6-4.6M259.2 237a16 16 0 0 1 11.1 4.7a16 16 0 0 1 0 22.6a16 16 0 0 1-22.6 0a16 16 0 0 1 0-22.6a16 16 0 0 1 11.5-4.7m-45.3 45.3h.1a16 16 0 0 1 11 4.7a16 16 0 0 1 0 22.6a16 16 0 0 1-22.6 0a16 16 0 0 1 0-22.6a16 16 0 0 1 11.5-4.7m-45.2 45.3a16 16 0 0 1 11.1 4.6a16 16 0 0 1 0 22.7a16 16 0 0 1-22.7 0a16 16 0 0 1 0-22.7a16 16 0 0 1 11.6-4.6M29.04 446.5c-1.44 0-2.13.4-2.25.5c-.21.2-1.2 2.3.43 7.5c1.7 5.2 5.87 12.1 12.02 18.2c6.15 6.2 13.01 10.4 18.24 12.1c5.16 1.6 7.29.6 7.5.4s1.2-2.4-.43-7.5c-1.69-5.2-5.87-12.1-12.02-18.3c-6.15-6.1-13.01-10.3-18.24-12c-1.93-.6-3.44-.8-4.58-.9z'/>", "clarinette": "<path fill='currentColor' d='M37.1 28.45c-.27 29.1 9.07 46.67 25.07 67.1l9.66-9.6l14.73 14.75l-11.46 11.4l9.81 12.6l31.19-31.25l-12.2-10.1l-7.83 7.8l-14.74-14.7l6.37-6.4zm92.2 78.25L98.11 138l14.09 14.1l31.3-31.2zm25.7 25.7l-31 31l10 10c10-4 22-1 30 7c15 14 37 37 37 37l29-11zm12 20c3 2 3 7 0 10s-7 3-10 0s-3-8 0-10c3.2-2.8 7.3-2.6 10 0m22 21c3 3 3 8 0 11c-3 2-8 2-11 0c-3-3-3-8 0-11c3.4-2.8 8.1-2.8 11 0M141.3 184c-2.9 0-5.5.5-7.9 1.3l76.8 76.7l53.2-17.2s28.4 27.6 44 42.7c6 5.9 14.9 7.7 22.8 4.8c-27.1-26.8-55.3-54-82.8-80.9l-53 17.1s-24.2-24.2-38.2-38.1c-4-4.1-9.3-6.3-14.9-6.4m68.7 10.4c3 3 3 8 0 11s-8 3-11 0c-2-3-2-8 0-11c3.4-2.8 8.1-2.8 11 0m34.2 31.3l9.5 9.3l-40.2 12.6l-9.3-9.3zm14.8 31.7l-30 11l9 9l73 79l38-37l-18-16l-1 1c-11 3-22 0-31-7c-15-16-40-40-40-40m3 13c3 3 3 8 0 11s-8 3-11 0s-3-8 0-11c4.3-2.7 7.1-2 11 0m22 22c3 3 3 8 0 11s-7 3-10 0s-3-8 0-11c3.3-1.9 7.1-1.9 10 0m23 23c3 3 3 8 0 11c-3 2-8 2-11 0c-3-3-3-8 0-11c3.4-2.8 8.1-2.8 11 0m52.7 15.5l-37.3 37.3l14.1 14.1l37.3-37.2zm26.2 26.3l-37.3 37.3c19.2 19.2 14.6 55.7 14.6 55.7s11.6-17.5 35.7-41.5l.5-.6c24.5-24.5 42.2-36.2 42.2-36.2s-36.5 4.5-55.7-14.7m85.5 14.5c-9.4 0-35.6 19.4-62.3 46.1c-30.4 30.4-50.7 59.5-45.2 64.9c5.4 5.5 34.5-14.8 64.9-45.2s50.7-59.5 45.2-64.9c-.6-.6-1.4-.9-2.6-.9'/>", "hautbois": "<path fill='currentColor' d='M37.1 28.45c-.27 29.1 9.07 46.67 25.07 67.1l9.66-9.6l14.73 14.75l-11.46 11.4l9.81 12.6l31.19-31.25l-12.2-10.1l-7.83 7.8l-14.74-14.7l6.37-6.4zm92.2 78.25L98.11 138l14.09 14.1l31.3-31.2zm25.7 25.7l-31 31l10 10c10-4 22-1 30 7c15 14 37 37 37 37l29-11zm12 20c3 2 3 7 0 10s-7 3-10 0s-3-8 0-10c3.2-2.8 7.3-2.6 10 0m22 21c3 3 3 8 0 11c-3 2-8 2-11 0c-3-3-3-8 0-11c3.4-2.8 8.1-2.8 11 0M141.3 184c-2.9 0-5.5.5-7.9 1.3l76.8 76.7l53.2-17.2s28.4 27.6 44 42.7c6 5.9 14.9 7.7 22.8 4.8c-27.1-26.8-55.3-54-82.8-80.9l-53 17.1s-24.2-24.2-38.2-38.1c-4-4.1-9.3-6.3-14.9-6.4m68.7 10.4c3 3 3 8 0 11s-8 3-11 0c-2-3-2-8 0-11c3.4-2.8 8.1-2.8 11 0m34.2 31.3l9.5 9.3l-40.2 12.6l-9.3-9.3zm14.8 31.7l-30 11l9 9l73 79l38-37l-18-16l-1 1c-11 3-22 0-31-7c-15-16-40-40-40-40m3 13c3 3 3 8 0 11s-8 3-11 0s-3-8 0-11c4.3-2.7 7.1-2 11 0m22 22c3 3 3 8 0 11s-7 3-10 0s-3-8 0-11c3.3-1.9 7.1-1.9 10 0m23 23c3 3 3 8 0 11c-3 2-8 2-11 0c-3-3-3-8 0-11c3.4-2.8 8.1-2.8 11 0m52.7 15.5l-37.3 37.3l14.1 14.1l37.3-37.2zm26.2 26.3l-37.3 37.3c19.2 19.2 14.6 55.7 14.6 55.7s11.6-17.5 35.7-41.5l.5-.6c24.5-24.5 42.2-36.2 42.2-36.2s-36.5 4.5-55.7-14.7m85.5 14.5c-9.4 0-35.6 19.4-62.3 46.1c-30.4 30.4-50.7 59.5-45.2 64.9c5.4 5.5 34.5-14.8 64.9-45.2s50.7-59.5 45.2-64.9c-.6-.6-1.4-.9-2.6-.9'/>", "basson": "<path fill='currentColor' d='M440.6 37.16c-4 4.07-4.1 10.64 0 14.71l28.3 28.28c4.1 4.12 10.7 4.16 14.8.1c4-4.07 4-10.72-.1-14.79l-28.3-28.3c-4.4-4.08-10.9-3.59-14.7 0m-10.8 25.16c-24 14.9-44.7 34.7-60.5 58.18l30.7 30.6c23.5-15.8 43.3-36.4 58.2-60.48zM185.4 132.9l38.6 17.5l7.2-17.2s-.2 0-.5-.1c-15.9-5.8-29.1-3.3-45.3-.2m80.4-.1c-7.1 2.1-15.3 5.8-25.6 4.2l-5.5 16.2c11.4 2.5 20.9.2 29.3-2.4c5-1 11.3-4.7 15.8-2.9c1.3.5 2.5 1.7 3.7 3.4c3.5 4.5 2.2 10-.9 16.4c-7 14.3-23.5 31.8-44.7 52.9l11.8 11.8c22.8-22.8 40.3-41.9 47.8-57.3q9.75-19.95-.6-33.9c-4-5.2-8.1-7.9-12.3-9.3c-6.3-2-13.2-.7-18.8.9m92.9.6l-11.3 11.4l28.3 28.3l11.4-11.4zm-23.1 23.2l-17.3 17.3c-1.1 3.1-2.4 6.2-3.9 9.4c-8.2 16.7-26.7 37.7-51.4 62.4l20.1 20l80.8-80.8zm-110 74.5l-9.4 9.4l13 13.1l9.4-9.4zm-21.2 21.2l-9.2 9.2l13 13l9.2-9.2zm43.2.9l-72.3 72.2l24.1 24.1l72.2-72.3zm-64.2 20.1l-9.2 9.2l13 13l9.2-9.2zm-21 21l-9.1 9.1l13 13l9.1-9.1zM137.7 319l-9.2 9.2l9.8 23c1.4 3.1.7 6.8-1.7 9.2l-32.4 32.4c-3.3 3.2-8.57 3.2-11.77 0c-3.3-3.3-3.3-8.5 0-11.8l28.37-28.4l-5-11.7l-53.97 54l46.07 46l75.9-75.9zm-91.4 91.7l-21.01 35.6l31.48 31.4l35.56-21z'/>", "saxophone": "<path fill='currentColor' d='M151.21 26.775c-18.385 2.518-37.75 18.106-48.784 28.028l15.607 18.527c17.103-12.17 32.453-18.857 36.975-5.98c43.955 125.186 102.805 440.16 214.205 416.636c90.158-25.674 42.966-127.593 56.11-188.435c2.508-10.346 8.965-23.229 21.237-22.842c11.477.362 6.472-5.97 2.8-7.682c-35.743-19.406-80.315-25.59-117.909-38.12c-11.833-3.945-8.18 4.162-5.371 10.28c4.217 9.188 2.88 41.07 5.293 54.526a32.6 32.6 0 0 1 15.105-3.707c18.12 0 33 14.881 33 33c0 6.41-1.87 12.412-5.08 17.496c10.623 5.506 17.947 16.611 17.947 29.318c0 18.12-14.88 33-33 33c-1.186 0-2.358-.067-3.513-.191c-.511 4.767-2.01 8.147-4.81 9.693c-10.326 3.204-45.397-73.375-83.014-161.382c-6.54 3.924-12.608 5.998-19.31 5.212c17.077 46.103 35.722 91.756 58.396 136.98l-16.09 8.067c-45.888-91.528-75.273-184.003-107.725-277.195l16.998-5.92c2.355 6.764 4.67 13.496 6.996 20.24a27.1 27.1 0 0 1 10.82-5.945c-14.584-34.816-28.005-66.631-38.576-90.332c-5.286-7.657-17.624-13.574-28.306-13.272zM89.522 67.424C77.28 80.24 66.187 94.324 58.33 106.93l7.474 8.806c8.001-5.403 22.698-19.026 37.948-31.418zm135.737 79.97c-5.1 0-9.041 3.942-9.041 9.042s3.941 9.04 9.04 9.04c5.1 0 9.042-3.94 9.042-9.04s-3.942-9.041-9.041-9.041zm12.707 34.122c-5.1 0-9.041 3.941-9.041 9.04c0 5.1 3.941 9.042 9.04 9.042c5.1 0 9.04-3.942 9.04-9.041s-3.94-9.041-9.04-9.041zm13.904 36.752c-5.1 0-9.041 3.94-9.041 9.039s3.941 9.04 9.04 9.04c5.1 0 9.042-3.94 9.042-9.04s-3.942-9.04-9.041-9.04zm94.61 87.738c-8.392 0-15 6.609-15 15s6.608 15 15 15c8.39 0 15-6.61 15-15s-6.61-15-15-15m12.866 46.814c-8.39 0-15 6.61-15 15s6.61 15 15 15s15-6.609 15-15s-6.609-15-15-15'/>", "trompette": "<path fill='currentColor' d='M385.853 21.083c-2.876-.097-4.956.287-6.693 1.058c4.438 38.628-3.264 69.792-21.635 99.469c-19.234 31.07-49.316 60.967-88.852 100.502l-3.586 3.722l21.079 21.079l3.722-3.586c28.35-28.35 51.736-51.808 74.16-69.922a50 50 0 0 1 7.662-.918a48 48 0 0 1 2.582-.033c12.806.18 23.989 5.554 32.149 13.714c16.225 16.225 21.424 44.398-3.31 73.522c-8.9-7.421-17.504-10.952-25.503-10.69a25 25 0 0 0-4.064.47c-10.692 2.138-17.328 9.532-22.984 15.189l-23.334 23.334l12.726 12.728l23.336-23.336c5.657-5.657 10.335-9.575 13.785-10.265a9.4 9.4 0 0 1 2.133-.188c2.622.075 6.14 1.307 11.451 5.711l-39.39 39.39l12.728 12.73l45.961-45.962c36.549-36.548 33.505-81.048 9.193-105.36c-8.559-8.558-19.627-14.465-31.962-16.952q1.59-1.026 3.183-2.014c29.677-18.371 60.841-26.073 99.469-21.635c.771-1.737 1.155-3.817 1.058-6.693c-.16-4.804-1.931-11.321-5.304-18.549c-6.746-14.455-19.647-31.608-34.625-46.586s-32.131-27.88-46.586-34.625c-7.228-3.373-13.745-5.143-18.549-5.304M217.492 202.584l-15.557 15.557l12.729 12.727l15.556-15.555zm23.486 24.596l-14.143 14.143l111.723 111.722l14.143-14.14zm-50.309 2.227l-15.556 15.556l12.728 12.727l15.557-15.555zm23.438 24.644l-14.143 14.143L311.69 379.916l14.14-14.142L214.108 254.05zm-50.203 2.121l-15.557 15.557l12.729 12.729L176.63 268.9l-12.726-12.729zm23.334 24.748l-14.143 14.143l111.723 111.723l14.142-14.141zm-13.75 39.99L51.355 447.683l12.963 12.963l39.988-38.525c.004.092.001.186.006.279c.877 17.378 8.833 33.331 20.701 45.2c11.868 11.867 27.822 19.822 45.2 20.698c17.377.877 35.967-5.7 51.673-21.406l48.791-48.79l-12.728-12.73l-42.414 42.415c-7.028-7.302-6.922-10.348-6-13.532c.964-3.332 5.28-8.376 10.937-14.033l26.162-26.162l-12.726-12.728l-26.164 26.164c-5.657 5.656-12.655 11.926-15.5 21.755c-2.715 9.379.623 20.584 10.172 30.83c-10.453 7.99-21.092 10.756-31.297 10.24c-12.41-.625-24.387-6.459-33.38-15.45c-8.99-8.992-14.824-20.968-15.45-33.377c-.334-6.622.726-13.428 3.681-20.246l65.117-62.735l-17.6-17.601zM33.796 455.578l-12.728 12.728l22.627 22.627l12.728-12.728z'/>", "trombone": "<path fill='currentColor' d='M92.2 34.29h-2.29c-15.74.37-31.19 7.48-41.51 20.73c-8.73 11.3-13.05 25.74-11.34 40.04c1.7 14.34 9.3 27.44 20.43 36.24l118.81 94.3l-10.5 13.1l-11.1-9l-14.7 19.4s34.9 27.7 52.3 41.4l15.4-19.7l-28.8-21.8l10.5-13.1l28.7 21.7l15.5-19.6L73.28 111.7c-6.61-4.8-10.48-11.85-11.4-19.58c-.92-7.72 1.18-15.49 6.48-21.67c9.87-12.71 28.34-14.92 41.04-4.9l58.2 45.85c.3.2 70.3 55.3 106.4 102.4c7.2 9.4 13 18.3 16.4 26.3c2.1 5.3 3.7 9.8 2.1 13.5c-2.4 5.8-.2 12.5 5.2 15.7c5.3 3.1 12.2 1.8 16.1-3.1l54.1-68.8c3.9-4.9 3.5-11.9-.9-16.4c-4.3-4.5-11.4-5.1-16.4-1.3c-3.2 2.4-7.9 1.9-13.5 1.1c-8.6-1.4-18.7-4.9-29.5-9.7c-54.2-24.1-124.2-79.18-124.7-79.45l-58.1-45.74a54.34 54.34 0 0 0-32.6-11.62M110 76.64L84.01 109.7L97.12 120l25.98-33.06zm32 24.06l-25.9 33.1l13 10.3L155 111zm55.4 43.7l-26 33l13 10.4l26-33.1zm-75.1 55.8L104 223.5l23.5 13.5l13.5-17.2zm124.3 48.1l-41.2 52.5l215.8 169.8c14.5 11.4 35.5 8.9 47-5.6c11.3-14.5 8.8-35.5-5.6-46.8zm-.7 32.5l201.2 157c3.6 2.8 4.3 8.1 1.4 11.8c-2.9 3.6-8.2 4.3-11.8 1.4L235.6 294z'/>", "cor": "<path fill='currentColor' d='m423.9 27.22l-34.7 9.42l20.5 35.86l15.8-4.1zm6.9 55.84l-16.1 4.3l14.1 52.54c9.4 8.8 17.9 18.7 25.1 29.4zM323.2 113.5c-34.7 0-66.8 11.7-92.4 31.5c2.9-.5 5.8-.8 8.9-.8c15.3 0 25.2 1.9 33.1 4.8c15.5-6.8 32.5-10.5 50.4-10.5c18.6 0 36.2 4 52.1 11.2c5.4 4.2 9.4 9.4 11.5 15.4c2.5 7.6 1.9 16.4-2.4 26.4c4.4.1 8.6 1.1 12.3 3c4.5-11.3 5.1-21.5 2.8-30.4c13 9.8 24.1 22.2 32.6 36.3h9.8c11.5 0 20.9 9.3 20.9 20.8c0 9.5-6.4 17.6-15.2 20c.4 1.8.7 3.6 1 5.4c8.2 2.8 14.2 10.6 14.2 19.8c0 9.3-6.2 17.2-14.7 19.9c-.3 1.7-.7 3.4-1.1 5.1c9.1 2.3 15.8 10.4 15.8 20.2c0 11.5-9.4 20.8-20.9 20.8h-11.3c-4.6 7.4-10 14.2-16 20.5l-2.5 2.5c.3 1.6.4 3.3.4 5c0 15.7-12.7 28.5-28.5 28.5c-6.9 0-13.2-2.5-18.2-6.6c-6.2 2.1-12.6 3.7-19.2 5c-1.5.3-3.1.6-4.6.8c-1.3 2.2-2.9 4.3-4.7 6.3c-10.5 11.8-31.5 24.8-64.6 24.8c-48.7 0-74.7-25.1-82.2-51.8c-1.9-.7-3.9-1.5-5.8-2.3c-3.3-2.1-6.6-4.2-9.8-6.4c-34.2-23.5-62.5-53.6-57.4-91.8c.8-6.6-3.5-12.7-9.9-14c-6.5-1.2-12.84 2.7-14.54 9.1L37.49 469.2c-1.71 7 1.82 13 8.07 15c6.24 2 13.05-1 15.56-7c14.7-35 54.28-47 95.58-51c21.9-1 44.4 0 64.8 2c34.6 1 65 1 91.6-1v-1c73.6-5 131.8-31.1 155.3-116.9c4.2-14 6.5-28.8 6.5-44.1c0-83.7-68-151.7-151.7-151.7m-83.5 44.3c-15.6 0-28.9 9.7-34.9 22.2c-4.1 8.6-4.8 18.5-.6 27.5c6.2 13.5 24.1 25.9 61.4 25.9h93.2c-1.9-3.8-3.1-8-3.3-12.5h-89.9c-29.9 0-45.1-7.8-50.1-18.6c-2.5-5.5-2-11.6.6-16.9c4-8.5 13-15.1 23.6-15.1c7.9 0 13.3 1.1 17.3 3.2c6 3.2 8.7 8.4 12.5 13.3c7.9 10.5 18.7 21.6 56.4 21.6H358c2.3-5.2 6.1-9.5 10.8-12.5h-42.9c-18.8 0-29.7-2.9-36.8-7.3c-6.9-4.3-10-10-13.8-14.9c-6.5-8.6-14-15.9-35.6-15.9m-52.6 40.6c-10 20.1-15.6 42.8-15.6 66.8c0 26 6.6 50.5 18.2 72c2.3-10.2 7.1-20 14.5-28.4c-4.9-13.6-7.7-28.3-7.7-43.6c0-12.7 1.9-24.9 5.4-36.5c-5.1-4.6-8.6-9.7-10.9-14.6c-2.4-5.1-3.7-10.4-3.9-15.7M384 204c-8.9 0-16.1 7.1-16.1 16s7.2 16 16.1 16s16-7.1 16-16s-7.1-16-16-16m27.6 8.9c.6 2.2.9 4.6.9 7.1c0 3.3-.5 6.6-1.6 9.5h31c4.6 0 8.4-3.7 8.4-8.3s-3.8-8.3-8.4-8.3zM279 246.4c-5 0-9.7 2-13.3 5.5c-3.5 3.6-5.4 8.3-5.4 13.3c0 10.4 8.3 18.7 18.7 18.7h83.6c-3.1-3.5-5.3-7.7-6.4-12.5H279c-3.5 0-6.2-2.7-6.2-6.2c0-1.7.6-3.2 1.8-4.4s2.7-1.9 4.4-1.9h77.2c1.1-4.7 3.3-8.9 6.4-12.5zm105 2.8c-8.9 0-16.1 7.1-16.1 16s7.2 16 16.1 16s16-7.1 16-16s-7.1-16-16-16m27.6 8.9c.6 2.2.9 4.6.9 7.1c0 3.3-.5 6.5-1.6 9.5h31c4.6 0 8.4-3.7 8.4-8.3s-3.8-8.3-8.4-8.3zM384 294.4c-8.9 0-16.1 7.1-16.1 16s7.2 16 16.1 16s16-7.1 16-16s-7.1-16-16-16m-116 3.7c-43.6 0-65.5 27-65.2 53.1c.3 26 22.5 53 69.9 53c33.2 0 52.1-13.9 58.2-26.1c3.4-6.9 3.3-13.6.4-18.7c-2.6-4.6-7.4-8.2-14.8-9.3c-8.6-1.3-21.3.9-38 9.8c-16.4 8.7-28.5 3.9-30.2-5.1c-.8-4 .8-8.3 5-11.7c5.5-4.6 14.7-7.5 28.1-7.5h89.4c-5.3-2.7-9.6-7.1-12.3-12.5h-77.1c-36.9 0-48.2 19.9-45.4 34.1c2.9 14.8 21.5 28 48.4 13.7c11.3-6 20.3-8.6 27-8.7c4.5 0 7.7.9 9 3.3c1.6 2.9.1 6.7-3 10.6c-6.8 8.4-21.8 15.6-44.7 15.6c-38 0-57.2-19.8-57.4-40.6c-.3-20.7 18.2-40.5 52.7-40.5h87.5v-.2c0-4.4 1-8.5 2.8-12.3zm143.6 5.2c.6 2.2.9 4.6.9 7.1c0 3.3-.5 6.5-1.6 9.5h31c4.6 0 8.4-3.7 8.4-8.3s-3.8-8.3-8.4-8.3zM384 344.4c-8.9 0-16.1 7.1-16.1 16s7.2 16 16.1 16s16-7.1 16-16s-7.1-16-16-16'/>", "tuba": "<path fill='currentColor' d='M207.1 35.3c-6.5 0-12 5-12.5 11.5s4 12.3 10.4 13.4c32.2 5.3 52.9 35.2 67.7 72.9c10 25.3 17.1 54.2 22.1 83.2c24.7-5.7 47.1-5.7 64.5-4c4.9-27.6 11.8-55.1 21.4-79.2c14.8-37.7 35.5-67.6 67.7-72.9c6.4-1.1 10.9-6.9 10.4-13.4s-6-11.5-12.5-11.5zm-6 68.5c-54.3.4-109.52 32.8-109.52 99.5v159.6C91.58 443 155.2 484 219.6 484c58.3 0 116.1-34 126.3-99.7c.5-1.4.7-2.7.6-4.2v-.1c.7-5.5 1-11.2 1-17.1v-41.7c.9-17.5 2.3-37.9 4.7-59.4c-13.5-1.1-31.1-.8-50.5 4.4c2.1 20.2 3.4 39.3 4.2 55.8v40.9c0 53.1-43.5 79.1-86.3 79.1s-86.3-26-86.3-79.1V203.3c0-47.9 48.6-63.4 86.3-56.2c20.4 3.9 39.1 14.5 42.8 33.4V227c6.2-2.7 12.4-5 18.5-6.9c-2.5-13.1-5.4-26.3-8.8-39.1c-7-26.2-16-50.9-28.2-70.5c-5.3-1.8-10.8-3.2-16.5-4.3c-8.6-1.6-17.4-2.4-26.3-2.4m-20.4 87.1c-4.5 0-8.3 3.7-8.3 8.3v4.2c0 4.6 3.8 8.4 8.3 8.4c4.6 0 8.4-3.8 8.4-8.4v-4.2c0-4.6-3.8-8.3-8.4-8.3m25.5 0c-4.5 0-8.3 3.7-8.3 8.3v4.2c0 4.6 3.8 8.4 8.3 8.4c4.6 0 8.4-3.8 8.4-8.4v-4.2c0-4.6-3.8-8.3-8.4-8.3m25.6 0c-4.5 0-8.3 3.7-8.3 8.3v4.2c0 4.6 3.8 8.4 8.3 8.4c4.6 0 8.4-3.8 8.4-8.4v-4.2c0-4.6-3.8-8.3-8.4-8.3M180.7 224c-4.5 0-8.3 3.7-8.3 8.2v41.2c0 4.6 3.8 8.3 8.3 8.3c4.6 0 8.4-3.7 8.4-8.3v-41.2c0-4.5-3.8-8.2-8.4-8.2m25.5 0c-4.5 0-8.3 3.7-8.3 8.2v41.2c0 4.6 3.8 8.3 8.3 8.3c4.6 0 8.4-3.7 8.4-8.3v-41.2c0-4.5-3.8-8.2-8.4-8.2m25.6 0c-4.5 0-8.3 3.7-8.3 8.2v41.2c0 4.6 3.8 8.3 8.3 8.3c4.6 0 8.4-3.7 8.4-8.3v-41.2c0-4.5-3.8-8.2-8.4-8.2m108.5 4c-23.3-.1-52.8 4.2-83.4 20v19c52-30 101.8-22 119.9-18l4.7-16c-8.5-2.2-23-4.9-41.2-5m56.5 8l-5.2 19l20.5 9.1l8.5-24.4zm-241 6.1c-4 8-6.4 18.8-6.4 33.9v84.1c0 40.9 34.2 62.9 69 62.9s69-22 69-62.9v-89.3c-8.2 3.2-16.6 7.2-25 12.4v76.9c0 25.6-22.4 37.6-44 37.6s-44-12-44-37.6v-62.6c-10.7-2.8-18.6-12.6-18.6-24.2zm95.9 48.3c-.9.7-1.8 1.4-2.8 2.1c-2.3 1.8-4.9 3.1-7.6 4l-1.2.4l-.9.3v53.4c0 10.9-8.7 16.2-17.2 16.2c-11.8 0-25.3-.1-25.3-.1c5.5 8.3 15.4 12.6 25.3 12.6c14.9 0 29.7-9.7 29.7-28.7zm-64.8 7.9v33.6c0 5.2 2.1 10.3 5.9 14.1c3.7 3.7 8.8 5.8 14.1 5.8s10.3-2.1 14.1-5.8c3.7-3.8 5.8-8.9 5.8-14.1v-33.6h-12.5v33.6c0 1.9-.8 3.8-2.2 5.2s-3.2 2.2-5.2 2.2s-3.9-.8-5.3-2.2s-2.2-3.3-2.2-5.2v-33.6z'/>", "xylophone": "<path fill='currentColor' d='M25 57v270h78V57zm96 16v238h78V73zm-57 7a16 16 0 0 1 16 16a16 16 0 0 1-16 16a16 16 0 0 1-16-16a16 16 0 0 1 16-16m153 9v206h78V89zm-57 7a16 16 0 0 1 16 16a16 16 0 0 1-16 16a16 16 0 0 1-16-16a16 16 0 0 1 16-16m153 9v174h78V105zm-57 7a16 16 0 0 1 16 16a16 16 0 0 1-16 16a16 16 0 0 1-16-16a16 16 0 0 1 16-16m153 9v142h78V121zm-57 7a16 16 0 0 1 16 16a16 16 0 0 1-16 16a16 16 0 0 1-16-16a16 16 0 0 1 16-16m96 16a16 16 0 0 1 16 16a16 16 0 0 1-16 16a16 16 0 0 1-16-16a16 16 0 0 1 16-16m0 64a16 16 0 0 1 16 16a16 16 0 0 1-16 16a16 16 0 0 1-16-16a16 16 0 0 1 16-16m-96 16a16 16 0 0 1 16 16a16 16 0 0 1-16 16a16 16 0 0 1-16-16a16 16 0 0 1 16-16m-96 16a16 16 0 0 1 16 16a16 16 0 0 1-16 16a16 16 0 0 1-16-16a16 16 0 0 1 16-16m-96 16a16 16 0 0 1 16 16a16 16 0 0 1-16 16a16 16 0 0 1-16-16a16 16 0 0 1 16-16m-96 16a16 16 0 0 1 16 16a16 16 0 0 1-16 16a16 16 0 0 1-16-16a16 16 0 0 1 16-16m352 57c-12.81 0-23 10.19-23 23s10.19 23 23 23s23-10.19 23-23s-10.19-23-23-23m-40.977 23.967l-162.242 40.56L65.117 375.07l-2.234 17.86l101.53 12.691L29.815 439.27l4.368 17.46l179.7-44.925l193.313 24.164a40.6 40.6 0 0 1 2.246-17.857l-147.187-18.4l117.162-29.29a40.6 40.6 0 0 1-4.395-17.455zM448 409c-12.81 0-23 10.19-23 23s10.19 23 23 23s23-10.19 23-23s-10.19-23-23-23'/>", "tambour": "<path fill='currentColor' d='M476.865 25.514L282.941 145.422l19.32 9.215L486.333 40.822l-9.467-15.308zM73.6 65.508l-7.748 16.246l286.595 136.709l1.389 2.715c3.244 6.346 9.677 12.524 17.723 16.373l.003.002l.004.002c8.566 4.084 17.188 5.364 23.63 4.373c6.443-.992 10.352-3.63 12.523-8.18s1.665-8.39-1.725-13.603s-10.122-10.882-18.935-15.086c-8.063-3.843-16.927-4.961-23.91-3.487l-2.983.63zm121.097 97.65c-40.936 2.913-77.435 8.644-106.084 16.283c-21.165 5.644-38.06 12.392-48.953 19.26S25 211.723 25 216s3.767 10.43 14.66 17.299s27.788 13.616 48.953 19.26C130.943 263.847 190.374 271 256 271c49.18 0 94.88-4.017 132.512-10.781c-8.123-.325-16.546-2.53-24.703-6.422l-.002-.002l-.004-.002c-10.2-4.878-18.614-12.38-24.135-21.484l-72.705-34.68l-36.498 22.566c-4.5 9.65-12.051 18.021-21.662 23.977l-.002.002l-.004.002c-10.715 6.625-22.297 10.072-33.281 9.588c-10.985-.484-21.794-5.485-27.856-15.29c-6.062-9.803-5.366-21.696-.515-31.294c4.85-9.598 13.3-17.76 23.785-24.243l.002-.001h.002c9.63-5.951 20.504-8.973 31.16-8.688l6.904-4.27l-14.3-6.82zm127.432.36l-.545.336l41.3 19.7c10.563-1.44 21.702.385 31.92 5.257h.005c11.125 5.306 20.412 12.504 26.275 21.52c5.863 9.014 7.844 20.763 2.88 31.167c-3.08 6.457-8.178 11.27-14.2 14.395c4.699-1.07 9.273-2.174 13.623-3.334c21.165-5.644 38.06-12.392 48.953-19.26S487 220.277 487 216s-3.767-10.43-14.66-17.299s-27.788-13.616-48.953-19.26c-27.516-7.337-62.286-12.91-101.258-15.923m-93.81 15.677l-21.499 13.293l-3.033-.3c-7.102-.708-15.793 1.364-23.39 6.058l-.002.002c-8.305 5.135-14.382 11.502-17.186 17.05c-2.804 5.55-2.89 9.422-.238 13.71c2.651 4.288 6.822 6.486 13.336 6.773c6.513.287 14.949-1.923 23.023-6.916c7.58-4.699 13.305-11.538 15.842-18.199l1.086-2.85l31.383-19.404zM39.642 253.912l26.941 44.9l33.31-24.982a409 409 0 0 1-15.92-3.879c-17.352-4.627-32.253-9.928-44.331-16.039m432.714 0c-12.078 6.11-26.98 11.412-44.332 16.04c-6.926 1.846-14.283 3.565-21.949 5.175l38.926 24.377zM487 264.492l-17.576 29.293a91 91 0 0 0 2.209-.97c5.948-2.72 10.255-5.583 12.627-7.944S487 281.188 487 280zm-462 .002V280c0 1.188.369 2.51 2.74 4.871s6.679 5.224 12.627 7.943q1.07.49 2.207.971zm98.639 14.027l-36.737 27.553c1.874.36 3.74.72 5.674 1.065c21.728 3.862 47.224 6.792 74.612 8.775l-36.143-36.143a574 574 0 0 1-7.406-1.25m233.996 4.538c-23.345 2.877-48.603 4.787-75.155 5.552l37.08 27.809zm27.261.045l-37.195 32.59c26.286-1.979 50.764-4.83 71.723-8.555c1.011-.18 1.972-.373 2.967-.557zm-224.369.697l32.317 32.316l36.676-27.506c-24.226-.698-47.389-2.342-68.993-4.81M256 291.25l-36.322 27.242c12.024.332 24.171.508 36.322.508c12.15 0 24.298-.176 36.322-.508zM25 305.121V440c0 5.5 4.3 11.699 16.09 18.436c3.953 2.259 8.63 4.452 13.91 6.554V317.13c-8.28-2.377-15.693-5.007-22.117-7.943c-2.813-1.287-5.44-2.63-7.883-4.065zm462 0c-2.443 1.435-5.07 2.778-7.883 4.065c-6.424 2.936-13.838 5.566-22.117 7.943V464.99c5.28-2.103 9.957-4.295 13.91-6.554C482.7 451.699 487 445.5 487 440zM73 321.63v149.488c6.196 1.816 12.868 3.523 19.953 5.098c25.716 5.714 56.789 9.79 90.047 12.2V334.978c-34.264-1.945-66.46-5.297-93.576-10.118A430 430 0 0 1 73 321.63m366 0a430 430 0 0 1-16.424 3.232c-27.115 4.82-59.312 8.173-93.576 10.118v153.435c33.258-2.409 64.331-6.485 90.047-12.2c7.085-1.574 13.757-3.281 19.953-5.097zm-238 14.24v153.684a1039 1039 0 0 0 55 1.445c18.483 0 36.972-.485 55-1.445V335.87c-18.053.752-36.52 1.129-55 1.129s-36.947-.377-55-1.129'/>", "maracas": "<path fill='currentColor' d='M91.56 31.29c-5.95.08-12.02 1.34-18.35 4.04c-12.65 5.39-20.44 14.03-25.61 25.25c-5.17 11.21-7.36 25.08-7.39 39.42c-.1 28.8 8.69 59.4 14.38 72.7c6.83 16 18.02 32.2 31.05 46.5l111.66-47.6c-1.3-19.4-5.2-38.6-12.1-54.7c-5.6-13.3-21.7-40.8-42.4-60.63c-10.4-9.91-21.9-17.92-33.6-21.95c-5.8-2.02-11.69-3.13-17.64-3.03M420.7 107c-11 .1-23 2.8-34.8 7.2c-26.9 10.1-52.4 29.1-62.9 39.2c-12.5 12-23.7 28.2-32.5 45.5l84 87.6c17.7-8.1 34.3-18.5 46.9-30.6c10.4-10.1 30.5-34.8 41.7-61.2c5.6-13.2 9-26.8 8.7-39.2c-.4-12.3-4.2-23.3-13.7-33.3c-9.5-9.9-20.3-14.1-32.7-15c-1.5-.1-3.1-.2-4.7-.2m-222.9 84l-98.52 42c3.92 3.6 7.82 7 11.82 10.2l85.9-36.7c.5-5.1.8-10.3.8-15.5m84.7 25.5c-2 4.9-3.8 9.8-5.4 14.6l64.6 67.5c4.9-1.4 9.9-3 14.9-4.8zM194 227.4l-65.7 28c7.8 4.9 15.3 8.8 22 11.2c10.5 3.9 18.7 4.1 22.6 2.4s9.4-7.7 13.9-17.9c2.9-6.6 5.3-14.7 7.2-23.7m77.7 24.1c-1.8 9-2.8 17.4-2.7 24.6c.1 11.2 2.8 18.9 5.8 22c2.9 3 10.5 6.1 21.7 6.6c7.1.4 15.6-.2 24.6-1.6zm-75.6 20c-4.3 6.3-9.6 11.3-16.2 14.1s-13.8 3.2-21.3 1.9c8.1 15.6 16.8 32.1 25.6 50.4c9.2-9.1 17.6-18 25.6-26.6c-5-14-9.4-27.2-13.7-39.8m56.3 19.7c-33.1 36.9-70.6 80.5-138.9 129.7c-14.13 13.7-11.2 26.7-3.3 35c7.9 8.2 20.8 11.6 35.1-1.9c52-66.2 97.2-101.8 135.5-133.3c-7.5-1.8-14-5-19-10.2s-7.9-11.8-9.4-19.3m-14.2 89.3c-8.4 7.6-16.9 15.7-25.7 24.5c6.3 17.6 12.5 36.8 18.2 58.2c7.9 18.1 21.2 20 31.7 15.5s18.2-15.3 10.6-33.5c-14.1-23.2-25.4-44.7-34.8-64.7'/>", "tambourin": "<path fill='currentColor' d='M256 59.5a48 48 0 0 0-41.8 24.55c13.3-2.32 27.2-3.55 41.8-3.55s28.6 1.24 41.9 3.56A48 48 0 0 0 256 59.5m0 39c-99.4 0-163.7 59.3-186.6 132.3c-23 73.2-6.4 160.5 52.3 219v.1l2.6 2.6h3.7c17.8 0 32.9-7.3 50.5-14.7l-3.6-17.9c-15.4 6.1-27.4 11.3-38 13.5l-5.1 1.1l-3.5-3.9c-48.4-53.3-62-130.1-41.7-194.4c20.9-66.7 77-119.7 169.4-119.7c92.3 0 148.5 53 169.4 119.7c20.3 64.3 6.7 141.1-41.7 194.4l-3.5 3.9l-5.1-1.1c-10.6-2.2-22.6-7.4-38-13.5l-3.6 17.9c17.6 7.4 32.7 14.7 50.5 14.7h3.7l2.6-2.6v-.1c58.7-58.5 75.3-145.8 52.3-219c-22.9-73-87.2-132.3-186.6-132.3m-151 34a48 48 0 0 0-48 48a48 48 0 0 0 4.6 20.4c11.7-25.5 28.5-48.7 49.9-67.9a48 48 0 0 0-6.5-.5m302 0a48 48 0 0 0-6.5.5c21.4 19.2 38.2 42.4 49.9 67.9a48 48 0 0 0 4.6-20.4a48 48 0 0 0-48-48m-151 2c-13.3 0-25.7 1.1-37.2 3.2a48 48 0 0 0 37.2 17.8a48 48 0 0 0 37.2-17.7q-17.25-3.3-37.2-3.3m-104.7 33.7c-19.3 16-33.4 36.7-42.7 60.1a48 48 0 0 0 44.4-47.8a48 48 0 0 0-1.7-12.3m209.3 0a48 48 0 0 0-1.6 12.3a48 48 0 0 0 44.5 47.9c-9.4-23.5-23.5-44.2-42.9-60.2M95.7 299.4c.5 23.4 5.3 46.9 14.4 68.8a48 48 0 0 0 8.9-27.7a48 48 0 0 0-23.3-41.1m320.6 0a48 48 0 0 0-23.3 41.1a48 48 0 0 0 8.9 27.8c9.1-22 13.9-45.5 14.4-68.9m-374.8 3.3A48 48 0 0 0 23 340.5a48 48 0 0 0 35.9 46.4c-11-26.9-16.7-55.6-17.4-84.2m429.1 0c-.8 28.6-6.5 57.2-17.5 84.2a48 48 0 0 0 35.9-46.4a48 48 0 0 0-18.4-37.8M256 402.5c-25.6 0-46.5 5-64 11l3.5 17.7c16.8-5.9 36.2-10.7 60.5-10.7s43.7 4.8 60.5 10.7l3.5-17.7c-17.5-6-38.4-11-64-11'/>"};
ICO.triangle = "<path fill='none' stroke='currentColor' stroke-width='34' stroke-linecap='round' stroke-linejoin='round' d='M190 420H60L256 90l196 330H250'/><path stroke='currentColor' stroke-width='22' stroke-linecap='round' d='M256 86V30M330 470l120-150'/>";
ICO.batons = "<g stroke='currentColor' stroke-width='46' stroke-linecap='round'><path d='M80 420L400 90'/><path d='M120 120l320 290'/></g>";
ICO.cymbale = "<ellipse cx='256' cy='190' rx='220' ry='52' transform='rotate(-10 256 190)' fill='currentColor'/><path d='M206 160q50-70 92-16' fill='currentColor'/><path stroke='currentColor' stroke-width='20' stroke-linecap='round' d='M258 240v220M258 400l-90 80M258 400l90 80M256 110V80'/>";
function ico(i) { return "<svg viewBox='0 0 512 512' aria-hidden='true'>" + ICO[i] + "</svg>"; }
var IT = { act: "explorer", fam: "tous", id: "", quiz: null, niv: "familles", bons: 0 };
var AIRI = [[0, 0.5], [0, 0.5], [7, 0.5], [7, 0.5], [9, 0.5], [9, 0.5], [7, 1]];
function jouerExtrait(i, dest) {
  var ac = sonPret(), I = INS[i], bus, t, p = 0, Lc, n = 0, attendre = 0;
  if (!ac) { return; }
  arreterMusique(); trStop(); chargerInstrument(i);
  if (NOTESVRAIES[i] ? !NOTESVRAIES[i].every(function (m) { return SONS.tampons[i + "-" + m]; }) : !SONS.tampons[i]) { attendre = 0.7; }
  Lc = { type: "extrait", minuteries: [] }; MUS.lecture = Lc;
  Lc.minuteries.push(setTimeout(function () {
    if (MUS.lecture !== Lc) { return; }
    bus = nouveauBus(); Lc.bus = bus; t = ac.currentTime + 0.05;
    if (I[4]) { AIRI.forEach(function (a) { jouerNote(bus, i, I[4] + a[0], t + p, a[1] * 0.92, 0.85); p += a[1]; }); }
    else { [0, 0.5, 0.75, 1, 1.5, 2, 2.5].forEach(function (d) { if (i == "triangle" || i == "cymbale") { if (n % 3) { n++; return; } } n++; jouerNote(bus, i, 81, t + d, 0.6, d % 1 ? 0.6 : 0.95); }); p = 3; }
    finPrevue(Lc, p + 0.6);
  }, attendre * 1000));
}
function carteInstr(i, fn, sans) { var I = INS[i], b = bouton("", "instr", function () { fn(i, b); }); b.style.setProperty("--f", FAM[I[1]][1]); b.innerHTML = ico(i); b.appendChild(creer("b", "", I[0])); if (!sans) { b.appendChild(creer("small", "", FAM[I[1]][0])); } b.setAttribute("data-i", i); return b; }
function majIns() {
  var z = el("iGrille"), I = INS[IT.id], c;
  chaque("#iActs button", function (b) { presse(b, b.getAttribute("data-a") == IT.act); }); chaque("#instruments [data-pour]", function (d) { d.hidden = d.getAttribute("data-pour") != IT.act; });
  chaque("#iFam button", function (b) { presse(b, b.getAttribute("data-f") == IT.fam); }); chaque("#iNiv button", function (b) { presse(b, b.getAttribute("data-n") == IT.niv); });
  if (IT.act == "explorer") {
    z.innerHTML = ""; Object.keys(INS).forEach(function (i) { var b; if (IT.fam != "tous" && INS[i][1] != IT.fam) { return; } b = carteInstr(i, function () { IT.id = i; jouerExtrait(i); majIns(); }); presse(b, i == IT.id); z.appendChild(b); });
    c = el("iFiche"); c.innerHTML = "";
    if (I) {
      c.style.setProperty("--f", FAM[I[1]][1]); c.innerHTML = ico(IT.id); c.appendChild(creer("h2", "", I[0])); c.appendChild(creer("b", "", "Famille" + NB + ": " + I[2])); c.appendChild(creer("p", "", I[3]));
      if (I[4]) { (function () { var k = creer("div", "clavier"), id = IT.id; [0, 2, 4, 5, 7, 9, 11, 12].forEach(function (d) { var m = I[4] - mod12(I[4]) + (mod12(I[4]) > 6 ? 12 : 0) + d, b = creer("button", "", nomMidi(m)); b.style.background = coulMidi(m); b.style.color = encreMidi(m); b.addEventListener("pointerdown", function (e) { e.preventDefault(); if (sonPret()) { jouerNote(MUS.sortie, id, m, MUS.ac.currentTime, 0.9, 0.85); } }); b.addEventListener("click", function (e) { if (e.detail === 0 && sonPret()) { jouerNote(MUS.sortie, id, m, MUS.ac.currentTime, 0.9, 0.85); } }); k.appendChild(b); }); c.appendChild(k); })(); }
      c.appendChild(bouton("Réécouter", "principal", function () { jouerExtrait(IT.id); }));
    } else { c.appendChild(creer("p", "vide", "Touche un instrument pour l'entendre et découvrir comment son son est produit.")); }
  }
}
function questionIns() {
  var tous = Object.keys(INS), pool, bon, R, choix;
  pool = IT.niv == "percussions" || IT.niv == "cordes" ? tous.filter(function (i) { return INS[i][1] == IT.niv; }) : (IT.niv == "vents" ? tous.filter(function (i) { return INS[i][1] == "bois" || INS[i][1] == "cuivres"; }) : tous);
  bon = choisir(pool.filter(function (i) { return !IT.quiz || i != IT.quiz.bon; }));
  if (IT.niv == "familles") { choix = Object.keys(FAM); } else { choix = melanger([bon].concat(melanger(pool.filter(function (i) { return i != bon; })).slice(0, 3))); }
  IT.quiz = { bon: bon, choix: choix, faux: [], ok: false }; R = el("iChoix"); R.innerHTML = "";
  choix.forEach(function (c) {
    var f = function (x, b) {
      var Q = IT.quiz, juste = IT.niv == "familles" ? INS[bon][1] == c : c == bon;
      if (Q.ok) { return; }
      if (juste) { Q.ok = true; b.className += " bon"; IT.bons++; el("iMsg").textContent = "Oui! C'est " + INS[bon][0].toLowerCase().replace(/^/, { flute: "la ", clarinette: "la ", trompette: "la ", guitare: "la ", harpe: "la ", contrebasse: "la ", cymbale: "la ", maracas: "les ", batons: "les ", hautbois: "le " }[bon] || "le ") + ". " + INS[bon][3]; el("iSuite").hidden = false; }
      else { b.disabled = true; el("iMsg").textContent = "Pas celui-là. Réécoute" + NB + ": le son est-il frotté, pincé, soufflé ou frappé?"; }
    }, b;
    if (IT.niv == "familles") { b = bouton("", "instr", function (bb) { f(c, bb); }); b.style.setProperty("--f", FAM[c][1]); b.innerHTML = ico({ cordes: "violon", bois: "clarinette", cuivres: "trompette", percussions: "tambour" }[c]); b.appendChild(creer("b", "", FAM[c][0])); } else { b = carteInstr(c, f, true); }
    R.appendChild(b);
  });
  el("iMsg").textContent = IT.niv == "familles" ? "À quelle famille appartient l'instrument que tu entends?" : "Quel instrument entends-tu?"; el("iSuite").hidden = true; chargerInstrument(bon);
}
(function () {
  [["tous", "Tous"]].concat(Object.keys(FAM).map(function (f) { return [f, FAM[f][0]]; })).forEach(function (f) { var b = bouton(f[1], "", function () { IT.fam = f[0]; majIns(); }); b.setAttribute("data-f", f[0]); el("iFam").appendChild(b); });
  chaque("#iActs button", function (b) { b.addEventListener("click", function () { ouvrirIns(b.getAttribute("data-a")); }); });
  chaque("#iNiv button", function (b) { b.addEventListener("click", function () { arreterMusique(); IT.niv = b.getAttribute("data-n"); questionIns(); majIns(); }); });
  el("iEcouter").addEventListener("click", function () { jouerExtrait(IT.quiz.bon); }); el("iSuite").addEventListener("click", function () { questionIns(); jouerExtrait(IT.quiz.bon); });
})();
function ouvrirIns(a) { arreterMusique(); IT.act = a; if (a == "deviner") { questionIns(); } majIns(); }

/* ---------- salle : composer sur la portée (atelier du rythme de l'Atelier Tourbillon, enrichi) ---------- */
var COULEURS = false, CINSTR = [["piano", "Piano"], ["flute", "Flûte"], ["violon", "Violon"], ["trompette", "Trompette"], ["guitare", "Guitare"], ["xylo", "Xylophone"], ["tube", "Tubes"]];
function coulNote(n) { return COULEURS ? (mod12(MIDI_PORTEE[n.h] + n.a) == 4 ? "#d6ae00" : coulMidi(MIDI_PORTEE[n.h] + n.a)) : ""; }
function ajusterPortee() { var r = el("rMilieu").getBoundingClientRect(), k = Math.min(r.width / 1440, r.height / 680); if (k <= 0) { return; } portee.style.width = Math.floor(1440 * k) + "px"; portee.style.height = Math.floor(680 * k) + "px"; }
function majTempo() { el("cTempoR").value = MUS.tempo; el("vTempoR").textContent = MUS.tempo; el("motTempoR").textContent = MUS.tempo < 76 ? "lent" : (MUS.tempo < 120 ? "modéré" : "rapide"); }
(function () {
  var sauve = null, minCh = null, voulu = 0, minV = null;
  try { sauve = JSON.parse(lire("tintamarre.rythme")); } catch (e) { sauve = null; }
  if (sauve && sauve.notes && sauve.notes.length <= 64) {
    RY.temps = (sauve.temps == 2 || sauve.temps == 3) ? sauve.temps : 4;
    RY.notes = sauve.notes.filter(function (n) { return n && valeurDe(n.v)[0] == n.v && n.h >= 0 && n.h <= 12 && (n.a == 0 || n.a == 1 || n.a == -1); });
    if (typeof sauve.texte == "string") { RY.texte = sauve.texte.substr(0, 110); }
    NUANCES.forEach(function (n) { if (n[0] == sauve.nuance) { RY.nuance = n[0]; } });
  }
  CINSTR.forEach(function (I) { var b = bouton(I[1], "", function () { MUS.instr = I[0]; if (sonPret()) { chargerInstrument(instrumentVrai(I[0], 72) || "piano"); jouerNote(MUS.sortie, I[0], 67, MUS.ac.currentTime + 0.02, 0.6, 0.7); } majRythme(); }); b.setAttribute("data-i", I[0]); el("instrRythme").appendChild(b); });
  VALEURS.forEach(function (V) { var b = bouton("", "", function () { RY.valeur = V[0]; majRythme(); aideRythme(); }); b.setAttribute("data-v", V[0]); b.setAttribute("aria-label", V[1]); b.appendChild(iconeValeur(V)); el("listeValeurs").appendChild(b); });
  ALTERATIONS.forEach(function (A) {
    var b = bouton("", "", function () { RY.alter = A[0]; majRythme(); }), c, x; b.setAttribute("data-a", A[0]);
    if (A[0] != 0) { c = document.createElement("canvas"); c.width = 30; c.height = 44; x = c.getContext("2d"); x.strokeStyle = ENCRE; x.translate(41, 24); dessinerAlteration(x, 0, 0, A[0]); b.appendChild(c); }
    b.appendChild(document.createTextNode(A[1])); el("alterations").appendChild(b);
  });
  NUANCES.forEach(function (N) {
    var b = bouton("", "", function () { RY.nuance = N[0]; majRythme(); sauverRythme(); aideRythme(N[2]); }), c, x; b.setAttribute("data-n", N[0]); b.setAttribute("aria-label", N[2]);
    if (N[1]) { b.textContent = N[1]; b.className = "lettre"; }
    else { c = document.createElement("canvas"); c.width = 56; c.height = 30; x = c.getContext("2d"); x.strokeStyle = ENCRE; x.lineWidth = 3; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); if (N[0] == "cresc") { x.moveTo(50, 5); x.lineTo(6, 15); x.lineTo(50, 25); } else { x.moveTo(6, 5); x.lineTo(50, 15); x.lineTo(6, 25); } x.stroke(); b.appendChild(c); }
    el("nuances").appendChild(b);
  });
  chaque("#chiffrages button", function (b) { b.addEventListener("click", function () {
    var t = parseInt(b.getAttribute("data-c"), 10);
    if (t == RY.temps) { return; }
    if (RY.notes.length && voulu != t) { voulu = t; clearTimeout(minCh); minCh = setTimeout(function () { voulu = 0; }, 4000); aideRythme("Changer de mesure efface ta partition. Touche encore «" + NB + t + "/4" + NB + "» pour confirmer."); return; }
    voulu = 0; arreterMusique(); RY.temps = t; RY.notes = []; majRythme(); sauverRythme(); aideRythme("Mesure à " + t + "/4" + NB + ": chaque mesure contient " + t + " temps, et la noire vaut 1 temps.");
  }); });
  el("cTempoR").addEventListener("input", function () { MUS.tempo = parseInt(el("cTempoR").value, 10); majTempo(); });
  el("bJouerR").addEventListener("click", function () { if (MUS.lecture && MUS.lecture.type == "rythme") { arreterMusique(); } else { jouerRythme(); } });
  el("bRetirer").addEventListener("click", function () { arreterMusique(); RY.notes.pop(); majRythme(); sauverRythme(); aideRythme(); });
  el("bViderR").addEventListener("click", function () { var b = el("bViderR"); function repos() { b.setAttribute("data-sur", "0"); b.textContent = "Tout enlever"; } if (b.getAttribute("data-sur") == "1") { clearTimeout(minV); repos(); arreterMusique(); RY.notes = []; majRythme(); sauverRythme(); aideRythme(); } else { b.setAttribute("data-sur", "1"); b.textContent = "Oui, tout enlever"; minV = setTimeout(repos, 3500); } });
  el("rTexte").value = RY.texte; el("rTexte").addEventListener("input", function () { RY.texte = el("rTexte").value; dessinerPortee(); sauverRythme(); });
  el("bComptine").addEventListener("click", function () { RY.comptine = piger(COMPTINES, RY.comptine); RY.texte = COMPTINES[RY.comptine]; el("rTexte").value = RY.texte; dessinerPortee(); sauverRythme(); aideRythme("Chaque note porte une syllabe. Le tiret sépare les syllabes d'un mot."); });
  el("bCouleurs").addEventListener("click", function () { COULEURS = !COULEURS; presse(el("bCouleurs"), COULEURS); dessinerPortee(); });
  el("bVersTubes").addEventListener("click", function () { ouvrirSalle("tubes"); el("tActs").querySelector("button").click(); choisirPiece("perso"); }); el("bVersKara").addEventListener("click", function () { ouvrirSalle("karaoke"); choisirKara("perso"); });
  majTempo();
  /* petits musiciens */
  try { sauve = JSON.parse(lire("tintamarre.petits")); } catch (e3) { sauve = null; }
  if (sauve && (sauve.niveau == 2 || sauve.niveau == 3)) { PM.niveau = sauve.niveau; PM.tempo = "moyen"; }
  PACTS.forEach(function (A) { var b = bouton(A[1], "", function () { arreterMusique(); PM.act = A[0]; majPetits(); }); b.setAttribute("data-a", A[0]); el("pHaut").appendChild(b); });
  chaque("#niveaux button", function (b) { b.addEventListener("click", function () { petitsNiveau(parseInt(b.getAttribute("data-n"), 10)); }); });
})();
function petitsNiveau(n) { if (n == PM.niveau) { return; } arreterMusique(); PM.niveau = n; PM.melodie = []; PM.q = null; PM.etoiles = 0; if (n == 1) { if (PM.tempo == "moyen") { PM.tempo = "lent"; } if (["violon", "guitare", "piano"].indexOf(PM.instr) >= 0) { PM.instr = "tambour"; } } sauverPetits(); majPetits(); }

/* ---------- salle : leçons reliées au programme-cadre Éducation artistique (2009), domaine D, Musique ---------- */
var PROG = {
  1: { "D1.2": "composer des formules rythmiques simples en utilisant des notations personnelles.", "D1.3": "exécuter des formules rythmiques simples en marquant la pulsation (battements) avec son corps, un objet ou un instrument à percussion et en suivant les techniques d'interprétation.", "D1.4": "interpréter, en appliquant les techniques vocales, une variété de chansons simples à l'unisson provenant de différentes époques et cultures.", "D3.1": "reconnaître la hauteur (sons aigus, graves), la durée (sons courts, longs, silence), la pulsation (battements réguliers, irréguliers, tempo rapide, lent) et l'intensité (sons doux, forts) des sons produits dans son environnement et dans des œuvres musicales." },
  2: { "D1.2": "composer des formules mélodiques – trois ou quatre sons – pour accompagner une chanson ou une danse, et rythmiques simples en utilisant des notations personnelles.", "D1.3": "interpréter des formules rythmiques simples en marquant la pulsation (battements) avec son corps, un objet ou un instrument à percussion ou à cordes et en suivant des techniques d'interprétation.", "D1.4": "interpréter, en appliquant les techniques vocales, une variété de chansons simples à l'unisson provenant de différentes époques et cultures.", "D3.1": "décrire la hauteur, la durée et l'intensité dans des œuvres musicales provenant de différentes époques et cultures.", "D3.2": "reconnaître le timbre de différents instruments de la famille des cordes." },
  3: { "D1.3": "interpréter des formules mélodiques et rythmiques simples pour accompagner des chansons en utilisant plusieurs instruments à percussion et à cordes, et en suivant les techniques d'interprétation.", "D1.4": "interpréter, en appliquant les techniques vocales, une variété de chansons à l'unisson et en canon à deux voix (chanson traditionnelle, chanson mimée, chanson folklorique) provenant de différentes époques et cultures.", "D3.1": "identifier les notes de la gamme (do, ré, mi, fa, sol, la, si) en clé de sol.", "D3.2": "distinguer le timbre de plusieurs voix humaines dans les chants à l'unisson et les canons à deux voix.", "D3.3": "décrire la forme musicale de plusieurs chansons traditionnelles en relevant la répétition et le contraste." },
  4: { "D1.2": "composer des accompagnements simples à quatre temps (mesures binaires 2/4, 4/4) en utilisant une notation traditionnelle sur une portée avec clé de sol.", "D1.3": "interpréter des accompagnements simples en utilisant une variété d'instruments ou sa voix et en suivant les techniques d'interprétation de la voix et des instruments.", "D1.4": "interpréter plusieurs chansons folkloriques et populaires de différentes époques et cultures à l'unisson et en canon à plusieurs voix en démontrant une assurance et un contrôle des techniques vocales.", "D3.1": "identifier le nom, la figure et la valeur des notes et des silences sur une portée avec clé de sol.", "D3.2": "reconnaître le timbre des instruments à vent de la famille des bois, avec et sans anche, et de la famille des cuivres dans plusieurs œuvres musicales.", "D3.4": "interpréter divers indices socioculturels, y compris des référents culturels de la francophonie relevés dans les œuvres étudiées." },
  5: { "D1.2": "créer des compositions musicales (mesures binaires 2/4, 4/4 et ternaire 3/4) en utilisant une notation traditionnelle et en tenant compte des éléments clés et des principes esthétiques pour accompagner un texte écrit.", "D1.3": "interpréter des compositions musicales en utilisant une variété d'instruments ou sa voix et en suivant les techniques d'interprétation.", "D1.4": "interpréter une variété de chansons folkloriques et populaires de différentes époques et cultures, à l'unisson et en canon à plusieurs voix, en démontrant une assurance et un contrôle des techniques vocales.", "D3.1": "identifier différents symboles et figures du langage musical traditionnel à la lecture d'une partition." },
  6: { "D1.2": "créer, pour un public ciblé, des compositions musicales (mesures binaires 2/4, 4/4 et ternaire 3/4) sur divers thèmes en utilisant une notation traditionnelle et en tenant compte des fondements à l'étude.", "D1.3": "interpréter des compositions musicales avec des effets spéciaux en utilisant une variété d'instruments ou sa propre voix et en suivant les techniques d'interprétation.", "D2.2": "analyser, à l'aide des fondements à l'étude, les effets spéciaux de plusieurs trames sonores.", "D2.3": "exprimer de différentes façons son appréciation d'œuvres musicales – les siennes, celles de ses pairs et celles de musiciennes et musiciens célèbres –, tout en soulignant les points forts et les aspects à améliorer.", "D3.1": "identifier l'ensemble des symboles du langage musical traditionnel à la lecture d'une partition en do majeur." }
};
/* attentes du domaine D : rubrique, puis texte officiel. D1 change en 6e année, D3 change à partir de la 4e. */
var RUBRIQUES = { D1: "Production et expression", D2: "Analyse et appréciation", D3: "Connaissance et compréhension" };
function attente(an, a) {
  if (a == "D1") { return "produire, en chantant et en jouant, des " + (an == 6 ? "compositions" : "œuvres") + " musicales en appliquant les fondements à l'étude et en suivant le processus de création artistique."; }
  if (a == "D2") { return "communiquer son analyse et son appréciation de diverses œuvres musicales en utilisant les termes justes et le processus d'analyse critique."; }
  return (an < 4 ? "reconnaître" : "expliquer") + " la dimension sociale et culturelle de la musique ainsi que les fondements à l'étude dans diverses œuvres musicales d'hier et d'aujourd'hui, provenant d'ici et d'ailleurs.";
}
/* id, année, titre, durée, codes, réglage, matériel, amorce, modelage, étapes de l'élève, critères, objectivation, soutien, défi */
var LECONS = [
  ["1a", 1, "Aigu ou grave, court ou long", 30, ["D3.1"], { s: "petits", niv: 1, act: "sons" }, "Aucun", "Fermez les yeux une minute. Quels sons entend-on dans l'école? Lesquels sont courts? Lesquels durent?", "Fais entendre un son aigu, puis un son grave. Dis à voix haute ce que tu écoutes" + NB + ": «" + NB + "Je le compare à un oiseau ou à un ours.»",
    ["Touche les boutons et écoute chaque son.", "Montre avec ta main" + NB + ": en haut pour un son aigu, en bas pour un son grave.", "Touche «" + NB + "Écoute et trouve" + NB + "». Écoute avant de choisir.", "Essaie d'allumer cinq étoiles."], ["J'écoute le son au complet avant de répondre.", "J'utilise les mots aigu, grave, court, long.", "Je fais un geste qui correspond au son."], "Quel son était le plus difficile à reconnaître? Qu'est-ce qui t'a aidé?", "Garde seulement la rangée Hauteur et deux sons à comparer.", "L'élève produit un son avec un objet de la classe et ses camarades le décrivent avec deux mots."],
  ["1b", 1, "Ma première formule rythmique", 40, ["D1.2", "D1.3"], { s: "petits", niv: 1, act: "rythme" }, "Bâtons rythmiques ou crayons", "Marchons sur le battement du tambour. Que se passe-t-il quand il s'arrête?", "Place un point, un trait et un cercle. Dis" + NB + ": «" + NB + "Un point, je frappe. Un trait, je laisse durer. Un cercle, je me tais.»",
    ["Compose une formule avec des sons courts, un son long et un silence.", "Écoute ta formule et frappe-la avec l'application.", "Apprends-la à un camarade, sans l'écran.", "Dessine ta formule sur une feuille avec tes propres signes."], ["Ma formule a au moins un silence.", "Je garde la pulsation du début à la fin.", "Un camarade peut lire mes signes et jouer ma formule."], "Comment as-tu montré qu'un son était long?", "Formule de quatre battements, avec deux signes seulement.", "Deux élèves enchaînent leurs formules sans s'arrêter."],
  ["1c", 1, "Trois tubes, une chanson", 40, ["D1.3", "D1.4"], { s: "tubes", act: "piece", id: "pains", vue: "tombe", ecoute: true }, "Tubes do, ré et mi. Sans tubes" + NB + ": l'écran ou les mains", "Voici trois tubes de longueurs différentes. Lequel aura le son le plus grave? On vérifie.", "Joue le tube do chaque fois que la note rouge touche la ligne, en disant la couleur juste avant.",
    ["Écoute la chanson des petits pains.", "Chante-la en montrant les couleurs.", "Reçois ton tube. Frappe-le seulement à ton tour.", "Change de tube avec un camarade et recommence."], ["J'attends que ma note touche la ligne.", "Je frappe doucement pour entendre les autres.", "Je chante avec le groupe."], "Qu'est-ce qui nous a aidés à jouer ensemble?", "Un adulte pointe la couleur un temps d'avance. Vitesse à 60" + NB + "%.", "Jouer sans regarder l'écran, en chantant dans sa tête."],
  ["1d", 1, "Mon corps est un tambour", 30, ["D1.3", "D3.1"], { s: "camera", act: "corps" }, "Un espace dégagé devant la caméra", "Quels sons peut-on faire sans instrument, juste avec le corps?", "Devant la caméra, frappe dans tes mains, puis tape du pied. Montre un geste clair, puis un repos.",
    ["Essaie les quatre gestes, un à la fois.", "La classe suit l'ostinato sur place, au tempo.", "Invente quatre gestes et montre-les au groupe.", "Refais-les lentement, puis plus vite."], ["Je fais un geste par battement.", "Mes battements sont réguliers.", "Je m'arrête quand la musique s'arrête."], "Est-ce plus facile de rester ensemble quand le tempo est lent ou rapide?", "Deux gestes seulement" + NB + ": mains et pieds.", "Une moitié du groupe garde la pulsation, l'autre fait l'ostinato."],
  ["2a", 2, "L'escalier des sons", 40, ["D1.3", "D3.1"], { s: "tubes", act: "piece", id: "escalier", vue: "papier", ecoute: true }, "Les huit tubes", "Montre avec tes mains un escalier. Où est le son grave? Où est le son aigu?", "Fais sonner do, puis do aigu. Compare la longueur des deux tubes et la hauteur des deux sons.",
    ["Écoute la pièce et lève-toi quand les sons montent.", "Placez-vous en ligne, du plus long tube au plus court.", "Jouez l'escalier" + NB + ": chacun sa note.", "Essayez de le descendre sans l'écran."], ["Je dis si la mélodie monte, descend ou reste.", "Je joue au bon moment dans la ligne.", "Je relie la longueur du tube à la hauteur du son."], "Pourquoi le tube court donne-t-il un son plus aigu?", "Travailler une phrase en boucle, à 60" + NB + "%.", "Mélanger les élèves et retrouver l'ordre seulement à l'oreille."],
  ["2b", 2, "Quatre sons pour accompagner", 40, ["D1.2"], { s: "petits", niv: 2, act: "melodie" }, "Feuille et crayons de couleur", "Chantons une chanson connue. Que pourrait-on jouer en dessous, toujours pareil?", "Compose quatre sons en gardant le premier et le dernier pareils. Explique que la répétition aide à retenir.",
    ["Frappe les lames et écoute chaque son.", "Compose une formule de trois ou quatre sons.", "Rejoue-la trois fois de suite, sans arrêt.", "Dessine-la avec tes propres signes, puis joue-la pendant que la classe chante."], ["Ma formule a trois ou quatre sons.", "Je peux la rejouer pareille.", "Mes signes montrent les sons aigus et graves."], "Qu'est-ce qui rend une formule facile à retenir?", "Partir de deux sons, puis en ajouter un.", "Composer une deuxième formule pour le refrain."],
  ["2c", 2, "Frottées, pincées, frappées", 40, ["D3.2"], { s: "instruments", act: "deviner", niv: "cordes" }, "Élastiques et boîte vide, si possible", "Un élastique tendu sur une boîte" + NB + ": comment changer son son?", "Fais écouter le violon, puis la guitare. Dis" + NB + ": «" + NB + "Le son du violon dure tant que l'archet frotte. Celui de la guitare s'éteint.»",
    ["Écoute l'instrument mystère.", "Mime le geste" + NB + ": frotter, pincer ou frapper.", "Choisis l'instrument et dis pourquoi.", "Lis comment le son est produit."], ["J'écoute comment le son commence et comment il finit.", "Je nomme au moins trois instruments à cordes.", "J'explique mon choix avec les mots frotter, pincer ou frapper."], "Quels deux instruments se ressemblent le plus? Pourquoi?", "Comparer seulement le violon et la guitare dans «" + NB + "Explorer" + NB + "».", "Classer les six instruments du plus grave au plus aigu."],
  ["2d", 2, "Au clair de la lune", 40, ["D1.4", "D3.1"], { s: "karaoke", id: "clair" }, "Aucun", "Cette chanson a plus de deux cents ans. Qui l'a déjà entendue chez soi?", "Chante la première phrase en suivant les notes du doigt. Montre les sons longs" + NB + ": «" + NB + "lu-ne" + NB + "», «" + NB + "rot" + NB + "».",
    ["Écoute la chanson et suis les notes du regard.", "Dis les paroles, puis chante-les doucement.", "Chante la phrase 3" + NB + ": qu'est-ce qui change?", "Chante au complet, sans la mélodie."], ["Je respire avant chaque phrase.", "Je tiens les sons longs jusqu'au bout.", "J'écoute la voix des autres."], "Quelles phrases sont pareilles? Laquelle est différente?", "Une phrase en boucle, plus lente.", "Chanter en variant l'intensité" + NB + ": doux au début, plus fort à la phrase 3."],
  ["3a", 3, "Lire de do à si", 45, ["D3.1"], { s: "petits", niv: 3, act: "melodie" }, "Portée au tableau ou au plancher", "Sur la portée, la note qui monte d'un cran s'appelle comment?", "Joue sol et place-le sur la deuxième ligne, là où la clé s'enroule. Pars de sol pour trouver la et fa.",
    ["Frappe une lame et regarde où se place la note.", "Compose une mélodie de huit notes.", "Lis-la à voix haute avec le nom des notes.", "Cache les noms avec ta main et relis-la."], ["Je nomme les sept notes de la gamme.", "Je pars d'une note connue pour trouver les autres.", "Je lis ma mélodie sans arrêt."], "Quelle note te sert de repère? Pourquoi celle-là?", "Garder trois notes" + NB + ": mi, sol, si.", "Écrire une devinette mélodique pour un camarade."],
  ["3b", 3, "Frère Jacques à deux voix", 45, ["D1.4", "D3.2"], { s: "karaoke", id: "jacques", canon: 2 }, "Aucun", "Que se passe-t-il si une moitié de la classe commence plus tard?", "Chante avec l'application pendant que la classe commence après toi. Montre que tu continues sans changer de vitesse.",
    ["Chantez d'abord tous ensemble, à l'unisson.", "Formez deux groupes. Chaque groupe suit sa ligne.", "Écoutez l'autre groupe sans cesser de chanter.", "Échangez les groupes."], ["Je garde ma partie même quand l'autre groupe chante.", "Je commence au bon moment.", "Je distingue les deux voix quand j'écoute."], "Qu'est-ce qui est pareil et différent entre l'unisson et le canon?", "Un élève solide guide chaque groupe, avec la mélodie jouée.", "Chanter le canon sans la mélodie."],
  ["3c", 3, "Pareil ou différent", 45, ["D1.3", "D3.3"], { s: "tubes", act: "piece", id: "avignon", vue: "papier", ecoute: true }, "Les huit tubes, papier de couleur", "Regarde les quatre lignes de la partition colorée. Vois-tu des jumelles?", "Compare la ligne 1 et la ligne 3, couleur par couleur. Puis compare la ligne 2 et la ligne 4.",
    ["Écoute et suis la flèche sur la partition.", "Trouve les lignes identiques et celles qui changent.", "Donne une lettre à chaque ligne" + NB + ": A, B, A, B'.", "Jouez la chanson" + NB + ": un groupe joue A, l'autre joue B."], ["Je repère ce qui se répète.", "Je décris ce qui change à la fin.", "Je joue ma partie à mon tour."], "Pourquoi les chansons traditionnelles se répètent-elles autant?", "Surligner seulement la première mesure de chaque ligne.", "Trouver la forme d'«" + NB + "Au clair de la lune" + NB + "»."],
  ["3d", 3, "Les tubes dans l'air", 40, ["D1.3"], { s: "camera", act: "suis", chanson: "jacques" }, "Caméra, espace dégagé", "Et si on jouait d'un instrument que personne ne peut toucher?", "Devant la caméra, garde les bras bas, puis lève une seule main vers le tube qui s'allume.",
    ["Essaie d'abord les tubes librement.", "Choisis la chanson et touche le tube allumé.", "Pendant ce temps, la classe chante avec toi.", "Passe le relais au changement de phrase."], ["Mes gestes sont précis et reviennent au repos.", "Je suis la chanson dans l'ordre.", "La classe chante au rythme du musicien."], "Qu'est-ce qui était le plus exigeant" + NB + ": viser ou garder le rythme?", "Deux élèves côte à côte" + NB + ": un pour les tubes graves, un pour les aigus.", "Jouer la phrase 3 sans s'arrêter."],
  ["4a", 4, "Combien ça dure", 45, ["D3.1"], { s: "rythme", act: "lire", niv: "b" }, "Tableaux blancs", "Combien de façons a-t-on de remplir quatre temps?", "Lis une ligne à voix haute avec les syllabes, puis additionne les valeurs de la première mesure.",
    ["Lis le rythme avec les syllabes.", "Frappe-le avec l'application.", "Nomme chaque figure et sa valeur.", "Écris ta propre mesure de quatre temps et fais-la lire."], ["Je nomme la noire, la croche, la blanche et le soupir.", "Le total de ma mesure est exact.", "Je ne frappe pas sur les silences."], "Pourquoi un silence compte-t-il dans la mesure?", "Garder les syllabes affichées et ralentir le tempo.", "Cacher les syllabes et passer en 2/4."],
  ["4b", 4, "Un accompagnement à quatre temps", 60, ["D1.2", "D3.1"], { s: "composer", temps: 4 }, "Papier à portées", "Écoutons «" + NB + "Alouette" + NB + "» sans accompagnement, puis avec. Qu'est-ce qui change?", "Écris do et sol en blanches sur deux mesures. Vérifie le total de chaque mesure à voix haute.",
    ["Choisis la mesure 4/4.", "Écris deux mesures avec des noires et des blanches.", "Écoute et corrige ce qui ne te plaît pas.", "Répète tes deux mesures pour en faire quatre, puis envoie ta pièce vers les tubes."], ["Chaque mesure contient quatre temps.", "Mes notes sont bien placées sur la portée.", "Mon accompagnement se répète."], "Pourquoi un accompagnement a-t-il souvent peu de notes?", "Fournir la première mesure.", "Ajouter une nuance et expliquer son effet."],
  ["4c", 4, "Avec ou sans anche", 45, ["D3.2"], { s: "instruments", act: "deviner", niv: "vents" }, "Pailles et ciseaux, si possible", "Aplatis le bout d'une paille, coupe-le en pointe et souffle. Qu'est-ce qui vibre?", "Fais écouter la flûte, la clarinette et la trompette. Dis ce qui vibre" + NB + ": l'air, l'anche, les lèvres.",
    ["Explore les bois, puis les cuivres.", "Lis ce qui vibre dans chaque instrument.", "Joue à deviner et justifie ton choix.", "Classe-les" + NB + ": sans anche, avec anche, cuivres."], ["J'explique ce qui vibre.", "Je distingue un bois d'un cuivre à l'oreille.", "Je sais pourquoi le saxophone est un bois."], "Pourquoi la matière de l'instrument ne suffit-elle pas pour le classer?", "Comparer deux instruments très différents" + NB + ": flûte et tuba.", "Repérer ces timbres dans une œuvre écoutée en classe."],
  ["4d", 4, "Alouette, voix et tubes", 60, ["D1.3", "D1.4", "D3.4"], { s: "tubes", act: "piece", id: "alouette", partie: "accords", vue: "tombe", ecoute: true }, "Les huit tubes", "D'où vient cette chanson? Qui la chante encore, et dans quelles occasions?", "Montre comment trois tubes forment un accord" + NB + ": do, mi, sol. Compte «" + NB + "un, deux" + NB + "» entre chaque frappe.",
    ["Écoute l'accompagnement seul.", "Formez les trios" + NB + ": un par accord.", "Jouez les accords pendant que l'autre moitié chante.", "Échangez les rôles."], ["Mon trio frappe exactement en même temps.", "Les tubes ne couvrent pas les voix.", "Je chante avec assurance."], "Que nous apprend cette chanson sur la vie d'autrefois au Canada français?", "Un seul accord, tenu par tout le groupe.", "Jouer mélodie et accords en même temps."],
  ["5a", 5, "Dictée rythmique à trois temps", 45, ["D3.1"], { s: "rythme", act: "dictee", niv: "c", temps: 3 }, "Tableaux blancs", "Écoute" + NB + ": est-ce qu'on marche ou est-ce qu'on valse?", "Écoute une dictée. Pense à voix haute" + NB + ": «" + NB + "Le premier temps a un seul son, le deuxième en a deux.»",
    ["Écoute le rythme deux fois en frappant la pulsation.", "Compare les trois lignes, temps par temps.", "Choisis et justifie avec le nom des figures.", "Écris un rythme à trois temps pour un camarade."], ["Je compte trois temps par mesure.", "Je nomme la blanche pointée et la noire pointée.", "Ma justification parle d'un temps précis."], "Quelle stratégie t'aide" + NB + ": compter, dire les syllabes ou visualiser?", "Garder les syllabes et réécouter une mesure à la fois.", "Cacher les syllabes et écrire avant de voir les choix."],
  ["5b", 5, "Mettre un texte en musique", 60, ["D1.2"], { s: "composer", temps: 3 }, "Texte court écrit par l'élève", "Dis ton prénom. Combien de syllabes? Laquelle est la plus longue?", "Découpe une phrase en syllabes. Place une blanche sur la syllabe importante et explique ton choix.",
    ["Écris une phrase et sépare ses syllabes par des tirets.", "Choisis 3/4 ou 4/4.", "Donne une note à chaque syllabe.", "Écoute, ajuste une nuance, puis envoie ta pièce au karaoké."], ["Chaque syllabe a sa note.", "Mes mesures sont complètes.", "Ma musique va avec l'idée du texte."], "Quel choix musical fait le mieux ressortir ton texte?", "Partir d'une comptine proposée et de noires seulement.", "Créer un contraste entre les deux phrases."],
  ["5c", 5, "Quatre accords en équipe", 60, ["D1.3"], { s: "tubes", act: "piece", id: "accords", partie: "deux", vue: "tombe", ecoute: true }, "Deux ensembles de tubes, si possible", "Beaucoup de chansons populaires n'utilisent que quatre accords. Écoutons-les.", "Joue l'accord de do avec deux élèves. Fais remarquer la différence entre ensemble et presque ensemble.",
    ["Écoute la pièce et repère les accords.", "Répartissez mélodie et accords.", "Travaillez une phrase en boucle, lentement.", "Jouez la pièce au tempo, sans le modèle."], ["Je joue au bon moment, sans me presser.", "J'ajuste ma force à celle du groupe.", "Je suis la pièce jusqu'au bout, même après une erreur."], "Quelle décision d'équipe a le plus amélioré l'ensemble?", "Un tube par élève et vitesse à 60" + NB + "%.", "Diriger le groupe sans l'écran."],
  ["5d", 5, "Un canon à plusieurs voix", 45, ["D1.4"], { s: "karaoke", id: "jacques", canon: 3 }, "Aucun", "Que faut-il pour qu'un canon reste solide?", "Chante ta partie en marquant la pulsation du pied. Montre comment tu te replaces si tu te perds.",
    ["Échauffez la voix" + NB + ": soupirs, puis sons tenus.", "Chantez à l'unisson, puis en canon à deux.", "Passez à trois groupes.", "Chantez-le sans la mélodie."], ["Je garde ma partie avec assurance.", "Je chante juste et sans forcer.", "Je respire aux bons endroits."], "À quel moment le canon risque-t-il de se défaire?", "Rester à deux voix.", "Quatre groupes, puis une version chuchotée."],
  ["6a", 6, "Lire une partition en do majeur", 45, ["D3.1"], { s: "composer", temps: 4 }, "Extrait de partition", "Quels signes reconnais-tu sur cette partition? Lesquels sont nouveaux?", "Décris une mesure au complet" + NB + ": clé, chiffrage, figures, altération, nuance.",
    ["Écris quatre mesures avec au moins quatre figures différentes.", "Ajoute un silence, une altération et une nuance.", "Échange ta partition avec un camarade.", "Lis la sienne à voix haute, puis vérifie en l'écoutant."], ["J'identifie la clé, le chiffrage et la barre de mesure.", "Je nomme chaque figure et sa valeur.", "J'explique l'effet de la nuance choisie."], "Quel symbole change le plus la façon de jouer?", "Fournir une liste de symboles à cocher.", "Transcrire à l'oreille une mélodie de quatre notes."],
  ["6b", 6, "Un ostinato pour une scène", 60, ["D1.3", "D2.2"], { s: "rythme", act: "boite", temps: 4 }, "Court texte ou extrait d'album", "Une poursuite, une forêt la nuit, une fête" + NB + ": quels sons choisirais-tu?", "Construis une boucle de deux instruments, puis change le tempo. Décris l'effet sur l'atmosphère.",
    ["Choisis une scène et une émotion.", "Construis une boucle avec deux ou trois instruments.", "Ajoute un effet" + NB + ": silence, tempo ou timbre.", "Fais jouer ta boucle pendant qu'un camarade lit la scène."], ["Ma boucle est régulière et se répète bien.", "Mon effet sert l'émotion choisie.", "J'explique mes choix avec les mots tempo, timbre et intensité."], "Quel effet as-tu enlevé, et pourquoi?", "Partir d'un modèle et changer un seul élément.", "Préparer deux boucles contrastées pour deux moments de la scène."],
  ["6c", 6, "Doubles croches et triolets", 45, ["D3.1"], { s: "rythme", act: "lire", niv: "d" }, "Aucun", "Dis «" + NB + "ti-ri-ti-ri" + NB + "», puis «" + NB + "tri-o-let" + NB + "» sur le même battement. Que sens-tu?", "Garde la pulsation du pied et alterne les deux figures. Montre que le temps ne change pas.",
    ["Marche la pulsation et dis les syllabes.", "Frappe le rythme lentement.", "Augmente le tempo de quelques battements.", "Cache les syllabes et recommence."], ["Je garde une pulsation stable.", "Je distingue les doubles croches et le triolet.", "J'explique combien de sons entrent dans un temps."], "Qu'est-ce qui est pareil et différent entre les deux figures?", "Tempo à 56 et une seule mesure.", "Composer une ligne qui contient les deux figures."],
  ["6d", 6, "L'Hymne à la joie", 60, ["D1.3", "D2.3"], { s: "tubes", act: "piece", id: "joie", vue: "tombe", ecoute: true }, "Les huit tubes", "Beethoven a composé cette œuvre alors qu'il n'entendait presque plus. Qu'est-ce que ça change à ton écoute?", "Joue la première phrase deux fois, sans nuance puis avec un crescendo. Demande ce que l'on préfère.",
    ["Écoute la pièce et repère les phrases qui reviennent.", "Répartissez les tubes et travaillez phrase par phrase.", "Décidez ensemble de deux nuances.", "Jouez pour un public, puis notez un point fort et un point à améliorer."], ["Je joue en place avec le groupe.", "Nos nuances s'entendent.", "Mon commentaire est précis et respectueux."], "Quel conseil donnerais-tu à un groupe qui commence cette pièce?", "Phrase 1 seulement, en boucle.", "Un élève dirige les nuances devant la caméra, avec «" + NB + "Le chant des mains" + NB + "»."]
];
var LC = { an: 5, id: "", etape: 0, active: null };
function leconDe(id) { return LECONS.filter(function (l) { return l[0] == id; })[0]; }
function nomAn(n) { return n == 1 ? "1re année" : n + "e année"; }
function appliquer(r) {
  ouvrirSalle(r.s);
  if (r.s == "tubes") { TB.act = r.act; TB.vue = r.vue || "tombe"; TB.partie = r.partie || "melodie"; TB.ecoute = r.ecoute !== false; TB.vitesse = 1; choisirPiece(r.id); TB.partie = r.partie || "melodie"; majTubes(); }
  if (r.s == "karaoke") { KA.canon = r.canon || 1; KA.vitesse = 1; KA.ton = 0; choisirKara(r.id); }
  if (r.s == "camera") { if (r.chanson) { CM.chanson = r.chanson; el("cChanson").value = r.chanson; } CM.moteur = "un"; choisirCam(r.act); }
  if (r.s == "petits") { PM.act = r.act; if (PM.niveau != r.niv) { petitsNiveau(r.niv); } else { majPetits(); } }
  if (r.s == "rythme") { if (r.temps) { RT.temps = r.temps; } if (r.niv) { RT.niv = r.niv; if (RNIV[r.niv].temps.indexOf(RT.temps) < 0) { RT.temps = RNIV[r.niv].temps[0]; } RT.motif = nouveauMotif(); } ouvrirRythme(r.act); }
  if (r.s == "instruments") { if (r.niv) { IT.niv = r.niv; } ouvrirIns(r.act); }
  if (r.s == "composer") { if (!RY.notes.length) { RY.temps = r.temps; } majRythme(); }
}
function lancerLecon(id) { var l = leconDe(id); if (!l) { return; } LC.active = l; LC.etape = 0; appliquer(l[5]); majTache(); }
function majTache() {
  var l = LC.active, z = el("tache"); z.hidden = !l || salle == "lecons" || !salle; if (!l) { return; }
  el("tacheTxt").textContent = l[9][LC.etape]; el("tacheNo").textContent = "Étape " + (LC.etape + 1) + " de " + l[9].length; el("tacheAvant").disabled = LC.etape == 0; el("tacheSuite").textContent = LC.etape == l[9].length - 1 ? "Terminer" : "Suivante";
}
function majLecons() {
  var z = el("lListe"), l = leconDe(LC.id), f = el("lFiche");
  chaque("#lAns button", function (b) { presse(b, b.getAttribute("data-n") == String(LC.an)); }); z.innerHTML = "";
  LECONS.filter(function (x) { return x[1] == LC.an; }).forEach(function (x) { var b = bouton("", "lecon", function () { LC.id = x[0]; majLecons(); el("lFiche").scrollTop = 0; }); b.appendChild(creer("b", "", x[2])); b.appendChild(creer("span", "", x[4].join(", ") + ", " + x[3] + " min")); presse(b, x[0] == LC.id); z.appendChild(b); });
  f.innerHTML = "";
  if (!l) { return; }
  function bloc(t, c) { var s = creer("section"); s.appendChild(creer("h3", "", t)); if (typeof c == "string") { s.appendChild(creer("p", "", c)); } else { s.appendChild(c); } f.appendChild(s); return s; }
  function liste(tag, a) { var u = creer(tag); a.forEach(function (t) { u.appendChild(creer("li", "", t)); }); return u; }
  (function () {
    var t = creer("div", "ficheTete"), a = creer("div", "ficheActions"), lien = location.href.split("#")[0] + "#lecon=" + l[0], d = creer("div", "prog"), vue = "", dl;
    t.appendChild(creer("h2", "", l[2])); t.appendChild(creer("p", "", nomAn(l[1]) + ", " + l[3] + " minutes. Matériel" + NB + ": " + l[6].charAt(0).toLowerCase() + l[6].substr(1) + ".")); f.appendChild(t);
    a.appendChild(bouton("Ouvrir la leçon", "principal", function () { lancerLecon(l[0]); }));
    a.appendChild(bouton("Copier le lien pour les élèves", "", function () { function rate() { window.prompt("Copie ce lien" + NB + ":", lien); } if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(lien).then(function () { dire("Lien copié. Il ouvre directement la leçon et ses étapes."); }).catch(rate); } else { rate(); } }));
    a.appendChild(bouton("Imprimer la fiche", "", function () { window.print(); })); f.appendChild(a);
    d.appendChild(creer("p", "", "À la fin de la " + nomAn(l[1]) + ", l'élève doit pouvoir" + NB + ":"));
    l[4].forEach(function (c) {
      var a = c.split(".")[0], dd;
      if (a != vue) { vue = a; dl = creer("dl"); d.appendChild(dl); dl.appendChild(creer("dt", "att", "Attente " + a)); dd = creer("dd", "att", attente(l[1], a)); dd.insertBefore(creer("b", "", RUBRIQUES[a]), dd.firstChild); dl.appendChild(dd); }
      dl.appendChild(creer("dt", "", "Contenu " + c)); dl.appendChild(creer("dd", "", PROG[l[1]][c]));
    });
    bloc("Attentes et contenus d'apprentissage", d);
    bloc("Amorce", l[7]); bloc("Je modélise", l[8]); bloc("Les élèves pratiquent", liste("ol", l[9])); bloc("Critères de réussite", liste("ul", l[10])); bloc("Objectivation", l[11]); bloc("Soutien", l[12]); bloc("Défi", l[13]);
    f.appendChild(creer("p", "ref", "Le curriculum de l'Ontario de la 1re à la 8e année, Éducation artistique (2009), domaine D, Musique."));
  })();
}
(function () {
  var n; for (n = 1; n <= 6; n++) { (function (a) { var b = bouton(nomAn(a), "", function () { LC.an = a; LC.id = a + "a"; ecrire("tintamarre.annee", String(a)); majLecons(); }); b.setAttribute("data-n", a); el("lAns").appendChild(b); })(n); }
  n = parseInt(lire("tintamarre.annee"), 10); if (n >= 1 && n <= 6) { LC.an = n; } LC.id = LC.an + "a";
  el("tacheAvant").addEventListener("click", function () { LC.etape = Math.max(0, LC.etape - 1); majTache(); });
  el("tacheSuite").addEventListener("click", function () { if (LC.etape < LC.active[9].length - 1) { LC.etape++; majTache(); } else { dire("Leçon terminée. " + LC.active[11]); LC.active = null; el("tache").hidden = true; } });
  el("tacheFermer").addEventListener("click", function () { LC.active = null; el("tache").hidden = true; });
})();

/* ---------- les salles et la navigation ---------- */
var SALLES = [["tubes", "Jouer avec les tubes", "Pièces en équipe, jeu libre, à toi à moi", 7], ["karaoke", "Karaoké", "Les notes et les paroles s'affichent, on chante", 6], ["camera", "Jouer avec la caméra", "La musique naît de tes gestes et de tes pieds", 5], ["rythme", "Le rythme", "Lire, frapper, dictée, boîte à rythmes", 4], ["composer", "Composer", "Écrire sa musique sur la portée", 3], ["instruments", "Les instruments", "22 vrais sons à explorer et à deviner", 2], ["petits", "Petits musiciens", "Premiers sons, de la 1re à la 3e année", 1], ["lecons", "Leçons", "24 leçons reliées au curriculum de l'Ontario", 0]];
function infoSalle(id) { return SALLES.filter(function (s) { return s[0] == id; })[0]; }
function quitterSalle() { trStop(true); arreterMusique(); if (salle == "camera") { camFermer(); } if (salle == "karaoke") { fermerMicro(); } if (salle == "tubes") { echoArret(); } }
function ouvrirSalle(id) {
  var S = infoSalle(id), T;
  quitterSalle(); if (!S) { salle = ""; document.body.className = ""; el("accueil").hidden = false; el("piece").hidden = true; LC.active = null; majTache(); history.replaceState(null, "", location.pathname + location.search); return; }
  salle = id; T = TUBES[S[3]]; document.body.className = "dans"; document.body.style.setProperty("--s", T.c); document.body.style.setProperty("--st", T.e); el("accueil").hidden = true; el("piece").hidden = false; el("nomSalle").textContent = S[1];
  chaque(".salle", function (d) { d.hidden = d.id != id; });
  if (!chansonPerso()) { if (TB.id == "perso") { TB.id = "pains"; TB.phrase = -1; TB.equipe = {}; TB.coups = null; } if (KA.id == "perso") { KA.id = "clair"; KA.phrase = -1; } }
  if (id == "tubes") { listeChansons(el("tListe"), TB.id, choisirPiece); majTubes(); } if (id == "karaoke") { listeChansons(el("kListe"), KA.id, choisirKara); majKara(); } if (id == "camera") { majCam(); } if (id == "rythme") { ouvrirRythme(RT.act); } if (id == "composer") { ajusterPortee(); majRythme(); majLecteur(); } if (id == "instruments") { ouvrirIns(IT.act); } if (id == "petits") { majPetits(); } if (id == "lecons") { majLecons(); }
  majTache(); history.replaceState(null, "", "#" + id);
}
(function () {
  var z = el("tuyaux");
  SALLES.forEach(function (S) {
    var T = TUBES[S[3]], b = bouton("", "tuyau", function () { var ac = sonPret(); if (ac) { jouerNote(MUS.sortie, "tube", T.m, ac.currentTime + 0.01, 0.4, 0.9); } b.classList.add("frappe"); setTimeout(function () { b.classList.remove("frappe"); ouvrirSalle(S[0]); }, CALME ? 0 : 210); });
    b.style.setProperty("--c", T.c); b.style.setProperty("--e", T.e); b.style.setProperty("--l", String(T.cm / 63)); b.style.setProperty("--f", teinte(T.c, -0.45)); b.style.setProperty("--h", teinte(T.c, 0.3)); b.style.setProperty("--b", teinte(T.c, -0.16));
    b.appendChild(creer("b", "", S[1])); b.appendChild(creer("span", "", S[2])); z.appendChild(b);
  });
  el("bAccueil").addEventListener("click", function () { ouvrirSalle(""); });
  el("bSon").addEventListener("click", function () { MUS.son = !MUS.son; presse(el("bSon"), MUS.son); el("bSon").textContent = MUS.son ? "Son ouvert" : "Son fermé"; if (audio()) { MUS.sortie.gain.setTargetAtTime(MUS.son ? 0.75 : 0, MUS.ac.currentTime, 0.02); } });
  el("bPlein").addEventListener("click", function () { var d = document, r = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; } try { var p = (r.requestFullscreen || r.webkitRequestFullscreen).call(r); if (p && p.catch) { p.catch(function () { dire("Le plein écran est bloqué ici."); }); } } catch (e) { dire("Le plein écran est bloqué ici."); } });
  ["fullscreenchange", "webkitfullscreenchange"].forEach(function (n) { document.addEventListener(n, function () { el("bPlein").textContent = document.fullscreenElement || document.webkitFullscreenElement ? "Quitter le plein écran" : "Plein écran"; }); });
  document.addEventListener("pointerdown", function () { audio(); }, { once: true });
  window.addEventListener("resize", function () { if (salle == "composer") { ajusterPortee(); } if (salle == "rythme" && RT.act == "dictee") { majDictee(); } });
  document.addEventListener("visibilitychange", function () { if (document.hidden) { trStop(); if (CM.flux) { camFermer(); } if (KA.micro) { fermerMicro(); majKara(); } } });
  window.addEventListener("pagehide", function () { quitterSalle(); });
  window.addEventListener("hashchange", lireAdresse); lireAdresse();
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { if (salle == "composer") { dessinerPortee(); } }); }
})();
function lireAdresse() { var h = location.hash.substr(1); if (h.indexOf("lecon=") == 0 && leconDe(h.substr(6))) { lancerLecon(h.substr(6)); } else if (infoSalle(h) && h != salle) { ouvrirSalle(h); } }

el("bSources").addEventListener("click", function () { el("sources").showModal(); });

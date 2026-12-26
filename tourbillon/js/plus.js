/* Atelier Tourbillon, édition declicenclasse.ca : peinture vraie, musée, instruments, classe en ligne */
/* =====================================================================
   VRAIS INSTRUMENTS : des notes enregistrées remplacent les sons de synthèse
   ===================================================================== */
var SONS = { actif: lire("tourbillon.vraisSons") != "non", tampons: {}, demande: {}, pret: 0 };
var NOTESVRAIES = { piano: [36, 48, 55, 60, 67, 72, 79, 84, 96], violon: [55, 60, 64, 69, 72, 76, 81, 84], violoncelle: [36, 43, 48, 55, 60], flute: [60, 64, 69, 72, 76, 81, 84, 88], clarinette: [50, 53, 58, 62, 65, 70, 74], trompette: [48, 53, 58, 63, 67, 74, 77, 81], xylophone: [67, 72, 79, 84, 91, 96], guitare: [40, 45, 50, 55, 59, 64, 69, 76] };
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
var ORCHESTRE = [["violon", "Violon", "cordes frottées", "#1e88e5"], ["violoncelle", "Violoncelle", "cordes frottées", "#1e88e5"], ["guitare", "Guitare", "cordes pincées", "#1e88e5"], ["piano", "Piano", "cordes frappées", "#1e88e5"], ["flute", "Flûte", "bois", "#2e9e4f"], ["clarinette", "Clarinette", "bois", "#2e9e4f"], ["trompette", "Trompette", "cuivres", "#f58231"], ["xylophone", "Xylophone", "percussions", "#574e88"]];
function ecouterInstrument(id, quoi) {
  var ac = sonPret(), bas = { violoncelle: 48, guitare: 48, clarinette: 55, trompette: 60, xylophone: 72 }[id] || 60, t, e = 0;
  if (!ac) { return; }
  if (!NOTESVRAIES[id].some(function (n) { return SONS.tampons[id + "-" + n]; })) {
    if (!ecouterInstrument.essai || ecouterInstrument.essai < 12) { ecouterInstrument.essai = (ecouterInstrument.essai || 0) + 1; setTimeout(function () { ecouterInstrument(id, quoi); }, 250); } else { ecouterInstrument.essai = 0; dire("Les sons enregistrés n'arrivent pas. Vérifie la connexion."); }
    return;
  }
  ecouterInstrument.essai = 0; t = ac.currentTime + 0.05;
  [0, 4, 7, 12].forEach(function (d, k) { vraieNote(MUS.sortie, id, bas + d, t + k * 0.42, k == 3 ? 1.3 : 0.4, 0.8); });
  if (quoi) { dire(quoi); }
}
var devinette = null;
(function () {
  var z = el("orchestre");
  ORCHESTRE.forEach(function (I) {
    var b = document.createElement("button"); b.innerHTML = "<b>" + I[1] + "</b><small>" + I[2] + "</small>"; b.style.setProperty("--f", I[3]);
    b.addEventListener("click", function () {
      if (devinette) { if (devinette[0] == I[0]) { dire("Oui! C'est " + (["Clarinette", "Flûte", "Guitare", "Trompette"].indexOf(I[1]) >= 0 ? "la " : "le ") + I[1].toLowerCase() + ", famille" + NB + ": " + I[2] + "."); devinette = null; el("bDevine").textContent = "Devine l'instrument"; } else { dire("Écoute encore. Le son est-il soufflé, frotté ou frappé?"); ecouterInstrument(devinette[0]); } return; }
      ecouterInstrument(I[0], I[1] + NB + ": " + I[2] + ".");
    }); z.appendChild(b);
  });
  el("bDevine").addEventListener("click", function () {
    if (!sonPret()) { return; }
    if (!devinette) { devinette = ORCHESTRE[Math.floor(Math.random() * ORCHESTRE.length)]; el("bDevine").textContent = "Réécouter"; dire("Quel instrument entends-tu? Touche son nom."); }
    ecouterInstrument(devinette[0]);
  });
  presse(el("bVraisSons"), SONS.actif);
  el("bVraisSons").addEventListener("click", function () { SONS.actif = !SONS.actif; ecrire("tourbillon.vraisSons", SONS.actif ? "oui" : "non"); presse(this, SONS.actif); });
})();

/* =====================================================================
   LE MUSÉE : trente œuvres du domaine public (Cleveland Museum of Art, accès libre CC0)
   n : numéro au musée; r : largeur ÷ hauteur; p : palette relevée à l'œil sur l'œuvre
   ===================================================================== */
var MUSEE = [
  { n: "1965.233", t: "Crépuscule dans la nature sauvage", a: "Frederic Edwin Church", d: "1860", g: "nature", r: 1.6, m: "soleil couchant ciel nuages lac montagne arbres rouge", p: ["#c23a2b", "#5b7f8c", "#e8d66a", "#6b2a22", "#2b2618", "#e58a3c"], q: "Où se trouve la lumière? Suis-la du doigt." },
  { n: "1960.81", t: "Nymphéas (Agapanthe)", a: "Claude Monet", d: "vers 1915-1926", g: "nature", r: 2.15, m: "eau étang fleurs nénuphars jardin mauve vert", p: ["#6d6485", "#4f6a48", "#a9a7a0", "#8a7fa0", "#39503c", "#d98a4a"], q: "Où finit l'eau et où commence le reflet?" },
  { n: "1947.209", t: "Les grands platanes", a: "Vincent van Gogh", d: "1889", g: "nature", r: 1.25, m: "arbres rue village automne route pierres", p: ["#d9a23a", "#7f97a0", "#b5702e", "#4f7a4a", "#e6d79a", "#3c4650"], q: "Dans quel sens vont les coups de pinceau du tronc?" },
  { n: "1958.21", t: "La montagne Sainte-Victoire", a: "Paul Cezanne", d: "vers 1904", g: "nature", r: 1.26, m: "montagne paysage arbres bleu orange", p: ["#5f8fb8", "#d98a55", "#4f7a55", "#b9a6a8", "#2f4f6b", "#e3b98a"], q: "Quelles formes simples vois-tu dans cette montagne?" },
  { n: "1967.5", t: "Un jour d'octobre dans les montagnes Blanches", a: "John Frederick Kensett", d: "1854", g: "nature", r: 1.55, m: "automne montagne forêt paysage loin érable", p: ["#8f3a2c", "#a9b6b4", "#6b5a34", "#d9c49c", "#3f4a30", "#8f8478"], q: "Que devient la couleur des montagnes quand elles sont loin?" },
  { n: "1922.328", t: "L'arc-en-ciel", a: "Jean-Charles Cazin", d: "1883", g: "meteo", r: 1.24, m: "arc-en-ciel nuages village maison route orage pluie", p: ["#a08f86", "#8a7a4a", "#c9a06a", "#6a6f76", "#5f6b3a", "#e6dcc4"], q: "Qu'est-ce qui vient de se passer dans le ciel?" },
  { n: "1942.647", t: "L'incendie du Parlement", a: "J. M. W. Turner", d: "1835", g: "meteo", r: 1.35, m: "feu ciel fumée fleuve pont lumière Londres nuit", p: ["#e08a2e", "#6f8088", "#f2d27a", "#a8562a", "#3b4a50", "#cfc4a4"], q: "Turner n'a presque rien dessiné avec des contours. Comment montre-t-il le feu?" },
  { n: "1947.196", t: "Marée basse à Pourville", a: "Claude Monet", d: "1882", g: "eau", r: 1.36, m: "mer plage falaise vagues bleu reflet", p: ["#5f8fb5", "#7fa8bf", "#e6c9a0", "#7f9a5a", "#c98a5a", "#3f6a8c"], q: "Combien de bleus différents peux-tu compter?" },
  { n: "1916.1044", t: "La maison du jardinier à Antibes", a: "Claude Monet", d: "1888", g: "nature", r: 1.41, m: "maison jardin arbres printemps toit rose mer", p: ["#d9826a", "#8fb0cf", "#7f9f4a", "#e6b8a0", "#6f86b0", "#dcd6a0"], q: "De loin, on voit une maison. De près, que vois-tu?" },
  { n: "1930.183", t: "Les tourbillons d'Awa", a: "Utagawa Hiroshige", d: "1857", g: "eau", r: 1.95, m: "mer tourbillon vagues île Japon estampe eau", p: ["#4f7f96", "#1f3f73", "#d9cba8", "#8fb0b0", "#7a5a46", "#b9c9bf"], q: "Comment l'artiste montre-t-il que l'eau tourne?" },
  { n: "1949.186", t: "La jungle (tigre et buffle)", a: "Henri Rousseau", d: "1908", g: "animaux", r: 1.12, m: "jungle tigre buffle plantes feuilles bananes vert animal", p: ["#2f5a32", "#6f8f3a", "#e08a3a", "#d9d08a", "#1f3a24", "#a9bfc0"], q: "Rousseau n'a jamais vu de jungle. Combien de verts a-t-il inventés?" },
  { n: "1943.3", t: "Deux carpes parmi les algues", a: "Katsushika Hokusai", d: "1831", g: "animaux", r: 1.26, m: "poisson carpe eau algues Japon estampe éventail", p: ["#1f4a86", "#4f8ab0", "#d9c9a0", "#3a332c", "#1f5a5a", "#a87a5a"], q: "Quelles lignes se répètent sur les écailles et les nageoires?" },
  { n: "1992.243", t: "Les lapins", a: "Henri Guérard", d: "1893", g: "animaux", r: 0.7, m: "lapin noir blanc gravure contraste animal", p: ["#2b2b2b", "#f2f0ea", "#6f6f6f", "#4a4a4a", "#b9b7b0", "#8f8d88"], q: "Où le blanc et le noir se touchent-ils? Quel est l'effet?" },
  { n: "1985.314", t: "Canards mandarins", a: "Utagawa Hiroshige", d: "années 1830", g: "animaux", r: 0.47, m: "canard oiseau eau vague Japon estampe fleurs", p: ["#2f5f96", "#d97f6a", "#e6d9b8", "#2f3f3a", "#d9a93a", "#8f6a5a"], q: "Comment les plumes sont-elles dessinées?" },
  { n: "1945.25", t: "Lion aux aguets", a: "Jean-Léon Gérôme", d: "vers 1885", g: "animaux", r: 1.39, m: "lion désert rocher ciel animal", p: ["#6fb0d0", "#8a5a34", "#d9c9b0", "#4a3222", "#a8977f", "#8f9a5a"], q: "Que regarde le lion? Comment le sais-tu?" },
  { n: "1920.164", t: "Martin-pêcheur et campanules", a: "Utagawa Hiroshige", d: "années 1830", g: "animaux", r: 0.51, m: "oiseau fleurs vol Japon estampe bleu", p: ["#2f6f9a", "#e3d0a0", "#6f6480", "#2f5f4a", "#9a4f3a", "#c98a86"], q: "Quelle ligne montre que l'oiseau plonge?" },
  { n: "1935.233", t: "Vase de fleurs", a: "Odilon Redon", d: "vers 1905", g: "fleurs", r: 0.74, m: "fleurs vase bouquet orange chaud", p: ["#d9743a", "#c98f3a", "#2f5f4a", "#d94f3a", "#6f9fb0", "#e6dcc4"], q: "Quelles fleurs existent vraiment? Lesquelles sont inventées?" },
  { n: "1953.155", t: "Fleurs de printemps", a: "Claude Monet", d: "1864", g: "fleurs", r: 0.76, m: "fleurs pivoine lilas bouquet panier printemps", p: ["#3f5030", "#e3c9c4", "#c94a4a", "#5f86b0", "#8f7f98", "#2b2620"], q: "Pourquoi les fleurs blanches brillent-elles autant?" },
  { n: "1943.5", t: "Panier de pivoines", a: "Katsushika Hokusai", d: "vers 1810", g: "fleurs", r: 1.33, m: "fleurs pivoine panier Japon estampe losange motif vide", p: ["#d9553f", "#d9ccb4", "#2f4a3a", "#8f3a2a", "#e8d9cc", "#c9b86a"], q: "Presque la moitié de l'image est vide. Qu'est-ce que ça change?" },
  { n: "1964.386", t: "Paulownias et chrysanthèmes", a: "Sakai Hoitsu", d: "début des années 1800", g: "fleurs", r: 1.04, m: "fleurs arbre rivière or paravent Japon feuilles", p: ["#d9b46a", "#1f3f6b", "#3f5f3f", "#f2ece0", "#7fa080", "#6b4a30"], q: "Le fond est en feuille d'or. Où est le ciel, selon toi?" },
  { n: "1958.31", t: "Adeline Ravoux", a: "Vincent van Gogh", d: "1890", g: "gens", r: 1, m: "portrait fille visage profil bleu fleurs", p: ["#7fb8a8", "#e3c46a", "#1f3f5f", "#d9a080", "#2f5a4a", "#f2ece0"], q: "Van Gogh a mis du vert et du bleu dans la peau. Où?" },
  { n: "1958.39", t: "Le foulard rouge", a: "Claude Monet", d: "vers 1868-1873", g: "gens", r: 0.8, m: "hiver neige fenêtre rouge portrait foulard maison", p: ["#c9302a", "#8f9398", "#e6ebf0", "#2f3f55", "#6f7a50", "#5a5654"], q: "Un seul endroit est rouge. Où va ton œil en premier?" },
  { n: "1942.1065", t: "Romaine Lacaux", a: "Pierre-Auguste Renoir", d: "1864", g: "gens", r: 0.8, m: "portrait fille enfant robe fleurs gris", p: ["#8f8c86", "#f2ece4", "#c9303a", "#5f86a8", "#6b4a34", "#d9b8a0"], q: "Romaine avait neuf ans environ. À quoi pense-t-elle?" },
  { n: "1946.83", t: "Frise de danseuses", a: "Edgar Degas", d: "vers 1895", g: "gens", r: 2.87, m: "danse danseuse ballet mouvement chaussons", p: ["#a87a4a", "#a8aaa4", "#c9602f", "#5a7a4a", "#6f6458", "#e6dcc4"], q: "Est-ce quatre danseuses, ou la même vue quatre fois?" },
  { n: "1927.1984", t: "Les frères Biglin tournent la bouée", a: "Thomas Eakins", d: "1873", g: "gens", r: 1.51, m: "sport aviron bateau rivière eau rameurs", p: ["#8f9a98", "#1f4a8a", "#8a4a2a", "#3f4a30", "#d9d3c0", "#5a6a72"], q: "Quelles lignes montrent la force des rameurs?" },
  { n: "1930.189", t: "Le Fuji rouge", a: "Katsushika Hokusai", d: "début des années 1830", g: "nature", r: 1.46, m: "montagne volcan Fuji nuages Japon estampe rouge bleu", p: ["#b8654f", "#2f5f8f", "#e6dcc8", "#1f3a5f", "#7fa8b8", "#6b4a40"], q: "Combien de couleurs Hokusai a-t-il utilisées?" },
  { n: "1948.306", t: "Averse à Shono", a: "Utagawa Hiroshige", d: "1833", g: "meteo", r: 1.5, m: "pluie vent orage Japon estampe diagonale parapluie", p: ["#6f7274", "#d9c06a", "#4f86a0", "#2b2b2b", "#e3d8c0", "#b8654f"], q: "Compte les lignes en diagonale. Quel effet font-elles?" },
  { n: "1985.317", t: "Neige du soir à Kambara", a: "Utagawa Hiroshige", d: "1833", g: "meteo", r: 1.5, m: "neige hiver nuit village Japon estampe silence", p: ["#5a5a5c", "#efeae0", "#2b2b2e", "#2f4f8a", "#d9a08a", "#a8a49c"], q: "Quel son entends-tu dans cette image?" },
  { n: "1940.986", t: "Feux d'artifice à Ryogoku", a: "Utagawa Hiroshige", d: "1858", g: "meteo", r: 0.66, m: "feux artifice nuit fête pont bateaux Japon estampe", p: ["#1f3a48", "#6fa8b0", "#d9704f", "#3b332c", "#e6d9b0", "#1f4a7a"], q: "Où l'artiste s'est-il placé pour voir tout ça?" },
  { n: "1921.318", t: "Averse sur le pont Shin-Ohashi", a: "Utagawa Hiroshige", d: "1857", g: "meteo", r: 0.67, m: "pluie pont fleuve parapluie Japon estampe gens", p: ["#8fb0b0", "#d9a878", "#2f3f4a", "#1f4a7a", "#c9603f", "#5f7480"], q: "Van Gogh a copié cette estampe. Qu'est-ce qui a pu lui plaire?" },
  { n: "1967.215", t: "Composition avec rouge, jaune et bleu", a: "Piet Mondrian", d: "1927", g: "formes", r: 0.99, m: "abstrait lignes carré rectangle couleurs primaires géométrie", p: ["#d9382f", "#e6cc7a", "#2f66b0", "#1c1c1c", "#e3e5e3", "#cfd2d2"], q: "Cache une couleur avec ta main. L'image est-elle encore en équilibre?" }
];
var THEMES = [["", "Tout"], ["nature", "Paysages"], ["eau", "Eau"], ["meteo", "Ciel et météo"], ["animaux", "Animaux"], ["fleurs", "Fleurs"], ["gens", "Personnes"], ["formes", "Formes"]];
var VM = { theme: "", mot: "", o: null, z: 1, x: 0, y: 0, idx: -1 };
function imageMusee(o) { return "https://openaccess-cdn.clevelandart.org/" + o.n + "/" + o.n + "_web.jpg"; }
function listeMusee() { var mots = sansAccent(VM.mot).toLowerCase().split(" ").filter(function (w) { return w.length > 1; }); return MUSEE.filter(function (o) { var s = sansAccent(o.t + " " + o.a + " " + o.m).toLowerCase(); return (!VM.theme || o.g == VM.theme || (VM.theme == "eau" && o.m.indexOf("eau") >= 0)) && mots.every(function (w) { return s.indexOf(w.length > 4 && "sx".indexOf(w.charAt(w.length - 1)) >= 0 ? w.slice(0, -1) : w) >= 0; }); }); }
function noeudM(type, txt, cls) { var n = document.createElement(type); if (txt) { n.textContent = esp(txt); } if (cls) { n.className = cls; } return n; }
function majMusee() {
  var z = el("museeMur"), L2 = listeMusee(); z.innerHTML = ""; el("museeTete").style.display = ""; el("museeDef").style.display = ""; el("museeOeuvre").className = ""; VM.o = null;
  chaque("#museeThemes button", function (b) { presse(b, b.getAttribute("data-t") == VM.theme); });
  L2.forEach(function (o) {
    var b = noeudM("button"), i = document.createElement("img"); i.loading = "lazy"; i.alt = o.t; i.style.aspectRatio = String(o.r); i.style.background = "linear-gradient(120deg," + o.p.slice(0, 4).join(",") + ")";
    i.addEventListener("error", function () { i.className = "absente"; }); i.src = imageMusee(o);
    b.appendChild(i); b.appendChild(noeudM("b", o.t)); b.appendChild(noeudM("small", o.a)); b.addEventListener("click", function () { ouvrirOeuvre(o); }); z.appendChild(b);
  });
  if (!L2.length) { z.appendChild(noeudM("p", "Aucune œuvre pour ce mot. Essaie : pluie, oiseau, montagne, rouge.")); }
}
function ouvrirOeuvre(o) {
  var f = el("museeOeuvre"), P = el("museePalette"); VM.o = o; VM.z = 1; VM.x = VM.y = 0;
  el("museeTete").style.display = el("museeDef").style.display = "none"; f.className = "vu"; el("museeImg").src = imageMusee(o); el("museeImg").alt = o.t; placerLoupe();
  el("museeTitre").textContent = esp(o.t); el("museeArtiste").textContent = esp(o.a + ", " + o.d); el("museeQuestion").textContent = esp(o.q);
  P.innerHTML = ""; o.p.forEach(function (c) { var s = document.createElement("span"); s.style.background = c; P.appendChild(s); });
}
function placerLoupe() { el("museeImg").style.transform = "translate(" + VM.x + "px," + VM.y + "px) scale(" + VM.z + ")"; el("museeZoom").value = VM.z; }
function bornerLoupe() { var r = el("museeVue").getBoundingClientRect(), mx = r.width * (VM.z - 1) / 2, my = r.height * (VM.z - 1) / 2; VM.x = Math.max(-mx, Math.min(mx, VM.x)); VM.y = Math.max(-my, Math.min(my, VM.y)); placerLoupe(); }
function ouvrirMusee() { quitterAccueil(); majMusee(); ouvrir("vMusee"); }
function prendrePalette(o) {
  if (VM.idx < 0) { PALETTES.push({ nom: "Musée", c: [] }); VM.idx = PALETTES.length - 1; }
  PALETTES[VM.idx].nom = o.a; PALETTES[VM.idx].c = o.p.slice(); etat.palette = VM.idx; etat.couleur = o.p[0]; etat.surprise = false; if (typeof tbPalette != "undefined") { tbPalette = -1; } majCouleurs();
}
function poserReference(o) { var r = el("reference"); el("refImg").src = imageMusee(o); el("refImg").alt = o.t; el("refTitre").textContent = o.a; r.className = "vu"; r.style.left = r.style.top = ""; r.style.width = (o.r > 1.2 ? 330 : (o.r < 0.8 ? 190 : 250)) + "px"; }
function decalquer(o) { var c = el("calque"); c.src = imageMusee(o); c.className = "vu"; el("bCalque").className = "vu"; dire("L'œuvre est en transparence. Trace par-dessus, puis enlève le calque."); }
THEMES.forEach(function (t) { var b = noeudM("button", t[1]); b.setAttribute("data-t", t[0]); b.addEventListener("click", function () { VM.theme = t[0]; majMusee(); }); el("museeThemes").appendChild(b); });
el("museeMot").addEventListener("input", function () { VM.mot = this.value; majMusee(); });
el("museeFermer").addEventListener("click", function () { fermer("vMusee"); });
el("museeRetour").addEventListener("click", majMusee);
el("museeZoom").addEventListener("input", function () { VM.z = parseFloat(this.value); bornerLoupe(); });
(function () {
  var g = null, v = el("museeVue");
  v.addEventListener("pointerdown", function (e) { g = [e.clientX - VM.x, e.clientY - VM.y]; try { v.setPointerCapture(e.pointerId); } catch (x) {} });
  v.addEventListener("pointermove", function (e) { if (g) { VM.x = e.clientX - g[0]; VM.y = e.clientY - g[1]; bornerLoupe(); } });
  v.addEventListener("pointerup", function () { g = null; }); v.addEventListener("pointercancel", function () { g = null; });
  v.addEventListener("wheel", function (e) { e.preventDefault(); VM.z = Math.max(1, Math.min(6, VM.z * (e.deltaY < 0 ? 1.15 : 0.87))); bornerLoupe(); }, { passive: false });
  v.addEventListener("dblclick", function () { VM.z = VM.z > 1.5 ? 1 : 3; bornerLoupe(); });
})();
el("museeImg").addEventListener("error", function () { if (VM.o) { dire("L'image du musée n'arrive pas. Vérifie la connexion, ou demande à ton enseignant."); } });
el("mPalette").addEventListener("click", function () { prendrePalette(VM.o); fermer("vMusee"); dire("Tu peins avec les couleurs de " + VM.o.a + "."); });
el("mCote").addEventListener("click", function () { poserReference(VM.o); fermer("vMusee"); });
el("mInspire").addEventListener("click", function () { prendrePalette(VM.o); poserReference(VM.o); fermer("vMusee"); dire("Peins à ta façon" + NB + ": garde une idée de l'œuvre et change le reste."); });
el("mCalque").addEventListener("click", function () { decalquer(VM.o); fermer("vMusee"); });
el("bCalque").addEventListener("click", function () { el("calque").className = ""; this.className = ""; });
el("refFermer").addEventListener("click", function () { el("reference").className = ""; });
(function () {
  var r = el("reference"), g = null;
  r.addEventListener("pointerdown", function (e) { var b; if (e.target.id == "refFermer") { return; } b = r.getBoundingClientRect(); g = [e.clientX - b.left, e.clientY - b.top]; try { r.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
  r.addEventListener("pointermove", function (e) { if (g) { r.style.right = "auto"; r.style.left = Math.max(0, Math.min(window.innerWidth - 80, e.clientX - g[0])) + "px"; r.style.top = Math.max(0, Math.min(window.innerHeight - 60, e.clientY - g[1])) + "px"; } });
  r.addEventListener("pointerup", function () { g = null; }); r.addEventListener("pointercancel", function () { g = null; });
})();

/* =====================================================================
   PEINTURE VRAIE : aquarelle qui coule et sèche, huile épaisse, couteau, pastel, doigt
   Un petit laboratoire de fluides calculé par la carte graphique (WebGL2).
   Les couleurs se mélangent comme des pigments : on additionne ce que chaque couche absorbe.
   ===================================================================== */
var PV = { outil: "aquarelle", gl: null, mort: false, seg: [], mouille: false, dernier: 0, photos: [], geste: null, boucle: false, graine: 1, charge: 1, temps: 0, lent: 0 };
var SW = 960, SH = 600;
var AIDESPV = {
  aquarelle: "L'eau s'étend, puis sèche en quelques secondes. Le bord devient plus foncé. Le blanc, c'est le papier.",
  eau: "Mouille le papier avant de peindre, ou fais fuir la couleur encore humide.",
  huile: "Peinture épaisse. Elle se mélange avec la couleur déjà posée, et le pinceau se vide en chemin.",
  couteau: "Étale de grandes plaques de peinture lisses, comme sur un gâteau.",
  pastel: "La poudre s'accroche aux bosses du papier. Repasse pour couvrir davantage.",
  doigt: "Frotte pour estomper et mélanger ce qui est déjà sur la toile."
};
var OPAQUES = ["huile", "couteau", "pastel", "doigt"];
var aqua = el("aqua");
function pvProgramme(fs) {
  var gl = PV.gl, p = gl.createProgram();
  [[gl.VERTEX_SHADER, "#version 300 es~in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"], [gl.FRAGMENT_SHADER, "#version 300 es~precision highp float;precision highp sampler2D;" + fs]].forEach(function (s) {
    var h = gl.createShader(s[0]); gl.shaderSource(h, s[1].split("~").join(String.fromCharCode(10))); gl.compileShader(h);
    if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) { throw new Error(gl.getShaderInfoLog(h)); } gl.attachShader(p, h);
  });
  gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { throw new Error(gl.getProgramInfoLog(p)); }
  p.u = {}; return p;
}
function pvU(p, n) { if (p.u[n] === undefined) { p.u[n] = PV.gl.getUniformLocation(p, n); } return p.u[n]; }
function pvTex(w, h, flottant) {
  var gl = PV.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (flottant) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); } else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); }
  return t;
}
function pvCible(liste, w, h) {
  var gl = PV.gl, f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  liste.forEach(function (t, i) { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0); });
  gl.drawBuffers(liste.map(function (t, i) { return gl.COLOR_ATTACHMENT0 + i; }));
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) != gl.FRAMEBUFFER_COMPLETE) { throw new Error("cible"); }
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { f: f, t: liste, w: w, h: h };
}
var BRUIT = "float ha(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+1.),f.x),f.y);}";
function pvInit() {
  var gl, b;
  if (PV.gl || PV.mort) { return !PV.mort; }
  try {
    gl = PV.gl = aqua.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl || !(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))) { throw new Error("webgl2"); }
    b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    PV.pPapier = pvProgramme("out vec4 o;" + BRUIT + "void main(){vec2 p=gl_FragCoord.xy;float n=no(p*.045)*.3+no(p*.17)*.3+no(p*.42)*.28+no(p*.9)*.2;o=vec4(clamp((n-.27)*1.9,0.,1.));}");
    PV.pEau = pvProgramme("out vec4 o;uniform sampler2D P;uniform vec2 A,B;uniform float r,q,eau;uniform vec3 D;" + BRUIT + "void main(){vec2 p=gl_FragCoord.xy,ab=B-A;float l=dot(ab,ab),t=l>0.?clamp(dot(p-A,ab)/l,0.,1.):0.,d=length(p-A-ab*t)/r;d+=(no(p*.05)-.5)*.28;float m=smoothstep(1.,.55,d);if(m<=0.)discard;o=vec4(D*q*m,eau*q*m);}");
    PV.pFlux = pvProgramme("layout(location=0) out vec4 oS;layout(location=1) out vec4 oF;uniform sampler2D S,F,P;uniform float evap,fin;uniform vec2 T;" +
      "void main(){vec2 u=gl_FragCoord.xy/T,e=1./T;vec4 c=texture(S,u),l=texture(S,u-vec2(e.x,0)),r=texture(S,u+vec2(e.x,0)),t=texture(S,u-vec2(0,e.y)),b=texture(S,u+vec2(0,e.y)),f=texture(F,u);float pa=texture(P,u).r;" +
      "vec2 g=vec2(r.a-l.a,b.a-t.a);vec4 a=texture(S,u+clamp(g*3.2,-1.6,1.6)*e),m=(l+r+t+b)*.25;float mob=smoothstep(.015,.2,c.a),mx=max(max(l.a,r.a),max(t.a,b.a));float entre=smoothstep(.1+.55*pa,.2+.6*pa,mx)*(1.-mob);" +
      "vec4 n=mix(c,mix(a,m,.24),mob);n=mix(n,m,entre*.55);n.a=clamp(n.a-evap*(.7+.6*pa),0.,1.5);n.rgb=min(n.rgb,vec3(4.));" +
      "float sec=1.-smoothstep(0.,.3,n.a),bord=clamp(length(g)*2.6,0.,1.)*step(.01,n.a);float k=clamp((.0035+.05*sec+.03*bord)*(1.25-.7*pa),0.,1.);if(n.a<.004||fin>.5)k=1.;vec3 d=n.rgb*k,re=f.rgb*.0045*mob*(1.-fin);" +
      "oS=vec4(n.rgb-d+re,fin>.5?0.:n.a);oF=vec4(min(f.rgb+d*(1.+.75*bord*(1.-fin))-re,vec3(4.)),1.);}");
    PV.pPate = pvProgramme("layout(location=0) out vec4 oO;layout(location=1) out vec4 oH;uniform sampler2D O,H,U,P;uniform vec2 A,B,dir,T;uniform vec3 C,papier;uniform float r,charge,sorte,graine,force;" + BRUIT +
      "vec3 vu(vec2 p){vec4 o=texture(O,p/T);return mix(texture(U,p/T).rgb,o.rgb,o.a);}float peint(vec2 p){return max(texture(O,p/T).a,smoothstep(.02,.09,distance(texture(U,p/T).rgb,papier)));}vec3 melange(vec3 a,vec3 b,float k){return exp(mix(log(max(a,.012)),log(max(b,.012)),k));}" +
      "void main(){vec2 p=gl_FragCoord.xy,ab=B-A;vec4 o=texture(O,p/T),h=texture(H,p/T);oO=o;oH=h;float l=dot(ab,ab),t=l>0.?clamp(dot(p-A,ab)/l,0.,1.):0.,d=length(p-A-ab*t)/r;if(d>1.12)return;float s=dot(p-A,vec2(-dir.y,dir.x))/r,pa=texture(P,p/T).r,k,b;vec3 n,ici=vu(p);" +
      "if(sorte<.5){b=no(vec2(s*9.+graine,graine*3.))*.55+no(vec2(s*26.+graine*7.,1.))*.45;float bo=smoothstep(1.,.8,d+(b-.5)*.3);k=bo*smoothstep(.18,.42,b*.6+charge*.75-pa*(1.-charge)*.75);vec2 q=p-dir*min(r*.45,13.);n=melange(C,vu(q),peint(q)*(.34+.34*(1.-charge)));n*=1.+(b-.5)*.1;float ht=(b*.85+.12)*(.45+.55*charge)+smoothstep(.7,.98,d)*.18;oO=vec4(mix(ici,n,k),max(o.a,smoothstep(0.,.15,k)));oH=vec4(mix(h.r,ht,k));}" +
      "else if(sorte<1.5){b=no(vec2(s*3.+graine,graine));float bo=step(d,.97-.1*no(p*.06));k=bo*smoothstep(.05,.3,charge*1.15-pa*.45*(1.-charge)+b*.15);vec2 q=p-dir*min(r*.6,18.);n=melange(C,vu(q),peint(q)*.42);oO=vec4(mix(ici,n,k),max(o.a,k));oH=vec4(mix(h.r,.32+.5*pow(abs(s),7.)+b*.14,k));}" +
      "else if(sorte<2.5){b=no(p*.8+graine)*.25;k=smoothstep(1.,.55,d)*smoothstep(.78-force*.5,.98-force*.5,pa+b)*.62;oO=vec4(mix(ici,C*(.96+.08*b*4.),k),max(o.a,smoothstep(0.,.1,k)));oH=vec4(h.r*(1.-k));}" +
      "else{k=smoothstep(1.,.3,d)*.62;vec2 q=p-dir*min(r*.42,16.);oO=vec4(mix(ici,vu(q)*.7+vu(q+vec2(3.,2.))*.15+vu(q-vec2(3.,2.))*.15,k),max(o.a,smoothstep(0.,.06,k)));oH=vec4(h.r*(1.-k));}}");
    PV.pVue = pvProgramme("out vec4 o;uniform sampler2D S,F,O,H,U,P;uniform vec2 T,E;uniform float cuit;" +
      "void main(){vec2 u=gl_FragCoord.xy/E;u.y=1.-u.y;vec2 e=1./T;vec4 c=texture(O,u),s=texture(S,u),f=texture(F,u);float pa=texture(P,u).r;vec3 b=texture(U,u).rgb,k=c.rgb;" +
      "vec2 g=vec2(texture(H,u+vec2(e.x,0)).r-texture(H,u-vec2(e.x,0)).r,texture(H,u+vec2(0,e.y)).r-texture(H,u-vec2(0,e.y)).r);float lu=dot(g,vec2(.62,.78));k=k*(1.+clamp(lu*.62,-.28,.3))+pow(max(lu,0.),2.)*.32;b=mix(b,k,c.a);" +
      "vec3 d=(s.rgb+f.rgb)*(1.22-.44*pa);b*=exp(-d);float mo=smoothstep(.02,.3,s.a)*(1.-cuit);b*=1.-.05*mo;b+=mo*.05*smoothstep(.55,.9,pa);float al=max(c.a,smoothstep(.004,.02,max(d.r,max(d.g,d.b))));al=max(al,mo*.6);o=vec4(clamp(b,0.,1.)*al,al);}");
    PV.S = pvCible([pvTex(SW, SH, 1), pvTex(SW, SH, 1)], SW, SH); PV.S2 = pvCible([pvTex(SW, SH, 1), pvTex(SW, SH, 1)], SW, SH);
    PV.Seau = pvCible([PV.S.t[0]], SW, SH); PV.S2eau = pvCible([PV.S2.t[0]], SW, SH);
    PV.O = pvCible([pvTex(L, H, 1), pvTex(L, H, 1)], L, H); PV.O2 = pvCible([pvTex(L, H, 1), pvTex(L, H, 1)], L, H);
    PV.Pap = pvCible([pvTex(L, H, 0)], L, H); PV.U = pvTex(L, H, 0); PV.sous = document.createElement("canvas"); PV.sous.width = L; PV.sous.height = H;
    pvDessine(PV.pPapier, PV.Pap); pvDessous();
    aqua.addEventListener("webglcontextlost", function (e) { e.preventDefault(); PV.mort = true; dire("La peinture vraie s'est arrêtée. Recharge la page pour la retrouver."); });
  } catch (err) { PV.mort = true; el("pvAide").textContent = "Cet appareil n'a pas la carte graphique qu'il faut pour cette peinture. Essaie l'aquarelle de l'onglet Pinceaux."; el("p-peinture").className += " mort"; return false; }
  return true;
}
function pvDessine(p, cible, zone) {
  var gl = PV.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, cible ? cible.f : null); gl.viewport(0, 0, cible ? cible.w : L, cible ? cible.h : H); gl.useProgram(p);
  if (zone) { gl.enable(gl.SCISSOR_TEST); gl.scissor(zone[0], zone[1], zone[2], zone[3]); } gl.drawArrays(gl.TRIANGLES, 0, 3); if (zone) { gl.disable(gl.SCISSOR_TEST); }
}
function pvLie(p, liste) { var gl = PV.gl; gl.useProgram(p); liste.forEach(function (x, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x[1]); gl.uniform1i(pvU(p, x[0]), i); }); }
function pvDessous() { var gl = PV.gl, x = PV.sous.getContext("2d"); x.globalCompositeOperation = "source-over"; x.fillStyle = etat.papier; x.fillRect(0, 0, L, H); x.drawImage(toile, 0, 0); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, PV.U); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, PV.sous); }
function pvVide(c) { var gl = PV.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, c.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
function pvCopie(a, b, zone) {
  var gl = PV.gl, z = zone || [0, 0, a.w, a.h]; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, a.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, b.f);
  a.t.forEach(function (t, i) { gl.readBuffer(gl.COLOR_ATTACHMENT0 + i); gl.drawBuffers(a.t.map(function (q, k) { return k == i ? gl.COLOR_ATTACHMENT0 + k : gl.NONE; })); gl.blitFramebuffer(z[0], z[1], z[0] + z[2], z[1] + z[3], z[0], z[1], z[0] + z[2], z[1] + z[3], gl.COLOR_BUFFER_BIT, gl.NEAREST); });
  gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.drawBuffers(b.t.map(function (q, k) { return gl.COLOR_ATTACHMENT0 + k; }));
}
function pvZone(x0, y0, x1, y1, r, w, h) { var a = Math.max(0, Math.floor(Math.min(x0, x1) - r - 3)), b = Math.max(0, Math.floor(Math.min(y0, y1) - r - 3)), c = Math.min(w, Math.ceil(Math.max(x0, x1) + r + 3)), d = Math.min(h, Math.ceil(Math.max(y0, y1) + r + 3)); return c > a && d > b ? [a, b, c - a, d - b] : null; }
function pvTrait(s) {
  var gl = PV.gl, k = SW / L, p, z, lon = Math.sqrt((s.x1 - s.x0) * (s.x1 - s.x0) + (s.y1 - s.y0) * (s.y1 - s.y0));
  if (s.o == "aquarelle" || s.o == "eau") {
    p = PV.pEau; z = pvZone(s.x0 * k, s.y0 * k, s.x1 * k, s.y1 * k, s.r * k * 1.2, SW, SH); if (!z) { return; }
    pvLie(p, [["P", PV.Pap.t[0]]]); gl.uniform2f(pvU(p, "A"), s.x0 * k, s.y0 * k); gl.uniform2f(pvU(p, "B"), s.x1 * k, s.y1 * k); gl.uniform1f(pvU(p, "r"), s.r * k); gl.uniform1f(pvU(p, "q"), lon < 0.5 ? 0.42 : Math.min(1, lon / s.r * 0.62)); gl.uniform1f(pvU(p, "eau"), s.o == "eau" ? 1.3 : 0.85);
    gl.uniform3f(pvU(p, "D"), s.d[0], s.d[1], s.d[2]); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); pvDessine(p, PV.Seau, z); gl.disable(gl.BLEND); PV.mouille = true; return;
  }
  p = PV.pPate; z = pvZone(s.x0, s.y0, s.x1, s.y1, s.r * 1.15, L, H); if (!z) { return; }
  pvLie(p, [["O", PV.O.t[0]], ["H", PV.O.t[1]], ["U", PV.U], ["P", PV.Pap.t[0]]]);
  gl.uniform2f(pvU(p, "A"), s.x0, s.y0); gl.uniform2f(pvU(p, "B"), s.x1, s.y1); gl.uniform2f(pvU(p, "dir"), s.dx, s.dy); gl.uniform2f(pvU(p, "T"), L, H); gl.uniform3f(pvU(p, "C"), s.c[0], s.c[1], s.c[2]); gl.uniform3f(pvU(p, "papier"), s.p[0], s.p[1], s.p[2]);
  gl.uniform1f(pvU(p, "r"), s.r); gl.uniform1f(pvU(p, "charge"), s.ch); gl.uniform1f(pvU(p, "sorte"), OPAQUES.indexOf(s.o)); gl.uniform1f(pvU(p, "graine"), s.g); gl.uniform1f(pvU(p, "force"), s.f); pvDessine(p, PV.O2, z); pvCopie(PV.O2, PV.O, z);
}
function pvFlux(evap, fin) {
  var gl = PV.gl, p = PV.pFlux, t; pvLie(p, [["S", PV.S.t[0]], ["F", PV.S.t[1]], ["P", PV.Pap.t[0]]]); gl.uniform1f(pvU(p, "evap"), evap); gl.uniform1f(pvU(p, "fin"), fin ? 1 : 0); gl.uniform2f(pvU(p, "T"), SW, SH); pvDessine(p, PV.S2);
  t = PV.S; PV.S = PV.S2; PV.S2 = t; t = PV.Seau; PV.Seau = PV.S2eau; PV.S2eau = t;
}
function pvVue(cuit) { var gl = PV.gl, p = PV.pVue; pvLie(p, [["S", PV.S.t[0]], ["F", PV.S.t[1]], ["O", PV.O.t[0]], ["H", PV.O.t[1]], ["U", PV.U], ["P", PV.Pap.t[0]]]); gl.uniform2f(pvU(p, "T"), L, H); gl.uniform2f(pvU(p, "E"), L, H); gl.uniform1f(pvU(p, "cuit"), cuit ? 1 : 0); pvDessine(p, null); }
/* la peinture sèche : elle passe pour de bon sur la toile */
function pvSecher() {
  var k; if (!PV.gl || PV.mort || !(PV.mouille || PV.pate)) { return; }
  PV.seg.forEach(pvTrait); PV.seg = [];
  if (PV.mouille) { for (k = 0; k < 14; k++) { pvFlux(0.05, false); } pvFlux(0, true); }
  pvVue(true); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.drawImage(aqua, 0, 0); ctx.restore();
  pvVide(PV.S); pvVide(PV.O); PV.mouille = PV.pate = false; PV.photos = []; vierge = false; pvDessous(); pvVue(true); memoriser(); el("bSecher").disabled = true;
}
function pvBoucle(t) {
  var pas, dt; if (!PV.boucle) { return; }
  dt = t - PV.temps; PV.temps = t; PV.lent = PV.lent * 0.9 + (dt > 34 ? 0.1 : 0);
  if (PV.seg.length) { PV.seg.splice(0, 60).forEach(pvTrait); }
  if (PV.mouille) { pas = PV.lent > 0.5 ? 1 : 2; while (pas--) { pvFlux(PV.lent > 0.5 ? 0.0042 : 0.0021, false); } }
  pvVue(false);
  if (PV.mouille && !PV.geste && performance.now() - PV.dernier > 6500) { pvSecher(); }
  if (PV.mouille || PV.geste || PV.seg.length) { requestAnimationFrame(pvBoucle); } else { PV.boucle = false; }
}
function pvReveille() { if (!PV.boucle) { PV.boucle = true; PV.temps = performance.now(); requestAnimationFrame(pvBoucle); } }
function pvCouleur(c) { return rvb(c.charAt(0) == "#" ? c : etat.couleur).map(function (v) { return v / 255; }); }
function pvPos(e) { var r = aqua.getBoundingClientRect(); return { x: (e.clientX - r.left) * L / r.width, y: (e.clientY - r.top) * H / r.height }; }
function pvPousse(x, y) {
  var g = PV.geste, dx = x - g.x, dy = y - g.y, l = Math.sqrt(dx * dx + dy * dy), n, k, cx, cy, a, b;
  if (l < 1.2) { return; }
  a = Math.atan2(dy, dx); g.a = g.n ? g.a + Math.atan2(Math.sin(a - g.a), Math.cos(a - g.a)) * 0.45 : a; g.n++; g.l += l;
  g.ch = Math.max(0.12, 1 - g.l / (g.r * (PV.outil == "couteau" ? 34 : 60)));
  n = Math.max(1, Math.ceil(l / (OPAQUES.indexOf(PV.outil) >= 0 ? 60 : Math.max(5, g.r * 0.34))));
  for (k = 0; k < n; k++) {
    cx = g.x + dx * k / n; cy = g.y + dy * k / n; b = [g.x + dx * (k + 1) / n, g.y + dy * (k + 1) / n];
    copies(cx, cy).forEach(function (m) { pvSegment(m, cx, cy, b[0], b[1], g); });
  }
  g.x = x; g.y = y;
}
function pvSegment(m, x0, y0, x1, y1, g) {
  var c = Math.cos(g.a), s = Math.sin(g.a), dx = m[0] * c + m[2] * s, dy = m[1] * c + m[3] * s, q = Math.sqrt(dx * dx + dy * dy) || 1, e = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));
  PV.seg.push({ o: PV.outil, x0: m[0] * x0 + m[2] * y0 + m[4], y0: m[1] * x0 + m[3] * y0 + m[5], x1: m[0] * x1 + m[2] * y1 + m[4], y1: m[1] * x1 + m[3] * y1 + m[5], r: g.r * e, dx: dx / q, dy: dy / q, c: g.c, d: g.d, p: g.p, ch: g.ch, g: g.g, f: g.f });
}
aqua.addEventListener("pointerdown", function (e) {
  var p = pvPos(e), opaque = OPAQUES.indexOf(PV.outil) >= 0, c, f, ph;
  if (PV.geste || (e.button && e.button != 0) || !pvInit()) { return; }
  e.preventDefault(); try { aqua.setPointerCapture(e.pointerId); } catch (x) {}
  if (window.innerWidth <= 820) { montrerPanneau(false); }
  if (opaque) { pvSecher(); } pvDessous();
  if (!opaque) { if (PV.photos.length > 3) { ph = PV.photos.shift(); } else { ph = pvCible([pvTex(SW, SH, 1), pvTex(SW, SH, 1)], SW, SH); } pvCopie(PV.S, ph); PV.photos.push(ph); }
  c = pvCouleur(couleurActive()); f = e.pointerType == "pen" && e.pressure ? 0.35 + e.pressure : 0.75; PV.graine = Math.random() * 40;
  PV.geste = { x: p.x, y: p.y, a: 0.6, n: 0, l: 0, ch: 1, g: PV.graine, f: f, c: c, p: pvCouleur(etat.papier), r: (5 + etat.taille * (PV.outil == "couteau" ? 1.7 : (PV.outil == "pastel" ? 0.8 : 1.15))) * (e.pointerType == "pen" ? 0.5 + f * 0.6 : 1), d: PV.outil == "eau" ? [0, 0, 0] : c.map(function (v) { return Math.min(2.4, -Math.log(Math.max(0.05, v))) * 0.5; }) };
  if (PV.outil == "aquarelle" && c[0] + c[1] + c[2] > 2.82) { dire("En aquarelle, le blanc, c'est le papier. Essaie la peinture à l'huile pour peindre en blanc."); }
  if (PV.outil != "doigt") { copies(p.x, p.y).forEach(function (m) { pvSegment(m, p.x, p.y, p.x, p.y, PV.geste); }); }
  if (opaque) { PV.pate = true; } else { PV.mouille = true; el("bSecher").disabled = false; } vierge = false; majBoutons(); pvReveille();
});
aqua.addEventListener("pointermove", function (e) { var L2; if (!PV.geste) { return; } L2 = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (L2.length ? L2 : [e]).forEach(function (q) { var p = pvPos(q); if (q.pointerType == "pen" && q.pressure) { PV.geste.f = 0.35 + q.pressure; } pvPousse(p.x, p.y); }); });
function pvFin() { if (!PV.geste) { return; } PV.geste = null; PV.dernier = performance.now(); if (OPAQUES.indexOf(PV.outil) >= 0) { pvSecher(); } }
aqua.addEventListener("pointerup", pvFin); aqua.addEventListener("pointercancel", pvFin);
/* toucher un autre outil fait sécher la peinture : rien ne se perd */
document.addEventListener("pointerdown", function (e) { if (etat.outil == "vrai" && PV.mouille && !el("scene").contains(e.target) && !el("p-peinture").contains(e.target) && !el("plateau").contains(e.target) && !e.target.closest("#bAnnuler") && !e.target.closest("#bPanneau")) { pvSecher(); } }, true);
OUTILONGLET.peinture = "vrai";
el("ongPeinture").addEventListener("click", function () { cadre.className = "vrai"; if (pvInit()) { pvDessous(); pvVue(true); } majPV(); majBoutons(); });
function majPV() { chaque("#outilsPV button", function (b) { presse(b, b.getAttribute("data-p") == PV.outil); }); if (!PV.mort) { el("pvAide").textContent = AIDESPV[PV.outil]; } el("bSecher").disabled = !PV.mouille; }
chaque("#outilsPV button", function (b) { b.addEventListener("click", function () { PV.outil = b.getAttribute("data-p"); majPV(); }); });
el("bSecher").addEventListener("click", pvSecher);
(function () {
  var va = annuler, mb = majBoutons;
  annuler = function () { var ph; if (etat.outil == "vrai" && PV.mouille) { ph = PV.photos.pop(); PV.seg = []; if (ph) { pvCopie(ph, PV.S); } PV.dernier = performance.now(); if (!PV.photos.length) { PV.mouille = false; pvVide(PV.S); el("bSecher").disabled = true; } pvVue(false); majBoutons(); return; } va(); };
  majBoutons = function () { mb(); if (etat.outil == "vrai" && PV.mouille) { el("bAnnuler").disabled = false; } };
})();

/* =====================================================================
   MA CLASSE EN LIGNE : galerie de classe et toiles partagées
   Les élèves n'écrivent jamais leur nom : l'outil leur donne un animal.
   ===================================================================== */
var CL = { net: null, role: "", code: "", nom: "", toile: 0, base: null, file: [], cli: Math.random().toString(36).slice(2, 10), traits: 0, arret: null, essai: false, oeuvres: [], mur: [], tache: "", recu: false, vus: {}, perso: null };
var ANIMAUX = ["Renard", "Hibou", "Castor", "Loutre", "Huard", "Orignal", "Lynx", "Tortue", "Colibri", "Béluga", "Raton", "Harfang", "Caribou", "Lièvre", "Geai", "Phoque", "Écureuil", "Grenouille", "Ours", "Papillon"], TEINTES = [["rouge", "#e6194b"], ["bleu", "#1e88e5"], ["vert", "#2e9e4f"], ["jaune", "#e0a800"], ["violet", "#8e24aa"], ["orange", "#f58231"]];
function surnom() { return ANIMAUX[Math.floor(Math.random() * ANIMAUX.length)] + " " + TEINTES[Math.floor(Math.random() * TEINTES.length)][0] + " " + (1 + Math.floor(Math.random() * 99)); }
function teinteDe(nom) { var r = "#574e88"; TEINTES.forEach(function (t) { if ((nom || "").indexOf(t[0]) > 0) { r = t[1]; } }); return r; }
function codeClasse() { var s = "ACDEFHJKLMNPRTUVWXY", c = "", i; for (i = 0; i < 5; i++) { c += s.charAt(Math.floor(Math.random() * s.length)); } return c; }
/* ---- transport d'essai : les onglets du même appareil se parlent ---- */
function creerEssai() {
  var N = {}, c = "", bc = null, D = null, ab = [], moi = CL.cli, n = 0;
  function etatNeuf() { return { classe: { ouverte: true, tache: "", prof: moi }, oeuvres: [], traits: {} }; }
  function dire2(m) { bc.postMessage(m); recevoir(m); }
  function donner() { if (!D) { return; } ab.forEach(function (a) { if (a.t == "classe") { if (!D) { return; } a.cb(D.classe.ouverte ? D.classe : null); } if (D && a.t == "oeuvres") { a.cb(D.oeuvres.filter(function (o) { return a.tout || o.visible; })); } }); }
  function recevoir(m) {
    var L2;
    if (m.k == "demande") { if (D && D.maitre) { bc.postMessage({ k: "tout", d: D }); } return; }
    if (m.k == "reprise") { if (D) { bc.postMessage({ k: "tout", d: D }); } return; }
    if (m.k == "tout") { if (!D) { D = m.d; D.maitre = false; if (N.arrive) { N.arrive(); } } return; } if (!D) { return; }
    if (m.k == "classe") { Object.assign(D.classe, m.o); donner(); }
    if (m.k == "oeuvre") { D.oeuvres.push(m.o); donner(); } if (m.k == "change") { D.oeuvres.forEach(function (o) { if (o.id == m.id) { Object.assign(o, m.o); } }); donner(); } if (m.k == "ote") { D.oeuvres = D.oeuvres.filter(function (o) { return o.id != m.id; }); donner(); }
    if (m.k == "trait") { L2 = D.traits[m.n] = D.traits[m.n] || []; L2.push(m.o); ab.forEach(function (a) { if (a.t == "traits" && a.n == m.n) { a.cb(m.o, m.o.id); } }); }
    if (m.k == "vide") { L2 = D.traits[m.n] || []; D.traits[m.n] = []; ab.forEach(function (a) { if (a.t == "traits" && a.n == m.n) { L2.forEach(function (o) { a.cb(null, o.id); }); } }); }
  }
  function canal(code) { c = code; bc = new BroadcastChannel("tourbillon-" + code); bc.onmessage = function (e) { recevoir(e.data); }; }
  function suivre(a) { ab.push(a); return function () { ab = ab.filter(function (x) { return x != a; }); }; }
  N.uid = function () { return moi; };
  N.creer = function (code) { canal(code); D = etatNeuf(); D.maitre = true; return Promise.resolve(); };
  N.joindre = function (code) { return new Promise(function (ok, non) { canal(code); N.arrive = function () { ok(D.classe); }; bc.postMessage({ k: "demande" }); setTimeout(function () { if (!D) { bc.close(); non({ code: "absente" }); } }, 1200); }); };
  /* essai : un autre onglet redonne la classe; s'il n'y en a plus, elle repart à neuf avec le même code */
  N.reprendre = function (code) { return new Promise(function (ok) { function fin() { if (!D) { D = etatNeuf(); } D.maitre = true; D.classe.prof = moi; ok(D.classe); } canal(code); N.arrive = fin; bc.postMessage({ k: "reprise" }); setTimeout(function () { if (!D) { fin(); } }, 900); }); };
  N.suivreClasse = function (cb) { cb(D.classe); return suivre({ t: "classe", cb: cb }); };
  N.changerClasse = function (o) { dire2({ k: "classe", o: o }); return Promise.resolve(); };
  N.envoyer = function (o) { o.uid = moi; o.visible = false; o.id = moi + (n++); o.quand = Date.now(); dire2({ k: "oeuvre", o: o }); return Promise.resolve(); };
  N.suivreOeuvres = function (tout, cb) { cb(D.oeuvres.filter(function (o) { return tout || o.visible; })); return suivre({ t: "oeuvres", tout: tout, cb: cb }); };
  N.changerOeuvre = function (id, o) { dire2({ k: "change", id: id, o: o }); return Promise.resolve(); };
  N.oterOeuvre = function (id) { dire2({ k: "ote", id: id }); return Promise.resolve(); };
  N.trait = function (t, o) { o.uid = moi; o.id = moi + (n++); dire2({ k: "trait", n: t, o: o }); return Promise.resolve(); };
  N.suivreTraits = function (t, cb) { (D.traits[t] || []).forEach(function (o) { cb(o, o.id); }); return suivre({ t: "traits", n: t, cb: cb }); };
  N.viderToile = function (t) { dire2({ k: "vide", n: t }); return Promise.resolve(); };
  N.fermerClasse = function () { dire2({ k: "classe", o: { ouverte: false } }); N.quitter(); return Promise.resolve(); };
  N.quitter = function () { ab = []; if (bc) { bc.close(); } D = null; };
  return N;
}
/* ---- connexion ---- */
function branche() { return !!(window.TOURBILLON_FIREBASE && window.TOURBILLON_FIREBASE.apiKey); }
function chargerNuage() {
  if (window.creerNuage) { return Promise.resolve(); }
  return new Promise(function (ok, non) { var s = document.createElement("script"); s.src = "js/nuage.js"; s.onload = ok; s.onerror = function () { non({ code: "reseau" }); }; document.body.appendChild(s); });
}
function reseau(essai) {
  if (CL.net) { return Promise.resolve(CL.net); } CL.essai = essai;
  if (essai) { CL.net = creerEssai(); return Promise.resolve(CL.net); }
  return chargerNuage().then(function () { CL.net = window.nuage = window.nuage || window.creerNuage(window.TOURBILLON_FIREBASE); CL.net.erreur = function (k) { direClasse(motErreur(k)); }; return CL.net; });
}
function motErreur(k) {
  k = String(k || "");
  if (k == "disparue") { return "Cette classe n'existe plus. Ouvre une nouvelle classe."; }
  if (k == "autreprof") { return "Cette classe a été ouverte avec un autre compte Google. Reprends-la avec ce compte."; }
  if (k == "absente") { return "Aucune classe ouverte avec ce code. Vérifie les cinq lettres."; }
  if (k.indexOf("popup") >= 0) { return "La fenêtre de connexion s'est fermée. Autorise les fenêtres pour ce site, puis réessaie."; }
  if (k.indexOf("permission") >= 0) { return "Accès refusé. Si tu es l'enseignant, vérifie que ton courriel est dans les règles Firestore."; }
  if (k.indexOf("resource-exhausted") >= 0) { return "La limite gratuite du jour est atteinte. La classe en ligne revient demain."; }
  if (k.indexOf("unauthorized-domain") >= 0) { return "Ajoute declicenclasse.ca aux domaines autorisés dans Firebase."; }
  return "La connexion ne passe pas. Vérifie le réseau, puis réessaie.";
}
function direClasse(t) { el("classeMsg").textContent = t ? esp(t) : ""; if (t && el("vClasse").className.indexOf("vu") < 0) { dire(t); } }
function peutEssayer() { return typeof BroadcastChannel != "undefined"; }
/* ---- fenêtre ---- */
function majClasse() {
  var r = CL.role; ["clEntree", "clEleve", "clProf"].forEach(function (i) { el(i).style.display = "none"; }); el(r == "prof" ? "clProf" : (r == "eleve" ? "clEleve" : "clEntree")).style.display = "";
  el("bClasse").textContent = r ? CL.code : "Ma classe"; el("bClasse").className = r ? "enligne" : "";
  el("clPasBranchee").style.display = branche() ? "none" : ""; el("clNom").textContent = CL.nom; el("clNom").style.background = teinteDe(CL.nom); el("clCodeE").textContent = CL.code; el("clCodeP").textContent = CL.code; el("clEssaiP").style.display = CL.essai ? "" : "none";
  chaque("#clToiles button", function (b) { presse(b, parseInt(b.getAttribute("data-n"), 10) == CL.toile); }); el("clSortir").style.display = CL.toile ? "" : "none";
  r = classeGardee(); ["clReprendre", "clRepTxt"].forEach(function (i) { el(i).style.display = r ? "" : "none"; }); el("clReprendre").textContent = "Reprendre la classe " + r; el("clOuvrir").textContent = r ? "Ouvrir une nouvelle classe" : "Ouvrir ma classe";
}
function ouvrirClasse() { quitterAccueil(); if (typeof pvSecher == "function") { pvSecher(); } direClasse(""); majClasse(); if (CL.role) { peindreGalerie(); } ouvrir("vClasse"); }
function entrer(code, essai) {
  code = sansAccent(code).toUpperCase().split(" ").join(""); if (code.length != 5) { direClasse("Le code a cinq lettres. Demande-le à ton enseignant."); return; }
  if (!branche() && !peutEssayer()) { direClasse("La classe en ligne n'est pas encore branchée."); return; }
  direClasse("On ouvre la porte…"); el("clEntrer").disabled = true;
  reseau(essai).then(function (N) { return N.joindre(code); }).then(function () { CL.role = "eleve"; CL.code = code; CL.nom = CL.nom || surnom(); CL.tache = ""; suivreTout(); direClasse(""); majClasse(); })
    .catch(function (e) { if (CL.essai) { CL.net = null; } direClasse(motErreur(e && e.code)); }).then(function () { el("clEntrer").disabled = false; });
}
/* Le code de la classe ouverte reste sur l'appareil de l'enseignant : recharger la page ne la perd plus.
   Pour un essai, il reste seulement dans cet onglet. */
function coffreClasse() { try { return branche() ? window.localStorage : window.sessionStorage; } catch (e) { return null; } }
function classeGardee() { var c = ""; try { c = coffreClasse().getItem("tourbillon.maClasse") || ""; } catch (e) {} return c.length == 5 ? c : ""; }
function garderClasse(code) { try { if (code) { coffreClasse().setItem("tourbillon.maClasse", code); } else { coffreClasse().removeItem("tourbillon.maClasse"); } } catch (e) {} }
function devenirProf(code) { CL.role = "prof"; CL.code = code; CL.nom = "Enseignant"; garderClasse(code); suivreTout(); direClasse(""); majClasse(); monterMur(); }
function ouvrirMaClasse(essai) {
  var code = codeClasse(); direClasse(essai ? "" : "Connecte-toi dans la fenêtre Google…");
  reseau(essai).then(function (N) { return N.creer(code); }).then(function () { devenirProf(code); }).catch(function (e) { if (essai) { CL.net = null; } direClasse(motErreur(e && e.code)); });
}
function reprendreMaClasse(essai) {
  var code = classeGardee(); if (!code) { majClasse(); return; } direClasse("On rouvre ta classe…"); el("clReprendre").disabled = true;
  reseau(essai).then(function (N) {
    if (essai) { return N.reprendre(code); }
    return N.prof().then(function () { return N.joindre(code); }).then(function (c) { if (c.prof != N.uid()) { throw { code: "autreprof" }; } });
  }).then(function () { devenirProf(code); }).catch(function (e) {
    var k = e && e.code; if (essai) { CL.net = null; } if (k == "absente") { k = "disparue"; garderClasse(""); majClasse(); } direClasse(motErreur(k));
  }).then(function () { el("clReprendre").disabled = false; });
}
function suivreTout() {
  CL.net.suivreClasse(function (c) {
    if (!c || !c.ouverte) { if (CL.role == "eleve") { dire("La classe en ligne est fermée. " + (sortirClasse() ? "Ton dessin est revenu. « Refaire » montre la toile de l'équipe." : "Ton dessin reste sur ta toile.")); } return; }
    if (CL.role == "eleve" && c.tache && c.tache != CL.tache) { CL.tache = c.tache; proposerTache(c.tache); }
  });
  CL.net.suivreOeuvres(CL.role == "prof", function (L2) { var n = L2.length; if (CL.role == "prof" && n > CL.oeuvres.length && CL.recu) { dire("Une œuvre arrive dans la galerie."); } CL.recu = true; CL.oeuvres = L2; peindreGalerie(); });
}
function sortirClasse() { var R = quitterToile(); if (CL.net) { CL.net.quitter(); } if (CL.essai) { CL.net = null; } CL.role = ""; CL.code = ""; CL.oeuvres = []; CL.recu = false; CL.mur.forEach(function (m) { if (m.f) { m.f(); } }); CL.mur = []; majClasse(); return R; }
function proposerTache(code) { var Z = tacheParCode(code.split("-")[0]); if (!Z) { return; } el("propTitre").textContent = esp(Z.t); el("propTxt").textContent = "Ton enseignant te donne une tâche. Ton dessin actuel restera dans « Annuler »."; el("proposition").className = "vu"; el("propOui").onclick = function () { el("proposition").className = ""; quitterToile(); chaque(".voile.vu", function (v) { v.className = "voile"; }); lancerTache(Z); }; }
/* ---- galerie ---- */
function reduire(src, w, q) { var c = document.createElement("canvas"); c.width = w; c.height = Math.round(w * src.height / src.width); c.getContext("2d").drawImage(src, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", q); }
function envoyerOeuvre() {
  var c, img, o; if (vierge) { direClasse("Ta toile est encore vide."); return; }
  c = composer(); img = reduire(c, 1000, 0.82); if (img.length > 600000) { img = reduire(c, 800, 0.62); }
  o = { nom: CL.nom, titre: el("clTitre").value.trim().slice(0, 60), mot: el("clMot").value.trim().slice(0, 240), img: img };
  el("clEnvoyer").disabled = true; direClasse("L'œuvre part…");
  CL.net.envoyer(o).then(function () { direClasse("C'est envoyé! Ton enseignant l'accrochera dans la galerie."); el("clTitre").value = el("clMot").value = ""; }).catch(function (e) { direClasse(motErreur(e && e.code)); }).then(function () { el("clEnvoyer").disabled = false; });
}
function peindreGalerie() {
  var z = el(CL.role == "prof" ? "clMurProf" : "clMurEleve"); z.innerHTML = "";
  if (!CL.oeuvres.length) { z.appendChild(noeudM("p", CL.role == "prof" ? "Les œuvres des élèves arriveront ici. Elles restent cachées tant que tu ne les accroches pas." : "La galerie est encore vide.", "vide")); return; }
  CL.oeuvres.forEach(function (o) {
    var d = noeudM("figure", "", o.visible ? "accrochee" : ""), i = document.createElement("img"), c = noeudM("figcaption"), b; i.src = o.img; i.alt = o.titre || "Œuvre sans titre"; i.addEventListener("click", function () { montrerOeuvreClasse(o); }); d.appendChild(i);
    c.appendChild(noeudM("b", o.titre || "Sans titre")); c.appendChild(noeudM("small", o.nom)); d.appendChild(c);
    if (CL.role == "prof") { b = noeudM("button", o.visible ? "Décrocher" : "Accrocher", o.visible ? "" : "principal"); b.addEventListener("click", function () { CL.net.changerOeuvre(o.id, { visible: !o.visible }).catch(function (e) { direClasse(motErreur(e && e.code)); }); }); d.appendChild(b); b = noeudM("button", "Retirer"); b.addEventListener("click", function () { if (this.getAttribute("data-sur")) { CL.net.oterOeuvre(o.id); } else { this.setAttribute("data-sur", "1"); this.textContent = "Retirer pour de bon?"; } }); d.appendChild(b); }
    z.appendChild(d);
  });
}
/* nom distinct de montrerOeuvre (index.html), qui sert à « Exposer » */
function montrerOeuvreClasse(o) { el("grImg").src = o.img; el("grTitre").textContent = o.titre || "Sans titre"; el("grMot").textContent = o.mot || ""; el("grNom").textContent = o.nom; CL.vue = o.id; ouvrir("vGrande"); }
function voisine(s) { var L2 = CL.oeuvres.filter(function (o) { return o.visible || CL.role == "prof"; }), i = L2.map(function (o) { return o.id; }).indexOf(CL.vue); if (L2.length) { montrerOeuvreClasse(L2[(i + s + L2.length) % L2.length]); } }
/* ---- toiles partagées : on envoie seulement les pixels qui ont changé ---- */
function difference(a, b) {
  var A32 = new Uint32Array(a.data.buffer), B32 = new Uint32Array(b.data.buffer), x0 = L, y0 = H, x1 = -1, y1 = -1, x, y, k = 0, w, h, p, m, P, M, trou = false, i, j, c, r;
  for (y = 0; y < H; y++) { for (x = 0; x < L; x++, k++) { if (A32[k] != B32[k]) { if (x < x0) { x0 = x; } if (x > x1) { x1 = x; } if (y < y0) { y0 = y; } y1 = y; } } }
  if (x1 < 0) { return null; } w = x1 - x0 + 1; h = y1 - y0 + 1; p = new ImageData(w, h); m = new ImageData(w, h); P = new Uint32Array(p.data.buffer); M = new Uint32Array(m.data.buffer);
  for (y = 0; y < h; y++) { i = (y + y0) * L + x0; j = y * w; for (x = 0; x < w; x++, i++, j++) { if (A32[i] != B32[i]) { P[j] = B32[i]; M[j] = 0xff000000; if ((B32[i] >>> 24) < 255) { trou = true; } } } }
  function image(d, e, q) { c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").putImageData(d, 0, 0); if (e < 1) { var k2 = document.createElement("canvas"); k2.width = Math.max(1, Math.round(w * e)); k2.height = Math.max(1, Math.round(h * e)); k2.getContext("2d").drawImage(c, 0, 0, k2.width, k2.height); c = k2; } return q ? c.toDataURL("image/webp", q) : c.toDataURL("image/png"); }
  r = { x: x0, y: y0, w: w, h: h, img: image(p, 1), masque: trou ? image(m, 1) : "" };
  if (r.img.length > 220000) { r.img = image(p, 1, 0.9); } if (r.img.length > 700000) { r.img = image(p, 0.5, 0.85); } if (r.img.length > 700000) { r.img = image(p, 0.3); }
  return r;
}
function chargerImg(u) { return new Promise(function (ok) { var i; if (!u) { ok(null); return; } i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = u; }); }
function poserPiece(x, o, ims, k) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; if (ims[1]) { x.globalCompositeOperation = "destination-out"; x.drawImage(ims[1], o.x * k, o.y * k, o.w * k, o.h * k); } x.globalCompositeOperation = "source-over"; if (ims[0]) { x.drawImage(ims[0], o.x * k, o.y * k, o.w * k, o.h * k); } x.restore(); }
function enfiler(o) { CL.file.push(o); depiler(); }
function depiler() {
  var o; if (CL.occupe || !CL.file.length || dessin || (typeof PV != "undefined" && (PV.geste || PV.pate))) { if (CL.file.length && !CL.occupe) { clearTimeout(CL.t); CL.t = setTimeout(depiler, 200); } return; }
  CL.occupe = true; o = CL.file.shift();
  Promise.all([chargerImg(o.img), chargerImg(o.masque)]).then(function (ims) {
    var av, ap, i, n, q, dd, d0, d1, touche; CL.occupe = false; if (!CL.toile) { return; } if (dessin) { CL.file.unshift(o); depiler(); return; }
    av = ctx.getImageData(o.x, o.y, o.w, o.h); poserPiece(ctx, o, ims, 1); ap = ctx.getImageData(o.x, o.y, o.w, o.h); d0 = new Uint32Array(av.data.buffer); d1 = new Uint32Array(ap.data.buffer);
    /* les coups de pinceau des autres entrent aussi dans l'historique : « Annuler » n'enlève que les tiens */
    [CL.base].concat(hist).forEach(function (im, nu, T2) { var B; if (!im || T2.indexOf(im) != nu) { return; } B = new Uint32Array(im.data.buffer); for (i = 0; i < o.h; i++) { q = i * o.w; n = (i + o.y) * L + o.x; for (touche = 0; touche < o.w; touche++) { if (d0[q + touche] != d1[q + touche]) { B[n + touche] = d1[q + touche]; } } } });
    vierge = false; if (typeof PV != "undefined" && PV.gl && !PV.mort) { pvDessous(); } depiler();
  });
}
function partager() { var now, d; if (!CL.toile || CL.pause) { return; } now = ctx.getImageData(0, 0, L, H); d = difference(CL.base, now); CL.base = now; if (!d) { return; } d.cli = CL.cli; d.nom = CL.nom; CL.net.trait(CL.toile, d).catch(function (e) { direClasse(motErreur(e && e.code)); }); }
(function () { var m = memoriser, a = annuler, r = refaire; memoriser = function () { m(); partager(); }; annuler = function () { a(); partager(); }; refaire = function () { r(); partager(); }; })();
/* Le dessin de l'élève est mis de côté pendant la toile partagée : en mémoire (avec ses derniers « Annuler ») et sur l'appareil. */
function garderPerso() {
  if (vierge) { CL.perso = null; return; }
  clearTimeout(minuterieAuto); sauvegardeAuto();
  CL.perso = { hist: hist.slice(Math.max(0, posHist - 4), posHist + 1), papier: etat.papier, film: film.slice() };
}
function remettrePerso() {
  var P = CL.perso, commune; CL.perso = null; if (!P) { if (!vierge) { sauvegardeAuto(); } return false; }
  commune = vierge ? null : ctx.getImageData(0, 0, L, H);
  dessin = false; trait = null; arreterAnims(); clearTimeout(minuterieAuto);
  hist = P.hist; posHist = hist.length - 1; film = P.film; vierge = false; etat.papier = P.papier; majPapier();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.putImageData(hist[posHist], 0, 0);
  if (commune) { hist.push(commune); } /* « Refaire » ramène la toile de l'équipe */
  if (etat.outil == "vrai" && typeof PV != "undefined" && PV.gl && !PV.mort) { pvDessous(); pvVue(false); }
  majBoutons(); return true;
}
/* pendant la toile partagée, la sauvegarde de l'appareil garde le dessin personnel */
(function () { var s = sauvegardeAuto; sauvegardeAuto = function () { if (CL.toile) { return; } s(); }; })();
function joindreToile(n) {
  if (CL.toile == n) { fermer("vClasse"); return; } if (typeof pvSecher == "function") { pvSecher(); } arreterAnims();
  if (CL.toile) { detacherToile(); } else { garderPerso(); }
  CL.pause = true; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, L, H); vierge = true; hist = []; posHist = -1; memoriser(); etat.papier = "#ffffff"; majPapier(); CL.pause = false; CL.base = ctx.getImageData(0, 0, L, H); CL.file = []; CL.toile = n; CL.vus = {};
  CL.arret = CL.net.suivreTraits(n, function (o, id) {
    if (!o) { if (CL.vus[id]) { CL.vus = {}; CL.pause = true; CL.file = []; ctx.clearRect(0, 0, L, H); hist = []; posHist = -1; vierge = true; memoriser(); CL.pause = false; CL.base = ctx.getImageData(0, 0, L, H); dire("L'enseignant a remis la toile à neuf."); } return; }
    CL.vus[id] = true; if (o.cli != CL.cli) { enfiler(o); signaler(o.nom); }
  });
  majClasse(); fermer("vClasse"); el("equipe").className = "vu"; el("equipeTxt").textContent = "Toile " + n; el("equipeQui").textContent = "Vous dessinez ensemble."; dire("Toile partagée " + n + ". " + (CL.perso ? "Ton dessin à toi est gardé : il reviendra quand tu quitteras l'équipe." : "Ton trait paraît chez les autres quand tu lèves le doigt."));
}
function signaler(nom) { if (!nom) { return; } el("equipeQui").textContent = nom + " vient de dessiner."; el("equipeQui").style.color = teinteDe(nom); }
function detacherToile() { if (CL.arret) { CL.arret(); } CL.arret = null; CL.toile = 0; CL.file = []; el("equipe").className = ""; }
/* répond vrai si le dessin personnel est revenu */
function quitterToile() { if (!CL.toile) { return false; } if (typeof pvFin == "function") { pvFin(); pvSecher(); } detacherToile(); return remettrePerso(); }
/* ---- mur de l'enseignant : les huit toiles en direct ---- */
function monterMur() {
  var z = el("clToilesProf"); z.innerHTML = ""; CL.mur = [];
  [1, 2, 3, 4, 5, 6, 7, 8].forEach(function (n) {
    var d = noeudM("figure"), c = document.createElement("canvas"), x, m = { n: n, file: Promise.resolve(), ids: {} }, b, q = noeudM("figcaption"), s = noeudM("small", "Personne encore"); c.width = L; c.height = H; x = c.getContext("2d"); d.appendChild(c); q.appendChild(noeudM("b", "Toile " + n)); q.appendChild(s); d.appendChild(q);
    b = noeudM("button", "Rejoindre"); b.addEventListener("click", function () { joindreToile(n); }); d.appendChild(b); b = noeudM("button", "Remettre à neuf"); b.addEventListener("click", function () { var t = this; if (t.getAttribute("data-sur")) { CL.net.viderToile(n); t.removeAttribute("data-sur"); t.textContent = "Remettre à neuf"; } else { t.setAttribute("data-sur", "1"); t.textContent = "Tout effacer?"; setTimeout(function () { t.removeAttribute("data-sur"); t.textContent = "Remettre à neuf"; }, 4000); } }); d.appendChild(b); z.appendChild(d);
    m.f = CL.net.suivreTraits(n, function (o, id) { if (!o) { x.clearRect(0, 0, L, H); s.textContent = "Toile neuve"; return; } m.file = m.file.then(function () { return Promise.all([chargerImg(o.img), chargerImg(o.masque)]).then(function (i) { poserPiece(x, o, i, 1); s.textContent = o.nom + " vient de dessiner"; }); }); });
    CL.mur.push(m);
  });
}
/* ---- branchements ---- */
[1, 2, 3, 4, 5, 6, 7, 8].forEach(function (n) { var b = noeudM("button", "Toile " + n); b.setAttribute("data-n", n); b.addEventListener("click", function () { joindreToile(n); }); el("clToiles").appendChild(b); });
el("bClasse").addEventListener("click", ouvrirClasse); el("classeFermer").addEventListener("click", function () { fermer("vClasse"); });
el("clEntrer").addEventListener("click", function () { entrer(el("clCode").value, !branche()); }); el("clCode").addEventListener("keydown", function (e) { if (e.key == "Enter") { entrer(el("clCode").value, !branche()); } });
el("clOuvrir").addEventListener("click", function () { ouvrirMaClasse(!branche()); }); el("clReprendre").addEventListener("click", function () { reprendreMaClasse(!branche()); });
el("clAutre").addEventListener("click", function () { CL.nom = surnom(); majClasse(); }); el("clEnvoyer").addEventListener("click", envoyerOeuvre); el("clSortir").addEventListener("click", function () { var R = quitterToile(); majClasse(); direClasse(R ? "Ton dessin est revenu. Pour revoir la toile de l'équipe, touche « Refaire »." : "Tu travailles seul. Ce qui est sur ta toile y reste."); }); el("clQuitter").addEventListener("click", function () { sortirClasse(); fermer("vClasse"); });
el("clFin").addEventListener("click", function () { var t = this; if (!t.getAttribute("data-sur")) { t.setAttribute("data-sur", "1"); t.textContent = "Tout supprimer et fermer?"; setTimeout(function () { t.removeAttribute("data-sur"); t.textContent = "Fermer la classe"; }, 5000); return; } t.removeAttribute("data-sur"); t.textContent = "Fermer la classe"; direClasse("On range la classe…"); CL.net.fermerClasse().then(function () { garderClasse(""); sortirClasse(); direClasse("La classe est fermée. Les œuvres et les toiles sont supprimées."); }).catch(function (e) { direClasse(motErreur(e && e.code)); }); });
chaque("#clVues button", function (b) { b.addEventListener("click", function () { chaque("#clVues button", function (x) { presse(x, x == b); }); el("clMurProf").style.display = b.getAttribute("data-v") == "galerie" ? "" : "none"; el("clToilesProf").style.display = b.getAttribute("data-v") == "toiles" ? "" : "none"; }); });
el("grFermer").addEventListener("click", function () { fermer("vGrande"); }); el("grAvant").addEventListener("click", function () { voisine(-1); }); el("grApres").addEventListener("click", function () { voisine(1); });
el("equipeOuvrir").addEventListener("click", ouvrirClasse); el("propNon").addEventListener("click", function () { el("proposition").className = ""; });
el("profClasse").addEventListener("click", function () { if (CL.role != "prof") { fermer("vProf"); ouvrirClasse(); direClasse("Ouvre d'abord ta classe. Tu pourras ensuite envoyer la tâche à tous."); return; } CL.net.changerClasse({ tache: PROF.z.code + "-" + Date.now() }).then(function () { el("profMsg").textContent = "✓ La tâche est proposée à toute la classe " + CL.code + "."; }).catch(function (e) { el("profMsg").textContent = motErreur(e && e.code); }); });
if (window.location.hash.length == 6) { el("clCode").value = window.location.hash.slice(1); }
majClasse();


/* ---------- portes d'entrée ---------- */
chaque("#actions button", function (b) { b.title = b.textContent; });
function ouvrirAtelier3D() { if (window.ouvrir3D) { window.ouvrir3D(); return; } var s = document.createElement("script"); s.src = "js/atelier3d.js"; dire("L'atelier 3D s'installe…"); s.onload = function () { window.ouvrir3D(); }; s.onerror = function () { dire("L'atelier 3D n'arrive pas. Vérifie la connexion."); }; document.body.appendChild(s); }
el("b3D").addEventListener("click", ouvrirAtelier3D); el("a3D").addEventListener("click", ouvrirAtelier3D);
el("bMusee").addEventListener("click", ouvrirMusee); el("aMusee").addEventListener("click", ouvrirMusee);
el("aPeindre").addEventListener("click", function () { quitterAccueil(); if (etat.taille < 26) { etat.taille = 26; } cliquer("#ongPeinture"); var c = el("cTaille"); if (c) { c.value = etat.taille; } });

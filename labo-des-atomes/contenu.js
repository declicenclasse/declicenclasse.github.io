/* Le labo des atomes : tout le contenu (textes, réactions, défi, liens aux programmes).
   Coordonnées des molécules : unités du monde moléculaire, un lien mesure environ 1,1. */
export const EL = {
  H:  { nom: 'hydrogène', r: .42, c: '#f4f6fa', l: '#33415c' },
  C:  { nom: 'carbone',   r: .62, c: '#33373f', l: '#ffffff' },
  O:  { nom: 'oxygène',   r: .60, c: '#e03127', l: '#ffffff' },
  Na: { nom: 'sodium',    r: .78, c: '#8d55d6', l: '#ffffff' },
  Fe: { nom: 'fer',       r: .78, c: '#8f9aa6', l: '#1c2733' },
  Mg: { nom: 'magnésium', r: .74, c: '#58b368', l: '#ffffff' },
  Ca: { nom: 'calcium',   r: .84, c: '#4f9e6a', l: '#ffffff' },
  X:  { nom: 'protéine',  r: .55, c: '#f0b84a', l: '#ffffff' },
  Y:  { nom: 'colorant',  r: .55, c: '#e8568f', l: '#ffffff' },
  B:  { nom: 'pigment brun', r: .62, c: '#7a4420', l: '#ffffff' }
};

/* ---------- petites molécules ---------- */
const eau = [['O',0,.2],['H',-.8,-.42],['H',.8,-.42]], eauB = [[0,1],[0,2]];
const co2 = [['O',-1.18,0],['C',0,0],['O',1.18,0]], co2B = [[0,1,2],[1,2,2]];
const o2 = [['O',-.56,0],['O',.56,0]], o2B = [[0,1,2]];
const h2o2 = [['O',-.55,0],['O',.55,0],['H',-1.1,.82],['H',1.1,-.82]], h2o2B = [[0,1],[0,2],[1,3]];
const acetique = [['C',-1.15,0],['C',0,.12],['O',.62,1.08],['O',.8,-.78],['H',-1.55,.95],['H',-2.1,-.35],['H',-1.05,-1,.35],['H',1.72,-.7]];
const acetiqueB = [[0,1],[1,2,2],[1,3],[0,4],[0,5],[0,6],[3,7]];

/* la molécule de couleur du chou : la cyanidine, C15H11O6 (vraie structure, dessinée à plat) */
const COS = Math.sqrt(3) / 2;
const hexa = (cx, cy) => [0,1,2,3,4,5].map(i => [cx + Math.sin(i*Math.PI/3), cy + Math.cos(i*Math.PI/3)]); // 0 = haut, sens horaire
function cyanidine() {
  const A = hexa(-2*COS, 0), R = hexa(0, 0), Bc = [3*COS, 1.5], B = hexa(Bc[0], Bc[1]);
  const a = [], b = [];
  const at = (e, p, s = 1) => { a.push([e, p[0]*s, p[1]*s]); return a.length - 1; };
  // cycle A : 0 haut, 1 et 2 soudés au cycle voisin, 3 bas, 4 bas gauche, 5 haut gauche
  const A_ = A.map(p => at('C', p));
  const O1 = at('O', R[0]), C2 = at('C', R[1]), C3 = at('C', R[2]), C4 = at('C', R[3]);
  const B_ = B.map(p => at('C', p));
  [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]].forEach(([i,j]) => { b.push([A_[i],A_[j]]); b.push([B_[i],B_[j]]); });
  b.push([A_[1],O1],[O1,C2],[C2,C3],[C3,C4],[C4,A_[2]],[C2,B_[4]]);
  const dehors = (c, i, e, d) => [c[0] + Math.sin(i*Math.PI/3)*(1+d), c[1] + Math.cos(i*Math.PI/3)*(1+d)];
  const poseH = (par, c, i) => { b.push([par, at('H', dehors(c, i, 'H', .78))]); };
  const poseOH = (par, c, i, k) => { const p = dehors(c, i, 'O', .95), o = at('O', p); b.push([par, o]);
    const an = i*Math.PI/3 + k*.95, h = at('H', [p[0]+Math.sin(an)*.8, p[1]+Math.cos(an)*.8]); b.push([o, h]); return h; };
  const cA = [-2*COS,0], cR = [0,0];
  poseH(A_[0], cA, 0); poseH(A_[4], cA, 4); poseH(C4, cR, 3);
  const h7 = poseOH(A_[5], cA, 5, 1);
  poseOH(A_[3], cA, 3, 1); poseOH(C3, cR, 2, 1);
  poseH(B_[0], Bc, 0); poseH(B_[3], Bc, 3); poseH(B_[5], Bc, 5);
  poseOH(B_[1], Bc, 1, -1); const h4 = poseOH(B_[2], Bc, 2, 1);
  return { a, b, h7, h4 };
}
const CY = cyanidine();
/* dans le jus de chou violet, il manque déjà un hydrogène (celui de la position 7) */
const cyV = CY.a.map((x, i) => i === CY.h7 ? null : x);
const sansNul = (a, b) => { const m = {}; const na = []; a.forEach((x, i) => { if (x) { m[i] = na.length; na.push(x); } });
  return { a: na, b: b.filter(([i, j]) => i in m && j in m).map(([i, j, o]) => [m[i], m[j], o]), m }; };
const V = sansNul(cyV, CY.b), PO7 = V.m[CY.b.find(x => x[1] === CY.h7)[0]], H4 = V.m[CY.h4], PO4 = V.m[CY.b.find(x => x[1] === CY.h4)[0]];
const tous = (n, sauf = []) => Array.from({ length: n }, (_, i) => i).filter(i => !sauf.includes(i));

/* catéchol : la petite molécule de la pomme qui brunit, C6H4(OH)2 */
const cat = (() => { const h = hexa(0, 0), a = h.map(p => ['C', ...p]), b = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]];
  const d = (i, k) => [Math.sin(i*Math.PI/3)*k, Math.cos(i*Math.PI/3)*k];
  [2,3,4].concat(1).forEach(i => { a.push(['H', ...d(i, 1.78)]); b.push([i, a.length-1]); });
  [5,0].forEach((i, k) => { a.push(['O', ...d(i, 1.98)]); const o = a.length-1; b.push([i, o]); const p = d(i, 1.98);
    a.push(['H', p[0] + (k ? .78 : -.72), p[1] + (k ? .2 : -.38)]); b.push([o, a.length-1]); });
  return { a, b }; })();
const catH = [11, 13];

/* un bout de la longue molécule de cire : chaque maillon = 1 carbone et 2 hydrogènes */
const cire = (() => { const a = [], b = [], n = 9;
  for (let i = 0; i < n; i++) { const y = i % 2 ? .32 : -.32, s = i % 2 ? 1 : -1; a.push(['C', i*.98, y]); if (i) b.push([i-1, i]); }
  for (let i = 0; i < n; i++) { const y = i % 2 ? .32 : -.32, s = i % 2 ? 1 : -1;
    a.push(['H', i*.98 - .3, y + s*.82, .5]); b.push([i, a.length-1]); a.push(['H', i*.98 + .3, y + s*.82, -.5]); b.push([i, a.length-1]); }
  a.push(['H', -.82, .12]); b.push([0, a.length-1]);
  return { a, b, n }; })();
const cireLibre = [0, 1, cire.n, cire.n+1, cire.n+2, cire.n+3], cireBout = cire.a.length - 1;

/* ---------- réactions ----------
   mols : réactifs (n nom, p position, a atomes, b liens). prod : produits (s places à remplir, garde : morceau qui reste entier).
   Dans b d'un produit, 100+i désigne l'atome i du morceau gardé. */
export const RX = {
  bica: { geste: 'Glisse une molécule contre l’autre.', teinte: ['#5fb7b0', '#0f4a56'],
    mols: [
      { n: 'bicarbonate de soude', p: [-3.5, .5], a: [['C',0,0],['O',0,1.18],['O',-1.02,-.6],['O',1.02,-.6],['H',1.78,-1.05],['Na',-2.2,-1.15]], b: [[0,1,2],[0,2],[0,3],[3,4],[2,5,0]] },
      { n: 'acide acétique, dans le vinaigre', p: [3.7, .5], a: acetique, b: acetiqueB }],
    prod: [
      { n: 'gaz carbonique', gaz: 1, p: [-4.4, 2.5], s: co2, b: co2B },
      { n: 'eau', p: [-.7, 2.4], s: eau, b: eauB },
      { n: 'acétate de sodium', p: [4, 1.9], garde: { mol: 1, i: tous(8, [7]) }, s: [['Na', 2.15, -1.2]], b: [[103, 0, 0]] }],
    fin: 'Le gaz carbonique n’existait pas avant. C’est lui qui fait mousser!',
    fx: 'froid' },
  acide: { geste: 'Glisse l’acide contre la molécule de couleur.', teinte: ['#d78fae', '#5a2145'], ech: .8,
    mols: [
      { n: 'molécule de couleur, violette', p: [-1.5, 1.2], a: V.a, b: V.b, aura: '#8a4fd0', fixe: 1 },
      { n: 'acide acétique, dans le vinaigre', p: [4.6, -2.9], a: acetique, b: acetiqueB }],
    prod: [
      { n: 'molécule de couleur, rose', p: [-1.5, 1.2], garde: { mol: 0, i: tous(V.a.length) }, s: [CY.a[CY.h7]], b: [[100 + PO7, 0]], aura: '#ff4f86' },
      { n: 'reste de l’acide', p: [4.6, -2.9], garde: { mol: 1, i: tous(8, [7]) }, s: [], b: [] }],
    reserve: [[1, -3.6]],
    fin: 'Un hydrogène de plus, et la molécule paraît rose.' },
  base: { geste: 'Glisse la base contre la molécule de couleur.', teinte: ['#7cc4b4', '#123f55'], ech: .8,
    mols: [
      { n: 'molécule de couleur, violette', p: [-1.5, 1.2], a: V.a, b: V.b, aura: '#8a4fd0', fixe: 1 },
      { n: 'particule de la base', p: [4.8, -3], a: [['O',0,.2],['H',.8,-.42]], b: [[0,1]] }],
    prod: [
      { n: 'molécule de couleur, bleu-vert', p: [-1.5, 1.2], garde: { mol: 0, i: tous(V.a.length, [H4]) }, s: [], b: [], aura: '#17b7a0' },
      { n: 'eau', p: [4.8, -3], garde: { mol: 1, i: [0,1] }, s: [['H',-.8,-.42]], b: [[100,0]] }],
    reserve: [[1, -3.6]],
    fin: 'Un hydrogène de moins, et la molécule paraît bleu-vert.' },
  dent: { geste: 'Glisse une molécule jusqu’à l’enzyme.', teinte: ['#8fa6e0', '#27306e'], enzyme: [0, .2],
    mols: [
      { n: 'peroxyde d’hydrogène', p: [-4.7, 1], a: h2o2, b: h2o2B },
      { n: 'peroxyde d’hydrogène', p: [4.7, 1], a: h2o2, b: h2o2B }],
    prod: [
      { n: 'oxygène', gaz: 1, p: [0, 3.3], s: o2, b: o2B },
      { n: 'eau', p: [-4.5, 2.2], s: eau, b: eauB },
      { n: 'eau', p: [4.5, 2.2], s: eau, b: eauB }],
    fin: 'L’enzyme est intacte : elle recommence tout de suite avec d’autres molécules.', fx: 'chaud' },
  clou: { geste: 'Glisse un oxygène contre le fer.', teinte: ['#93b9c4', '#24434f'],
    mols: [
      { n: 'fer', p: [0, -.2], a: [['Fe',-.82,.82],['Fe',.82,.82],['Fe',-.82,-.82],['Fe',.82,-.82]], b: [], fixe: 1 },
      { n: 'oxygène', p: [-4.8, 1.4], a: o2, b: o2B }, { n: 'oxygène', p: [4.8, 1.4], a: o2, b: o2B }, { n: 'oxygène', p: [0, 3.6], a: o2, b: o2B }],
    prod: [
      { n: 'oxyde de fer (rouille)', p: [-3.6, 2.2], s: [['O',0,.72],['Fe',-1.12,.1],['Fe',1.12,.1],['O',-2.1,-.72],['O',2.1,-.72]], b: [[0,1],[0,2],[1,3,2],[2,4,2]], aura: '#c4601c' },
      { n: 'oxyde de fer (rouille)', p: [3.6, 2.2], s: [['O',0,.72],['Fe',-1.12,.1],['Fe',1.12,.1],['O',-2.1,-.72],['O',2.1,-.72]], b: [[0,1],[0,2],[1,3,2],[2,4,2]], aura: '#c4601c' }],
    fin: 'Le fer et l’oxygène forment une nouvelle substance : la rouille.' },
  pomme: { geste: 'Glisse une molécule jusqu’à l’enzyme.', teinte: ['#d3b56c', '#5b4116'], enzyme: [0, -.6], ech: .92,
    mols: [
      { n: 'molécule de la pomme', p: [-4.4, .4], a: cat.a, b: cat.b },
      { n: 'molécule de la pomme', p: [4.4, .4], a: cat.a.map(([e,x,y]) => [e,-x,y]), b: cat.b },
      { n: 'oxygène de l’air', p: [0, 3.4], a: o2, b: o2B }],
    prod: [
      { n: 'molécule changée, qui brunira', p: [-4.6, 1.1], garde: { mol: 0, i: tous(14, catH) }, s: [], b: [], aura: '#8a4b1c' },
      { n: 'molécule changée, qui brunira', p: [4.6, 1.1], garde: { mol: 1, i: tous(14, catH) }, s: [], b: [], aura: '#8a4b1c' },
      { n: 'eau', p: [-1.25, 3], s: eau, b: eauB }, { n: 'eau', p: [1.25, 3], s: eau, b: eauB }],
    fin: 'Ces molécules changées s’accrochent ensuite entre elles : voilà le brun.' },
  bougie: { geste: 'Glisse un oxygène contre la cire.', teinte: ['#e79a4a', '#5e2410'],
    mols: [
      { n: 'longue molécule de cire', p: [-.6, -.3], a: cire.a, b: cire.b, fixe: 1, ancre: [2.4, 0] },
      { n: 'oxygène de l’air', p: [-4.9, 2.6], a: o2, b: o2B }, { n: 'oxygène de l’air', p: [-5.2, -.4], a: o2, b: o2B }, { n: 'oxygène de l’air', p: [-4.7, -3.2], a: o2, b: o2B }],
    prod: [
      { n: 'gaz carbonique', gaz: 1, p: [-4.7, 3.5], s: co2, b: co2B }, { n: 'gaz carbonique', gaz: 1, p: [-.6, 3.5], s: co2, b: co2B },
      { n: 'eau', p: [-5, 1.4], s: eau, b: eauB }, { n: 'eau', p: [-2.2, 1.4], s: eau, b: eauB },
      { n: 'cire, plus courte', p: [-.2, .3], garde: { mol: 0, i: tous(cire.a.length, cireLibre), at: { [cireBout]: [1.14, -.55] } }, s: [], b: [[102, 100 + cireBout]], ancre: [3.6, 0] }],
    fin: 'Maillon par maillon, la cire devient des gaz invisibles.', fx: 'feu' }
};

export const FORMES = {
  H2O: [eau, eauB], CO2: [co2, co2B], O2: [o2, o2B], Ac: [acetique, acetiqueB],
  Sucre: [[...hexa(0,0).map((p,i) => [i === 1 ? 'O' : 'C', ...p]), ['O',-1.7,-1],['O',0,-1.95],['O',1.7,-1],['C',-1.65,.95],['O',0,1.95],['O',-1.7,1.98]], [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[4,6],[3,7],[2,8],[5,9],[0,10],[9,11]]],
  Lact: [[['C',-1.1,-.2],['C',0,.3],['C',1.1,-.2],['O',0,1.4],['O',1.2,-1.3],['O',2.05,.45]], [[0,1],[1,2],[1,3],[2,4,2],[2,5]]],
  Cello: [[['C',-.6,0],['O',.5,0],['H',-1.1,.8],['H',-1.1,-.8]], [[0,1],[0,2],[0,3]]],
  M: [[['C',0,0],['H',-.8,.6],['H',.8,.6]], [[0,1],[0,2]]],
  Craie: [[['Ca',-1.5,0],['C',.4,0],['O',1.5,0],['O',-.15,1],['O',-.15,-1]], [[1,2,2],[1,3],[1,4]]],
  Mg: [[['Mg',0,0]], []], MgO: [[['Mg',-.62,0],['O',.62,0]], [[0,1,2]]],
  Brun: [[...hexa(0,0).map(p => ['B', ...p]), ['O',0,1.95],['O',-1.7,-1]], [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[4,7]]],
  Cire: [cire.a.map(([e,x,y,z]) => [e, x-3.9, y, z||0]).concat([['H', 4.75, -.1]]), cire.b.concat([[8, cire.a.length]])],
  Rouille: [RX.clou.prod[0].s, RX.clou.prod[0].b], Quin: [cat.a.filter((_, i) => !catH.includes(i)).slice(0, 12), cat.b.filter(([i,j]) => i < 10 && j < 10).concat([[5,10],[0,11]])],
  Pig: [V.a, V.b], X: [[['X',0,0]], []], Y: [[['Y',0,0]], []]
};

export const INDICES = { gaz: 'Des bulles ou un gaz', couleur: 'Une nouvelle couleur', chaleur: 'De la chaleur', froid: 'Du froid', lumiere: 'De la lumière' };

/* ---------- les six expériences ---------- */
export const EXP = [
  { id: 'bica', nom: 'Le volcan', pt: '#f2b01e', produits: 'Bicarbonate de soude et vinaigre',
    q: 'On verse du vinaigre sur du bicarbonate de soude. D’où viendront les bulles?',
    o: ['De l’air caché dans la poudre', 'Du vinaigre qui se met à bouillir', 'D’un nouveau gaz qui se forme'], r: 2,
    actions: [['go', 'Verser le vinaigre']], observe: 'Regarde bien la mousse et la température.', vu: 'Ça mousse et ça refroidit! D’où sort tout ce gaz? Entrons dans le mélange.',
    vues: [{ rx: 'bica' }], essaim: ['CO2', 'CO2', 'H2O'], monte: 1,
    grand: 'Dans le flacon, ce choc se répète des milliards de milliards de fois.',
    vrai: 'Les atomes se sont assemblés autrement et ont formé un gaz qui n’existait pas : le gaz carbonique.',
    ind: ['gaz', 'froid'], crayon: 'Explique pourquoi les bulles montrent qu’il y a eu un changement chimique.',
    formule: 'NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂',
    note: 'En vrai, l’échange se fait en deux temps : l’acide donne un hydrogène, puis le morceau obtenu se sépare en eau et en gaz carbonique. Le résultat est le même.',
    secu: ['Porte des lunettes de sécurité.', 'Ne bouche jamais le contenant : le gaz doit pouvoir sortir.', 'Place le contenant dans un plateau et essuie ce qui déborde.', 'On ne goûte jamais une expérience, même avec des produits de cuisine.'] },
  { id: 'chou', nom: 'Le jus de chou', pt: '#8a4fd0', produits: 'Jus de chou rouge, vinaigre, eau et bicarbonate',
    q: 'On ajoute du vinaigre dans du jus de chou rouge. Qu’arrivera-t-il aux molécules de couleur?',
    o: ['Elles changeront un peu', 'Elles disparaîtront', 'Elles deviendront du vinaigre'], r: 0,
    actions: [['acide', 'Vinaigre'], ['eau', 'Eau'], ['base', 'Bicarbonate']], observe: 'Ajoute un liquide dans chaque bécher et compare.', vu: 'Trois liquides, trois résultats. Pourquoi la couleur change-t-elle? Allons voir une molécule.',
    vues: [{ nom: 'Avec le vinaigre', rx: 'acide' }, { nom: 'Avec le bicarbonate', rx: 'base' }], essaim: ['Pig', 'H2O', 'H2O'],
    grand: 'Un seul petit hydrogène en plus ou en moins, et toute la couleur change.',
    vrai: 'Dans un acide, chaque molécule de couleur gagne un hydrogène. Dans une base, elle en perd un. Sa forme change, donc sa couleur aussi.',
    ind: ['couleur'], crayon: 'Le jus de chou devient rose dans le jus de citron. Que peux-tu conclure sur le citron? Pourquoi?',
    note: 'La molécule de couleur est la cyanidine, avec sa vraie structure. Dans le chou, elle porte aussi des sucres, qu’on n’a pas dessinés. Une base plus forte peut même la défaire et donner du jaune.',
    secu: ['Un adulte coupe le chou et verse l’eau chaude.', 'Porte des lunettes de sécurité.', 'Utilise seulement des produits de cuisine. Jamais d’eau de Javel ni de nettoyant.', 'On ne goûte pas les mélanges.'] },
  { id: 'dent', nom: 'Le dentifrice d’éléphant', pt: '#ef6f9a', produits: 'Peroxyde d’hydrogène, savon et levure',
    q: 'On verse un peu de levure dans du peroxyde et du savon. À quoi servira la levure?',
    o: ['Elle se changera en mousse', 'Elle aidera la réaction à aller plus vite', 'Elle ajoutera du savon'], r: 1,
    actions: [['go', 'Verser la levure']], observe: 'Regarde la mousse et la température.', vu: 'Toute cette mousse avec si peu de levure! Entrons dans le liquide.',
    vues: [{ rx: 'dent' }], essaim: ['O2', 'O2', 'H2O'], monte: 1,
    grand: 'Le savon emprisonne l’oxygène dans des bulles. C’est ce qui fait la mousse.',
    vrai: 'La levure contient une enzyme qui aide le peroxyde à se défaire très vite en eau et en oxygène. L’enzyme, elle, reste intacte.',
    ind: ['gaz', 'chaleur'], crayon: 'L’enzyme est-elle un ingrédient ou une aide? Explique avec ce que tu as vu.',
    formule: '2 H₂O₂ → 2 H₂O + O₂',
    note: 'L’enzyme (la catalase) est dessinée comme une seule grosse forme verte. En vrai, elle contient des dizaines de milliers d’atomes.',
    secu: ['Utilise seulement du peroxyde à 3 % (pharmacie). La mousse sera plus modeste qu’à l’écran.', 'Un adulte verse le peroxyde. Lunettes et gants pour tout le monde.', 'Place le contenant dans un grand plateau.', 'Ne touche pas la mousse et ne la goûte pas.'] },
  { id: 'clou', nom: 'Le clou', pt: '#c4601c', produits: 'Fer, oxygène et eau',
    q: 'On oublie un clou dans l’eau pendant deux semaines. D’où viendra la rouille?',
    o: ['D’une saleté qui colle au clou', 'Du fer qui fond lentement', 'Du fer qui s’unit à l’oxygène'], r: 2,
    actions: [['go', 'Laisser passer 14 jours']], observe: 'Compare les deux bocaux.', vu: 'Un seul clou a rouillé. Regardons à la surface de celui-là.',
    vues: [{ rx: 'clou' }], essaim: ['Rouille', 'O2', 'H2O'],
    grand: 'Sans eau, la même réaction est si lente qu’on ne la voit presque pas.',
    vrai: 'Les atomes de fer se sont unis à l’oxygène. La rouille est une nouvelle substance, orange et friable.',
    ind: ['couleur'], crayon: 'Comment protéger une bicyclette de la rouille? Utilise les mots fer, oxygène et eau.',
    formule: '4 Fe + 3 O₂ → 2 Fe₂O₃',
    note: 'La vraie rouille contient aussi de l’eau, et ses atomes forment un grand réseau plutôt que de petits groupes séparés.',
    secu: ['Choisis des clous ordinaires en acier : les clous galvanisés rouillent très peu.', 'Attention aux pointes.', 'Lave-toi les mains après avoir touché la rouille.', 'Identifie les bocaux pour l’observation des jours suivants.'] },
  { id: 'pomme', nom: 'La pomme', pt: '#d5392f', produits: 'Pomme, air et jus de citron',
    q: 'On met du jus de citron sur une moitié de pomme. Pourquoi brunira-t-elle moins?',
    o: ['Le citron ralentit la réaction', 'Le citron cache la couleur', 'Le citron nourrit la pomme'], r: 0,
    actions: [['go', 'Laisser passer 1 heure']], observe: 'Compare les deux moitiés.', vu: 'La moitié sans citron a bruni. Entrons dans cette moitié-là.',
    vues: [{ rx: 'pomme' }], essaim: ['Quin', 'Quin', 'H2O'],
    grand: 'L’acide du citron empêche l’enzyme de bien travailler. Sa vitamine C défait aussi le début du brun.',
    vrai: 'Une enzyme de la pomme aide l’oxygène à prendre des hydrogènes à certaines molécules, qui brunissent ensuite. Le citron ralentit tout cela.',
    ind: ['couleur'], crayon: 'Tu prépares une salade de fruits pour demain. Comment garder les pommes belles? Explique.',
    formule: '2 C₆H₄(OH)₂ + O₂ → 2 C₆H₄O₂ + 2 H₂O',
    note: 'On montre le catéchol, la plus simple des molécules de ce type. Celles de la pomme (des polyphénols) sont plus grosses, mais réagissent de la même façon.',
    secu: ['Un adulte coupe la pomme.', 'Vérifie les allergies de la classe.', 'Ne mange pas les morceaux qui ont servi à l’expérience.'] },
  { id: 'bougie', nom: 'La bougie', pt: '#ee8420', produits: 'Cire et oxygène',
    q: 'Une bougie allumée raccourcit peu à peu. Où va la cire?',
    o: ['Elle coule, et c’est tout', 'Elle se change en gaz invisibles', 'Elle disparaît pour toujours'], r: 1,
    actions: [['allume', 'Allumer'], ['eteint', 'Éteindre']], observe: 'Regarde la cire près de la mèche, puis la flamme.', vu: 'Deux choses se passent à la fois : la cire fond, et la cire brûle.',
    vues: [{ nom: 'La cire fond', phys: 1 }, { nom: 'La cire brûle', rx: 'bougie' }], essaim: ['CO2', 'H2O', 'CO2'], monte: 1,
    grand: 'La cire qui fond reste de la cire. La cire qui brûle ne reviendra jamais.',
    vrai: 'Dans la flamme, la cire s’unit à l’oxygène et devient du gaz carbonique et de la vapeur d’eau, qu’on ne voit pas.',
    ind: ['chaleur', 'lumiere', 'gaz'], crayon: 'Nomme un changement physique et un changement chimique dans une bougie. Comment les reconnais-tu?',
    formule: 'C₂₅H₅₂ + 38 O₂ → 25 CO₂ + 26 H₂O',
    note: 'On montre la combustion de deux maillons seulement. Dans une vraie flamme, la cire s’évapore et se casse en morceaux avant de brûler. La cire est un mélange : C₂₅H₅₂ est un exemple.',
    secu: ['Seul un adulte allume la bougie. Vérifie les règles de l’école sur les flammes nues.', 'Cheveux attachés, manches serrées, papiers loin de la flamme.', 'Pose la bougie sur une assiette qui ne brûle pas, avec de l’eau tout près.', 'Éteins avec un couvercle et laisse refroidir la cire.'] }
];

/* ---------- le défi ---------- */
export const DEFI = [
  { t: 'Un glaçon fond', v: 'p', m: ['etat', 'H2O', 'solide', 'liquide'], e: 'Ce sont les mêmes molécules d’eau, plus libres de bouger. On peut les regeler.' },
  { t: 'Du papier brûle', v: 'c', m: ['swap', ['Cello','O2'], ['CO2','H2O']], e: 'Le papier s’unit à l’oxygène. Les gaz et les cendres sont de nouvelles substances.' },
  { t: 'La glace sèche « fume »', v: 'p', m: ['etat', 'CO2', 'solide', 'gaz'], e: 'Du gaz carbonique gelé passe directement à l’état de gaz. La « fumée » est faite de gouttelettes d’eau de l’air refroidi.', s: 'Glace sèche : jamais à mains nues, jamais dans un contenant fermé, toujours dans une pièce aérée.' },
  { t: 'Des bonbons à la menthe tombent dans du cola', v: 'p', m: ['etat', 'CO2', 'dissous', 'gaz'], e: 'Le gaz était déjà dans le cola. Les bonbons l’aident seulement à sortir d’un coup.', s: 'À faire dehors, en reculant tout de suite, avec des lunettes.' },
  { t: 'Une tranche de pain grille', v: 'c', m: ['swap', ['Sucre','X'], ['Brun','H2O']], e: 'La chaleur fait réagir les sucres et les protéines : de nouvelles substances brunes se forment. Impossible de « dégriller » le pain!' },
  { t: 'On écrase une craie', v: 'p', m: ['casse', 'Craie'], e: 'Les morceaux sont plus petits, mais c’est toujours de la craie.' },
  { t: 'Un œuf cuit', v: 'c', m: ['chaine'], e: 'La chaleur déroule les protéines, qui s’accrochent ensuite entre elles pour de bon. On ne peut pas revenir à l’œuf cru.' },
  { t: 'Du sucre se dissout dans l’eau', v: 'p', m: ['etat', 'Sucre', 'solide', 'dissous'], e: 'Les molécules de sucre se dispersent entre les molécules d’eau. Si l’eau s’évapore, on retrouve le sucre.' },
  { t: 'Un feu d’artifice éclate', v: 'c', m: ['swap', ['Mg','Mg','O2'], ['MgO','MgO']], e: 'Des poudres de métal, comme le magnésium, s’unissent très vite à l’oxygène : lumière, chaleur et nouvelles substances.' },
  { t: 'Des couleurs tourbillonnent dans du lait et du savon', v: 'p', m: ['melange', 'H2O', 'Y'], e: 'Le savon pousse le gras et les colorants. Tout se mélange, mais rien de nouveau ne se forme.' },
  { t: 'Du lait surit', v: 'c', m: ['swap', ['Sucre'], ['Lact','Lact']], e: 'Des bactéries changent le sucre du lait en acide. L’odeur et le goût viennent de cette nouvelle substance.' },
  { t: 'Une bougie est allumée', v: 'd', m: ['swap', ['M','O2','M','O2','O2'], ['CO2','H2O','CO2','H2O']], e: 'La cire fond près de la mèche : c’est physique. Puis elle brûle dans la flamme : c’est chimique.' }
];

/* ---------- liens aux programmes ---------- */
export const PROG = {
  on: [
    ['C2.5', 'décrire des changements chimiques de la matière comme étant des changements entraînant la formation d’autres substances, et déterminer des indicateurs d’un changement chimique.', 'Les six expériences et la conclusion.'],
    ['C2.4', 'décrire des changements physiques de la matière comme étant des changements d’état, de volume ou de forme n’entraînant pas la formation d’une autre substance.', 'La cire qui fond et le défi.'],
    ['C2.3', 'décrire des changements d’état de la matière observés à la maison, dans la communauté ou dans la nature.', 'Glace sèche, glaçon et cire fondue.'],
    ['C2.6', 'expliquer des changements d’état qui peuvent se produire lorsque la matière absorbe ou libère de l’énergie thermique.', 'La cire qu’on chauffe avec la glissière.'],
    ['A1.2', 'utiliser une démarche expérimentale et les habiletés connexes pour effectuer des expériences.', 'Prédire, observer, vérifier avec le modèle.'],
    ['A1.4', 'respecter les consignes de santé et de sécurité à suivre durant les expériences scientifiques et technologiques […].', 'Les consignes de chaque expérience.'],
    ['A1.5', 'communiquer les résultats de ses recherches et de ses expériences en utilisant la terminologie propre aux sciences et à la technologie […].', '« À ton crayon ».']],
  qc: [
    ['A.5.b', 'Démontrer que des changements chimiques (ex. : cuisson, combustion, oxydation, réaction acide-base) modifient les propriétés de la matière.', 'Bougie, clou, pomme, chou, volcan.'],
    ['A.5.a', 'Démontrer que des changements physiques (ex. : déformation, cassure, broyage, changement d’état) ne modifient pas les propriétés de la matière.', 'Cire qui fond, glaçon, craie écrasée.'],
    ['A.4.a', 'Reconnaître qu’il y a conservation de la quantité de matière lors d’une transformation.', 'Tous les atomes du départ servent à la fin.'],
    ['A.2.c', 'Distinguer une substance soluble dans l’eau d’une substance non soluble dans l’eau.', 'Le sucre qui se dissout (défi).']]
};

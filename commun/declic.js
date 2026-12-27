/* Déclic en classe : ajoute le bouton « Plein écran » aux activités qui n'en ont pas.
   Appel : script src="../commun/declic.js" data-place=".entete" defer, dans l'en-tête de la page.
   data-place : où mettre le bouton (sélecteur; à la fin de chaque élément trouvé).
                Sans data-place, le bouton flotte en haut à droite.
   data-suivre : à ajouter si l'outil redessine son en-tête en cours de route. */
(function () {
  var moi = document.currentScript, d = document, racine = d.documentElement;
  var place = moi && moi.getAttribute("data-place"), suivre = moi && moi.hasAttribute("data-suivre");
  var demander = racine.requestFullscreen || racine.webkitRequestFullscreen;
  /* Safari sur iPhone ne sait pas mettre une page en plein écran : pas de bouton qui ne ferait rien. */
  if (!demander) { return; }

  function actif() { return !!(d.fullscreenElement || d.webkitFullscreenElement); }
  function dansCadre() { try { return window.self !== window.top; } catch (e) { return true; } }
  /* Intégré dans une autre page qui bloque le plein écran : on ouvre l'activité dans son onglet. */
  function secours() { if (dansCadre()) { window.open(location.href, "_blank"); } }
  function basculer() {
    if (actif()) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
    try { var p = demander.call(racine); if (p && p.catch) { p.catch(secours); } } catch (e) { secours(); }
  }
  function libelle(b) {
    var t = actif() ? "Quitter" : "Plein écran";
    b.querySelector("span").textContent = t;
    b.setAttribute("aria-label", actif() ? "Quitter le plein écran" : "Plein écran");
  }
  function fabriquer() {
    var b = d.createElement("button");
    b.type = "button"; b.className = "dc-plein dc-ajoute";
    b.appendChild(d.createElement("span")); b.addEventListener("click", basculer); libelle(b);
    return b;
  }
  function poser() {
    if (!place) {
      if (!d.querySelector("body > .dc-coin")) { var c = fabriquer(); c.classList.add("dc-coin"); d.body.appendChild(c); }
      return;
    }
    d.querySelectorAll(place).forEach(function (e) { if (!e.querySelector(".dc-ajoute")) { e.appendChild(fabriquer()); } });
  }
  function maj() { d.querySelectorAll(".dc-ajoute").forEach(libelle); }
  function depart() {
    d.querySelectorAll(".dc-ajoute").forEach(function (b) { b.remove(); });
    poser();
    if (suivre && window.MutationObserver) { new MutationObserver(poser).observe(d.body, { childList: true, subtree: true }); }
  }
  d.addEventListener("fullscreenchange", maj); d.addEventListener("webkitfullscreenchange", maj);
  if (d.readyState === "loading") { d.addEventListener("DOMContentLoaded", depart); } else { depart(); }
})();

/* =========================================================
   Arranque mínimo (se carga en el <head>, antes de pintar)
   - Marca que hay JavaScript (para activar animaciones).
   - Si la intro ya se vio en esta sesión, la saltea.
   ========================================================= */
(function () {
  var html = document.documentElement;
  html.classList.add("js");
  try {
    var yaVista = sessionStorage.getItem("santamesa:intro") === "1";
    var reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (yaVista || reducir) html.classList.add("skip-intro");
  } catch (e) {
    html.classList.add("skip-intro");
  }
})();

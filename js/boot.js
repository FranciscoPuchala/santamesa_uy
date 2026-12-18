/* =========================================================
   Arranque mínimo (se carga en el <head>, antes de pintar)
   - Marca que hay JavaScript (para activar animaciones).
   - Si la intro ya se vio en esta sesión, la saltea.
   - La página siempre abre arriba: no restaura el scroll al
     recargar y descarta anclas internas viejas (#catalogo…).
     Solo se respetan los links compartidos de un producto o
     de una colección (#producto/… y #coleccion/…).
   ========================================================= */
(function () {
  var html = document.documentElement;
  html.classList.add("js");
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (location.hash && !/^#(producto|coleccion)\//.test(location.hash)) {
    history.replaceState(null, "", location.pathname + location.search);
  }
  try {
    var yaVista = sessionStorage.getItem("santamesa:intro") === "1";
    var reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (yaVista || reducir) html.classList.add("skip-intro");
  } catch (e) {
    html.classList.add("skip-intro");
  }
})();

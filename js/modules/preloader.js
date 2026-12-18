/* =========================================================
   Preloader: espera tipografías + imagen principal (con un
   tiempo mínimo para que el logo termine de dibujarse) y
   después levanta el telón. Avisa con el evento "sm:ready".
   ========================================================= */
window.SM = window.SM || {};

SM.preloader = (function () {
  "use strict";

  const html = document.documentElement;
  const MINIMO = 2100;
  const MAXIMO = 4500;

  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

  function imagenCargada(img) {
    if (!img || img.complete) return Promise.resolve();
    return new Promise((r) => {
      img.addEventListener("load", r, { once: true });
      img.addEventListener("error", r, { once: true });
    });
  }

  function listo() {
    SM.preloader.listoEn = performance.now();
    html.classList.add("is-ready");
    document.dispatchEvent(new CustomEvent("sm:ready"));
  }

  function init() {
    const el = document.getElementById("preloader");

    if (!el || html.classList.contains("skip-intro")) {
      if (el) el.remove();
      requestAnimationFrame(listo);
      return;
    }

    const recursos = Promise.all([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      imagenCargada(document.querySelector(".hero__arch img")),
      esperar(MINIMO),
    ]);

    Promise.race([recursos, esperar(MAXIMO)]).then(() => {
      el.classList.add("is-done");
      try {
        sessionStorage.setItem("santamesa:intro", "1");
      } catch (e) {
        /* sin acceso a sessionStorage */
      }
      setTimeout(listo, 450);
      setTimeout(() => el.remove(), 1600);
    });
  }

  return { init };
})();

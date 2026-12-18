/* =========================================================
   Utilidades compartidas
   ========================================================= */
window.SM = window.SM || {};

SM.dom = (function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  function debounce(fn, espera = 150) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), espera);
    };
  }

  /* Ejecuta como máximo una vez por cuadro de animación */
  function rafThrottle(fn) {
    let id = null;
    let ultimosArgs;
    return (...args) => {
      ultimosArgs = args;
      if (id) return;
      id = requestAnimationFrame(() => {
        id = null;
        fn(...ultimosArgs);
      });
    };
  }

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  function escapeHtml(texto) {
    return String(texto ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* Minúsculas y sin tildes, para buscar "comunion" y encontrar "Comunión" */
  function normalizar(texto) {
    return String(texto ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function formatearPrecio(valor) {
    if (valor === null || valor === undefined || valor === "") return null;
    const { codigo, locale } = SM.config.moneda;
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: codigo,
      maximumFractionDigits: 0,
    }).format(valor);
  }

  function formatearNumero(n) {
    return new Intl.NumberFormat("es-UY").format(n);
  }

  const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

  const storage = {
    get(clave, porDefecto) {
      try {
        const v = localStorage.getItem(clave);
        return v ? JSON.parse(v) : porDefecto;
      } catch (e) {
        return porDefecto;
      }
    },
    set(clave, valor) {
      try {
        localStorage.setItem(clave, JSON.stringify(valor));
      } catch (e) {
        /* modo privado o sin espacio: se ignora */
      }
    },
  };

  /* ---------- Bloqueo de scroll (contador para capas superpuestas) ---------- */
  let bloqueos = 0;
  function bloquearScroll() {
    bloqueos += 1;
    document.documentElement.classList.add("is-locked");
  }
  function desbloquearScroll() {
    bloqueos = Math.max(0, bloqueos - 1);
    if (!bloqueos) document.documentElement.classList.remove("is-locked");
  }

  /* ---------- <dialog> con animación de salida ---------- */
  function abrirDialogo(dialogo) {
    if (dialogo.open) return;
    dialogo.classList.remove("is-closing");
    dialogo.showModal();
    bloquearScroll();
    // Si hay avisos en pantalla, que queden por encima del diálogo
    if (SM.toast && SM.toast.alFrente) SM.toast.alFrente();
  }

  function cerrarDialogo(dialogo) {
    return new Promise((resolve) => {
      if (!dialogo.open) return resolve();

      let terminado = false;
      const terminar = (e) => {
        if (e && (e.target !== dialogo || e.pseudoElement)) return;
        if (terminado) return;
        terminado = true;
        dialogo.removeEventListener("animationend", terminar);
        dialogo.classList.remove("is-closing");
        dialogo.close();
        desbloquearScroll();
        resolve();
      };

      if (reducedMotion.matches) return terminar();
      dialogo.classList.add("is-closing");
      dialogo.addEventListener("animationend", terminar);
      setTimeout(terminar, 450);
    });
  }

  function scrollA(selector) {
    const destino = typeof selector === "string" ? $(selector) : selector;
    if (!destino) return;
    destino.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" });
  }

  return {
    $,
    $$,
    reducedMotion,
    finePointer,
    debounce,
    rafThrottle,
    clamp,
    escapeHtml,
    normalizar,
    formatearPrecio,
    formatearNumero,
    plural,
    storage,
    bloquearScroll,
    desbloquearScroll,
    abrirDialogo,
    cerrarDialogo,
    scrollA,
  };
})();

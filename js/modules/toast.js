/* =========================================================
   Avisos breves (toasts) con acción opcional (ej. "Deshacer")
   ========================================================= */
window.SM = window.SM || {};

SM.toast = (function () {
  "use strict";

  const MAX = 3;

  /* Re-apila la región en la capa superior (por encima de diálogos abiertos) */
  function alFrente() {
    const region = document.querySelector("[data-toasts]");
    if (!region || !region.children.length || typeof region.showPopover !== "function") return;
    try {
      if (region.matches(":popover-open")) region.hidePopover();
      region.showPopover();
    } catch (e) {
      /* navegador sin soporte completo de popover */
    }
  }

  function mostrar(texto, { icono = "i-check", accion = null, duracion = 4200 } = {}) {
    const region = document.querySelector("[data-toasts]");
    if (!region) return;

    const el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    el.innerHTML = `
      <span class="toast__icon" aria-hidden="true"><svg class="icon"><use href="#${icono}"></use></svg></span>
      <p class="toast__text"></p>`;
    el.querySelector(".toast__text").textContent = texto;

    let timer;
    const cerrar = () => {
      clearTimeout(timer);
      if (el.classList.contains("is-leaving")) return;
      el.classList.add("is-leaving");
      el.addEventListener("animationend", () => el.remove(), { once: true });
      setTimeout(() => el.remove(), 400);
    };

    if (accion) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "toast__action";
      btn.textContent = accion.texto;
      btn.addEventListener("click", () => {
        accion.alHacer();
        cerrar();
      });
      el.appendChild(btn);
    }

    region.appendChild(el);
    while (region.children.length > MAX) region.firstElementChild.remove();
    alFrente();

    timer = setTimeout(cerrar, duracion);
    el.addEventListener("pointerenter", () => clearTimeout(timer));
    el.addEventListener("pointerleave", () => (timer = setTimeout(cerrar, 1800)));
  }

  return { mostrar, alFrente };
})();

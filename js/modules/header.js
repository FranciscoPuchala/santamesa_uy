/* =========================================================
   Header: estado al hacer scroll, se oculta al bajar y vuelve
   al subir, barra de progreso, "volver arriba", sección activa
   en el menú y menú móvil.
   ========================================================= */
window.SM = window.SM || {};

SM.header = (function () {
  "use strict";

  const { $, $$, rafThrottle, reducedMotion } = SM.dom;

  let header, progreso, toTop, menuBtn, menu;
  let ultimoY = 0;
  let menuAbierto = false;

  function ocultar(valor) {
    if (header.classList.contains("is-hidden") === valor) return;
    header.classList.toggle("is-hidden", valor);
    document.documentElement.style.setProperty("--sticky-top", valor ? "0px" : "var(--header-h)");
  }

  function actualizar() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, y / max) : 0;

    progreso.style.setProperty("--progress", p.toFixed(4));
    toTop.style.setProperty("--progress", p.toFixed(4));
    toTop.classList.toggle("is-visible", y > window.innerHeight * 1.2);
    header.classList.toggle("is-scrolled", y > 24);

    if (!menuAbierto) {
      if (y > ultimoY + 6 && y > window.innerHeight * 0.6) ocultar(true);
      else if (y < ultimoY - 6 || y < 80) ocultar(false);
    }
    ultimoY = y;
  }

  /* ---------- Menú móvil ---------- */
  function abrirMenu() {
    menuAbierto = true;
    ocultar(false);
    menu.classList.add("is-open");
    header.classList.add("menu-open");
    menuBtn.setAttribute("aria-expanded", "true");
    menuBtn.setAttribute("aria-label", "Cerrar menú");
    SM.dom.bloquearScroll();
    setTimeout(() => {
      const primero = $("a", menu);
      if (primero) primero.focus({ preventScroll: true });
    }, 350);
  }

  function cerrarMenu() {
    if (!menuAbierto) return;
    menuAbierto = false;
    menu.classList.remove("is-open");
    header.classList.remove("menu-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Abrir menú");
    SM.dom.desbloquearScroll();
  }

  /* ---------- Sección activa ---------- */
  function seccionActiva() {
    const links = $$("[data-nav]");
    if (!("IntersectionObserver" in window) || !links.length) return;

    const porId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
    const io = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((e) => {
          if (!e.isIntersecting) return;
          links.forEach((a) => {
            a.classList.remove("is-active");
            a.removeAttribute("aria-current");
          });
          const link = porId.get(e.target.id);
          if (link) {
            link.classList.add("is-active");
            link.setAttribute("aria-current", "true");
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    porId.forEach((_, id) => {
      const s = document.getElementById(id);
      if (s) io.observe(s);
    });
  }

  function init() {
    header = $("#header");
    progreso = $(".scroll-progress");
    toTop = $("[data-to-top]");
    menuBtn = $(".menu-toggle");
    menu = $("#mobile-menu");

    window.addEventListener("scroll", rafThrottle(actualizar), { passive: true });
    actualizar();

    toTop.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" })
    );

    menuBtn.addEventListener("click", () => (menuAbierto ? cerrarMenu() : abrirMenu()));
    menu.addEventListener("click", (e) => {
      if (e.target.closest("a")) cerrarMenu();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menuAbierto) {
        cerrarMenu();
        menuBtn.focus();
      }
    });
    document.addEventListener("click", (e) => {
      if (menuAbierto && e.target.closest("[data-open-pedido]")) cerrarMenu();
    });
    window.matchMedia("(min-width: 960px)").addEventListener("change", (e) => {
      if (e.matches) cerrarMenu();
    });

    seccionActiva();
  }

  return { init, cerrarMenu };
})();

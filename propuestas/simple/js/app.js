/* =========================================================
   BOCETO "SIMPLE" · Arranque: menú, buscador y navegación
   ========================================================= */
(function () {
  "use strict";

  const { $, $$, escapeHtml: e } = SM.dom;

  const menu = $("[data-menu-movil]");
  const buscador = $("[data-buscador]");
  const botonBuscar = $("[data-abrir-busqueda]");

  /* ---------- Menús armados con las categorías ---------- */
  function armarNavegacion() {
    const cats = SM.store.categorias;

    // Compu: una fila con desplegables para las subcategorías
    $("[data-nav]").innerHTML =
      cats
        .map((c) => {
          const subs = c.subcategorias.length
            ? `<div class="nav__sub">${c.subcategorias
                .map((s) => `<a href="#coleccion/${c.id}/${s.id}">${e(s.nombre)}</a>`)
                .join("")}</div>`
            : "";
          return `<li class="nav__item">
              <a class="nav__link" href="#coleccion/${c.id}" data-ruta="${c.id}">${e(c.nombreCorto || c.nombre)}${
                subs ? '<span class="nav__flecha" aria-hidden="true"></span>' : ""
              }</a>${subs}
            </li>`;
        })
        .join("") + `<li class="nav__item"><a class="nav__link" href="#catalogo">Ver todo</a></li>`;

    // Celular: lista con subcategorías plegables
    $("[data-nav-movil]").innerHTML =
      `<a href="#" data-ruta="inicio">Inicio</a>` +
      cats
        .map((c) =>
          c.subcategorias.length
            ? `<details>
                <summary>${e(c.nombre)}<span class="nav__flecha" aria-hidden="true"></span></summary>
                <a href="#coleccion/${c.id}">Ver todo</a>
                ${c.subcategorias.map((s) => `<a href="#coleccion/${c.id}/${s.id}">${e(s.nombre)}</a>`).join("")}
              </details>`
            : `<a href="#coleccion/${c.id}" data-ruta="${c.id}">${e(c.nombre)}</a>`
        )
        .join("") +
      `<a href="#catalogo">Todo el catálogo</a>`;

    // Pie
    $("[data-pie-categorias]").innerHTML = cats
      .map((c) => `<li><a href="#coleccion/${c.id}">${e(c.nombre)}</a></li>`)
      .join("");
  }

  /* ---------- Menú de celular ---------- */
  function abrirMenu() {
    menu.showModal();
  }

  function cerrarMenu() {
    if (menu.open) menu.close();
  }

  $("[data-abrir-menu]").addEventListener("click", abrirMenu);
  $("[data-cerrar-menu]").addEventListener("click", cerrarMenu);
  menu.addEventListener("click", (ev) => {
    // Tocar fuera del panel (el fondo oscuro) o elegir un link lo cierra
    if (ev.target === menu || ev.target.closest("a")) cerrarMenu();
  });

  /* ---------- Buscador desplegable ---------- */
  function mostrarBuscador(ver) {
    buscador.hidden = !ver;
    botonBuscar.setAttribute("aria-expanded", String(ver));
    if (ver) $("input", buscador).focus();
  }

  botonBuscar.addEventListener("click", () => mostrarBuscador(buscador.hidden));
  buscador.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      mostrarBuscador(false);
      botonBuscar.focus();
    }
  });

  /* ---------- Al cambiar de página ---------- */
  window.addEventListener("hashchange", () => {
    cerrarMenu();
    const enBusqueda = location.hash.startsWith("#buscar/");
    if (!enBusqueda) {
      buscador.hidden = true;
      botonBuscar.setAttribute("aria-expanded", "false");
      $("input", buscador).value = "";
    }
  });

  /* ---------- Consultas sobre una categoría sin productos ---------- */
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-consultar-tema]");
    if (!b) return;
    SM.contacto.enviar(`¡Hola Santa Mesa! Quería consultar por ${b.dataset.consultarTema}. ¡Gracias!`);
  });

  SM.tienda.iniciar({
    vistas: SM.vistas,
    main: $("[data-vista]"),
    alCargar: armarNavegacion,
  });
})();

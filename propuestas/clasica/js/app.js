/* =========================================================
   BOCETO "CLÁSICA" · Arranque: menús, buscador y cabecera
   ========================================================= */
(function () {
  "use strict";

  const { $, escapeHtml: e } = SM.dom;

  const cabecera = $("[data-cabecera]");
  const menu = $("[data-menu]");
  const buscador = $("[data-buscador]");
  const botonBuscar = $("[data-abrir-busqueda]");

  /* ---------- Menús armados con las colecciones ---------- */
  function armarNavegacion() {
    const cats = SM.store.categorias;

    // Mega menú (compu)
    $("[data-mega]").innerHTML =
      `<div class="mega__cols">` +
      cats
        .map((c) => {
          const cant = SM.store.contar(c.id);
          const subs = c.subcategorias.length
            ? `<ul>${c.subcategorias.map((s) => `<li><a href="#coleccion/${c.id}/${s.id}">${e(s.nombre)}</a></li>`).join("")}</ul>`
            : cant
              ? ""
              : `<p class="mega__pronto">Muy pronto</p>`;
          return `<div class="mega__col"><h3><a href="#coleccion/${c.id}">${e(c.nombre)}</a></h3>${subs}</div>`;
        })
        .join("") +
      `</div>
       <a class="mega__destacado" href="#coleccion/ocasiones/navidad">
         <img src="${SM.tienda.img("assets/img/galeria/mesa-navidad-decoflo.webp")}" alt="" width="480" height="640" loading="lazy">
         <span>Mesa de Navidad</span>
       </a>`;

    // Menú de pantalla completa (celular)
    $("[data-menu-nav]").innerHTML =
      cats
        .map((c) => {
          const cant = SM.store.contar(c.id);
          const subs = c.subcategorias.length
            ? `<div class="menu__subs">${c.subcategorias
                .map((s) => `<a href="#coleccion/${c.id}/${s.id}">${e(s.nombre)}</a>`)
                .join("")}</div>`
            : "";
          return `<div class="menu__grupo">
              <a class="menu__principal" href="#coleccion/${c.id}">${e(c.nombre)} <small>${cant || "Muy pronto"}</small></a>
              ${subs}
            </div>`;
        })
        .join("") +
      `<div class="menu__grupo"><a class="menu__principal" href="#catalogo">Todo el catálogo <small>${SM.store.productos.length}</small></a></div>
       <a class="menu__ig" href="${SM.config.instagram.url}" target="_blank" rel="noopener">
         <svg class="icon" aria-hidden="true"><use href="#i-instagram" /></svg> @${SM.config.instagram.usuario}
       </a>`;

    // Pie
    $("[data-pie-categorias]").innerHTML = cats
      .map((c) => `<li><a href="#coleccion/${c.id}">${e(c.nombre)}</a></li>`)
      .join("");
  }

  /* ---------- Menú de celular ---------- */
  $("[data-abrir-menu]").addEventListener("click", () => menu.showModal());
  $("[data-cerrar-menu]").addEventListener("click", () => menu.close());
  menu.addEventListener("click", (ev) => {
    if (ev.target.closest("a[href^='#']")) menu.close();
  });

  /* ---------- Mega menú: se cierra al elegir (aunque el mouse siga encima) ---------- */
  const mega = $(".nav__mega-item");
  mega.addEventListener("click", (ev) => {
    if (!ev.target.closest(".mega a")) return;
    ev.target.closest("a").blur();
    mega.classList.add("is-cerrado");
  });
  mega.addEventListener("mouseleave", () => mega.classList.remove("is-cerrado"));

  /* ---------- Buscador ---------- */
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
  // Al buscar, el resultado tiene su propio filtro: el panel se cierra
  buscador.addEventListener("submit", () => setTimeout(() => mostrarBuscador(false), 0));

  window.addEventListener("hashchange", () => {
    if (menu.open) menu.close();
  });

  /* ---------- Cabecera: sombra al bajar ---------- */
  let pegada = false;
  SM.dom.alScroll(({ y }) => {
    const ahora = y > 8;
    if (ahora !== pegada) cabecera.classList.toggle("is-pegada", (pegada = ahora));
  }, () => ({ y: window.scrollY }));

  /* ---------- Consultas sobre una colección sin productos ---------- */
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

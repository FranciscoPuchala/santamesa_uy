/* =========================================================
   Catálogo: colecciones, filtros, buscador y grilla.
   Al filtrar, las tarjetas se reacomodan con animación FLIP.
   Cada colección tiene su link: #coleccion/<id> o #coleccion/<id>/<subcategoría>
   ========================================================= */
window.SM = window.SM || {};

SM.catalog = (function () {
  "use strict";

  const { $, $$, escapeHtml, normalizar, formatearPrecio, plural, debounce, reducedMotion } = SM.dom;
  const EASE = "cubic-bezier(.22,1,.36,1)";

  const estado = { categoria: "todas", sub: null, busqueda: "" };
  const cache = new Map();
  let el = {};
  let token = 0;
  let primerRender = true;

  /* Entrada de las tarjetas la primera vez que se acercan a la pantalla */
  const ioTarjetas =
    "IntersectionObserver" in window && !reducedMotion.matches
      ? new IntersectionObserver(
          (entradas) =>
            entradas.forEach((e) => {
              if (!e.isIntersecting) return;
              ioTarjetas.unobserve(e.target);
              e.target.classList.add("is-in");
            }),
          { rootMargin: "0px 0px 80px 0px" }
        )
      : null;

  /* ---------- Datos ---------- */
  function filtrar() {
    const palabras = normalizar(estado.busqueda).split(/\s+/).filter(Boolean);
    return SM.store.productos.filter(
      (p) =>
        (estado.categoria === "todas" || p.categoria === estado.categoria) &&
        (!estado.sub || p.subcategoria === estado.sub) &&
        palabras.every((w) => p._busqueda.includes(w))
    );
  }

  function tituloColeccion(c) {
    const nombre = escapeHtml(c.nombre);
    if (!c.destacado || !c.nombre.includes(c.destacado)) return nombre;
    const d = escapeHtml(c.destacado);
    return nombre.replace(d, `<em>${d}</em>`);
  }

  /* ---------- Colecciones ---------- */
  function renderColecciones() {
    const cont = $("[data-collections]");
    if (!cont) return;
    cont.innerHTML = SM.store.categorias
      .map((c, i) => {
        const n = SM.store.contar(c.id);
        const portada = c.portada
          ? `<img src="${escapeHtml(c.portada)}" alt="" width="640" height="640" loading="lazy" decoding="async">`
          : `<span class="collection-card__soon" aria-hidden="true"><svg class="collection-card__mark"><use href="#logo-mark"></use></svg></span>`;
        const subs = c.subcategorias.length
          ? `<p class="collection-card__subs">${c.subcategorias.map((s) => escapeHtml(s.nombre)).join(" · ")}</p>`
          : "";
        return `
        <a class="collection-card${n ? "" : " is-soon"}" href="#coleccion/${escapeHtml(c.id)}" data-filtro="${escapeHtml(c.id)}" data-reveal data-i="${i % 4}">
          <div class="collection-card__media">
            ${portada}
            <span class="collection-card__count">${n ? plural(n, "diseño", "diseños") : "Muy pronto"}</span>
          </div>
          <div class="collection-card__body">
            <h3 class="collection-card__title">${tituloColeccion(c)}</h3>
            <p class="collection-card__desc">${escapeHtml(c.descripcion)}</p>
            ${subs}
            <span class="collection-card__cta">Ver colección <svg class="icon" aria-hidden="true"><use href="#i-arrow-right"></use></svg></span>
          </div>
        </a>`;
      })
      .join("");
    SM.reveal.aplicarVariables(cont);
    $$("[data-reveal]", cont).forEach(SM.reveal.observar);
  }

  function renderFooter() {
    const lista = $("[data-footer-collections]");
    if (!lista) return;
    lista.innerHTML =
      SM.store.categorias
        .map((c) => `<li><a href="#coleccion/${escapeHtml(c.id)}" data-filtro="${escapeHtml(c.id)}">${escapeHtml(c.nombre)}</a></li>`)
        .join("") + `<li><a href="#catalogo" data-filtro="todas">Ver catálogo completo</a></li>`;
  }

  /* ---------- Filtros ---------- */
  function renderFiltros() {
    const opciones = [{ id: "todas", nombreCorto: "Todo" }, ...SM.store.categorias];
    opciones.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.dataset.filtro = c.id;
      b.setAttribute("aria-pressed", String(c.id === estado.categoria));
      const n = c.id === "todas" ? SM.store.productos.length : SM.store.contar(c.id);
      b.innerHTML = `${escapeHtml(c.nombreCorto || c.nombre)} <sup>${n}</sup>`;
      el.filtros.appendChild(b);
    });
  }

  function renderSubfiltros() {
    const cat = estado.categoria === "todas" ? null : SM.store.categoria(estado.categoria);
    const subs = cat ? cat.subcategorias : [];
    el.subfiltros.hidden = !subs.length;
    if (!subs.length) {
      el.subfiltros.replaceChildren();
      return;
    }
    const opciones = [{ id: "", nombre: "Todas", n: SM.store.contar(cat.id) }].concat(
      subs.map((s) => ({ id: s.id, nombre: s.nombre, n: SM.store.contar(cat.id, s.id) }))
    );
    el.subfiltros.innerHTML = opciones
      .map(
        (o) =>
          `<button type="button" class="subchip" data-sub="${escapeHtml(o.id)}" aria-pressed="${String((estado.sub || "") === o.id)}">${escapeHtml(o.nombre)} <sup>${o.n}</sup></button>`
      )
      .join("");
  }

  function moverIndicador(animar = true) {
    const activo = $('[aria-pressed="true"]', el.filtros);
    if (!activo) return;
    const ind = el.indicador;
    if (!animar) ind.style.transition = "none";
    ind.style.width = `${activo.offsetWidth}px`;
    ind.style.height = `${activo.offsetHeight}px`;
    ind.style.transform = `translate(${activo.offsetLeft}px, ${activo.offsetTop}px)`;
    if (!animar) {
      void ind.offsetWidth;
      ind.style.transition = "";
    }

    // En celular, centra el chip activo en la fila desplazable
    const fila = el.filtros.parentElement;
    if (fila.scrollWidth > fila.clientWidth) {
      const destino = activo.offsetLeft - (fila.clientWidth - activo.offsetWidth) / 2;
      fila.scrollTo({ left: destino, behavior: animar && !reducedMotion.matches ? "smooth" : "auto" });
    }
  }

  /* ruta: "todas", "ocasiones" u "ocasiones/navidad" */
  function setCategoria(ruta, { desplazar = false } = {}) {
    const r = ruta === "todas" ? null : SM.store.resolver(ruta);
    const id = r ? r.categoria : "todas";
    const cambioCategoria = id !== estado.categoria;
    estado.categoria = id;
    estado.sub = r ? r.sub : null;
    $$(".chip", el.filtros).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filtro === id)));
    if (cambioCategoria || el.subfiltros.hidden) renderSubfiltros();
    else $$(".subchip", el.subfiltros).forEach((b) => b.setAttribute("aria-pressed", String((estado.sub || "") === b.dataset.sub)));
    moverIndicador();
    aplicar();
    // Filtrar no cambia la dirección (así al recargar la página abre arriba).
    // Si se entró con un link de colección, se limpia para no repetir el salto.
    if (/^#coleccion\//.test(location.hash)) history.replaceState(history.state, "", location.pathname + location.search);
    if (desplazar) SM.dom.scrollA("#catalogo");
  }

  /* ---------- Tarjetas ---------- */
  function tarjeta(p) {
    if (cache.has(p.id)) return cache.get(p.id);

    const nodo = el.plantilla.content.firstElementChild.cloneNode(true);
    const cat = SM.store.categoria(p.categoria);
    nodo.dataset.id = p.id;

    const media = $(".product-card__media", nodo);
    media.setAttribute("aria-label", `Ver detalle de ${p.nombre}`);

    const img = document.createElement("img");
    img.src = p.imagenes[0];
    img.alt = p.nombre;
    img.width = 640;
    img.height = 640;
    img.loading = "lazy";
    img.decoding = "async";

    if (p.presentacion === "servilleta") {
      const servilleta = document.createElement("span");
      servilleta.className = "product-card__napkin";
      servilleta.appendChild(img);
      media.prepend(servilleta);
    } else {
      img.className = "product-card__img";
      media.prepend(img);
    }

    $(".product-card__tags", nodo).innerHTML = p.etiquetas
      .map((t) => `<span class="tag ${SM.productModal.claseEtiqueta(t)}">${escapeHtml(t)}</span>`)
      .join("");
    const sub = SM.store.subcategoria(p.categoria, p.subcategoria);
    $(".product-card__cat", nodo).textContent = sub ? sub.nombre : cat.nombreCorto || cat.nombre;

    const titulo = $(".product-card__title a", nodo);
    titulo.textContent = p.nombre;
    titulo.href = `#producto/${p.id}`;

    $(".product-card__meta", nodo).textContent = p.tipo || "";

    const precio = formatearPrecio(p.precio);
    const precioEl = $(".price", nodo);
    precioEl.textContent = precio || "Consultar precio";
    precioEl.classList.toggle("price--consultar", !precio);

    const consultar = $("[data-consultar]", nodo);
    consultar.setAttribute("aria-label", `Consultar por ${SM.contacto.canal} sobre ${p.nombre}`);
    consultar.title = `Consultar por ${SM.contacto.canal}`;
    $("use", consultar).setAttribute("href", SM.contacto.tieneWhatsApp ? "#i-whatsapp" : "#i-instagram");

    cache.set(p.id, nodo);
    return nodo;
  }

  /* ---------- Grilla con animación FLIP ---------- */

  /* Animación de salida de cada tarjeta (la deja invisible con fill "forwards").
     Se guarda aparte porque la tarjeta sale de la página y getAnimations() no
     devuelve animaciones de nodos desconectados: si no se cancela a mano, al
     volver a esa categoría la tarjeta reaparece invisible. */
  const salidas = new WeakMap();

  function cancelarSalida(n) {
    const a = salidas.get(n);
    if (a) {
      a.cancel();
      salidas.delete(n);
    }
  }

  /* Deja la tarjeta en su estado normal y visible antes de volver a mostrarla */
  function prepararTarjetas(nodos) {
    nodos.forEach((n) => {
      cancelarSalida(n);
      n.classList.remove("is-in");
    });
  }

  async function actualizarGrilla(lista, animar) {
    const miTurno = ++token;
    $$(".skeleton-card", el.grilla).forEach((s) => s.remove());

    if (!animar) {
      const nodos = lista.map(tarjeta);
      prepararTarjetas(nodos);
      el.grilla.replaceChildren(...nodos);
      nodos.forEach((n) => n.getAnimations().forEach((a) => a.cancel()));
      if (primerRender && ioTarjetas) {
        nodos.forEach((n, i) => {
          n.style.setProperty("--i", i % 4);
          ioTarjetas.observe(n);
        });
      }
      return;
    }

    const actuales = $$(".product-card", el.grilla);
    const ids = new Set(lista.map((p) => p.id));
    const salientes = actuales.filter((n) => !ids.has(n.dataset.id));
    // Al filtrar, la entrada la maneja la animación FLIP
    if (ioTarjetas) cache.forEach((n) => ioTarjetas.unobserve(n));

    if (salientes.length) {
      await Promise.all(
        salientes.map((n) => {
          cancelarSalida(n);
          const salida = n.animate(
            [
              { opacity: 1, transform: "scale(1)" },
              { opacity: 0, transform: "scale(.94)" },
            ],
            { duration: 200, easing: "cubic-bezier(.55,0,.75,.25)", fill: "forwards" }
          );
          salidas.set(n, salida);
          return salida.finished.catch(() => {});
        })
      );
      if (miTurno !== token) return;
    }

    const antes = new Map();
    $$(".product-card", el.grilla).forEach((n) => {
      if (ids.has(n.dataset.id)) antes.set(n.dataset.id, n.getBoundingClientRect());
    });

    const nodos = lista.map(tarjeta);
    prepararTarjetas(nodos);
    el.grilla.replaceChildren(...nodos);
    // Ya conectadas, getAnimations() sí ve las animaciones anteriores (FLIP o entrada a medias)
    nodos.forEach((n) => n.getAnimations().forEach((a) => a.cancel()));

    let entrantes = 0;
    nodos.forEach((n) => {
      const previo = antes.get(n.dataset.id);
      if (previo) {
        const ahora = n.getBoundingClientRect();
        const dx = previo.left - ahora.left;
        const dy = previo.top - ahora.top;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          n.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], {
            duration: 620,
            easing: EASE,
          });
        }
      } else {
        n.animate(
          [
            { opacity: 0, transform: "translateY(28px) scale(.97)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 650, delay: Math.min(entrantes++, 10) * 55, easing: EASE, fill: "backwards" }
        );
      }
    });
  }

  function aplicar({ animar = true } = {}) {
    const lista = filtrar();
    el.contador.innerHTML = `<strong>${lista.length}</strong> ${lista.length === 1 ? "producto" : "productos"}`;
    el.vacio.hidden = lista.length > 0;
    if (!lista.length) textoVacio();
    actualizarGrilla(lista, animar && !primerRender && !reducedMotion.matches);
    primerRender = false;
  }

  function textoVacio() {
    const proximamente = !estado.busqueda.trim() && estado.categoria !== "todas";
    if (proximamente) {
      const cat = SM.store.categoria(estado.categoria);
      const sub = SM.store.subcategoria(estado.categoria, estado.sub);
      el.vacioTitulo.textContent = `Muy pronto: ${sub ? sub.nombre : cat.nombre}`;
      el.vacioTexto.textContent =
        "Estamos preparando las fotos de esta colección. Escribinos y te contamos qué diseños tenemos disponibles hoy.";
    } else {
      el.vacioTitulo.textContent = "No encontramos ese diseño";
      el.vacioTexto.textContent =
        "Probá con otra palabra o escribinos: muchas veces tenemos diseños que todavía no están en el catálogo.";
    }
    el.vacio.classList.toggle("is-soon", proximamente);
    $("use", el.vacio).setAttribute("href", proximamente ? "#i-sparkle" : "#i-search");
  }

  /* ---------- Eventos ---------- */
  function eventos() {
    // Filtros desde chips, colecciones y footer
    document.addEventListener("click", (e) => {
      const f = e.target.closest("[data-filtro]");
      if (!f) return;
      e.preventDefault();
      const desdeBarra = Boolean(f.closest("[data-filters]"));
      setCategoria(f.dataset.filtro, { desplazar: !desdeBarra });
    });

    // Subcategorías
    el.subfiltros.addEventListener("click", (e) => {
      const b = e.target.closest("[data-sub]");
      if (!b) return;
      setCategoria(b.dataset.sub ? `${estado.categoria}/${b.dataset.sub}` : estado.categoria);
    });

    // Tarjetas
    el.grilla.addEventListener("click", (e) => {
      if (e.target.closest("[data-consultar]")) {
        const id = e.target.closest(".product-card").dataset.id;
        SM.contacto.enviar(SM.contacto.mensajes.producto(SM.store.porId.get(id)));
        return;
      }
      const abrir = e.target.closest("[data-open-product]");
      if (abrir) {
        e.preventDefault();
        const id = abrir.closest(".product-card").dataset.id;
        SM.productModal.abrir(SM.store.porId.get(id));
      }
    });

    // Buscador
    const buscar = debounce(() => {
      estado.busqueda = el.buscador.value;
      aplicar();
    }, 160);
    el.buscador.addEventListener("input", () => {
      el.limpiar.hidden = !el.buscador.value;
      buscar();
    });
    el.buscador.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && el.buscador.value) {
        e.stopPropagation();
        limpiarBusqueda();
      }
      if (e.key === "Enter") el.buscador.blur();
    });
    el.limpiar.addEventListener("click", () => {
      limpiarBusqueda();
      el.buscador.focus();
    });

    $("[data-reset-filters]").addEventListener("click", () => {
      el.buscador.value = "";
      el.limpiar.hidden = true;
      estado.busqueda = "";
      setCategoria("todas");
    });

    // Barra pegajosa: sombra cuando queda fija
    const header = $(".site-header");
    SM.dom.alScroll(
      ({ top, tope }) => el.barra.classList.toggle("is-stuck", top <= tope + 1),
      () => ({
        top: el.barra.getBoundingClientRect().top,
        tope: header && !header.classList.contains("is-hidden") ? header.offsetHeight : 0,
      })
    );

    window.addEventListener("resize", debounce(() => moverIndicador(false), 120));
    if (document.fonts) document.fonts.ready.then(() => moverIndicador(false));

    // Links del tipo #coleccion/navidad escritos a mano o compartidos
    window.addEventListener("hashchange", () => {
      const id = coleccionDesdeHash();
      if (id) setCategoria(id, { desplazar: true });
    });

  }

  function limpiarBusqueda() {
    el.buscador.value = "";
    el.limpiar.hidden = true;
    estado.busqueda = "";
    aplicar();
  }

  function coleccionDesdeHash() {
    const m = location.hash.match(/^#coleccion\/([\w-]+(?:\/[\w-]+)?)/);
    return m ? m[1] : null;
  }

  function init() {
    el = {
      grilla: $("[data-catalog-grid]"),
      filtros: $("[data-filters]"),
      subfiltros: $("[data-subfilters]"),
      indicador: $(".filters__indicator"),
      contador: $("[data-count-label]"),
      vacio: $("[data-catalog-empty]"),
      vacioTitulo: $("[data-empty-title]"),
      vacioTexto: $("[data-empty-text]"),
      buscador: $("[data-search]"),
      limpiar: $("[data-search-clear]"),
      barra: $("[data-catalog-toolbar]"),
      plantilla: $("#tpl-product-card"),
    };

    const inicial = coleccionDesdeHash();
    const r = inicial && SM.store.resolver(inicial);
    if (r) {
      estado.categoria = r.categoria;
      estado.sub = r.sub;
    }

    renderColecciones();
    renderFooter();
    renderFiltros();
    renderSubfiltros();
    eventos();
    aplicar({ animar: false });
    moverIndicador(false);

    // Si se entró con #coleccion/..., bajar al catálogo después de la intro
    if (inicial) {
      const bajar = () => setTimeout(() => SM.dom.scrollA("#catalogo"), 300);
      if (document.documentElement.classList.contains("is-ready")) bajar();
      else document.addEventListener("sm:ready", bajar, { once: true });
    }
  }

  return { init, setCategoria };
})();

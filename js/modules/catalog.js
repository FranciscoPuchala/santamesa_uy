/* =========================================================
   Catálogo: colecciones, filtros, buscador y grilla.
   Al filtrar, las tarjetas se reacomodan con animación FLIP.
   Cada colección tiene su link: #coleccion/<id>
   ========================================================= */
window.SM = window.SM || {};

SM.catalog = (function () {
  "use strict";

  const { $, $$, escapeHtml, normalizar, formatearPrecio, plural, debounce, reducedMotion, rafThrottle } = SM.dom;
  const EASE = "cubic-bezier(.22,1,.36,1)";

  const estado = { categoria: "todas", busqueda: "" };
  const cache = new Map();
  let el = {};
  let token = 0;
  let primerRender = true;

  /* ---------- Datos ---------- */
  function filtrar() {
    const palabras = normalizar(estado.busqueda).split(/\s+/).filter(Boolean);
    return SM.store.productos.filter(
      (p) =>
        (estado.categoria === "todas" || p.categoria === estado.categoria) &&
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
        return `
        <a class="collection-card" href="#coleccion/${escapeHtml(c.id)}" data-filtro="${escapeHtml(c.id)}" data-reveal data-i="${i}">
          <div class="collection-card__media">
            <img src="${escapeHtml(c.portada)}" alt="" width="640" height="640" loading="lazy" decoding="async">
            <span class="collection-card__count">${plural(n, "diseño", "diseños")}</span>
          </div>
          <div class="collection-card__body">
            <h3 class="collection-card__title">${tituloColeccion(c)}</h3>
            <p class="collection-card__desc">${escapeHtml(c.descripcion)}</p>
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

  function moverIndicador(animar = true) {
    const activo = $('[aria-pressed="true"]', el.filtros);
    if (!activo) return;
    const ind = el.indicador;
    if (!animar) ind.style.transition = "none";
    ind.style.width = `${activo.offsetWidth}px`;
    ind.style.transform = `translateX(${activo.offsetLeft}px)`;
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

  function setCategoria(id, { desplazar = false } = {}) {
    if (id !== "todas" && !SM.store.categorias.some((c) => c.id === id)) id = "todas";
    estado.categoria = id;
    $$(".chip", el.filtros).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filtro === id)));
    moverIndicador();
    aplicar();
    history.replaceState(history.state, "", id === "todas" ? "#catalogo" : `#coleccion/${id}`);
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
    $(".product-card__cat", nodo).textContent = cat.nombreCorto || cat.nombre;

    const titulo = $(".product-card__title a", nodo);
    titulo.textContent = p.nombre;
    titulo.href = `#producto/${p.id}`;

    $(".product-card__meta", nodo).textContent = p.tipo || "";

    const precio = formatearPrecio(p.precio);
    const precioEl = $(".price", nodo);
    precioEl.textContent = precio || "Consultar precio";
    precioEl.classList.toggle("price--consultar", !precio);

    const add = $("[data-add]", nodo);
    add.dataset.add = p.id;
    add.setAttribute("aria-label", `Agregar ${p.nombre} a mi pedido`);
    add.classList.toggle("is-added", SM.pedido.cantidadDe(p.id) > 0);

    cache.set(p.id, nodo);
    return nodo;
  }

  /* ---------- Grilla con animación FLIP ---------- */
  async function actualizarGrilla(lista, animar) {
    const miTurno = ++token;
    $$(".skeleton-card", el.grilla).forEach((s) => s.remove());

    if (!animar) {
      const nodos = lista.map(tarjeta);
      el.grilla.replaceChildren(...nodos);
      nodos.forEach((n, i) => {
        if (primerRender) {
          n.setAttribute("data-reveal", "");
          n.style.setProperty("--i", i % 4);
          SM.reveal.observar(n);
        } else {
          n.classList.add("is-visible");
        }
      });
      return;
    }

    const actuales = $$(".product-card", el.grilla);
    const ids = new Set(lista.map((p) => p.id));
    const salientes = actuales.filter((n) => !ids.has(n.dataset.id));
    actuales.forEach((n) => n.classList.add("is-visible"));

    if (salientes.length) {
      await Promise.all(
        salientes.map((n) =>
          n
            .animate(
              [
                { opacity: 1, transform: "scale(1)" },
                { opacity: 0, transform: "scale(.94)" },
              ],
              { duration: 200, easing: "cubic-bezier(.55,0,.75,.25)", fill: "forwards" }
            )
            .finished.catch(() => {})
        )
      );
      if (miTurno !== token) return;
    }

    const antes = new Map();
    $$(".product-card", el.grilla).forEach((n) => {
      if (ids.has(n.dataset.id)) antes.set(n.dataset.id, n.getBoundingClientRect());
    });

    const nodos = lista.map(tarjeta);
    nodos.forEach((n) => n.getAnimations().forEach((a) => a.cancel()));
    el.grilla.replaceChildren(...nodos);

    let entrantes = 0;
    nodos.forEach((n) => {
      n.classList.add("is-visible");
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
    actualizarGrilla(lista, animar && !primerRender && !reducedMotion.matches);
    primerRender = false;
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

    // Tarjetas
    el.grilla.addEventListener("click", (e) => {
      const add = e.target.closest("[data-add]");
      if (add) {
        const card = add.closest(".product-card");
        SM.pedido.agregar(add.dataset.add, 1, { origen: card && $("img", card) });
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
    const revisarFija = rafThrottle(() => {
      const tope = parseFloat(getComputedStyle(el.barra).top) || 0;
      el.barra.classList.toggle("is-stuck", el.barra.getBoundingClientRect().top <= tope + 1);
    });
    window.addEventListener("scroll", revisarFija, { passive: true });

    window.addEventListener("resize", debounce(() => moverIndicador(false), 120));
    if (document.fonts) document.fonts.ready.then(() => moverIndicador(false));

    // Links del tipo #coleccion/navidad escritos a mano o compartidos
    window.addEventListener("hashchange", () => {
      const id = coleccionDesdeHash();
      if (id) setCategoria(id, { desplazar: true });
    });

    // Mantener los "+" sincronizados con el pedido
    document.addEventListener("sm:pedido", () => {
      cache.forEach((nodo, id) => $("[data-add]", nodo).classList.toggle("is-added", SM.pedido.cantidadDe(id) > 0));
    });
  }

  function limpiarBusqueda() {
    el.buscador.value = "";
    el.limpiar.hidden = true;
    estado.busqueda = "";
    aplicar();
  }

  function coleccionDesdeHash() {
    const m = location.hash.match(/^#coleccion\/([\w-]+)/);
    return m ? m[1] : null;
  }

  function init() {
    el = {
      grilla: $("[data-catalog-grid]"),
      filtros: $("[data-filters]"),
      indicador: $(".filters__indicator"),
      contador: $("[data-count-label]"),
      vacio: $("[data-catalog-empty]"),
      buscador: $("[data-search]"),
      limpiar: $("[data-search-clear]"),
      barra: $("[data-catalog-toolbar]"),
      plantilla: $("#tpl-product-card"),
    };

    const inicial = coleccionDesdeHash();
    if (inicial) estado.categoria = inicial;

    renderColecciones();
    renderFooter();
    renderFiltros();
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

/* =========================================================
   BASE COMÚN DE LOS BOCETOS (propuestas/)
   ---------------------------------------------------------
   Navegación por páginas con el link (#…):
     (vacío)                    → inicio
     #catalogo                  → todos los productos
     #coleccion/<id>[/<sub>]    → una categoría (y subcategoría)
     #producto/<id>             → ficha del producto
     #buscar/<texto>            → resultados de búsqueda
   Cada boceto define sus vistas (el diseño) en SM.vistas y
   llama a SM.tienda.iniciar(). Los datos son los mismos del
   catálogo principal (js/data/catalogo.js).
   ========================================================= */
window.SM = window.SM || {};

SM.tienda = (function () {
  "use strict";

  const { $, $$, normalizar, formatearPrecio, reducedMotion } = SM.dom;

  // Las fotos de los datos son relativas a la raíz del sitio
  const RAIZ = document.documentElement.dataset.raiz || "";
  const img = (src) => RAIZ + src;

  const precio = (p) => formatearPrecio(p.precio) || "Consultar precio";

  const posiciones = new Map(); // scroll guardado por página (para volver)
  let main = null;
  let vistas = null;
  let primera = true;

  /* ---------- Datos ---------- */
  function productosDe(categoria, sub) {
    return SM.store.productos.filter(
      (p) => (!categoria || p.categoria === categoria) && (!sub || p.subcategoria === sub)
    );
  }

  function buscar(texto) {
    const palabras = normalizar(texto).split(/\s+/).filter(Boolean);
    if (!palabras.length) return [];
    return SM.store.productos.filter((p) => palabras.every((w) => p._busqueda.includes(w)));
  }

  function relacionados(p, n = 4) {
    const misma = SM.store.productos.filter((x) => x.id !== p.id && x.categoria === p.categoria);
    const otras = SM.store.productos.filter((x) => x.id !== p.id && x.categoria !== p.categoria);
    return misma.concat(otras).slice(0, n);
  }

  /* Productos para destacar en el inicio: primero los "Nuevo" */
  function destacados(n = 8) {
    const nuevos = SM.store.productos.filter((p) => p.etiquetas.includes("Nuevo"));
    const resto = SM.store.productos.filter((p) => !p.etiquetas.includes("Nuevo"));
    return nuevos.concat(resto).slice(0, n);
  }

  /* ---------- Rutas ---------- */
  function resolver() {
    const h = decodeURIComponent(location.hash.replace(/^#/, ""));

    if (h.startsWith("producto/")) {
      const p = SM.store.porId.get(h.slice(9));
      if (p) return { tipo: "producto", p, titulo: p.nombre };
    }

    if (h === "catalogo") {
      return { tipo: "categoria", cat: null, sub: null, lista: productosDe(), titulo: "Todos los productos" };
    }

    if (h.startsWith("coleccion/")) {
      const r = SM.store.resolver(h.slice(10));
      if (r) {
        const cat = SM.store.categoria(r.categoria);
        const sub = SM.store.subcategoria(r.categoria, r.sub);
        return {
          tipo: "categoria",
          cat,
          sub,
          lista: productosDe(cat.id, sub && sub.id),
          titulo: sub ? `${sub.nombre} · ${cat.nombre}` : cat.nombre,
        };
      }
    }

    if (h.startsWith("buscar/")) {
      const texto = h.slice(7);
      return { tipo: "busqueda", texto, lista: buscar(texto), titulo: `Buscar: ${texto}` };
    }

    return { tipo: "inicio", titulo: null };
  }

  function mostrar() {
    const ruta = resolver();
    main.innerHTML = vistas[ruta.tipo](ruta);
    document.title = ruta.titulo ? `${ruta.titulo} · Santa Mesa` : "Santa Mesa · Catálogo";
    marcarActivos(ruta);
    prepararImagenes(main);
    if (vistas.alMostrar) vistas.alMostrar(ruta, main);

    // Volver a una lista recupera dónde estabas; una ficha nueva empieza arriba
    const guardada = ruta.tipo === "producto" ? 0 : posiciones.get(location.hash) || 0;
    window.scrollTo({ top: primera ? 0 : guardada, behavior: "auto" });
    if (!primera) main.focus({ preventScroll: true });
    primera = false;
  }

  function marcarActivos(ruta) {
    const actual = ruta.tipo === "categoria" && ruta.cat ? ruta.cat.id : ruta.tipo === "inicio" ? "inicio" : null;
    $$("[data-ruta]").forEach((a) => {
      const activo = a.dataset.ruta === actual;
      a.classList.toggle("is-activo", activo);
      if (activo) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  /* Las fotos aparecen suave cuando terminan de cargar */
  function prepararImagenes(raiz) {
    $$("img", raiz).forEach((im) => {
      if (im.complete && im.naturalWidth) im.classList.add("is-cargada");
      else im.addEventListener("load", () => im.classList.add("is-cargada"), { once: true });
    });
  }

  /* ---------- Acciones de producto ---------- */
  async function compartir(p) {
    const url = `${location.origin}${location.pathname}#producto/${p.id}`;
    if (navigator.share && /^https?:/.test(location.protocol)) {
      try {
        await navigator.share({ title: `${p.nombre} · Santa Mesa`, text: p.descripcion, url });
      } catch (e) {
        /* canceló */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      SM.toast.mostrar("Link del producto copiado");
    } catch (e) {
      SM.toast.mostrar("No pudimos copiar el link", { icono: "i-close" });
    }
  }

  function eventos() {
    document.addEventListener("click", (e) => {
      const consultar = e.target.closest("[data-consultar]");
      if (consultar) {
        const p = SM.store.porId.get(consultar.dataset.consultar);
        if (p) SM.contacto.enviar(SM.contacto.mensajes.producto(p));
        return;
      }

      const comp = e.target.closest("[data-compartir]");
      if (comp) {
        const p = SM.store.porId.get(comp.dataset.compartir);
        if (p) compartir(p);
        return;
      }

      // Miniaturas de la ficha: cambian la foto grande
      const mini = e.target.closest("[data-foto]");
      if (mini) {
        const grande = $("[data-foto-grande]");
        if (!grande) return;
        const im = $("img", grande);
        im.classList.remove("is-cargada");
        im.src = mini.dataset.foto;
        prepararImagenes(grande);
        grande.classList.toggle("es-servilleta", mini.dataset.servilleta === "1");
        $$("[data-foto]").forEach((b) => b.setAttribute("aria-current", String(b === mini)));
      }
    });

    window.addEventListener("hashchange", mostrar);
    SM.dom.alScroll(() => posiciones.set(location.hash, window.scrollY));
  }

  /* ---------- Buscador genérico (formulario con [data-buscador]) ---------- */
  function buscador() {
    const form = $("[data-buscador]");
    if (!form) return;
    const input = $("input", form);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const texto = input.value.trim();
      if (!texto) return input.focus();
      location.hash = `buscar/${encodeURIComponent(texto)}`;
      input.blur();
    });
  }

  async function iniciar(opciones) {
    vistas = opciones.vistas;
    main = opciones.main;
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    SM.contacto.init();
    $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

    try {
      const [categorias, productos] = await Promise.all([
        SM.catalogoService.obtenerCategorias(),
        SM.catalogoService.obtenerProductos(),
      ]);
      SM.store.cargar(categorias, productos);
    } catch (error) {
      console.error("[Santa Mesa] No se pudo cargar el catálogo:", error);
      main.innerHTML = `<p class="aviso-error">No pudimos cargar el catálogo. Recargá la página para intentar de nuevo.</p>`;
      return;
    }

    if (opciones.alCargar) opciones.alCargar();
    eventos();
    buscador();
    mostrar();
  }

  return {
    iniciar,
    img,
    precio,
    productosDe,
    destacados,
    relacionados,
    reducido: () => reducedMotion.matches,
  };
})();

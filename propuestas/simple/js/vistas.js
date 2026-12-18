/* =========================================================
   BOCETO "SIMPLE" · Vistas (lo que se ve en cada página)
   Cada función recibe la ruta que resolvió SM.tienda y
   devuelve el HTML de la página. alMostrar() le da vida.
   ========================================================= */
window.SM = window.SM || {};

SM.vistas = (function () {
  "use strict";

  const { $, $$, escapeHtml: e } = SM.dom;
  const T = SM.tienda;

  const icono = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}" /></svg>`;
  const iconoCanal = () => icono(SM.contacto.tieneWhatsApp ? "i-whatsapp" : "i-instagram");
  const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

  /* Portadas del carrusel de inicio: fotos de la cuenta de Instagram */
  const DIAPOSITIVAS = [
    {
      foto: "assets/img/galeria/mesa-navidad-decoflo.webp",
      alt: "Mesa de Navidad decorada en dorados y verdes",
      ante: "Navidad",
      titulo: "Servilletas para una Navidad inolvidable",
      texto: "Diseños de temporada para vestir la mesa de las fiestas.",
      boton: "Ver Navidad",
      href: "#coleccion/ocasiones/navidad",
    },
    {
      foto: "assets/img/galeria/organizando-comunion.webp",
      alt: "Vela y medallas de cerámica con símbolos de Comunión",
      ante: "Comunión y Bautismo",
      titulo: "Souvenirs hechos a mano",
      texto: "Velas, medallas y recuerdos para la Primera Comunión, uno por uno.",
      boton: "Ver souvenirs",
      href: "#coleccion/souvenirs",
    },
    {
      foto: "assets/img/galeria/vestirse-de-gala.webp",
      alt: "Caja Santa Mesa con moño, cubiertos dorados y cueros",
      ante: "Accesorios de mesa",
      titulo: "Detalles que terminan de vestir la mesa",
      texto: "Servilleteros, marcadores de copas y la Edición Gala.",
      boton: "Ver accesorios",
      href: "#coleccion/accesorios",
    },
    {
      foto: "assets/img/productos/floral-jardin-ingles-ambiente.webp",
      alt: "Servilleta floral sobre una mesa puesta",
      ante: "Servilletas de diseño",
      titulo: "Flores y jardines para todo el año",
      texto: "Estampas para reuniones, meriendas y cumpleaños.",
      boton: "Ver diseños",
      href: "#coleccion/diseno",
    },
  ];

  const FOTOS_INSTAGRAM = [
    ["assets/img/galeria/historia-todo-comenzo.webp", "Servilletas Santa Mesa sobre la mesa"],
    ["assets/img/galeria/catalogo-navidad-2026.webp", "Catálogo de Navidad"],
    ["assets/img/productos/floral-narcisos-ambiente.webp", "Servilleta de narcisos en una mesa puesta"],
    ["assets/img/galeria/historia-2000-anios.webp", "Servilletas plegadas con detalle"],
  ];

  /* ---------- Piezas ---------- */
  function migas(items) {
    const lis = items
      .map(([texto, href]) =>
        href ? `<li><a href="${href}">${e(texto)}</a></li>` : `<li aria-current="page">${e(texto)}</li>`
      )
      .join("");
    return `<nav aria-label="Estás en"><ol class="migas contenedor">${lis}</ol></nav>`;
  }

  function fotoProducto(p, carga = "lazy") {
    const img = `<img src="${T.img(p.imagenes[0])}" alt="${e(p.nombre)}" width="640" height="640" loading="${carga}" decoding="async">`;
    return p.presentacion === "servilleta" ? `<span class="servilleta">${img}</span>` : img;
  }

  function tarjeta(p, i) {
    const cat = SM.store.categoria(p.categoria);
    const sub = SM.store.subcategoria(p.categoria, p.subcategoria);
    const etiqueta = p.etiquetas[0] ? `<span class="etiqueta">${e(p.etiquetas[0])}</span>` : "";
    return `
      <article class="producto" data-i="${i % 4}">
        <div class="producto__foto">${fotoProducto(p)}${etiqueta}</div>
        <p class="producto__cat">${e(sub ? sub.nombre : cat.nombreCorto || cat.nombre)}</p>
        <h3 class="producto__nombre"><a href="#producto/${e(p.id)}">${e(p.nombre)}</a></h3>
        <p class="producto__precio">${e(T.precio(p))}</p>
        <button class="producto__consultar" type="button" data-consultar="${e(p.id)}"
          aria-label="Consultar por ${SM.contacto.canal} sobre ${e(p.nombre)}">${iconoCanal()} Consultar</button>
      </article>`;
  }

  const grilla = (lista) => `<div class="grilla">${lista.map(tarjeta).join("")}</div>`;

  function vacio(titulo, texto, consulta) {
    return `
      <div class="vacio">
        <svg aria-hidden="true"><use href="#logo-mark" /></svg>
        <h2>${e(titulo)}</h2>
        <p>${e(texto)}</p>
        <div class="vacio__acciones">
          <button class="btn btn--verde" type="button" data-consultar-tema="${e(consulta)}">${iconoCanal()} Consultanos</button>
          <a class="btn btn--borde" href="#catalogo">Ver todo el catálogo</a>
        </div>
      </div>`;
  }

  /* ---------- Inicio ---------- */
  function inicio() {
    const n = DIAPOSITIVAS.length;
    const diapositivas = DIAPOSITIVAS.map(
      (d, i) => `
        <article class="slide${i === 0 ? " is-actual" : ""}" data-slide aria-roledescription="diapositiva"
          aria-label="${i + 1} de ${n}"${i ? ' aria-hidden="true" inert' : ""}>
          <div class="slide__foto">
            <img src="${T.img(d.foto)}" alt="${e(d.alt)}" width="640" height="640"${i ? ' loading="lazy"' : ' fetchpriority="high"'}>
          </div>
          <div class="slide__texto">
            <p class="antetitulo">${e(d.ante)}</p>
            <h2 class="slide__titulo">${e(d.titulo)}</h2>
            <p>${e(d.texto)}</p>
            <a class="btn" href="${d.href}">${e(d.boton)}</a>
          </div>
        </article>`
    ).join("");

    const puntos = DIAPOSITIVAS.map(
      (d, i) =>
        `<button class="slider__punto" type="button" data-slider-ir="${i}" aria-label="Ver ${e(d.ante)}" aria-current="${i === 0}"></button>`
    ).join("");

    const categorias = SM.store.categorias
      .map((c) => {
        const cant = SM.store.contar(c.id);
        const foto = c.portada
          ? `<img src="${T.img(c.portada)}" alt="" width="640" height="640" loading="lazy" decoding="async">`
          : `<span class="categoria__pronto"><svg aria-hidden="true"><use href="#logo-mark" /></svg><span>Muy pronto</span></span>`;
        return `
          <li class="mosaico__item">
            <a class="categoria" href="#coleccion/${c.id}">
              <span class="categoria__foto">${foto}</span>
              <span class="categoria__nombre">${e(c.nombre)}</span>
              <span class="categoria__cuenta">${cant ? plural(cant, "producto", "productos") : "Muy pronto"}</span>
            </a>
          </li>`;
      })
      .join("");

    const instagram = FOTOS_INSTAGRAM.map(
      ([src, alt]) =>
        `<a href="${SM.config.instagram.url}" target="_blank" rel="noopener"><img src="${T.img(src)}" alt="${e(alt)}" width="640" height="640" loading="lazy" decoding="async"></a>`
    ).join("");

    const canal = SM.contacto.canal;

    return `
      <h1 class="sr-only">Santa Mesa: servilletas de papel, souvenirs y accesorios de mesa</h1>

      <section class="slider" aria-roledescription="carrusel" aria-label="Destacados" data-slider>
        <div class="slider__pista">${diapositivas}</div>
        <div class="slider__controles">
          <button class="slider__flecha slider__flecha--atras" type="button" aria-label="Anterior" data-slider-atras>${icono("i-arrow-right")}</button>
          <div class="slider__puntos">${puntos}</div>
          <button class="slider__flecha" type="button" aria-label="Siguiente" data-slider-adelante>${icono("i-arrow-right")}</button>
        </div>
      </section>

      <section class="seccion contenedor" aria-labelledby="t-categorias">
        <div class="seccion__cabeza">
          <p class="antetitulo">Catálogo</p>
          <h2 class="seccion__titulo" id="t-categorias">Nuestras categorías</h2>
        </div>
        <ul class="mosaico">${categorias}</ul>
      </section>

      <section class="seccion contenedor" aria-labelledby="t-novedades">
        <div class="seccion__cabeza">
          <p class="antetitulo">Recién llegados</p>
          <h2 class="seccion__titulo" id="t-novedades">Novedades</h2>
        </div>
        ${grilla(T.destacados(8))}
        <div class="mas"><a class="btn btn--borde" href="#catalogo">Ver todo el catálogo</a></div>
      </section>

      <section class="seccion contenedor" aria-labelledby="t-pasos">
        <div class="seccion__cabeza">
          <p class="antetitulo">Así de sencillo</p>
          <h2 class="seccion__titulo" id="t-pasos">¿Cómo compro?</h2>
        </div>
        <ol class="pasos">
          <li class="paso">
            <span class="paso__icono">${icono("i-heart")}</span>
            <h3>Elegí tu diseño</h3>
            <p>Recorré las categorías y tocá el producto que te guste.</p>
          </li>
          <li class="paso">
            <span class="paso__icono">${iconoCanal()}</span>
            <h3>Consultanos</h3>
            <p>Con «Consultar» nos llega tu mensaje por ${canal}. Te respondemos con precio y disponibilidad.</p>
          </li>
          <li class="paso">
            <span class="paso__icono">${icono("i-truck")}</span>
            <h3>Lo recibís</h3>
            <p>Hacemos envíos a todo Uruguay. También vendemos por unidad.</p>
          </li>
        </ol>
      </section>

      <section class="instagram" aria-labelledby="t-instagram">
        <div class="contenedor">
          <div class="seccion__cabeza">
            <p class="antetitulo">@santamesa_servilletas.uy</p>
            <h2 class="seccion__titulo" id="t-instagram">Seguinos en Instagram</h2>
            <p class="seccion__bajada">Ideas para tu mesa, novedades y lanzamientos.</p>
          </div>
          <div class="instagram__fotos">${instagram}</div>
          <div class="instagram__pie">
            <a class="btn btn--borde" href="${SM.config.instagram.url}" target="_blank" rel="noopener">${icono("i-instagram")} Ir a Instagram</a>
          </div>
        </div>
      </section>`;
  }

  /* ---------- Categoría (o todo el catálogo) ---------- */
  function categoria({ cat, sub, lista }) {
    const titulo = sub ? sub.nombre : cat ? cat.nombre : "Todos los productos";
    const bajada = sub ? cat.nombre : cat ? cat.descripcion : "Todo el catálogo de Santa Mesa, en un solo lugar.";

    const caminos = [["Inicio", "#"]];
    if (cat && sub) caminos.push([cat.nombre, `#coleccion/${cat.id}`], [sub.nombre]);
    else caminos.push([titulo]);

    // Píldoras: subcategorías dentro de una categoría, o categorías en "todo"
    let pildoras = "";
    if (cat && cat.subcategorias.length) {
      pildoras = [
        `<a class="subcat" href="#coleccion/${cat.id}"${sub ? "" : ' aria-current="page"'}>Todo <small>${SM.store.contar(cat.id)}</small></a>`,
        ...cat.subcategorias.map(
          (s) =>
            `<a class="subcat" href="#coleccion/${cat.id}/${s.id}"${sub && sub.id === s.id ? ' aria-current="page"' : ""}>${e(s.nombre)} <small>${SM.store.contar(cat.id, s.id)}</small></a>`
        ),
      ].join("");
    } else if (!cat) {
      pildoras = SM.store.categorias
        .map((c) => `<a class="subcat" href="#coleccion/${c.id}">${e(c.nombreCorto || c.nombre)} <small>${SM.store.contar(c.id)}</small></a>`)
        .join("");
    }

    const contenido = lista.length
      ? `<div class="barra-lista"><span>${plural(lista.length, "producto", "productos")}</span><span>Precios por consulta</span></div>${grilla(lista)}`
      : vacio(
          "Muy pronto",
          `Estamos preparando ${sub ? sub.nombre.toLowerCase() : cat ? cat.nombre.toLowerCase() : "el catálogo"}. Si buscás algo en particular, escribinos.`,
          sub ? `${cat.nombre} (${sub.nombre})` : cat ? cat.nombre : "el catálogo"
        );

    return `
      ${migas(caminos)}
      <header class="encabezado contenedor">
        ${sub ? `<p class="antetitulo">${e(cat.nombre)}</p>` : ""}
        <h1>${e(titulo)}</h1>
        ${sub ? "" : `<p>${e(bajada)}</p>`}
      </header>
      <div class="contenedor">
        ${pildoras ? `<nav class="subcats" aria-label="Filtrar">${pildoras}</nav>` : ""}
        ${contenido}
      </div>`;
  }

  /* ---------- Ficha de producto ---------- */
  function producto({ p }) {
    const cat = SM.store.categoria(p.categoria);
    const sub = SM.store.subcategoria(p.categoria, p.subcategoria);
    const esServilleta = p.presentacion === "servilleta";
    const fotos = p.imagenes.map(T.img);

    const caminos = [["Inicio", "#"], [cat.nombre, `#coleccion/${cat.id}`]];
    if (sub) caminos.push([sub.nombre, `#coleccion/${cat.id}/${sub.id}`]);
    caminos.push([p.nombre]);

    const minis =
      fotos.length > 1
        ? `<div class="galeria__minis">${fotos
            .map(
              (src, i) =>
                `<button class="galeria__mini" type="button" data-foto="${src}" data-servilleta="${i === 0 && esServilleta ? 1 : 0}" aria-current="${i === 0}" aria-label="Ver foto ${i + 1} de ${fotos.length}"><img src="${src}" alt="" width="640" height="640" loading="lazy"></button>`
            )
            .join("")}</div>`
        : "";

    const detalles = (p.detalles || []).map((d) => `<li>${icono("i-check")}<span>${e(d)}</span></li>`).join("");
    const relacionados = T.relacionados(p, 4);

    return `
      ${migas(caminos)}
      <div class="ficha contenedor">
        <div class="galeria">
          <div class="galeria__grande${esServilleta ? " es-servilleta" : ""}" data-foto-grande>
            <img src="${fotos[0]}" alt="${e(p.nombre)}" width="640" height="640" fetchpriority="high">
          </div>
          ${minis}
        </div>

        <div class="ficha__info">
          <p class="antetitulo">${e(SM.store.rotulo(p))}</p>
          <h1>${e(p.nombre)}</h1>
          <p class="ficha__precio">${e(T.precio(p))}</p>
          <p class="ficha__desc">${e(p.descripcion)}</p>
          ${detalles ? `<ul class="ficha__detalles">${detalles}</ul>` : ""}
          <div class="ficha__acciones">
            <button class="btn btn--verde" type="button" data-consultar="${e(p.id)}">${iconoCanal()} Consultar por ${SM.contacto.canal}</button>
            <button class="btn btn--borde" type="button" data-compartir="${e(p.id)}">${icono("i-share")} Compartir</button>
          </div>
          <p class="ficha__nota">
            <span>${icono("i-truck")} Envíos a todo Uruguay</span>
            <span>${icono("i-sparkle")} Venta por unidad</span>
          </p>
        </div>
      </div>

      ${
        relacionados.length
          ? `<section class="seccion contenedor" aria-labelledby="t-relacionados">
              <div class="seccion__cabeza"><h2 class="seccion__titulo" id="t-relacionados">También te puede gustar</h2></div>
              ${grilla(relacionados)}
            </section>`
          : ""
      }`;
  }

  /* ---------- Búsqueda ---------- */
  function busqueda({ texto, lista }) {
    const sugerencias = SM.store.categorias
      .map((c) => `<a class="subcat" href="#coleccion/${c.id}">${e(c.nombreCorto || c.nombre)}</a>`)
      .join("");

    return `
      ${migas([["Inicio", "#"], ["Búsqueda"]])}
      <header class="encabezado contenedor">
        <p class="antetitulo">Búsqueda</p>
        <h1>«${e(texto)}»</h1>
        <p>${lista.length ? plural(lista.length, "producto encontrado", "productos encontrados") : "No encontramos ese diseño."}</p>
      </header>
      <div class="contenedor">
        ${
          lista.length
            ? grilla(lista)
            : `${vacio("Probá con otra palabra", "Buscá por nombre, color u ocasión, o recorré una categoría.", `«${texto}»`)}
               <nav class="subcats seccion" aria-label="Categorías">${sugerencias}</nav>`
        }
      </div>`;
  }

  /* ---------- Carrusel ---------- */
  let temporizador = null;

  function carrusel(raiz) {
    clearInterval(temporizador);
    const el = $("[data-slider]", raiz);
    if (!el) return;

    const diapositivas = $$("[data-slide]", el);
    const puntos = $$("[data-slider-ir]", el);
    let actual = 0;

    const ir = (i) => {
      actual = (i + diapositivas.length) % diapositivas.length;
      diapositivas.forEach((d, k) => {
        const esta = k === actual;
        d.classList.toggle("is-actual", esta);
        d.setAttribute("aria-hidden", String(!esta));
        d.inert = !esta;
      });
      puntos.forEach((b, k) => b.setAttribute("aria-current", String(k === actual)));
    };

    const pausar = () => clearInterval(temporizador);
    const seguir = () => {
      pausar();
      if (!T.reducido()) temporizador = setInterval(() => ir(actual + 1), 6500);
    };

    el.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-slider-atras], [data-slider-adelante], [data-slider-ir]");
      if (!b) return;
      if (b.hasAttribute("data-slider-atras")) ir(actual - 1);
      else if (b.hasAttribute("data-slider-adelante")) ir(actual + 1);
      else ir(Number(b.dataset.sliderIr));
      seguir();
    });

    // Deslizar con el dedo
    let x0 = null;
    el.addEventListener("pointerdown", (ev) => {
      if (ev.pointerType !== "mouse") x0 = ev.clientX;
    });
    el.addEventListener("pointerup", (ev) => {
      if (x0 === null) return;
      const dx = ev.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 48) {
        ir(actual + (dx < 0 ? 1 : -1));
        seguir();
      }
    });
    el.addEventListener("pointercancel", () => (x0 = null));

    el.addEventListener("mouseenter", pausar);
    el.addEventListener("mouseleave", seguir);
    el.addEventListener("focusin", pausar);
    el.addEventListener("focusout", seguir);
    seguir();
  }

  /* ---------- Después de dibujar cada página ---------- */
  function alMostrar(ruta, main) {
    // Escalonado de las tarjetas (data-i → variable CSS)
    $$("[data-i]", main).forEach((el) => el.style.setProperty("--i", el.dataset.i));
    carrusel(main);
  }

  return { inicio, categoria, producto, busqueda, alMostrar };
})();

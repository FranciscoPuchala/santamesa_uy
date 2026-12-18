/* =========================================================
   BOCETO "CLÁSICA" · Vistas (lo que se ve en cada página)
   ========================================================= */
window.SM = window.SM || {};

SM.vistas = (function () {
  "use strict";

  const { $, $$, escapeHtml: e, normalizar } = SM.dom;
  const T = SM.tienda;

  const icono = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}" /></svg>`;
  const iconoCanal = () => icono(SM.contacto.tieneWhatsApp ? "i-whatsapp" : "i-instagram");
  const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  const dosCifras = (n) => String(n).padStart(2, "0");
  const ornamento = `<span class="ornamento" aria-hidden="true"><span></span></span>`;
  const esCompu = window.matchMedia("(min-width: 900px)");

  /* ---------- Piezas ---------- */
  function migas(items) {
    return `<nav aria-label="Estás en"><ol class="migas">${items
      .map(([t, href]) => (href ? `<li><a href="${href}">${e(t)}</a></li>` : `<li aria-current="page">${e(t)}</li>`))
      .join("")}</ol></nav>`;
  }

  function tarjeta(p, i) {
    const cat = SM.store.categoria(p.categoria);
    const sub = SM.store.subcategoria(p.categoria, p.subcategoria);
    const img = `<img src="${T.img(p.imagenes[0])}" alt="${e(p.nombre)}" width="640" height="640" loading="lazy" decoding="async">`;
    const foto = p.presentacion === "servilleta" ? `<span class="papel">${img}</span>` : img;
    const sello = p.etiquetas[0] ? `<span class="sello">${e(p.etiquetas[0])}</span>` : "";
    return `
      <article class="tarjeta" data-i="${i % 3}" data-texto="${e(p._busqueda)}">
        <div class="tarjeta__foto">${foto}${sello}</div>
        <p class="tarjeta__cat">${e(sub ? sub.nombre : cat.nombreCorto || cat.nombre)}</p>
        <h3 class="tarjeta__nombre"><a href="#producto/${e(p.id)}">${e(p.nombre)}</a></h3>
        <p class="tarjeta__precio">${e(T.precio(p))}</p>
        <button class="tarjeta__consultar" type="button" data-consultar="${e(p.id)}"
          aria-label="Consultar por ${SM.contacto.canal} sobre ${e(p.nombre)}">${iconoCanal()} Consultar</button>
      </article>`;
  }

  function vacio(titulo, texto, tema, oculto = false) {
    return `
      <div class="vacio"${oculto ? " hidden" : ""} data-vacio>
        <svg aria-hidden="true"><use href="#logo-mark" /></svg>
        <h2>${e(titulo)}</h2>
        <p>${e(texto)}</p>
        <div class="vacio__acciones">
          <button class="btn" type="button" data-consultar-tema="${e(tema)}">${iconoCanal()} Consultanos</button>
          <a class="btn btn--borde" href="#catalogo">Ver todo</a>
        </div>
      </div>`;
  }

  /* ---------- Inicio ---------- */
  function inicio() {
    const conFoto = SM.store.categorias.filter((c) => c.portada);
    const sinFoto = SM.store.categorias.filter((c) => !c.portada);

    const filas = conFoto
      .map((c, i) => {
        const cant = SM.store.contar(c.id);
        const subs = c.subcategorias.length
          ? `<div class="coleccion__subs">${c.subcategorias
              .map((s) => `<a href="#coleccion/${c.id}/${s.id}">${e(s.nombre)}</a>`)
              .join("")}</div>`
          : "";
        return `
          <article class="coleccion">
            <a class="coleccion__foto" href="#coleccion/${c.id}" tabindex="-1" aria-hidden="true" data-aparece>
              <img src="${T.img(c.portada)}" alt="" width="640" height="640" loading="lazy" decoding="async">
            </a>
            <div class="coleccion__texto" data-aparece>
              <span class="coleccion__num" aria-hidden="true">${dosCifras(i + 1)}</span>
              <h3>${e(c.nombre)}</h3>
              <p>${e(c.descripcion)}</p>
              ${subs}
              <a class="enlace" href="#coleccion/${c.id}">Ver colección ${icono("i-arrow-right")}</a>
              <span class="coleccion__cuenta">${plural(cant, "producto", "productos")}</span>
            </div>
          </article>`;
      })
      .join("");

    const pronto = sinFoto.length
      ? `<div class="pronto" data-aparece>${sinFoto
          .map(
            (c) => `
            <a class="pronto__tarjeta" href="#coleccion/${c.id}">
              <svg aria-hidden="true"><use href="#logo-mark" /></svg>
              <strong>${e(c.nombre)}</strong>
              <span>Muy pronto</span>
            </a>`
          )
          .join("")}</div>`
      : "";

    return `
      <section class="portada contenedor">
        <div class="portada__texto">
          <svg class="portada__marca" aria-hidden="true"><use href="#logo-mark" /></svg>
          <p class="antetitulo">Paper Napkins · Uruguay</p>
          <h1>La servilleta de papel también puede <em>vestirse de gala</em></h1>
          <p class="portada__bajada">Servilletas y accesorios con diseño para Reuniones &amp; Comunión. Souvenirs para Comunión hand made.</p>
          <div class="portada__acciones">
            <a class="btn" href="#catalogo">Ver el catálogo</a>
            <a class="enlace" href="#coleccion/souvenirs">Souvenirs de Comunión ${icono("i-arrow-right")}</a>
          </div>
        </div>
        <div class="portada__fotos">
          <div class="portada__foto"><img src="${T.img("assets/img/galeria/organizando-comunion.webp")}" alt="Vela y medallas de cerámica para la Primera Comunión" width="361" height="640" fetchpriority="high"></div>
          <div class="portada__foto"><img src="${T.img("assets/img/galeria/mesa-navidad-decoflo.webp")}" alt="Mesa de Navidad decorada en dorados y verdes" width="480" height="640" fetchpriority="high"></div>
          <div class="portada__foto"><img src="${T.img("assets/img/productos/accesorio-servilletero-cuero.webp")}" alt="Servilletero de cuero con servilleta" width="398" height="520"></div>
        </div>
      </section>

      <div class="confianza">
        <ul class="contenedor">
          <li>${icono("i-truck")} Envíos a todo Uruguay</li>
          <li>${icono("i-sparkle")} Venta por unidad</li>
          <li>${icono("i-heart")} Souvenirs hand made</li>
        </ul>
      </div>

      <section class="seccion contenedor" aria-labelledby="t-colecciones">
        <div class="titulo-seccion" data-aparece>
          ${ornamento}
          <h2 id="t-colecciones">Nuestras <em>colecciones</em></h2>
          <p>Elegí por dónde empezar: cada colección tiene sus diseños listos para consultar.</p>
        </div>
        <div class="colecciones">${filas}</div>
        ${pronto}
      </section>

      <section class="seccion contenedor" aria-labelledby="t-pasos">
        <div class="titulo-seccion" data-aparece>
          ${ornamento}
          <h2 id="t-pasos">Así de <em>sencillo</em></h2>
        </div>
        <ol class="pasos" data-aparece>
          <li class="paso"><span class="paso__num">1</span><h3>Elegí</h3><p>Recorré las colecciones y abrí el diseño que te guste.</p></li>
          <li class="paso"><span class="paso__num">2</span><h3>Consultá</h3><p>Tocá «Consultar» y nos llega tu mensaje por ${SM.contacto.canal}.</p></li>
          <li class="paso"><span class="paso__num">3</span><h3>Recibí</h3><p>Te confirmamos precio y disponibilidad. Enviamos a todo Uruguay.</p></li>
        </ol>
      </section>

      <section class="seccion contenedor" aria-labelledby="t-historia">
        <div class="historia">
          <div class="historia__foto" data-aparece>
            <img src="${T.img("assets/img/galeria/historia-todo-comenzo.webp")}" alt="Servilleta Santa Mesa con corona de eucalipto" width="640" height="640" loading="lazy">
          </div>
          <div class="historia__texto" data-aparece>
            <p class="antetitulo" id="t-historia">Nuestra historia</p>
            <blockquote>«Todo comenzó buscando una servilleta…»</blockquote>
            <p>¿Sabías que las servilletas tienen más de 2000 años de historia? De los banquetes de la Antigua Roma a nuestras mesas de hoy.</p>
            <a class="btn btn--borde" href="${SM.config.instagram.url}" target="_blank" rel="noopener">${icono("i-instagram")} Seguinos en Instagram</a>
          </div>
        </div>
      </section>`;
  }

  /* ---------- Catálogo (todo, una colección o una búsqueda) ---------- */
  function listaLateral(cat, sub) {
    const items = SM.store.categorias
      .map((c) => {
        const actual = cat && cat.id === c.id && !sub;
        const subs =
          c.subcategorias.length && cat && cat.id === c.id
            ? `<ul>${c.subcategorias
                .map(
                  (s) =>
                    `<li><a href="#coleccion/${c.id}/${s.id}"${sub && sub.id === s.id ? ' aria-current="page"' : ""}>${e(s.nombre)} <small>${SM.store.contar(c.id, s.id)}</small></a></li>`
                )
                .join("")}</ul>`
            : "";
        return `<li><a href="#coleccion/${c.id}"${actual ? ' aria-current="page"' : ""}>${e(c.nombre)} <small>${SM.store.contar(c.id)}</small></a>${subs}</li>`;
      })
      .join("");
    return `<ul class="lateral__lista"><li><a href="#catalogo"${cat ? "" : ' aria-current="page"'}>Todo el catálogo <small>${SM.store.productos.length}</small></a></li>${items}</ul>`;
  }

  function catalogo({ cat = null, sub = null, lista, texto = "" }) {
    const buscando = Boolean(texto);
    const titulo = buscando ? "Resultados" : sub ? sub.nombre : cat ? cat.nombre : "Todo el catálogo";
    const bajada = buscando
      ? "Escribí para afinar la búsqueda."
      : sub
        ? cat.descripcion
        : cat
          ? cat.descripcion
          : "Servilletas, souvenirs y accesorios de mesa.";

    const caminos = [["Inicio", "#"]];
    if (buscando) caminos.push(["Búsqueda"]);
    else if (sub) caminos.push([cat.nombre, `#coleccion/${cat.id}`], [sub.nombre]);
    else caminos.push([titulo]);

    // En una búsqueda se muestran todos y el filtro de texto los acota
    const productos = buscando ? SM.store.productos : lista;
    const nombreTema = sub ? `${cat.nombre} (${sub.nombre})` : cat ? cat.nombre : "el catálogo";

    const cuerpo = productos.length
      ? `<p class="resultado"><strong data-cuenta>${plural(lista.length, "diseño", "diseños")}</strong><span>Precios por consulta</span></p>
         <div class="grilla">${productos.map(tarjeta).join("")}</div>
         ${vacio("No encontramos ese diseño", "Probá con otra palabra o elegí una colección.", texto ? `«${texto}»` : nombreTema, true)}`
      : vacio(
          "Muy pronto",
          `Estamos preparando ${sub ? sub.nombre.toLowerCase() : cat ? cat.nombre.toLowerCase() : "el catálogo"}. Si buscás algo en particular, escribinos.`,
          nombreTema
        );

    return `
      <header class="cabeza-pagina contenedor">
        ${migas(caminos)}
        ${sub ? `<p class="antetitulo">${e(cat.nombre)}</p>` : ""}
        <h1>${buscando ? `«${e(texto)}»` : e(titulo)}</h1>
        <p>${e(bajada)}</p>
      </header>
      <div class="catalogo contenedor">
        <aside class="lateral" aria-label="Filtros">
          <div class="filtro-texto">
            ${icono("i-search")}
            <label class="sr-only" for="filtro">Filtrar por nombre</label>
            <input id="filtro" type="search" placeholder="Filtrar por nombre…" value="${e(texto)}" autocomplete="off" data-filtro${productos.length ? "" : " disabled"}>
          </div>
          <details class="lateral__grupo" data-lateral>
            <summary>Colecciones <span class="flecha" aria-hidden="true"></span></summary>
            ${listaLateral(cat, sub)}
          </details>
        </aside>
        <div>${cuerpo}</div>
      </div>`;
  }

  /* ---------- Ficha de producto ---------- */
  function producto({ p }) {
    const cat = SM.store.categoria(p.categoria);
    const sub = SM.store.subcategoria(p.categoria, p.subcategoria);
    const esServilleta = p.presentacion === "servilleta";
    const fotos = p.imagenes.map(T.img);

    const caminos = [["Inicio", "#"], [cat.nombreCorto || cat.nombre, `#coleccion/${cat.id}`]];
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
    const relacionados = T.relacionados(p, 3);

    return `
      <div class="ficha contenedor">
        <div class="galeria">
          <div class="galeria__grande${esServilleta ? " es-servilleta" : ""}" data-foto-grande>
            <img src="${fotos[0]}" alt="${e(p.nombre)}" width="640" height="640" fetchpriority="high">
          </div>
          ${minis}
        </div>

        <div class="ficha__info">
          ${migas(caminos)}
          <p class="antetitulo">${e(SM.store.rotulo(p))}</p>
          <h1>${e(p.nombre)}</h1>
          <p class="ficha__precio">${e(T.precio(p))}</p>
          <p class="ficha__desc">${e(p.descripcion)}</p>
          <div class="ficha__acciones">
            <button class="btn btn--bloque" type="button" data-consultar="${e(p.id)}">${iconoCanal()} Consultar por ${SM.contacto.canal}</button>
            <button class="enlace" type="button" data-compartir="${e(p.id)}">${icono("i-share")} Compartir este diseño</button>
          </div>
          <div class="acordeon">
            ${detalles ? `<details open><summary>Detalles</summary><ul class="acordeon__cuerpo">${detalles}</ul></details>` : ""}
            <details>
              <summary>Envíos</summary>
              <p class="acordeon__cuerpo">Hacemos envíos a todo Uruguay. También vendemos por unidad.</p>
            </details>
            <details>
              <summary>¿Cómo compro?</summary>
              <p class="acordeon__cuerpo">Tocá «Consultar» y nos llega tu mensaje con este diseño. Te respondemos con precio y disponibilidad, y coordinamos juntos la entrega.</p>
            </details>
          </div>
        </div>
      </div>

      ${
        relacionados.length
          ? `<section class="seccion contenedor" aria-labelledby="t-combinar">
              <div class="titulo-seccion">${ornamento}<h2 id="t-combinar">Para <em>combinar</em></h2></div>
              <div class="grilla">${relacionados.map(tarjeta).join("")}</div>
            </section>`
          : ""
      }`;
  }

  /* ---------- Filtro en vivo del catálogo ---------- */
  function filtroEnVivo(main) {
    const input = $("[data-filtro]", main);
    if (!input) return;
    const tarjetas = $$(".grilla .tarjeta", main);
    const cuenta = $("[data-cuenta]", main);
    const vacioFiltro = $("[data-vacio]", main);

    const aplicar = () => {
      const palabras = normalizar(input.value).split(/\s+/).filter(Boolean);
      let visibles = 0;
      tarjetas.forEach((t) => {
        const ver = palabras.every((w) => t.dataset.texto.includes(w));
        t.hidden = !ver;
        if (ver) visibles++;
      });
      if (cuenta) cuenta.textContent = plural(visibles, "diseño", "diseños");
      if (vacioFiltro && tarjetas.length) vacioFiltro.hidden = visibles > 0;
    };

    input.addEventListener("input", aplicar);
    if (input.value) aplicar();
  }

  /* ---------- Apariciones al bajar ---------- */
  let io = null;
  function apariciones(main) {
    if (!("IntersectionObserver" in window)) return;
    document.documentElement.classList.add("js-aparecer");
    if (io) io.disconnect();
    io = new IntersectionObserver(
      (entradas) =>
        entradas.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.classList.add("is-visible");
          io.unobserve(en.target);
        }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    $$("[data-aparece]", main).forEach((el) => io.observe(el));
  }

  function alMostrar(ruta, main) {
    $$("[data-i]", main).forEach((el) => el.style.setProperty("--i", el.dataset.i));
    const lateral = $("[data-lateral]", main);
    if (lateral) lateral.open = esCompu.matches;
    filtroEnVivo(main);
    apariciones(main);
  }

  return {
    inicio,
    categoria: catalogo,
    busqueda: (r) => catalogo({ lista: r.lista, texto: r.texto }),
    producto,
    alMostrar,
  };
})();

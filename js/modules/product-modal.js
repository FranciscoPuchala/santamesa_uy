/* =========================================================
   Vista rápida de producto
   - Cada producto tiene su propio link: #producto/<id>
     (se puede compartir y abre el producto directamente).
   - El botón "atrás" del celular cierra la ficha.
   ========================================================= */
window.SM = window.SM || {};

SM.productModal = (function () {
  "use strict";

  const { $, $$, escapeHtml, formatearPrecio } = SM.dom;

  let dialogo, contenido;
  let actual = null;
  let cantidad = 1;
  let apilado = false; // true si abrimos con pushState (el "atrás" lo cierra)

  const idDesdeHash = () => {
    const m = location.hash.match(/^#producto\/([\w-]+)/);
    return m ? decodeURIComponent(m[1]) : null;
  };

  function claseEtiqueta(t) {
    const n = SM.dom.normalizar(t);
    if (n === "nuevo") return "tag--accent";
    if (n === "hecho a mano") return "tag--sage";
    if (n === "para regalar") return "tag--gold";
    return "";
  }

  function imagen(src, i, p) {
    const alt = i === 0 ? p.nombre : `${p.nombre}, foto ${i + 1}`;
    return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" width="640" height="640">`;
  }

  function render(p) {
    const cat = SM.store.categoria(p.categoria);
    const precio = formatearPrecio(p.precio);
    const enPedido = SM.pedido.cantidadDe(p.id);
    const esServilleta = p.presentacion === "servilleta";
    const canal = SM.contacto.canal;
    const icono = SM.contacto.tieneWhatsApp ? "i-whatsapp" : "i-instagram";

    const miniaturas =
      p.imagenes.length > 1
        ? `<div class="product-modal__thumbs" role="group" aria-label="Fotos del producto">
            ${p.imagenes
              .map(
                (src, i) => `
              <button type="button" data-thumb="${i}" aria-label="Ver foto ${i + 1}" aria-current="${i === 0}">
                <img src="${escapeHtml(src)}" alt="" width="56" height="56">
              </button>`
              )
              .join("")}
          </div>`
        : "";

    contenido.innerHTML = `
      <div class="product-modal__gallery">
        <div class="product-modal__stage${esServilleta ? " is-napkin" : ""}" data-stage>
          ${imagen(p.imagenes[0], 0, p)}
        </div>
        ${miniaturas}
      </div>

      <div class="product-modal__info">
        <p class="eyebrow">${escapeHtml(cat.nombre)}</p>
        <h2 class="product-modal__title" id="pm-title">${escapeHtml(p.nombre)}</h2>
        ${
          p.etiquetas.length
            ? `<div class="product-modal__tags">${p.etiquetas
                .map((t) => `<span class="tag ${claseEtiqueta(t)}">${escapeHtml(t)}</span>`)
                .join("")}</div>`
            : ""
        }
        <p class="product-modal__desc">${escapeHtml(p.descripcion)}</p>
        ${p.detalles.length ? `<ul class="specs">${p.detalles.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}</ul>` : ""}
        <div class="product-modal__price">
          <span class="price${precio ? "" : " price--consultar"}">${precio || "Precio a consultar"}</span>
          <small>${escapeHtml(p.tipo || "")}</small>
        </div>
        <div class="product-modal__actions">
          <div class="qty" role="group" aria-label="Cantidad">
            <button type="button" data-qty="-1" aria-label="Restar uno"><svg class="icon" aria-hidden="true"><use href="#i-minus"></use></svg></button>
            <output data-qty-value aria-live="polite">1</output>
            <button type="button" data-qty="1" aria-label="Sumar uno"><svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg></button>
          </div>
          <button type="button" class="btn btn--primary" data-modal-add>
            <svg class="icon" aria-hidden="true"><use href="#i-bag"></use></svg>
            <span data-add-label>${enPedido ? "Sumar más a mi pedido" : "Agregar a mi pedido"}</span>
          </button>
          <button type="button" class="btn btn--ghost" data-modal-consultar>
            <svg class="icon" aria-hidden="true"><use href="#${icono}"></use></svg>
            Consultar por ${canal}
          </button>
        </div>
        <button type="button" class="link-underline product-modal__share" data-modal-share>
          <svg class="icon" aria-hidden="true"><use href="#i-share"></use></svg>
          Compartir este diseño
        </button>
      </div>`;

    // Escalonado de entrada de la columna de información
    Array.from($(".product-modal__info", contenido).children).forEach((hijo, i) =>
      hijo.style.setProperty("--i", i)
    );
  }

  function cambiarFoto(i) {
    const escenario = $("[data-stage]", contenido);
    escenario.innerHTML = imagen(actual.imagenes[i], i, actual);
    escenario.classList.toggle("is-napkin", i === 0 && actual.presentacion === "servilleta");
    $$("[data-thumb]", contenido).forEach((b) => b.setAttribute("aria-current", String(Number(b.dataset.thumb) === i)));
  }

  async function compartir() {
    const url = `${location.origin}${location.pathname}#producto/${actual.id}`;
    const datos = { title: `${actual.nombre} · Santa Mesa`, text: actual.descripcion, url };
    if (navigator.share && /^https?:/.test(location.protocol)) {
      try {
        await navigator.share(datos);
      } catch (e) {
        /* el usuario canceló */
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

  function alHacerClic(e) {
    const thumb = e.target.closest("[data-thumb]");
    if (thumb) return cambiarFoto(Number(thumb.dataset.thumb));

    const qty = e.target.closest("[data-qty]");
    if (qty) {
      cantidad = Math.min(99, Math.max(1, cantidad + Number(qty.dataset.qty)));
      $("[data-qty-value]", contenido).textContent = cantidad;
      return;
    }

    const agregarBtn = e.target.closest("[data-modal-add]");
    if (agregarBtn) {
      SM.pedido.agregar(actual.id, cantidad, { origen: $("[data-stage] img", contenido) });
      const label = $("[data-add-label]", agregarBtn);
      label.textContent = "¡Agregado!";
      setTimeout(() => {
        if (label.isConnected) label.textContent = "Sumar más a mi pedido";
      }, 1600);
      return;
    }

    if (e.target.closest("[data-modal-consultar]")) {
      return SM.contacto.enviar(SM.contacto.mensajes.producto(actual, cantidad));
    }

    if (e.target.closest("[data-modal-share]")) return compartir();
  }

  /* ---------- Abrir / cerrar ---------- */
  function abrir(p, { desdeHash = false } = {}) {
    if (!p) return;
    actual = p;
    cantidad = 1;
    render(p);

    if (!desdeHash) {
      history.pushState({ smProducto: p.id }, "", `#producto/${p.id}`);
      apilado = true;
    } else {
      apilado = false;
    }

    SM.dom.abrirDialogo(dialogo);
    const grilla = $(".product-modal__grid", dialogo);
    const info = $(".product-modal__info", dialogo);
    if (grilla) grilla.scrollTop = 0;
    if (info) info.scrollTop = 0;
  }

  async function cerrar() {
    apilado = false;
    await SM.dom.cerrarDialogo(dialogo);
    actual = null;
  }

  function solicitarCierre() {
    if (apilado && history.state && history.state.smProducto) {
      history.back(); // popstate se encarga de cerrar
    } else {
      cerrar();
      history.replaceState(null, "", `${location.pathname}${location.search}#catalogo`);
    }
  }

  function sincronizarConHash() {
    const id = idDesdeHash();
    if (id) {
      if (!actual || actual.id !== id) abrir(SM.store.porId.get(id), { desdeHash: true });
    } else if (dialogo.open) {
      cerrar();
    }
  }

  function init() {
    dialogo = $("#product-modal");
    contenido = $("[data-modal-content]", dialogo);

    dialogo.addEventListener("cancel", (e) => {
      e.preventDefault();
      solicitarCierre();
    });
    dialogo.addEventListener("click", (e) => {
      if (e.target === dialogo || e.target.closest("[data-close]")) solicitarCierre();
    });
    contenido.addEventListener("click", alHacerClic);
    window.addEventListener("popstate", sincronizarConHash);

    // Link directo a un producto
    const id = idDesdeHash();
    if (id && SM.store.porId.has(id)) {
      const abrirInicial = () => abrir(SM.store.porId.get(id), { desdeHash: true });
      if (document.documentElement.classList.contains("is-ready")) abrirInicial();
      else document.addEventListener("sm:ready", abrirInicial, { once: true });
    }
  }

  return { init, abrir, claseEtiqueta };
})();

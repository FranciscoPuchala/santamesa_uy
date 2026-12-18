/* =========================================================
   "Mi pedido": lista de productos que el cliente arma y envía
   con un clic. Se guarda en el navegador (localStorage).
   ========================================================= */
window.SM = window.SM || {};

SM.pedido = (function () {
  "use strict";

  const { $, $$, escapeHtml, plural, storage, reducedMotion } = SM.dom;
  const CLAVE = SM.config.claveAlmacenamiento;
  const MAX = 99;

  let items = []; // [{ id, cantidad }]
  let notas = "";
  let ultimoAgregado = null;
  let el = {};

  const guardar = () => storage.set(CLAVE, { items, notas });
  const buscar = (id) => items.find((i) => i.id === id);
  const totalUnidades = () => items.reduce((s, i) => s + i.cantidad, 0);

  /* ---------- Acciones ---------- */
  function agregar(id, cantidad = 1, { origen } = {}) {
    const p = SM.store.porId.get(id);
    if (!p) return;
    const item = buscar(id);
    if (item) item.cantidad = Math.min(MAX, item.cantidad + cantidad);
    else items.push({ id, cantidad: Math.min(MAX, cantidad) });

    ultimoAgregado = id;
    guardar();
    render();
    rebote();
    if (origen) volar(origen);

    const total = buscar(id).cantidad;
    SM.toast.mostrar(
      total > cantidad ? `${p.nombre}: ahora tenés ${total} en tu pedido` : `${p.nombre} se sumó a tu pedido`,
      { accion: { texto: "Ver pedido", alHacer: abrir } }
    );
  }

  function quitar(id) {
    const indice = items.findIndex((i) => i.id === id);
    if (indice < 0) return;
    const [quitado] = items.splice(indice, 1);
    guardar();
    render();
    const p = SM.store.porId.get(id);
    SM.toast.mostrar(`Quitaste ${p ? p.nombre : "el producto"}`, {
      icono: "i-trash",
      accion: {
        texto: "Deshacer",
        alHacer: () => {
          items.splice(indice, 0, quitado);
          guardar();
          render();
        },
      },
    });
  }

  function cambiar(id, delta) {
    const item = buscar(id);
    if (!item) return;
    const nueva = item.cantidad + delta;
    if (nueva <= 0) return quitar(id);
    item.cantidad = Math.min(MAX, nueva);
    guardar();
    render();
  }

  function vaciar() {
    if (!items.length) return;
    const copia = items.map((i) => ({ ...i }));
    items = [];
    guardar();
    render();
    SM.toast.mostrar("Vaciaste tu pedido", {
      icono: "i-trash",
      accion: {
        texto: "Deshacer",
        alHacer: () => {
          items = copia;
          guardar();
          render();
        },
      },
    });
  }

  function enviar() {
    if (!items.length) return;
    const lineas = items
      .map((i) => ({ p: SM.store.porId.get(i.id), cantidad: i.cantidad }))
      .filter((l) => l.p);
    SM.contacto.enviar(SM.contacto.mensajes.pedido(lineas, notas));
  }

  /* ---------- Panel ---------- */
  function abrir() {
    SM.dom.abrirDialogo(el.drawer);
  }

  function cerrar() {
    return SM.dom.cerrarDialogo(el.drawer);
  }

  /* ---------- Render ---------- */
  function render() {
    const unidades = totalUnidades();
    const n = items.length;

    el.badges.forEach((b) => {
      b.hidden = unidades === 0;
      b.textContent = unidades;
    });
    el.fab.classList.toggle("is-hidden", n === 0);
    el.fabCount.textContent = unidades;

    el.drawerCount.textContent = n ? `· ${plural(n, "producto", "productos")}` : "";
    el.empty.hidden = n > 0;
    el.foot.hidden = n === 0;
    el.summary.textContent = plural(unidades, "unidad", "unidades");

    // Conserva el foco si se está usando un control de la lista
    const activo = document.activeElement;
    const foco =
      activo && el.list.contains(activo)
        ? { id: activo.closest("[data-id]")?.dataset.id, accion: activo.dataset.delta || "remove" }
        : null;

    el.list.innerHTML = items
      .map((item) => {
        const p = SM.store.porId.get(item.id);
        if (!p) return "";
        const cat = SM.store.categoria(p.categoria);
        const nombre = escapeHtml(p.nombre);
        return `
          <li class="drawer-item${item.id === ultimoAgregado ? " is-new" : ""}" data-id="${escapeHtml(p.id)}">
            <img class="drawer-item__img" src="${escapeHtml(p.imagenes[0])}" alt="" width="72" height="88" loading="lazy">
            <div>
              <p class="drawer-item__name">${nombre}</p>
              <p class="drawer-item__cat">${escapeHtml(cat.nombre)}</p>
              <div class="drawer-item__controls">
                <div class="qty qty--sm" role="group" aria-label="Cantidad de ${nombre}">
                  <button type="button" data-delta="-1" aria-label="Restar uno"><svg class="icon" aria-hidden="true"><use href="#i-minus"></use></svg></button>
                  <output aria-live="polite">${item.cantidad}</output>
                  <button type="button" data-delta="1" aria-label="Sumar uno"><svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg></button>
                </div>
              </div>
            </div>
            <button type="button" class="drawer-item__remove" data-remove aria-label="Quitar ${nombre} del pedido">
              <svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg>
            </button>
          </li>`;
      })
      .join("");
    ultimoAgregado = null;

    if (foco && foco.id) {
      const fila = el.list.querySelector(`[data-id="${CSS.escape(foco.id)}"]`);
      const control =
        fila &&
        (foco.accion === "remove" ? fila.querySelector("[data-remove]") : fila.querySelector(`[data-delta="${foco.accion}"]`));
      if (control) control.focus();
      else el.drawer.querySelector(".dialog-close").focus();
    }

    // Estado de los botones "+" en las tarjetas
    $$("[data-add]").forEach((b) => b.classList.toggle("is-added", Boolean(buscar(b.dataset.add))));

    document.dispatchEvent(new CustomEvent("sm:pedido", { detail: { items: items.slice() } }));
  }

  function rebote() {
    el.badges.forEach((b) => {
      b.classList.remove("is-bump");
      void b.offsetWidth;
      b.classList.add("is-bump");
    });
  }

  /* Miniatura que vuela hasta el ícono del pedido */
  function volar(origen) {
    // Desde la ficha (diálogo abierto) la miniatura quedaría detrás del fondo
    if (reducedMotion.matches || !origen || origen.closest("dialog[open]")) return;
    const fabVisible = !el.fab.classList.contains("is-hidden") && el.fab.offsetParent !== null;
    const destino = fabVisible ? el.fab : $(".header-actions [data-open-pedido]");
    if (!destino) return;

    const a = origen.getBoundingClientRect();
    const b = destino.getBoundingClientRect();
    const tam = Math.min(96, a.width);
    const clon = document.createElement("img");
    clon.src = origen.currentSrc || origen.src;
    clon.alt = "";
    clon.className = "fly-thumb";
    clon.style.width = `${tam}px`;
    clon.style.height = `${tam}px`;
    clon.style.left = `${a.left + a.width / 2 - tam / 2}px`;
    clon.style.top = `${a.top + a.height / 2 - tam / 2}px`;
    clon.style.setProperty("--fx", `${b.left + b.width / 2 - (a.left + a.width / 2)}px`);
    clon.style.setProperty("--fy", `${b.top + b.height / 2 - (a.top + a.height / 2)}px`);
    document.body.appendChild(clon);
    clon.addEventListener("animationend", () => clon.remove(), { once: true });
    setTimeout(() => clon.remove(), 1200);
  }

  function init() {
    const guardado = storage.get(CLAVE, { items: [], notas: "" });
    items = (guardado.items || []).filter((i) => SM.store.porId.has(i.id) && i.cantidad > 0);
    notas = guardado.notas || "";

    el = {
      drawer: $("#pedido-drawer"),
      list: $("[data-drawer-list]"),
      empty: $("[data-drawer-empty]"),
      foot: $("[data-drawer-foot]"),
      summary: $("[data-drawer-summary]"),
      drawerCount: $("[data-drawer-count]"),
      notas: $("[data-pedido-notas]"),
      badges: $$("[data-pedido-count]"),
      fab: $("[data-pedido-fab]"),
      fabCount: $("[data-pedido-fab-count]"),
    };

    el.notas.value = notas;
    el.notas.addEventListener("input", () => {
      notas = el.notas.value;
      guardar();
    });

    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-open-pedido]")) {
        e.preventDefault();
        abrir();
      }
    });

    el.drawer.addEventListener("cancel", (e) => {
      e.preventDefault();
      cerrar();
    });

    el.drawer.addEventListener("click", async (e) => {
      if (e.target === el.drawer) return cerrar();

      const cerrarBtn = e.target.closest("[data-close]");
      if (cerrarBtn) {
        await cerrar();
        if (cerrarBtn.dataset.goto) SM.dom.scrollA(cerrarBtn.dataset.goto);
        return;
      }

      const fila = e.target.closest("[data-id]");
      if (fila) {
        const delta = e.target.closest("[data-delta]");
        if (delta) return cambiar(fila.dataset.id, parseInt(delta.dataset.delta, 10));
        if (e.target.closest("[data-remove]")) return quitar(fila.dataset.id);
      }

      if (e.target.closest("[data-enviar-pedido]")) return enviar();
      if (e.target.closest("[data-vaciar-pedido]")) return vaciar();
    });

    // Sincroniza si el pedido cambia en otra pestaña
    window.addEventListener("storage", (e) => {
      if (e.key !== CLAVE) return;
      const nuevo = storage.get(CLAVE, { items: [], notas: "" });
      items = (nuevo.items || []).filter((i) => SM.store.porId.has(i.id));
      render();
    });

    render();
  }

  return {
    init,
    agregar,
    abrir,
    cantidadDe: (id) => (buscar(id) ? buscar(id).cantidad : 0),
  };
})();

/* =========================================================
   SANTA MESA · Inicio de la aplicación
   ========================================================= */
(async function () {
  "use strict";

  const { $, $$ } = SM.dom;

  // 1. Interfaz que no depende de los productos
  SM.contacto.init();
  SM.reveal.init();
  SM.header.init();
  SM.motion.init();
  SM.preloader.init();

  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // 2. Productos (hoy desde un archivo; mañana desde la base de datos)
  try {
    const [categorias, productos] = await Promise.all([
      SM.catalogoService.obtenerCategorias(),
      SM.catalogoService.obtenerProductos(),
    ]);
    SM.store.cargar(categorias, productos);

    SM.pedido.init();
    SM.productModal.init();
    SM.catalog.init();
  } catch (error) {
    console.error("[Santa Mesa] No se pudo cargar el catálogo:", error);
    const grilla = $("[data-catalog-grid]");
    if (grilla) {
      grilla.innerHTML = `
        <div class="catalog__empty catalog__empty--full">
          <h3>No pudimos cargar el catálogo</h3>
          <p>Revisá tu conexión e intentá de nuevo.</p>
          <button type="button" class="btn btn--ghost btn--sm" data-reintentar>Reintentar</button>
        </div>`;
      $("[data-reintentar]", grilla).addEventListener("click", () => location.reload());
    }
  }
})();

/* =========================================================
   SERVICIO DEL CATÁLOGO
   ---------------------------------------------------------
   Único punto de acceso a los datos. Hoy lee js/data/catalogo.js;
   cuando exista la base de datos, solo se reemplaza el interior
   de estas funciones por la consulta real (siguen devolviendo
   promesas con la misma forma de datos).
   ========================================================= */
window.SM = window.SM || {};

SM.catalogoService = {
  async obtenerCategorias() {
    return SM.data.categorias.slice().sort((a, b) => (a.orden ?? 999) - (b.orden ?? 999));
  },

  async obtenerProductos() {
    return SM.data.productos
      .filter((p) => p.visible !== false)
      .slice()
      .sort((a, b) => (a.orden ?? 999) - (b.orden ?? 999));
  },
};

/* Almacén en memoria con búsquedas rápidas */
SM.store = {
  categorias: [],
  productos: [],
  porId: new Map(),
  _categorias: new Map(),

  cargar(categorias, productos) {
    const normalizar = SM.dom.normalizar;
    this.categorias = categorias;
    this._categorias = new Map(categorias.map((c) => [c.id, c]));

    this.productos = productos.map((p) => {
      const categoria = this._categorias.get(p.categoria);
      const producto = {
        etiquetas: [],
        detalles: [],
        imagenes: [],
        ...p,
      };
      producto._busqueda = normalizar(
        [p.nombre, p.tipo, p.descripcion, categoria && categoria.nombre, ...(p.etiquetas || [])].join(" ")
      );
      return producto;
    });

    this.porId = new Map(this.productos.map((p) => [p.id, p]));
  },

  categoria(id) {
    return this._categorias.get(id) || { id, nombre: id, nombreCorto: id };
  },

  contar(idCategoria) {
    return this.productos.filter((p) => p.categoria === idCategoria).length;
  },
};

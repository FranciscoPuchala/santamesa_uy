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
    this.categorias = categorias.map((c) => ({ subcategorias: [], ...c }));
    this._categorias = new Map(this.categorias.map((c) => [c.id, c]));

    this.productos = productos.map((p) => {
      const categoria = this._categorias.get(p.categoria);
      const sub = this.subcategoria(p.categoria, p.subcategoria);
      const producto = {
        etiquetas: [],
        detalles: [],
        imagenes: [],
        ...p,
      };
      producto._busqueda = normalizar(
        [p.nombre, p.tipo, p.descripcion, categoria && categoria.nombre, sub && sub.nombre, ...(p.etiquetas || [])].join(" ")
      );
      return producto;
    });

    this.porId = new Map(this.productos.map((p) => [p.id, p]));
  },

  categoria(id) {
    return this._categorias.get(id) || { id, nombre: id, nombreCorto: id, subcategorias: [] };
  },

  subcategoria(idCategoria, idSub) {
    if (!idSub) return null;
    const c = this._categorias.get(idCategoria);
    return (c && c.subcategorias.find((s) => s.id === idSub)) || null;
  },

  /* Cuántos productos hay en una categoría (y opcionalmente en una subcategoría) */
  contar(idCategoria, idSub) {
    return this.productos.filter((p) => p.categoria === idCategoria && (!idSub || p.subcategoria === idSub)).length;
  },

  /* Rótulo corto para tarjetas, pedido y mensajes: "Ocasiones · Navidad" */
  rotulo(p) {
    const c = this.categoria(p.categoria);
    const sub = this.subcategoria(p.categoria, p.subcategoria);
    return sub ? `${c.nombreCorto || c.nombre} · ${sub.nombre}` : c.nombre;
  },

  /* Acepta "ocasiones", "ocasiones/navidad" y también "navidad" (busca la subcategoría) */
  resolver(ruta) {
    const [a, b] = String(ruta || "").split("/");
    if (this._categorias.has(a)) {
      return { categoria: a, sub: this.subcategoria(a, b) ? b : null };
    }
    for (const c of this.categorias) {
      if (c.subcategorias.some((s) => s.id === a)) return { categoria: c.id, sub: a };
    }
    return null;
  },
};

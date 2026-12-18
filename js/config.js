/* =========================================================
   CONFIGURACIÓN DEL NEGOCIO
   Es el único archivo que hay que tocar para cambiar los
   datos de contacto.
   ========================================================= */
window.SM = window.SM || {};

SM.config = {
  negocio: "Santa Mesa",

  instagram: {
    usuario: "santamesa_servilletas.uy",
    url: "https://www.instagram.com/santamesa_servilletas.uy/",
    // Abre directamente el chat de Instagram con la cuenta
    mensajeDirecto: "https://ig.me/m/santamesa_servilletas.uy",
  },

  /*
   * WhatsApp en formato internacional, solo números (sin +, espacios ni guiones).
   * Ejemplo para un celular uruguayo 099 123 456  →  "59899123456"
   * Mientras esté vacío, los botones de contacto llevan al chat de Instagram
   * (y el pedido se copia para pegarlo ahí).
   */
  whatsapp: "",

  moneda: {
    codigo: "UYU",
    locale: "es-UY",
  },

  // Dónde se guarda el pedido en el navegador del cliente
  claveAlmacenamiento: "santamesa:pedido:v1",
};

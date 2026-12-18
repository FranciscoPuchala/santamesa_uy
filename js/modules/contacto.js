/* =========================================================
   Contacto: arma los mensajes y los envía por WhatsApp.
   Si todavía no hay número configurado, usa el chat de
   Instagram (copiando el mensaje para pegarlo).
   ========================================================= */
window.SM = window.SM || {};

SM.contacto = (function () {
  "use strict";

  const { $$ } = SM.dom;
  const cfg = SM.config;
  const numero = String(cfg.whatsapp || "").replace(/\D/g, "");
  const tieneWhatsApp = numero.length >= 8;
  const canal = tieneWhatsApp ? "WhatsApp" : "Instagram";

  function urlWhatsApp(texto) {
    return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
  }

  function linkProducto(p) {
    if (!/^https?:/.test(location.protocol)) return "";
    return `${location.origin}${location.pathname}#producto/${p.id}`;
  }

  const mensajes = {
    general() {
      return "¡Hola Santa Mesa! Vi el catálogo y quería hacerles una consulta.";
    },

    producto(p, cantidad = 1) {
      const cat = SM.store.categoria(p.categoria);
      const link = linkProducto(p);
      return [
        "¡Hola Santa Mesa! Me interesa este producto:",
        "",
        `• ${cantidad} × ${p.nombre} (${cat.nombre})`,
        link ? `  ${link}` : null,
        "",
        "¿Me confirman precio y disponibilidad? ¡Gracias!",
      ]
        .filter((l) => l !== null)
        .join("\n");
    },

    pedido(lineas, notas) {
      const items = lineas.map(({ p, cantidad }) => {
        const cat = SM.store.categoria(p.categoria);
        return `• ${cantidad} × ${p.nombre} (${cat.nombre})`;
      });
      return [
        "¡Hola Santa Mesa! Quiero hacer este pedido:",
        "",
        ...items,
        notas && notas.trim() ? `\nComentarios: ${notas.trim()}` : null,
        "",
        "¿Me confirman precio y disponibilidad? ¡Gracias!",
      ]
        .filter((l) => l !== null)
        .join("\n");
    },
  };

  async function enviar(texto) {
    if (tieneWhatsApp) {
      window.open(urlWhatsApp(texto), "_blank", "noopener");
      return;
    }

    let copiado = false;
    try {
      await navigator.clipboard.writeText(texto);
      copiado = true;
    } catch (e) {
      copiado = false;
    }
    window.open(cfg.instagram.mensajeDirecto, "_blank", "noopener");
    SM.toast.mostrar(
      copiado
        ? "Copiamos tu mensaje: pegalo en el chat de Instagram que se abrió."
        : "Te llevamos al chat de Instagram para que nos escribas.",
      { icono: "i-instagram", duracion: 6000 }
    );
  }

  /* Ajusta textos, íconos y enlaces de contacto en toda la página */
  function init() {
    // Enlaces que solo tienen sentido si hay WhatsApp (evita duplicar "Instagram")
    $$("[data-solo-whatsapp]").forEach((el) => (el.hidden = !tieneWhatsApp));
    $$("[data-canal-nombre]").forEach((el) => (el.textContent = canal));
    $$("[data-canal-icon] use").forEach((use) =>
      use.setAttribute("href", tieneWhatsApp ? "#i-whatsapp" : "#i-instagram")
    );
    $$('[data-contacto="general"]').forEach((a) => {
      a.href = tieneWhatsApp ? urlWhatsApp(mensajes.general()) : cfg.instagram.mensajeDirecto;
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  return { init, enviar, mensajes, canal, tieneWhatsApp };
})();

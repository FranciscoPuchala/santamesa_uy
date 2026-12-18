/* =========================================================
   DATOS DEL CATÁLOGO (temporales)
   ---------------------------------------------------------
   Hoy los productos viven en este archivo. Cuando sumemos el
   panel de administración, esta información va a venir de una
   base de datos y este archivo se deja de usar: el resto del
   sitio no cambia (ver js/services/catalogo.service.js).

   ⚠ Precios, medidas y presentaciones son de ejemplo:
     confirmarlos con Santa Mesa antes de publicar.
     precio: null  →  se muestra "Consultar precio".
   ========================================================= */
window.SM = window.SM || {};

SM.data = {
  categorias: [
    {
      id: "navidad",
      nombre: "Navidad 2026",
      nombreCorto: "Navidad",
      destacado: "2026",
      descripcion: "Diseños para vestir la mesa de las fiestas.",
      portada: "assets/img/productos/navidad-angel-del-abeto.webp",
      orden: 1,
    },
    {
      id: "comunion",
      nombre: "Comunión",
      nombreCorto: "Comunión",
      destacado: "Comunión",
      descripcion: "Servilletas y detalles para la Primera Comunión.",
      portada: "assets/img/productos/comunion-pez-eucalipto.webp",
      orden: 2,
    },
    {
      id: "souvenirs",
      nombre: "Souvenirs hechos a mano",
      nombreCorto: "Souvenirs",
      destacado: "hechos a mano",
      descripcion: "Recuerdos hechos a mano, uno por uno.",
      portada: "assets/img/productos/souvenir-vela-medalla.webp",
      orden: 3,
    },
    {
      id: "florales",
      nombre: "Florales & temporada",
      nombreCorto: "Florales",
      destacado: "temporada",
      descripcion: "Flores y jardines para reuniones de todo el año.",
      portada: "assets/img/productos/floral-narcisos.webp",
      orden: 4,
    },
    {
      id: "accesorios",
      nombre: "Accesorios de mesa",
      nombreCorto: "Accesorios",
      destacado: "de mesa",
      descripcion: "Marcadores de copa, servilleteros y presentaciones de regalo.",
      portada: "assets/img/productos/accesorio-marcadores-de-copa.webp",
      orden: 5,
    },
  ],

  productos: [
    /* ---------------- Navidad 2026 ---------------- */
    {
      id: "corona-de-puerta",
      nombre: "Corona de Puerta",
      categoria: "navidad",
      tipo: "Servilleta de papel",
      descripcion:
        "Una corona de pino con piñas nevadas y un gran moño rojo sobre una puerta blanca. Clásica y cálida, para recibir a todos en Nochebuena.",
      imagenes: ["assets/img/productos/navidad-corona-de-puerta.webp"],
      presentacion: "servilleta",
      etiquetas: ["Nuevo"],
      detalles: ["Servilleta de papel estampada", "Medida 33 × 33 cm (a confirmar)", "Venta por paquete o por unidad"],
      precio: null,
      orden: 1,
    },
    {
      id: "angel-del-abeto",
      nombre: "Ángel del Abeto",
      categoria: "navidad",
      tipo: "Servilleta de papel",
      descripcion:
        "Acuarela de un angelito decorando el árbol entre regalos, en verdes salvia, crema y dorado. Una Navidad suave y luminosa.",
      imagenes: ["assets/img/productos/navidad-angel-del-abeto.webp"],
      presentacion: "servilleta",
      etiquetas: ["Nuevo"],
      detalles: ["Servilleta de papel estampada", "Medida 33 × 33 cm (a confirmar)", "Venta por paquete o por unidad"],
      precio: null,
      orden: 2,
    },
    {
      id: "esfera-escarlata",
      nombre: "Esfera Escarlata",
      categoria: "navidad",
      tipo: "Servilleta de papel",
      descripcion:
        "Una esfera roja con pinitos pintados, ramas nevadas y bayas. Toda la alegría de diciembre en tu mesa.",
      imagenes: ["assets/img/productos/navidad-esfera-escarlata.webp"],
      presentacion: "servilleta",
      etiquetas: [],
      detalles: ["Servilleta de papel estampada", "Medida 33 × 33 cm (a confirmar)", "Venta por paquete o por unidad"],
      precio: null,
      orden: 3,
    },

    /* ---------------- Comunión ---------------- */
    {
      id: "pez-y-eucalipto",
      nombre: "Pez & Eucalipto",
      categoria: "comunion",
      tipo: "Servilleta de papel",
      descripcion:
        "El pez dorado dentro de una corona de eucalipto: un símbolo delicado para la Primera Comunión. Combina con detalles en verde, blanco y dorado.",
      imagenes: ["assets/img/productos/comunion-pez-eucalipto.webp", "assets/img/galeria/historia-todo-comenzo.webp"],
      presentacion: "foto",
      etiquetas: ["Comunión"],
      detalles: ["Servilleta de papel estampada", "Ideal para mesa dulce y almuerzo", "Combiná con nuestros souvenirs hechos a mano"],
      precio: null,
      orden: 4,
    },

    /* ---------------- Souvenirs hechos a mano ---------------- */
    {
      id: "vela-con-medalla",
      nombre: "Vela con Medalla",
      categoria: "souvenirs",
      tipo: "Souvenir hecho a mano",
      descripcion:
        "Vela en vaso de vidrio con cordón de gamuza y medalla modelada a mano con el cáliz grabado. Para que la luz de ese día siga encendida.",
      imagenes: ["assets/img/productos/souvenir-vela-medalla.webp", "assets/img/galeria/organizando-comunion.webp"],
      presentacion: "foto",
      etiquetas: ["Hecho a mano"],
      detalles: ["Medalla modelada a mano", "Símbolo a elección (cáliz, cruz, iglesia o pez)", "Consultar mínimo y plazos de entrega"],
      precio: null,
      orden: 5,
    },
    {
      id: "medallas-con-simbolos",
      nombre: "Medallas con Símbolos",
      categoria: "souvenirs",
      tipo: "Souvenir hecho a mano",
      descripcion:
        "Medallas blancas modeladas a mano con los símbolos de la Comunión: cáliz, cruz, iglesia y pez. Para colgar, regalar o sumar a cada recuerdo.",
      imagenes: ["assets/img/productos/souvenir-medallas.webp", "assets/img/galeria/organizando-comunion.webp"],
      presentacion: "foto",
      etiquetas: ["Hecho a mano"],
      detalles: ["Modeladas a mano, una por una", "Cuatro símbolos disponibles", "Consultar mínimo y plazos de entrega"],
      precio: null,
      orden: 6,
    },

    /* ---------------- Florales & temporada ---------------- */
    {
      id: "jardin-ingles",
      nombre: "Jardín Inglés",
      categoria: "florales",
      tipo: "Servilleta de papel",
      descripcion:
        "Madreselvas, hortensias azules y flores silvestres sobre un fondo gris perla. Romántica y fresca, ideal para almuerzos y tés.",
      imagenes: ["assets/img/productos/floral-jardin-ingles.webp", "assets/img/productos/floral-jardin-ingles-ambiente.webp"],
      presentacion: "servilleta",
      etiquetas: [],
      detalles: ["Servilleta de papel estampada", "Medida 33 × 33 cm (a confirmar)", "Venta por paquete o por unidad"],
      precio: null,
      orden: 7,
    },
    {
      id: "narcisos",
      nombre: "Narcisos",
      categoria: "florales",
      tipo: "Servilleta de papel",
      descripcion:
        "Narcisos amarillos pintados en acuarela que anuncian la primavera. Luz y color para cualquier reunión.",
      imagenes: ["assets/img/productos/floral-narcisos.webp", "assets/img/productos/floral-narcisos-ambiente.webp"],
      presentacion: "servilleta",
      etiquetas: [],
      detalles: ["Servilleta de papel estampada", "Medida 33 × 33 cm (a confirmar)", "Venta por paquete o por unidad"],
      precio: null,
      orden: 8,
    },

    /* ---------------- Accesorios de mesa ---------------- */
    {
      id: "marcadores-de-copa",
      nombre: "Marcadores de Copa",
      categoria: "accesorios",
      tipo: "Accesorio de mesa",
      descripcion:
        "Aros de cuentas para identificar cada copa con estilo, en rosa, rojo y verde. Un detalle simple que hace la diferencia en cada brindis.",
      imagenes: ["assets/img/productos/accesorio-marcadores-de-copa.webp"],
      presentacion: "foto",
      etiquetas: ["Para regalar"],
      detalles: ["Colores: rosa, rojo y verde", "Se colocan en el pie de la copa", "Consultar sets disponibles"],
      precio: null,
      orden: 9,
    },
    {
      id: "servilletero-de-cuero",
      nombre: "Servilletero de Cuero",
      categoria: "accesorios",
      tipo: "Accesorio de mesa",
      descripcion:
        "Anillo de cuero con botón dorado para enrollar la servilleta y presentar cada cubierto como en un restaurante de autor.",
      imagenes: ["assets/img/productos/accesorio-servilletero-cuero.webp", "assets/img/galeria/vestirse-de-gala.webp"],
      presentacion: "foto",
      etiquetas: [],
      detalles: ["Cuero con botón metálico", "Consultar colores disponibles", "Venta por unidad"],
      precio: null,
      orden: 10,
    },
    {
      id: "edicion-gala",
      nombre: "Edición Gala",
      categoria: "accesorios",
      tipo: "Presentación de regalo",
      descripcion:
        "Presentación de regalo en caja negra con moño de raso. Porque la servilleta de papel también puede vestirse de gala.",
      imagenes: ["assets/img/productos/accesorio-edicion-gala.webp", "assets/img/galeria/vestirse-de-gala.webp"],
      presentacion: "foto",
      etiquetas: ["Para regalar"],
      detalles: ["Caja negra con moño de raso", "Armamos la combinación con vos", "Ideal para regalos empresariales"],
      precio: null,
      orden: 11,
    },
  ],
};

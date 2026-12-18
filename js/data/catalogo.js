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
  /* Categorías definidas por Santa Mesa (dic. 2026).
     subcategorias: opcional. Cada producto indica su "categoria" y,
     si corresponde, su "subcategoria" (el id de la lista).
     portada: null → se muestra una portada de marca con "Muy pronto". */
  categorias: [
    {
      id: "diseno",
      nombre: "Servilletas de diseño",
      nombreCorto: "De diseño",
      destacado: "de diseño",
      descripcion: "Flores, jardines y estampas para reuniones de todo el año.",
      portada: "assets/img/productos/floral-narcisos.webp",
      orden: 1,
    },
    {
      id: "comunion",
      nombre: "Servilletas de Comunión",
      nombreCorto: "Comunión",
      destacado: "Comunión",
      descripcion: "Símbolos delicados para la mesa de la Primera Comunión.",
      portada: "assets/img/productos/comunion-pez-eucalipto.webp",
      orden: 2,
    },
    {
      id: "ocasiones",
      nombre: "Servilletas de ocasiones",
      nombreCorto: "Ocasiones",
      destacado: "ocasiones",
      descripcion: "Las fechas que se celebran alrededor de la mesa.",
      portada: "assets/img/productos/navidad-angel-del-abeto.webp",
      subcategorias: [
        { id: "pascuas", nombre: "Pascuas" },
        { id: "navidad", nombre: "Navidad" },
      ],
      orden: 3,
    },
    {
      id: "decoupage",
      nombre: "Servilletas para decoupage",
      nombreCorto: "Decoupage",
      destacado: "decoupage",
      descripcion: "Diseños para transferir a madera, vidrio o cerámica.",
      portada: null,
      orden: 4,
    },
    {
      id: "kit-decoupage",
      nombre: "Kit de decoupage",
      nombreCorto: "Kits",
      destacado: "decoupage",
      descripcion: "Todo lo necesario para empezar a crear.",
      portada: null,
      orden: 5,
    },
    {
      id: "souvenirs",
      nombre: "Souvenirs de Comunión y Bautismo",
      nombreCorto: "Souvenirs",
      destacado: "Comunión y Bautismo",
      descripcion: "Recuerdos hechos a mano, uno por uno.",
      portada: "assets/img/productos/souvenir-vela-medalla.webp",
      subcategorias: [
        { id: "pulseras", nombre: "Pulseras" },
        { id: "palomas", nombre: "Palomas" },
        { id: "velas", nombre: "Velas" },
        { id: "platos-joyeros", nombre: "Platos joyeros" },
      ],
      orden: 6,
    },
    {
      id: "accesorios",
      nombre: "Accesorios de mesa",
      nombreCorto: "Accesorios",
      destacado: "de mesa",
      descripcion: "Los detalles que terminan de vestir la mesa.",
      portada: "assets/img/productos/accesorio-marcadores-de-copa.webp",
      subcategorias: [
        { id: "servilleteros", nombre: "Servilleteros" },
        { id: "marcadores", nombre: "Marcadores de vasos y copas" },
        { id: "infusores", nombre: "Infusores de té" },
      ],
      orden: 7,
    },
  ],

  productos: [
    /* ---------------- Ocasiones › Navidad ---------------- */
    {
      id: "corona-de-puerta",
      nombre: "Corona de Puerta",
      categoria: "ocasiones",
      subcategoria: "navidad",
      tipo: "Servilleta de papel",
      descripcion:
        "Una corona de pino con piñas nevadas y un gran moño rojo sobre una puerta blanca. Clásica y cálida, para recibir a todos en Nochebuena.",
      imagenes: ["assets/img/productos/navidad-corona-de-puerta.webp"],
      presentacion: "servilleta",
      etiquetas: ["Nuevo"],
      detalles: ["Servilleta de papel estampada", "Medida 33 × 33 cm (a confirmar)", "Venta por paquete o por unidad"],
      precio: null,
      orden: 4,
    },
    {
      id: "angel-del-abeto",
      nombre: "Ángel del Abeto",
      categoria: "ocasiones",
      subcategoria: "navidad",
      tipo: "Servilleta de papel",
      descripcion:
        "Acuarela de un angelito decorando el árbol entre regalos, en verdes salvia, crema y dorado. Una Navidad suave y luminosa.",
      imagenes: ["assets/img/productos/navidad-angel-del-abeto.webp"],
      presentacion: "servilleta",
      etiquetas: ["Nuevo"],
      detalles: ["Servilleta de papel estampada", "Medida 33 × 33 cm (a confirmar)", "Venta por paquete o por unidad"],
      precio: null,
      orden: 5,
    },
    {
      id: "esfera-escarlata",
      nombre: "Esfera Escarlata",
      categoria: "ocasiones",
      subcategoria: "navidad",
      tipo: "Servilleta de papel",
      descripcion:
        "Una esfera roja con pinitos pintados, ramas nevadas y bayas. Toda la alegría de diciembre en tu mesa.",
      imagenes: ["assets/img/productos/navidad-esfera-escarlata.webp"],
      presentacion: "servilleta",
      etiquetas: [],
      detalles: ["Servilleta de papel estampada", "Medida 33 × 33 cm (a confirmar)", "Venta por paquete o por unidad"],
      precio: null,
      orden: 6,
    },

    /* ---------------- Servilletas de Comunión ---------------- */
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
      detalles: ["Servilleta de papel estampada", "Ideal para mesa dulce y almuerzo", "Combiná con souvenirs hand made"],
      precio: null,
      orden: 3,
    },

    /* ---------------- Souvenirs de Comunión y Bautismo ---------------- */
    {
      id: "vela-con-medalla",
      nombre: "Vela con Medalla",
      categoria: "souvenirs",
      subcategoria: "velas",
      tipo: "Souvenir hand made",
      descripcion:
        "Vela en vaso de vidrio con cordón de gamuza y medalla modelada a mano con el cáliz grabado. Para que la luz de ese día siga encendida.",
      imagenes: ["assets/img/productos/souvenir-vela-medalla.webp", "assets/img/galeria/organizando-comunion.webp"],
      presentacion: "foto",
      etiquetas: ["Hand made"],
      detalles: ["Hecho a mano", "Símbolo a elección (cáliz, cruz, iglesia o pez)", "Consultar mínimo y plazos de entrega"],
      precio: null,
      orden: 7,
    },
    {
      id: "medallas-con-simbolos",
      nombre: "Medallas con Símbolos",
      categoria: "souvenirs",
      tipo: "Souvenir hand made",
      descripcion:
        "Medallas blancas modeladas a mano con los símbolos de la Comunión: cáliz, cruz, iglesia y pez. Para colgar, regalar o sumar a cada recuerdo.",
      imagenes: ["assets/img/productos/souvenir-medallas.webp", "assets/img/galeria/organizando-comunion.webp"],
      presentacion: "foto",
      etiquetas: ["Hand made"],
      detalles: ["Hecho a mano", "Cuatro símbolos disponibles", "Consultar mínimo y plazos de entrega"],
      precio: null,
      orden: 8,
    },

    /* ---------------- Servilletas de diseño ---------------- */
    {
      id: "jardin-ingles",
      nombre: "Jardín Inglés",
      categoria: "diseno",
      tipo: "Servilleta de papel",
      descripcion:
        "Madreselvas, hortensias azules y flores silvestres sobre un fondo gris perla. Romántica y fresca, ideal para almuerzos y tés.",
      imagenes: ["assets/img/productos/floral-jardin-ingles.webp", "assets/img/productos/floral-jardin-ingles-ambiente.webp"],
      presentacion: "servilleta",
      etiquetas: [],
      detalles: ["Servilleta de papel estampada", "Medida 33 × 33 cm (a confirmar)", "Venta por paquete o por unidad"],
      precio: null,
      orden: 1,
    },
    {
      id: "narcisos",
      nombre: "Narcisos",
      categoria: "diseno",
      tipo: "Servilleta de papel",
      descripcion:
        "Narcisos amarillos pintados en acuarela que anuncian la primavera. Luz y color para cualquier reunión.",
      imagenes: ["assets/img/productos/floral-narcisos.webp", "assets/img/productos/floral-narcisos-ambiente.webp"],
      presentacion: "servilleta",
      etiquetas: [],
      detalles: ["Servilleta de papel estampada", "Medida 33 × 33 cm (a confirmar)", "Venta por paquete o por unidad"],
      precio: null,
      orden: 2,
    },

    /* ---------------- Accesorios de mesa ---------------- */
    {
      id: "marcadores-de-copa",
      nombre: "Marcadores de Copa",
      categoria: "accesorios",
      subcategoria: "marcadores",
      tipo: "Accesorio de mesa",
      descripcion:
        "Aros de cuentas para identificar cada copa con estilo, en rosa, rojo y verde. Un detalle simple que hace la diferencia en cada brindis.",
      imagenes: ["assets/img/productos/accesorio-marcadores-de-copa.webp"],
      presentacion: "foto",
      etiquetas: ["Para regalar"],
      detalles: ["Colores: rosa, rojo y verde", "Se colocan en el pie de la copa", "Consultar sets disponibles"],
      precio: null,
      orden: 10,
    },
    {
      id: "servilletero-de-cuero",
      nombre: "Servilletero de Cuero",
      categoria: "accesorios",
      subcategoria: "servilleteros",
      tipo: "Accesorio de mesa",
      descripcion:
        "Anillo de cuero con botón dorado para enrollar la servilleta y presentar cada cubierto como en un restaurante de autor.",
      imagenes: ["assets/img/productos/accesorio-servilletero-cuero.webp", "assets/img/galeria/vestirse-de-gala.webp"],
      presentacion: "foto",
      etiquetas: [],
      detalles: ["Cuero con botón metálico", "Consultar colores disponibles", "Venta por unidad"],
      precio: null,
      orden: 9,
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

# Santa Mesa · Catálogo online

Catálogo web de **Santa Mesa** (servilletas de papel con diseño, accesorios de mesa y souvenirs de Comunión hand made · Uruguay).
Hecho con HTML, CSS y JavaScript puros: no necesita instalar nada ni compilar.

## Cómo verlo

- **Rápido:** doble clic en `index.html`.
- **Recomendado mientras se edita:** abrir la carpeta en VS Code y usar la extensión *Live Server* (recarga sola al guardar).

## Estructura

```
index.html                  Página (solo estructura, sin estilos ni scripts en línea)
assets/
  icons/                    favicon y ícono para iPhone
  img/productos/            fotos de productos (WebP, ~640 px)
  img/galeria/              fotos de la sección Inspiración / Historia
  img/marca/                logo vectorial e imagen para compartir el link
css/
  base/                     tokens (paleta, tipografía, espaciados), reset, tipografía
  layout/                   estructura general, header, CTA final y footer
  components/               botones, hero, colecciones, catálogo, tarjetas, diálogos…
  utilities/animations.css  animaciones y modo "reducir movimiento"
js/
  boot.js                   arranque mínimo (va en el <head>)
  config.js                 ← datos de contacto (WhatsApp, Instagram)
  data/catalogo.js          ← categorías y productos
  services/                 acceso a los datos (acá se conectará la base de datos)
  utils/                    funciones compartidas
  modules/                  cada funcionalidad en su archivo
  main.js                   inicia todo
```

## Bocetos para comparar (`propuestas/`)

Abrir `propuestas/index.html`: muestra los tres diseños y lleva a cada uno.

| Boceto | Dónde | Idea |
|---|---|---|
| 1 · Editorial | `index.html` (el sitio principal) | una sola página animada; la ficha se abre en una ventana |
| 2 · Simple | `propuestas/simple/` | en la línea de Caiamila: fondo blanco, menú con categorías, una página por producto |
| 3 · Clásica | `propuestas/clasica/` | en la línea de el.aura: cursivas, fotos en arco, catálogo con lista lateral |

Los tres leen los **mismos datos** (`js/data/catalogo.js`, `js/config.js`): un producto cambiado se ve en todos.
`propuestas/comun/` tiene lo compartido por los bocetos 2 y 3 (navegación por `#`, avisos). Cada boceto tiene su
`css/` y su `js/vistas.js` (el diseño de cada página). Cuando se elija uno, los otros se pueden borrar.

## Cómo editar

| Quiero… | Archivo |
|---|---|
| Poner el número de WhatsApp | `js/config.js` → `whatsapp: "59899123456"` |
| Agregar, quitar o cambiar productos | `js/data/catalogo.js` |
| Cambiar colores o tipografías | `css/base/tokens.css` |
| Cambiar textos de las secciones | `index.html` |

**Producto nuevo:** copiar un bloque `{ … }` dentro de `productos`, cambiar `id` (único, sin espacios ni tildes), `nombre`, `categoria` (una de las `id` de `categorias`), `subcategoria` (opcional: una de las `id` de las subcategorías de esa categoría), `descripcion` e `imagenes`.
**Categoría sin productos:** se muestra igual, con portada de marca y la etiqueta "Muy pronto" (`portada: null` mientras no haya foto).
`presentacion: "servilleta"` la muestra como papel apoyado sobre la mesa; `"foto"` la muestra a sangre.
`precio: null` muestra "Consultar precio"; con un número (ej. `350`) muestra `$ 350`.

**Fotos:** cuadradas o verticales, ~800 px de lado, en formato WebP o JPG, dentro de `assets/img/productos/`.

## Links para compartir

- Colección: `…/#coleccion/diseno`, `#coleccion/comunion`, `#coleccion/ocasiones`, `#coleccion/decoupage`, `#coleccion/kit-decoupage`, `#coleccion/souvenirs`, `#coleccion/accesorios`
- Subcategoría: `…/#coleccion/ocasiones/navidad`, `#coleccion/souvenirs/velas`, `#coleccion/accesorios/marcadores`…
- Producto: `…/#producto/<id>` (ej. `#producto/narcisos`)

## Antes de publicar

1. Cargar el WhatsApp en `js/config.js` (mientras esté vacío, los botones llevan al chat de Instagram y el mensaje con el producto se copia para pegarlo).
2. Confirmar precios, medidas y presentaciones de los productos (los actuales son de ejemplo y están marcados "a confirmar").
3. Cuando el sitio tenga su dirección definitiva, cambiar en `index.html` la etiqueta `og:image` por la URL completa
   (ej. `https://…/assets/img/marca/og-portada.jpg`) para que WhatsApp muestre la vista previa al compartir el link.

## Próximos pasos

- Panel de administración para cargar productos y fotos sin tocar código.
- Base de datos y publicación gratuita (sin comprar dominio).
- Propuestas de diseño alternativas: irán en `propuestas/<nombre>/` reutilizando las mismas fotos, datos y configuración, sin modificar este diseño.

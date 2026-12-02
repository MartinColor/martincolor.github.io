# martincolor.github.io

- Martín Color (pinturas y herramientas). Estructura del sitio:
- `/impermeabilizante/` — La Casa del Impermeabilizante Colonia.
- `/herramientas/` — Página propia de herramientas en oferta (para los anuncios): buscador, filtros por tipo y marca, ficha de cada herramienta con carrusel de «otras herramientas» y botón de WhatsApp.
  - Link filtrado: `/herramientas/?cat=jardin` (también `bateria`, `taladros`, `kits`, `obra`) y `?marca=ingco` (`wadfow`, `lusqtoff`).
  - Link a una herramienta: `/herramientas/?p=CÓDIGO` (ej. `?p=LM321`).
- `datos/herramientas.js` — **Lista única** de herramientas en oferta. La usan la portada (sección Black Friday) y `/herramientas/`. Para cambiar un precio o sumar una herramienta se edita solo este archivo.
- `/renner/` — Página de pinturas Renner en oferta: descuentos de la promo, ofertas con precio (con Mercado Pago), buscador, filtro por tipo y ficha de cada producto. Link filtrado: `/renner/?cat=maderas-majestic`; link a un producto: `/renner/?p=membrana-liquida-renner`.
- `/renner/impermeabilizantes/` — Página de la membrana líquida Renner 2x1 (video antes/después, precio, WhatsApp y Mercado Pago). **No confundir con `/impermeabilizante/`**, que es La Casa del Impermeabilizante.
- `datos/renner.js` — **Lista única** de productos Renner (precios y links de Mercado Pago incluidos). La usan la portada, `/renner/` y `/renner/impermeabilizantes/`.
- `comun/` — Estilos y funciones que comparten las tres páginas nuevas (carrusel infinito, menú, ficha de producto, avisos al Pixel de Meta).
- `comun/pixel.js` — Pixel de Meta para toda la web. **Se activa pegando el ID** en la primera línea de código de ese archivo; con el ID vacío no carga nada. Avisa `Contact` (botones de WhatsApp), `ViewContent` (ficha de producto) e `InitiateCheckout` (botones de Mercado Pago).
- `404.html`, `robots.txt`, `sitemap.xml` — Página de «no encontrada» y archivos para Google. Si la web pasa a un dominio propio, cambiar `martincolor.github.io` en `robots.txt` y `sitemap.xml`.
- `/` (`index.html`) — **Portada del sitio**: corta, con un banner que desliza por pinturas, impermeabilizantes, herramientas y línea automotriz; una entrada por rubro y carruseles **sin precios**. Estilos y código en `comun/portada.css` y `comun/portada.js`. Los textos de los banners están escritos en `index.html`.
- `/catalogo/` (`catalogo/index.html`) — **La portada anterior, completa**: todo el catálogo, automotriz, color a medida, fichas técnicas, obras, videos, horarios. Es el mismo archivo de siempre movido de lugar; para cambiar esas secciones se edita este archivo. Los links viejos tipo `/#blackfriday` se redirigen solos a `/catalogo/#blackfriday`.

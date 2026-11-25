# Grupo Dapesa — Sitio web

Réplica estática del sitio **grupodapesa.com** (empresa de limpieza y mantenimiento en Quito), reconstruida con un sistema de diseño propio, animaciones profesionales, SEO técnico y contenido optimizado para buscadores y asistentes de IA. Sin frameworks, sin dependencias y sin proceso de compilación.

## Cómo verlo

- **Doble clic en `index.html`**, o
- Levantar un servidor local (recomendado para publicar):

```bash
python -m http.server 8080
# luego abrir http://localhost:8080
```

## Estructura

```
index.html              Inicio (hero, servicios, CTA, contacto, galería, FAQ)
servicios.html          Detalle de las 4 líneas de servicio
nosotros.html           Empresa, valores, galería
contactos.html          Canales directos y formulario
robots.txt              Rastreadores + referencia al sitemap
sitemap.xml             Sitemap con imágenes para Google
llms.txt                Contexto del negocio para motores de IA
assets/
  css/fonts.css         Fuentes autoalojadas (Barlow Semi Condensed + Inter)
  css/main.css          Sistema de diseño, componentes, animaciones y responsive
  js/main.js            Interacciones y motion (sin librerías)
  fonts/                Archivos .woff2
  img/                  Logo, fotografías optimizadas, imágenes OG y favicon
preview/                Capturas de referencia del resultado
```

## SEO implementado

**Para buscadores**

- Títulos y descripciones únicos por página, orientados a «limpieza en Quito», «trabajos en altura», «fumigación» y «mantenimiento».
- URL canónica, `hreflang` `es-EC` / `x-default`, `lang="es-EC"` y metadatos `robots` con vista previa grande.
- Open Graph y Twitter Cards con imágenes 1200×630 generadas para cada página (`og-inicio.jpg`, `og-servicios.jpg`, etc.).
- Datos estructurados JSON-LD: `Organization` + `LocalBusiness`, `WebSite`, `WebPage`/`AboutPage`/`ContactPage`, `BreadcrumbList`, `Service` (4 servicios) y `FAQPage` (6 preguntas).
- Jerarquía semántica con un solo `H1` por página, encabezados H2/H3, `address` en el pie, `time` en el copyright y enlaces internos descriptivos.
- `sitemap.xml` con `lastmod`, prioridades e imágenes; `robots.txt` con referencia al sitemap.
- Imágenes con nombres descriptivos, textos alternativos, dimensiones explícitas, `loading="lazy"` y `decoding="async"` (sin saltos de layout).
- Rendimiento: HTML estático, fuentes locales, cero librerías y ~1,6 MB de recursos totales.

**Para IA / motores generativos (GEO/AEO)**

- `llms.txt` en la raíz con resumen del negocio, servicios, cobertura, contacto, preguntas frecuentes y páginas.
- `robots.txt` permite explícitamente a GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended, Applebot-Extended y CCBot.
- Sección visible de **Preguntas frecuentes** con respuestas autocontenidas, replicada en `FAQPage`.
- Entidad de negocio consistente (nombre, categoría, ciudad, teléfonos, correo, moneda y área servida) en el HTML, el JSON-LD y `llms.txt`.
- Contenido estático y legible sin ejecutar JavaScript (el HTML contiene toda la información).
- Resumen de entidad en el hero: «Grupo Dapesa es una empresa certificada de limpieza y mantenimiento en Quito…».

> **Importante al publicar:** las URL canónicas, Open Graph, `sitemap.xml` y `llms.txt` usan `https://grupodapesa.com/`. Si el sitio se sube a otro dominio, actualiza esas URL (y las de `sitemap.xml`/`llms.txt`) para evitar señales contradictorias.

## Calidad de imágenes

- Las tarjetas de servicio y la galería usan las versiones de **770×558 px** del propio sitio (antes se servían a 307×247 px, causa del pixelado).
- Se generaron imágenes sociales de **1200×630 px** con el logotipo, el título de cada página y los datos de contacto.
- Se añadió un logotipo cuadrado de **512×512 px** para el `logo` de datos estructurados.
- Fotografías con nombres SEO (`limpieza-general-quito.jpg`, `trabajos-en-altura-quito.jpg`, `fumigacion-quito.jpg`, `espacios-confinados-quito.jpg`).

## Animaciones incluidas

- Preloader con barra de progreso y logo.
- Hero con parallax, zoom lento, burbujas, tarjeta de vidrio y entrada del titular palabra por palabra.
- Header que se compacta y aplica vidrio al hacer scroll; barra de progreso de lectura.
- Cinta infinita (marquee) con las líneas de servicio, se pausa al pasar el mouse.
- Tarjetas de servicio con luces que siguen el cursor, elevación e íconos que reaccionan.
- Aparición progresiva de bloques al hacer scroll (IntersectionObserver con stagger).
- CTA con fondo en parallax y botones magnéticos.
- Formulario con etiquetas flotantes, validación accesible, estado de carga y confirmación animada.
- Galería con lightbox, navegación por teclado y contador de imágenes.
- Acordeón de preguntas frecuentes con `aria-expanded` y transición de altura.
- Menú móvil a pantalla completa con transición circular y enlaces escalonados.
- Botón flotante de WhatsApp con pulso y botón «volver arriba».
- Todo se desactiva automáticamente si el usuario tiene activado *reducir movimiento* (`prefers-reduced-motion`).

## Personalización rápida

- **Colores y tipografía:** variables al inicio de `assets/css/main.css` (`:root`).
- **Teléfonos, correo y WhatsApp:** buscar `02-3121-777`, `0939865074`, `ventas@grupodapesa.com` y `593939865074` en los cuatro archivos HTML.
- **Textos e imágenes:** editar los HTML; las imágenes están en `assets/img/`.
- **Formulario:** al enviarse, abre WhatsApp con el resumen de la solicitud y ofrece copia por correo. El número y el correo se configuran en `assets/js/main.js` (bloque `quoteForm`).
- **FAQ:** el contenido visible está en `index.html` y debe coincidir con el `FAQPage` del JSON-LD del `<head>`.
- **SEO:** al cambiar de dominio, actualizar `canonical`, `og:url`, `og:image`, `sitemap.xml` y `llms.txt`.
- **Redes sociales / mapa:** no se incluyen porque el sitio original no los publica; se pueden agregar en el pie y en `sameAs` del JSON-LD.

## Publicación

El sitio es 100 % estático. Se puede subir la carpeta completa a cualquier hosting:

- **Netlify / Vercel:** arrastrar la carpeta o conectar el repositorio; no requiere build.
- **cPanel / hosting tradicional:** subir el contenido al directorio público (`public_html`), incluyendo `robots.txt`, `sitemap.xml` y `llms.txt` en la raíz.
- **GitHub Pages:** publicar desde la rama principal.

Tras publicar, envía el sitemap en Google Search Console y Bing Webmaster Tools.

## Notas

- Contenido, fotografías y datos de contacto provienen de **grupodapesa.com** para conservar la fidelidad del clon.
- El formulario no usa backend: prepara el mensaje en WhatsApp/correo, por lo que no requiere servidor ni base de datos.
- Accesibilidad: navegación por teclado, foco visible, etiquetas asociadas, textos alternativos, contraste y `aria-*` en menú, galería, FAQ y formulario.
- Rendimiento: fuentes locales, imágenes dimensionadas y carga diferida; sin librerías externas.

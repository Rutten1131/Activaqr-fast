---
name: activaqr-seo
description: "Planificar y auditar búsquedas, metadatos, canónicas, sitemap y Schema.org de páginas comerciales y artículos de ActivaQR."
---

# SEO por intención

Distinguir a quien busca una solución para su negocio de quien desea contratar al negocio de un cliente. Revisar [rutas](../activaqr-home/references/rutas.json), [inventario](../activaqr-interlinking/references/articulos.json) y, si existe, docs/mapa-intenciones-activaqr.html. Separar términos propuestos de evidencia. Iniciar en Ecuador con español comprensible en otros países.

## Asignar una intención a una URL

1. Clasificar consulta, comprador y acción. «Cómo hacer que mis clientes me recuerden» corresponde a la guía 23. La home orienta sobre marca y contacto digital. «Catálogo con pedidos por WhatsApp» entra al producto. «Menú de un restaurante» puede ser del comensal, no del dueño.
2. Examinar resultados actuales para la consulta y el país cuando se investigue demanda. Anotar fecha y tipos de páginas, sin inferir volúmenes. Si hay Search Console, contrastar consultas por página, país, marca y dispositivo durante periodos equivalentes, y cruzar con sesiones y resultados comerciales agregados. Sin datos, dejar hipótesis y criterio de revisión.
3. Inventariar variantes -v2, -producto, grafías antiguas, enlaces, QR impresos y conversiones antes de elegir la ruta. Evitar duplicar una guía o clonar por ciudad. Regionalizar solo con oferta, soporte o ejemplos locales y hreflang recíproco entre versiones equivalentes.

## Ficha de publicación

Entregar URL actual y preferida, consulta principal y variantes, intención, evidencia, título único, metadescripción útil, H1, demo, CTA, enlaces entrantes y salientes, estado de indexación, imagen social y alt, Open Graph y tarjeta de X, JSON-LD y métrica. Usar idioma del contenido. Ejemplo de título «Catálogo digital con pedidos por WhatsApp | ActivaQR». Descripción «Muestra productos y precios, prepara un pedido de ejemplo y descubre cómo tus clientes pueden volver a pedirte por WhatsApp».

- Verificar app/layout.tsx y generateMetadata de cada ruta. Una página independiente necesita su canónica absoluta, limpia de UTM y coherente con su host. En el inventario inicial 26 artículos heredaban la raíz. Comprobar también /blog, páginas comerciales, app/sitemap.ts y app/robots.ts. Evitar forzar www.activaqr.com en dominios de terceros. Mantener fuera del sitemap redirecciones, borradores y rutas privadas. Usar fechas de modificación reales.
- Vincular Organization y WebSite con identificadores estables, WebPage y, cuando resulte visible, ItemList en portada, Service para solución, BlogPosting para guía y BreadcrumbList para migas reales. Comprobar duplicación en layouts. Usar datos públicos comprobables, con autor, fechas e imágenes reales. Omitir ofertas sin importe y condiciones confirmados. No prometer resultados enriquecidos.
- Inspeccionar HTML inicial, estado HTTP, redirecciones y etiquetas únicas. Verificar concordancia con la vista móvil, validar JSON-LD en [Schema.org](https://validator.schema.org/) y los tipos admitidos en [Google](https://search.google.com/test/rich-results). Para material aún privado validar localmente o usar ejemplos públicos. Después de publicar comparar canónica declarada y elegida en Search Console. Distinguir comprobación local, producción e indexación. Revisar [criterios de consolidación](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) antes de migrar.

## Control de la portada y paso a producción

Comparar la [ficha acordada](../activaqr-home/references/portada.json) con el plan de posicionamiento, la ficha 0 del mapa interactivo y el HTML de la portada principal. Para una consulta genérica sobre cómo lograr que te recuerden, revisar la guía 23. La portada presenta la categoría, demuestra WhatsApp y distribuye hacia las ofertas. Mantener el H1 emocional y el término descriptivo en texto visible cercano. Las palabras decorativas en movimiento no son una estrategia de posicionamiento por sí solas.

Guardar el HTML recibido desde el servidor, sin ejecutar JavaScript, y ejecutar desde la raíz con Python 3. Ejemplo para PowerShell:

```powershell
$archivo = Join-Path $env:TEMP 'activaqr-portada.html'
Invoke-WebRequest 'http://127.0.0.1:3036/nueva-home' -UseBasicParsing -OutFile $archivo
python .agent/skills/activaqr-seo/scripts/portada.py $archivo
```

Para evaluar la versión de lanzamiento, guardar el HTML de la raíz candidata y repetir con `--publica`. El script es de solo lectura. Cero indica coincidencia en las comprobaciones automáticas, no aprobación total. La vista de desarrollo usa noindex intencionalmente. Mantenerla fuera del sitemap. Solo una raíz elegida y autorizada para publicación podrá ser indexable. No trasladar el bloqueo de la vista previa a la raíz ni abrir la ruta experimental al rastreo.

- Inspeccionar HTML final, incluidas etiquetas de app/layout.tsx, y cabeceras HTTP como X-Robots-Tag. Revisar identidades duplicadas, ofertas heredadas y promesas en cualquier JSON-LD, incluso cuando el módulo local esté bien. En la raíz sustituir el H1 oculto anterior, evitando que conviva con el nuevo.
- Verificar códigos de respuesta, imágenes sociales accesibles de la versión publicada, CTA de cada oferta hasta el producto correcto, retornos desde guías y menú. Revisar sitemap y canónicas de cada guía y variante por separado. Una prueba correcta en la portada no certifica el blog.
- FAQ. Cada pregunta debe mostrar su respuesta útil sin exigir reproducir el vídeo. Comprobar manualmente la correspondencia pregunta, respuesta, enlace y vídeo, y que al cerrar se detenga. Si se usa FAQPage, mantener paridad exacta. Google retiró los resultados enriquecidos de FAQ en mayo de 2026 según su [registro oficial](https://developers.google.com/search/updates). Valorar utilidad, búsquedas, clics y conversiones, sin prometer visibilidad adicional por ese marcado.
- Vídeo. Documentar qué reproductor pertenece a cada pregunta. Incorporar VideoObject solo con datos verificables y propósito claro. Comprobar nombre, miniatura rastreable, fecha real de publicación y URL de inserción. Para búsquedas de vídeo evaluar una página donde verlo sea la tarea principal, según la [guía de Google](https://developers.google.com/search/docs/appearance/structured-data/video). No crear seis páginas casi vacías ni inventar fechas.
- Medición. Separar visita, inicio y fin de la simulación, selección de producto, registro, pago y activación. Auditar eventos y persistencia de campaña con datos de prueba. La mera existencia de gtag no demuestra esos eventos. Tras publicación, revisar la URL elegida por Google, consultas sin marca y pagos o reuniones por entrada. Registrar ausencias como pendientes.

## Control por intención

Cruza el plan de posicionamiento con [Mercado](../activaqr-mercado/SKILL.md). La venta de Catálogo responde a quien quiere contratar. Las dudas sobre cómo hacerlo se reservan al blog si justifican una guía útil. Comprueba canónica propia, metadatos y grafo global en cada plantilla, incluidos dominios de clientes. Ejecuta scripts/revisar-rutas.py contra pruebas y producción según su ayuda. Para evaluar resultados usa [Analítica](../activaqr-analitica/SKILL.md).

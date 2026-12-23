# Control SEO de Abel

La skill SEO exige estos controles para cada plantilla. El parche 03 es la implementación propuesta para la portada, cuatro ofertas, índice y artículos. La comprobación pública y la elección final de Google requieren el entorno de Abel.

| Superficie | Cambio propuesto | Validación |
|---|---|---|
| app/layout.tsx | Quitar la canónica genérica y el SoftwareApplication global con precio 35 y garantía de primera posición. Conservar metadataBase y verificación | Revisar también otras páginas que dependían de la herencia. Asignar URL propia solo a contenido independiente que deba indexarse |
| app/page.tsx | Conservar selección y metadatos por dominio. Usar la portada y sus metadatos en la rama comercial | Un H1 visible, title y descripción de portada.json, una sola canónica https://www.activaqr.com/ y OG con imagen accesible |
| app/nueva-home/portada.tsx | Organization y WebSite con identificadores estables, WebPage con cuatro elementos y FAQPage con seis respuestas visibles | Inspeccionar JSON-LD renderizado en [Schema.org](https://validator.schema.org/) y tipos compatibles en [Google](https://search.google.com/test/rich-results). Comprobar vídeos reales antes de agregar VideoObject |
| Cuatro ofertas | Layout de servidor para cada página cliente con título, descripción, canónica y tarjetas sociales | Probar cada CTA. Agregar Service u Offer solo si alcance, precio, moneda y periodo coinciden con la página y el cobro |
| /blog y /blog/[slug] | Canónicas propias y exclusión del evento de listados y relacionados | Conservar la redirección de la propuesta de Feria. Revisar contenido y autor antes de incorporar BlogPosting |
| app/sitemap.ts | Incluir Catálogo, excluir la propuesta redirigida y omitir fechas de actualización artificiales en páginas estáticas y blog | Comprobar URLs únicas, absolutas, 200 e indexables. Auditar también fichas de clientes, registro, encuesta y diagnóstico por separado |

## Prueba de la raíz integrada

~~~powershell
curl.exe -fsS http://localhost:3036/ -o "$env:TEMP\raiz-activaqr.html"
python .agent/skills/activaqr-seo/scripts/portada.py "$env:TEMP\raiz-activaqr.html" --publica
python .agent/skills/activaqr-seo/scripts/revisar-rutas.py http://localhost:3036
curl.exe -sS -L -D - -o NUL http://localhost:3036/blog/propuesta-colaboracion-feria-loja-197
~~~

Esperar destino /feria-loja/propuesta. El verificador comprueba 32 rutas comerciales y editoriales, canónica, título, descripción, robots y presencia en el sitemap. La prueba local espera las canónicas definitivas con www. Un entorno de ensayo público debe seguir protegido. No levantar noindex de un entorno de prueba para pasar el control. Repetir contra https://www.activaqr.com después de publicar.

## Variantes y mercados

Inventariar /contacto-digital-v2, /contacto-business-v2, /contacto-business-catalogo-v2, /sitio-web-completo-v2 y variantes de producto. Para cada una registrar tráfico, campañas, QR impresos, enlaces, ventas y equivalencia. Si es una prueba que debe seguir disponible, excluir del sitemap y decidir noindex para la prueba. Si es equivalente y se retira, usar 301 o 308 hacia la oferta correspondiente conservando parámetros y comprobar una sola redirección. Para duplicados que deban seguir accesibles declarar la URL preferida y enlazarla internamente. Nunca redirigir en bloque a la raíz. No se automatizan bajas sin esa evidencia. [Consolidación de URL según Google](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls?hl=es).

Empezar en Ecuador con español comprensible y precios confirmados. Abrir rutas específicas para Perú o Chile únicamente cuando haya diferencias reales de oferta, soporte o lenguaje respaldadas por demanda. Cada versión regional con canónica propia, hreflang recíproco es-EC, es-PE o es-CL solo para equivalentes publicados, y selector accesible. Probar sin redirección obligatoria por IP.

Registrar fecha, URL, HTTP, canónica declarada, elegida por Google, indexación, responsable y acción. Revisar Search Console según el manual de medición.

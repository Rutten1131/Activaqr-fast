# ActivaQR · Revisión de portada para Abel

**21 de diciembre de 2026 · Diseño aprobado para continuar en local. Lanzamiento pendiente.**

El punto de entrada es [la coordinadora](../.agent/skills/activaqr-coordinador/SKILL.md). Comparar [ficha vigente](../.agent/skills/activaqr-home/references/portada.json), [mapa interactivo](mapa-intenciones-activaqr.html) y HTML. El [boceto de pastelería](plan-visual-y-blog.pdf) conserva la alternativa clásica y las decisiones editoriales. Las páginas 1 a 3 son históricas.

## Qué cambió en la planificación

| Antes | Decisión para la portada animada | Motivo |
|---|---|---|
| Pastelería como protagonista | Profesionales, comercios y empresas al entrar. Taller Rivera en la demo | Facilitar la identificación de quien llega desde otros sectores |
| Titular largo | «Que te recuerden.» con texto descriptivo cercano y categoría en el título SEO | Mantener el lenguaje visual aprobado y describir el producto |
| Descarga directa como historia central | QR → envío voluntario en WhatsApp → saludo y ficha → confirmación del guardado | Explicar qué hace el cliente en cada paso |
| Preguntas genéricas | Seis preguntas de producto con respuestas, enlaces y vídeos propios | Resolver objeciones sin exigir reproducción |
| Cuadrícula de opciones | Cuatro ofertas en lista con elección estable | Facilitar la comparación sin rotación automática |

## Evidencia local

- Respuesta HTML de /nueva-home revisada con [portada.py](../.agent/skills/activaqr-seo/scripts/portada.py). Coinciden título, descripción, único H1, apoyo, canónica de la raíz, enlaces, etiquetas sociales comprobadas y entidades principales. El listado estructurado apunta a las cuatro rutas. Las seis preguntas y sus respuestas están presentes en HTML y FAQPage.
- El modo de prueba exige noindex. El modo de lanzamiento detecta ese bloqueo y el marcado heredado. El verificador no sustituye una prueba de accesibilidad, un validador completo de Schema.org, ni informes de Google. Los resultados enriquecidos de FAQ dejaron de mostrarse según el [registro de Google](https://developers.google.com/search/updates).
- La skill de interlinking comprueba el inventario de 27 registros y 52 relaciones propuestas. Los enlaces reales de retorno siguen pendientes de revisión. La portada enlaza las guías 23, 14 y 09.
- El mapa HTML tiene diez fichas. Su ejemplo de JSON-LD debe actualizarse junto con questions.ts si cambia el contenido de las preguntas.

## Qué falta antes de publicar

| Prioridad | Evidencia y riesgo | Criterio de cierre |
|---|---|---|
| Alta | app/layout.tsx inyecta SoftwareApplication con oferta de USD 35 y la promesa de aparecer siempre primero. La guía 09 conserva otra afirmación absoluta | Revisar alcance por dominio, comprobar la oferta y eliminar garantías no verificables. Inspeccionar el HTML final completo |
| Alta | El prototipo solo existe en desarrollo. La raíz anterior tiene un H1 oculto y lógica para dominios propios | Migrar la presentación solo en el dominio comercial, preservar clientes y dejar un único H1. Probar indexabilidad de la raíz y exclusión de la vista de desarrollo |
| Alta | En components/RegisterWizard.tsx la verificación de PayPhone avanza al mismo paso en éxito, error y excepción | En entorno de pruebas verificar estado en servidor, mensaje y contabilización única ante éxito, rechazo, cancelación, fallo de red y retorno repetido. El código observado no acredita un cobro fallido ni exitoso |
| Alta | La portada nueva sí enlaza los productos previstos. El selector anterior y la canónica del blog requieren validación independiente | Confirmar rutas, host, sitemap, respuestas HTTP, antiguas campañas, QR impresos y enlaces desde cada guía. Revisar imágenes sociales al desplegar |
| Comercial | Web figura como cotización en la estrategia y como registro completo en el código | Resolver la modalidad comercial antes de alterar el cierre |
| Medición | Sin prueba de atribución completa ni datos privados de Search Console | Comprobar campaña → producto → registro → pago con datos de prueba. Separar simulación de guardado real. Confirmar cobertura y consultas tras publicar |
| Experiencia | El recorrido se probó en navegador. El guardado real depende del dispositivo | Probar WhatsApp, recepción y guardado en iPhone y Android con fichas de prueba. Revisar teclado, contraste, zoom, movimiento reducido y velocidad de carga |

## Entrega

El [parche](activaqr-skills-abel.patch) incluye AGENTS.md, las diez skills, sus referencias y scripts. No copia la aplicación, el historial ni los documentos. Es una versión completa para la base anterior a la instalación de las skills. Si ya se aplicó otra versión, comparar cambios primero. Usar git apply --check antes de aplicar. Para una auditoría reproducible consultar los comandos en [SEO](../.agent/skills/activaqr-seo/SKILL.md).

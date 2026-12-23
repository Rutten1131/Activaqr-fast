---
name: activaqr-ventas
description: "Crear o evaluar textos, demostraciones, ofertas y conversiones de productos y páginas sectoriales de ActivaQR."
---

# Páginas de venta

Consultar [rutas](../activaqr-home/references/rutas.json), ADN y Commercial Steerer en ../sales-strategy/SKILL.md. Para cambios de negocio aplicar Master Cortex. Revisar el contenido y la contratación actuales de la oferta. Resolver diferencias entre históricos y cobro vigente antes de afirmar precio, impuestos, renovación, disponibilidad o plazo. Si faltan datos, dejar explícita la verificación pendiente en el informe interno.

## Elegir el recorrido

- Digital, Business o Catálogo. Mostrar el resultado, dejar probar, aclarar límites y renovación, resolver objeciones y abrir registro con el plan elegido. Repetir la misma acción en el cierre. Si el cliente ya usa WhatsApp, conservar su rutina y mostrar cómo recuperar el contacto. Ofrecer un nivel superior solo ante la necesidad que resuelve.
- Web. Enseñar un dominio de muestra, alcance, contenido, mantenimiento y condiciones. Proponer una solicitud de presupuesto con necesidad concreta. El registro existente usa completo. No cambiar una ruta de pago existente por cotización sin acordar el cambio de negocio.
- Software sectorial. Usar la plantilla de ../software-landing-template/SKILL.md cuando aplique. Un proceso realista con datos ficticios, demostración y alcance del piloto. En educación, junta → compromiso → responsable → seguimiento. Solicitar una presentación con institución, rol, necesidad y canal. Evitar datos de alumnos. Medir reunión realizada y piloto aceptado por separado.

## Comprobar la promesa

Contrastar app/api/vcard/[slug]/route.ts, app/card/[slug]/VCardClient.tsx y la plantilla usada. La entrega del archivo, la confirmación de guardado y la recuperación son pasos distintos. Probar en Android e iPhone, con QR y WhatsApp. Comprobar campos importados, edición posterior y búsqueda. Si faltan dispositivos, indicar qué sigue sin comprobar. Evitar prometer posición en la agenda, sincronización universal, ventas, testimonios o estadísticas sin evidencia.

Comparar constants/planes.tsx, components/PricingSection/PricingSection.tsx, CTA final, components/RegisterWizard.tsx y resumen del cobro. Revisar especialmente Business → Digital y Catálogo → Web, desvíos observados en el inventario inicial. Probar clic, recarga y regreso desde la oferta en entorno de pruebas. Verificar nombre, identificador, importe y periodo sin efectuar pagos reales. Para captación consultiva comprobar el destino de la solicitud sin contactar a terceros.

Entregar para cada página comprador, promesa, demostración, objeción principal, CTA, URL y señal final. Un clic en WhatsApp solo acredita intención.

## Verificar el cierre

Comprobar que el registro conserva plan y atribución tras volver de la pasarela. En pruebas separadas de aprobación, rechazo, cancelación, error de verificación y reintento, contrastar el mensaje mostrado, estado persistido y evento purchase por identificador único. En el inventario inicial RegisterWizard avanzaba de paso aun al fallar la verificación. Un avance de pantalla no es prueba de cobro. Si el encargo solo es editorial, registrar el riesgo sin modificar la lógica de pagos.

En Contacto Digital cerrar el informe con compras únicas confirmadas en CRM, separando registros y activaciones. Para Catálogo priorizar el encargo profesional y mostrar un pedido realista. Consultar [Redacción](../activaqr-redaccion/SKILL.md).

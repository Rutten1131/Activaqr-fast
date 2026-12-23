# De la primera visita a una compra confirmada

Para Contacto Digital el CRM tiene la última palabra. Una visita, una conversación, el registro o la ficha activada explican el recorrido. La venta se reconoce con el pago confirmado del pedido. Un pedido de comida enviado a un restaurante cliente nunca se cuenta como venta de ActivaQR.

## 1. Corregir la base del indicador

Abel, sigue una compra de prueba desde el registro hasta el CRM antes de mostrar una tasa. Revisa estos puntos en tu rama por si ya fueron resueltos.

| Archivo | Qué revisar | Criterio de aceptación |
|---|---|---|
| app/api/payphone/verify/route.ts | Tras Approved actualiza status y paid_at por email | Persistir antes del pago la relación entre referencia única del comercio y pedido. Buscar ese pedido en servidor, validar cuenta comercial, transacción, importe, moneda y estado contra el proveedor. Marcar solo ese pedido dentro de una transacción de base de datos |
| components/RegisterWizard.tsx | Buscar onComplete del flujo PayPhone y su manejo de errores | Un fallo muestra reintento o pendiente. El navegador consulta al servidor y nunca certifica un ingreso |
| app/api/crm/transactions/route.ts | Lee registraya_vcard_registros por status pagado. Calcula montoBruto por tabla de planes y usa 29.99 como alternativa | Mostrar registros pagados como dato provisional. Sustituir el cálculo de ingresos por el importe cobrado y conciliado. Un precio desconocido queda sin conciliar |
| app/api/contratos/[uuid]/confirmar-pago/route.ts | Diferencia anticipo y pago completo | Mantener esta línea separada de la compra de Contacto Digital |

Reutilizar la tabla de pedidos y movimientos del CRM si existe. Si falta, crear una migración revisada en pruebas con estas claves lógicas. Pedido con order_id único, plan, seller_id, importe esperado en centavos, moneda, estado, created_at, confirmed_at y origen. Movimiento con proveedor, transaction_id, order_id, tipo, event_id único por proveedor, importe cobrado y fecha. Proteger también la relación única del cobro con su transacción de proveedor. Un segundo pago distinto de un mismo pedido exige conciliación. Devoluciones referencian el movimiento original.

Dentro de la transacción bloquear el pedido, validar la respuesta autenticada, insertar el movimiento idempotente, actualizar el pedido si corresponde y encolar el evento con clave purchase más order_id una sola vez al quedar pagado. Confirmar los cambios juntos. Un aviso repetido devuelve el resultado previo y conserva la primera fecha. Una transferencia requiere comprobación interna y referencia única. Separar pruebas, nuevas ventas, renovaciones, cancelaciones y devoluciones. Conciliar diariamente cobros, diferencias y devoluciones con el proveedor. Mantener la venta histórica y descontar la devolución del neto.

## 2. Enlazar las dos cuentas con Zernio

Reutiliza el conector que ya desarrollaste, con configuración independiente para ActivaQR y credenciales solo en servidor. La [tarifa publicada](https://zernio.com/pricing) ofrece dos cuentas sociales iniciales gratis, programación, publicación, bandeja, analítica y API. Confirmar en el panel que quedan dos plazas, los límites de uso y la compatibilidad de cada canal antes de autorizar. Una cuenta social vinculada consume una plaza. No activar cargos automáticamente.

1. En CRM → Integraciones añadir Zernio con estado por cuenta. Iniciar sesión, elegir el perfil de ActivaQR, autorizar cada cuenta desde el flujo oficial y comprobar identidad, permisos y caducidad. Si las redes aún no existen, dejar el conector en modo borrador. Propuesta inicial para probar contenido visual y consultas locales en Ecuador, Instagram profesional y página de Facebook, sujeta a disponibilidad y audiencia.
2. En Publicaciones guardar cuenta externa, ID de pieza interna, versión, campaña, URL etiquetada y fecha programada. Tras publicar guardar ID externo por cuenta, enlace y estado. Un mismo creativo distribuido en dos redes produce dos registros. Evitar que un reintento duplique una publicación.
3. En Bandeja separar mensajes directos y comentarios. Sincronizar por el mecanismo disponible del conector, deduplicar por cuenta e ID externo, asignar responsable y permitir responder desde el hilo con autorización. Verificar permisos de respuesta y ventanas de cada canal. Si no admite una operación ofrecer abrir el hilo original. Evitar reenviar conversaciones a GA4.
4. En Rendimiento capturar por cuenta, pieza y corte las métricas devueltas, con su definición. Mostrar alcance, impresiones, interacciones, reproducciones y clics donde existan. Para acumulados usar el último corte y calcular diferencias entre cortes. No sumar instantáneas ni presentar alcance combinado como personas únicas. Diferenciar cero, no disponible y fallo de sincronización.
5. En pruebas validar por separado conexión, borrador, publicación autorizada de prueba, lectura de comentario, respuesta, mensaje directo, respuesta, consulta de estadísticas, reintento y desconexión. Marcar cada capacidad como probada, restringida o no disponible. Reintentar errores temporales con espera y respetar límites. Al revocar acceso detener sincronización y mostrar reconexión. Restringir bandeja y credenciales por rol.

## 3. Conectar Search Console y la medición web

- Buscar la propiedad existente antes de crear otra. Pedir acceso al propietario y comprobar en Ajustes la verificación. Para una propiedad de dominio activaqr.com usar el TXT exacto generado por Google en DNS y conservarlo. Filtrar el informe por www para excluir subdominios de clientes. Para el prefijo https://www.activaqr.com/ comparar el valor de la metaetiqueta que ofrece Google con verification.google de app/layout.tsx en el HTML publicado. Conservar verificaciones existentes y añadir la del propietario si hace falta. [Pasos de Google](https://support.google.com/webmasters/answer/9008080?hl=es).
- Enviar https://www.activaqr.com/sitemap.xml cuando responda correctamente. Inspeccionar raíz, cuatro ofertas y guías 09, 14 y 23. Registrar URL declarada, elegida, última lectura y motivo de exclusión. Probar URL publicada y solicitar indexación de las cambiadas. Repetir tras nuevo rastreo.
- Para el CRM habilitar Search Console API con acceso de lectura a esa propiedad. Importar por fecha, página, país y dispositivo con paginación y actualización idempotente. Mantener consultas en una vista separada por las consultas omitidas. Releer los últimos días para recoger ajustes y mostrar fecha de corte. Comparar periodos equivalentes de 28 días. No vincular consultas a personas.
- Verificar NEXT_PUBLIC_GA_MEASUREMENT_ID en el entorno que compila la web y la etiqueta existente en app/layout.tsx. Si falta el ID, evitar cargar gtag con undefined. Evitar una segunda instalación vía Tag Manager. Limitar la medición comercial al host de ActivaQR. Respetar consentimiento. Comprobar una sola vista por navegación y eventos en DebugView. Reutilizar lib/analytics.ts y app/api/admin/stats/route.ts. getBasicStats ya consulta usuarios activos, sesiones y vistas por fecha. Añadir un informe independiente con página de entrada, campaña y canal, filtrado por host. Comprobar que la propiedad de lectura corresponde al flujo web y que getRealtimeUsers responde. Mantener el acceso del panel restringido. Para unir ventas usar el identificador propio consentido del recorrido.
- Referencias de implementación en [Search Analytics](https://developers.google.com/webmaster-tools/v1/searchanalytics/query), [informes GA4](https://developers.google.com/analytics/devguides/reporting/data/v1/basics) y [comercio electrónico](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce?hl=es).

## 4. Registrar el recorrido

Ejemplo de enlace externo de intención de compra

https://www.activaqr.com/contacto-business-catalogo?utm_source=instagram&utm_medium=organic_social&utm_campaign=ec_segundo_pedido&utm_content=bolsa_a

Reservar utm_content antes de publicar y relacionarlo con el ID externo al recibirlo. En cada entrada permitida conservar landing limpia, campaña, origen, medio, contenido, fecha y un ID aleatorio de sesión. Mantener primer origen y último origen no directo por separado. No añadir UTM a enlaces internos ni sustituir seller_id. Al crear el pedido copiar el origen al servidor antes de salir al proveedor. Un retorno de pago conserva el pedido. En un chat sin vínculo comprobable registrar «sin atribuir» o una fuente declarada separada. Evitar correos, teléfonos, nombres, texto de mensajes, URLs sensibles y huellas de dispositivo en analítica.

| Evento propuesto | Disparador verificable | Evidencia |
|---|---|---|
| demo_start / demo_complete | Primera interacción y último paso de la simulación en experience.tsx | Una vez por ejecución. No demuestra guardado real |
| select_solution | Elegir una oferta en la portada | plan, posición y destino |
| begin_checkout | Inicio efectivo del registro de compra | plan y sesión |
| generate_lead | Solicitud aceptada y persistida por CRM | ID opaco de solicitud |
| purchase | Primera confirmación conciliada por pedido | transaction_id estable del pedido, value efectivamente cobrado, currency e items. Si se envía a GA4 usar una sola fuente autorizada |
| refund | Devolución validada | Referencia al pedido, importe y movimiento único |
| profile_activated / contract_signed | Activación o firma persistida | Seguimiento independiente |

## 5. Panel de decisiones

Usar fecha de negocio de Ecuador continental para CRM, guardar UTC y mostrar zona y desfase de cada fuente. Propuesta inicial de atribución de 30 días al último origen no directo conocido antes del pedido. Comparar cohortes con la misma madurez. Mostrar por separado ventas del periodo y resultados por cohorte de entrada.

| Pregunta | Indicador | Decisión |
|---|---|---|
| ¿Nos ven en Google? | Impresiones, clics y CTR = clics / impresiones por página y país | Pocas impresiones → comprobar indexación, demanda y consulta. Muchas impresiones con pocos clics → revisar intención, posición y título |
| ¿Qué publicación atrae visitas? | Sesiones etiquetadas por pieza y clics reportados por la red en columnas distintas | Si hay clics sin sesiones revisar enlace, carga y consentimiento |
| ¿Entienden la oferta? | Sesiones que eligen plan / sesiones de portada y sesiones que inician compra / sesiones de producto | Revisar ejemplo, alcance, precio y CTA |
| ¿Se vende? | Pedidos únicos confirmados, importe conciliado menos devoluciones por moneda, sesiones con compra vinculada / sesiones elegibles de la misma cohorte | Si hay inicios sin confirmaciones revisar errores y pagos antes de reescribir |
| ¿Qué tan fiable es la atribución? | Pedidos con origen conocido / pedidos confirmados | Investigar pérdidas de referencia y ventas por chat. Mantener las desconocidas en el total |

Ejemplo ficticio. De 100 sesiones de Contacto Digital, 8 inician compra y 3 sesiones originan 4 pedidos confirmados. La tasa por sesión es 3 %. Si entra otra compra sin origen, el CRM muestra 5 ventas, cobertura 4/5 y la tasa atribuible sigue en 3 %. Con denominador cero indicar «sin datos».

Prueba de aceptación con datos ficticios. Crear pedidos A y B con el mismo correo. Aprobar A dos veces con la misma transacción y rechazar B. Esperar una compra, B sin pagar y fecha inicial intacta. Confirmar después B con otra transacción y comprobar dos compras. Devolver A, comprobar dos históricas, una devolución y neto solo de B. Añadir un pago sin UTM y otro con importe incorrecto. El primero figura sin atribución si no se conoce otra fuente y el segundo pasa a conciliación. Repetir con vendedor, compra orgánica, pieza social y sin consentimiento. Nunca bloquear la compra por falta de analítica.

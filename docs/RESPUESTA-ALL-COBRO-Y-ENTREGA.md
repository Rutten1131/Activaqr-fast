# Respuesta de Abel a ALL — Cobro en ALL y entrega de ActivaQR (EVO-066)

**Fecha:** 2026-12-29
**Contexto:** revisión del diseño "Sesión 26 · Cobro en ALL y entrega de ActivaQR" y de las 7 preguntas a Abel.
**Base:** código actual del repo (commit `0c8c6cf`, 2026-12-23) + `.env` local.

---

## Respuestas a las 7 preguntas

### 1. ¿Puedes implementar la creación de órdenes de PayPal y el inicio de pagos de PayPhone utilizando las cuentas actuales de ActivaQR?

**Sí, se puede implementar en ActivaQR, pero hoy NO existe.** Estado real:

- **PayPal:** en ActivaQR la orden se crea **en el navegador** con PayPal JS SDK (`PayPalScriptProvider` y `PayPalButtons`) usando `NEXT_PUBLIC_PAYPAL_CLIENT_ID`; `PAYPAL_SECRET` solo se usa en el servidor para el token OAuth de `/api/paypal/verify`. **No hay endpoint de creación de orden ni de captura.** No existe endpoint que devuelva `approveUrl`.
- **PayPhone:** en ActivaQR se usa el widget JS `PPaymentButtonBox` (`https://cdn.payphonetodoesposible.com/box/v1.1/payphone-payment-box.js`) con `NEXT_PUBLIC_PAYPHONE_TOKEN` y `NEXT_PUBLIC_PAYPHONE_STORE_ID` dentro de `/registro`. La verificación es `POST /api/payphone/verify` (servidor, con `PAYPHONE_TOKEN`, llama `https://pay.payphonetodoesposible.com/api/button/V2/Confirm`). **No hay endpoint para iniciar pago ni link/página de pago por pedido.**

**Propuesta a implementar en ActivaQR (custodia de cuentas de ActivaQR):**
- `POST /api/payments/paypal/create` (backend, `x-admin-key`): crea orden PayPal Orders v2 (`intent: CAPTURE`, USD 40.25 = 4025 cents, `custom_id = order_id`) y devuelve `{ order_id, paypal_order_id, approve_url, amount_cents, currency }`.
- `POST /api/payments/paypal/capture` (backend, `x-admin-key`): captura la orden aprobada (`/v2/checkout/orders/{id}/capture`), verifica `COMPLETED`, monto y moneda; registra el pago verificado asociado a `order_id`.
- `POST /api/payments/payphone/create` (backend, `x-admin-key`): crea una **página hospedada de pago** en ActivaQR (`/pagar/<token>` o `/pagar/<order_id>`) que renderiza la Cajita de Pagos con: `amount: 4250`, `amountWithoutTax: 0`, `amountWithTax: 3500`, `tax: 525`, `service: 225`, `tip: 0`, `currency: "USD"`, `clientTransactionId: <order_id>`, `storeId`, `reference`, `responseUrl`/`cancellationUrl` → devuelve `payment_url`. (Alternativa: endpoint de link de pago de PayPhone, si la cuenta lo permite.)
- `GET /api/payments/status?order_id=` (backend, `x-admin-key`): estado del intento/pago (`pending`, `approved`, `captured`, `verified`, `failed`, `cancelled`) + `provider_transaction_id` + importe/moneda.
- `POST /api/payments/transfer/confirm` (admin auditado) para confirmar transferencia.

> El detalle de importes y condiciones fiscales (recargo 5,6% vs 5,8%) lo define César; ver respuesta 7.

---

### 2. ¿Podemos utilizar los verificadores existentes sin crear previamente un registro pendiente en ActivaQR?

**No, tal cual NO.** Verificado en código:

- `POST /api/paypal/verify` (`app/api/paypal/verify/route.ts`): busca el registro con `SELECT * FROM registraya_vcard_registros WHERE email = ? ORDER BY created_at DESC LIMIT 1`. Si no existe → **404** "Registro no encontrado para el correo indicado". Además compara monto/moneda contra `record.total_amount` y actualiza ese registro.
- `POST /api/payphone/verify` (`app/api/payphone/verify/route.ts`): busca por `client_transaction_id = ?`; si no, por `email` (último). Si no existe → **404** "Pedido no encontrado para verificar el pago". Compara contra `orderRow.total_amount` y actualiza el registro.
- Ninguno de los dos sirve para "verificar un pago de ALL antes de crear el registro".

**Solución (sin crear registro pendiente en `registraya_vcard_registros`):** crear una tabla/registro de **pagos/intenciones** independiente, p. ej. `registraya_payment_orders`:

| Columna | Uso |
|---|---|
| `id` / `order_id` | ID estable generado por ALL (único) |
| `provider` | `paypal` \| `payphone` \| `transfer` |
| `amount_cents` / `currency` | 4025/4250 USD |
| `method` | método elegido por el cliente |
| `status` | `created` → `approved` → `captured/verified` → `failed/cancelled/refunded` |
| `provider_order_id` / `provider_transaction_id` | IDs de PayPal/PayPhone |
| `buyer_email` / `buyer_whatsapp` | datos de contacto (mínimos) |
| `verified_at` / `raw_payload` | auditoría |
| `vcard_registro_id` | se llena al crear el vCard con `bot-create` |

**Cambio recomendado en `bot-create`:** hoy confía en `payment_verified: true` del cliente (protegido por `x-admin-key`). Con el módulo de pagos, `bot-create` debe **verificar además** que `order_id` existe en `registraya_payment_orders` con `status = verified` y que `amount_cents`/`method`/`currency` coinciden con lo esperado (4025 PayPal/transfer, 4250 PayPhone). Así `payment_verified: true` deja de ser una declaración y pasa a estar respaldado en BD. Esto **no** crea ningún registro `pendiente` en la tabla de vCards.

---

### 3. ¿Tenemos autorizadas las notificaciones externas de PayPhone?

**No consta / no está implementado en ActivaQR.**

- En el repo **no existe** endpoint webhook de PayPhone (`/api/webhook/payphone` no existe).
- El flujo web actual **no depende** de notificaciones externas: el widget llama a `/api/payphone/verify` al completarse (`onComplete`) y al regresar por `responseUrl`/`cancellationUrl` (`/registro`).
- Variables PayPhone presentes: `PAYPHONE_TOKEN`, `PAYPHONE_STORE_ID`, `PAYPHONE_RESPONSE_URL`, `NEXT_PUBLIC_PAYPHONE_TOKEN`, `NEXT_PUBLIC_PAYPHONE_STORE_ID`.
- ⚠️ **Confirmar con César** si la tienda/merchant tiene autorizadas las notificaciones externas en el panel de PayPhone. Si se activan, habría que crear el endpoint webhook + validación de origen/firma.

---

### 4. ¿Quién realizará la confirmación obligatoria de PayPhone dentro de los cinco minutos?

Hoy lo hace **el navegador del cliente**: al completar la Cajita, `onComplete` (y el retorno con `?id=...&clientTransactionId=...`) llama inmediatamente a `POST /api/payphone/verify`, que ejecuta el `Confirm` de PayPhone en servidor con `PAYPHONE_TOKEN`, valida `Approved`, monto (±5 cents) y moneda, y marca `pagado`.

**Propuesta:** si la Cajita se renderiza en una **página hospedada por ActivaQR** (`/pagar/<token>`), será **ActivaQR** (el servidor de esa página) quien haga la confirmación inmediata al completarse — un solo responsable de captura/confirmación, con las cuentas de ActivaQR. ALL solo consulta el estado o recibe notificación autenticada.
Si en cambio la Cajita se renderiza dentro de la web/wrapper de ALL, ALL debe llamar a la confirmación de ActivaQR (o a PayPhone) dentro de los 5 minutos; eso deja la custodia y el token en manos de ALL y no es lo recomendado.

**Decisión de César:** confirmar quién confirma (recomendado: ActivaQR con página hospedada).

---

### 5. ¿Podemos recibir también el segundo QR de WhatsApp, el instructivo y el enlace privado de edición?

Estado actual del contrato:

- `bot-create` devuelve: `vcf_url`, `card_url`, `qr_url` (QR que codifica `vcf_url`, descarga directa), `edit_code` (en `created`), `slug`, `id`, `order_id`, `plan`, `status`, `order_breakdown`, `email_delivery`. **No devuelve el QR de WhatsApp ni un instructivo ni un enlace de edición.**
- **QR de WhatsApp:** hoy se genera solo dentro del correo (`/api/send-vcard`):
  `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=<encodeURIComponent("https://wa.me/593963425323?text=Contacto:<slug>")>`.
  Es determinista a partir del `slug`. ✅ **Se puede agregar a la respuesta de `bot-create` como `qr_whatsapp_url`** (y documentar que es el mismo que va en el correo). También existe en el admin un tercer QR "Perfil Digital" (`card_url`), si se quiere exponer.
- **Instructivo:** ❌ **No existe** hoy en ActivaQR (ni página, ni PDF, ni endpoint). Si la promesa comercial lo incluye, hay que crearlo (contenido + URL) y decidir quién lo redacta/aprueba.
- **Enlace privado de edición:** ❌ **No existe un enlace privado por perfil con token.** En el plan Digital el correo envía:
  - botón **"Ir al Editor Principal →"** → `https://www.activaqr.com/#editar` (modal de edición de la home), y
  - el **`edit_code`** como "código secreto".
  `card_url` **no** sirve para editar (el editor público no está en `/card/[slug]`; confirmado). ✅ Se puede agregar a `bot-create` un campo `edit_url: "https://www.activaqr.com/#editar"` junto al `edit_code`; si se quiere un enlace único por perfil con token, hay que implementarlo (nuevo).
- **Recomendación de privacidad:** el `edit_code` es credencial de edición: enviarlo solo al comprador por canal privado y **no** exponerlo en trazas del modelo ni en historial público.

---

### 6. ¿Cómo recuperamos la clave de edición si se pierde la primera respuesta del servidor y el pedido ya existe?

Estado actual:

- El reintento idempotente de `bot-create` (`action: "existing"`) **no devuelve `edit_code`** (solo `id`, `order_id`, `slug`, `status`, `plan`, `vcf_url`, `card_url`, `qr_url`).
- `GET /api/orders/status` **no** devuelve `slug` ni `edit_code`.
- `GET /api/external/vcard` selecciona `edit_code` en SQL pero **no lo incluye** en la respuesta.
- `POST /api/edit/validate-code` exige el código (no sirve para recuperarlo).
- ✅ **Hoy se puede recuperar con admin:** `GET /api/admin/registros/single?id=<id>` con header `x-admin-key` → devuelve `data.*` completo, incluido `edit_code` (el `id` sí viene en la respuesta `existing`).

**Cambios recomendados (fáciles):**
1. Incluir `edit_code` en la respuesta `action: "existing"` de `bot-create` (requiere `x-admin-key`, así que es seguro).
2. Agregar `GET /api/chatbot/order?order_id=` (admin) que devuelva `slug`, `edit_code`, URLs, estado.
3. Reenvío del correo con `edit_code` vía `POST /api/send-vcard` (admin) si se perdió.
4. ALL debe persistir `edit_code` inmediatamente y nunca reenviar el pedido si solo falló el correo.

---

### 7. ¿Qué cambios necesitamos en los importes admitidos si actualizamos las condiciones comerciales?

Los importes viven en **`lib/plans.ts`** (fuente única):
- `digital`: `basePrice 35`, `taxRate 0.15`, `taxAmount 5.25`, `totalPrice 40.25`; `PAYPHONE_CARD_FEE_RATE = 0.056` → comisión 2.25 → total PayPhone **42.50**.
- `bot-create` valida `expected_amount_cents` contra `calculateOrderAmounts(resolvedPlan, payment_method)` (no hay otra lista de importes). El schema/documentación usa enum `[4025, 4250]`; al cambiar tarifas hay que actualizar `lib/plans.ts` (y subir `PLAN_CATALOG_VERSION`), redeployar y actualizar el enum/documentación.
- **Discrepancia 5,6% vs 5,8%:** el código actual usa **5.6%** (2.25 USD, total 42.50). Si se acuerda otra tarifa (p. ej. 5.8%), se cambia la constante y se recalcula; no cobrar diferencias hasta que César lo decida.
- **IVA y facturación:** el IVA 15% ya se aplica siempre sobre la base (no depende de pedir factura). `bot-create` **no acepta** `datos_factura` (solo `/api/vcard/register` lo hace); si ALL quiere capturar datos de facturación, hay que agregar soporte o guardarlos aparte. La conciliación fiscal/legal la define César.

---

## Cambios propuestos al contrato de bot-create / nuevos endpoints

1. `POST /api/payments/paypal/create` → `{ order_id, paypal_order_id, approve_url, amount_cents: 4025, currency: "USD" }`
2. `POST /api/payments/paypal/capture` → captura + verifica + registra pago verificado
3. Webhook PayPal autenticado (`PAYMENT.CAPTURE.COMPLETED`) con verificación de firma usando `PAYPAL_WEBHOOK_ID` (hoy no se verifica; **no usar** hasta arreglarlo)
4. `POST /api/payments/payphone/create` → `{ order_id, payment_url }` (página `/pagar/<token>` hospedada en ActivaQR que renderiza la Cajita y confirma en servidor)
5. `GET /api/payments/status?order_id=` → estado + `provider_transaction_id`
6. Transferencia: `POST /api/payments/transfer/receipt` / notificación al admin + `POST /api/admin/payments/confirm` auditado (confirmar/rechazar)
7. `bot-create`:
   - `payment_verified: true` respaldado por pago verificado en BD (`order_id` + monto + método)
   - incluir `qr_whatsapp_url` y `edit_url`
   - incluir `edit_code` en `existing`
   - opcional: aceptar `datos_factura`
8. Crear el **instructivo** (contenido + URL) si entra en la promesa comercial.

---

## Lo que depende de César (no se puede responder solo con código)

- Aprobación de cuentas/credenciales para crear órdenes PayPal y pagos PayPhone desde ActivaQR.
- Autorización de notificaciones externas de PayPhone en el panel/merchant.
- Responsable de la confirmación PayPhone < 5 min (recomendado ActivaQR).
- Tarifa final (5.6% actual vs 5.8%), IVA y facturación.
- Datos bancarios oficiales para transferencia y quién confirma acreditaciones.
- Qué es el "instructivo" y quién lo aprueba.
- Definir si habrá enlace privado de edición por perfil o basta `https://activaqr.com/#editar` + `edit_code`.

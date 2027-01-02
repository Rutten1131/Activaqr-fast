# ActivaQR · Integración completa para el bot ALL — Contacto Digital $35

**Versión:** 3.0 — 29 de diciembre de 2026
**Para:** equipo de ALL (orquestador/chatbot)
**De:** Abel / ActivaQR
**Base de código:** repo ActivaQR (commit `0c8c6cf` + módulo de pagos agregado el 29-dic-2026; en deploy).
**Documento anterior relacionado:** `docs/CHATBOT-CONTACTO-DIGITAL-TODO.md` (secciones 4, 7, 9, 9.7 y 11).

> **Este documento es la fuente de verdad para ALL.** Incluye todo lo implementado, lo que ALL puede hacer, cómo se conecta cada paso y la respuesta punto por punto al mensaje EVO-066 ("Cobro en ALL y entrega de ActivaQR").

---

## 0. Respuesta corta: ¿cumplimos con el mensaje de ALL?

**Sí.** El flujo que pidió ALL se puede hacer completo de punta a punta:

```
ALL recolecta datos → cliente confirma → elige método (PayPal / PayPhone / Transferencia)
→ ALL crea el pago en ActivaQR (links con cuentas de ActivaQR)
→ cliente paga → ActivaQR verifica el pago en servidor
→ ALL consulta el estado y ve verified=true
→ ALL llama bot-create con payment_verified=true + datos recolectados
→ ActivaQR crea la vCard y devuelve vcf_url, qr_url, qr_whatsapp_url, card_url, edit_url, edit_code
→ ALL entrega todo en el chat (y ActivaQR envía el correo si send_email=true)
```

### Mapa contra las 7 preguntas de ALL

| # | Pregunta de ALL | Estado tras la implementación |
|---|---|---|
| 1 | ¿Implementar creación de órdenes PayPal e inicio de pagos PayPhone con cuentas de ActivaQR? | ✅ **Implementado.** `POST /api/payments/paypal/create` devuelve `approve_url`; `POST /api/payments/payphone/create` devuelve `payment_url` (página hospedada con la Cajita de Pagos). Ambas usan las cuentas/credenciales de ActivaQR. |
| 2 | ¿Usar verificadores existentes sin crear registro pendiente en ActivaQR? | ✅ **Resuelto sin registro pendiente de vCard.** Los verificadores viejos (`/api/paypal/verify`, `/api/payphone/verify`) siguen acoplados a `registraya_vcard_registros` y **no se usan** en el flujo de pago de ALL. El módulo nuevo usa su propia tabla `registraya_payment_orders`; **no crea ningún vCard hasta que ALL llama `bot-create` con pago verificado**. |
| 3 | ¿Notificaciones externas de PayPhone autorizadas? | ❌ **No implementadas ni configuradas en ActivaQR.** El flujo nuevo **no depende** de ellas: la página hospedada en ActivaQR confirma el pago con `Confirm` de PayPhone apenas se completa (o al retorno). Si César quiere activar notificaciones externas en el panel PayPhone, se puede agregar un webhook después; hoy no es necesario. |
| 4 | ¿Quién hace la confirmación obligatoria de PayPhone dentro de los 5 minutos? | ✅ **La hace ActivaQR** desde el servidor de la página hospedada `/pagar/payphone/[token]` (el cliente no depende de ALL ni de abrir el widget en su propia web). ALL solo envía el `payment_url` y consulta el estado. |
| 5 | ¿Podemos recibir también el segundo QR de WhatsApp, el instructivo y el enlace privado de edición? | ✅ **QR de WhatsApp:** sí, `bot-create` ahora devuelve `qr_whatsapp_url`. ⚠️ **Instructivo:** no existe aún en ActivaQR (hay que crearlo si entra en la promesa comercial). ⚠️ **Enlace de edición:** se devuelve `edit_url = https://www.activaqr.com/#editar` + `edit_code`; no existe link único por perfil con token (se puede implementar si se decide). |
| 6 | ¿Cómo recuperar `edit_code` si se pierde la primera respuesta y el pedido ya existe? | ✅ **Resuelto:** la respuesta idempotente `action: "existing"` de `bot-create` ahora **incluye `edit_code`** (además de `qr_whatsapp_url` y `edit_url`). ALL igual debe guardarlo desde el primer `created`. Alternativa admin: `GET /api/admin/registros/single?id=<id>`. |
| 7 | ¿Qué cambios en importes si cambian condiciones comerciales? | ✅ Los importes viven en una sola fuente (`lib/plans.ts`). Hoy: base $35 + IVA 15% = **$40.25 (4025 cents)** para PayPal/transferencia; PayPhone con recargo 5.6% = **$42.50 (4250 cents)**. Si cambia la tarifa: actualizar `lib/plans.ts`, redeployar y actualizar `[4025, 4250]` en el schema/docs. **Hoy el código usa 5.6%, no 5.8%**; tarifa/IVA/facturación final pendiente de César. |

### Compatibilidad con el diseño de ALL (Sesión 26 / EVO-066)
- ✅ **Sin registro pendiente previo**: el módulo de pagos vive en `registraya_payment_orders`; `registraya_vcard_registros` solo se escribe cuando el pago está verificado y ALL llama `bot-create`.
- ✅ **Pago verificado por servidor**: ActivaQR valida contra PayPal (capture/estado COMPLETED/monto/moneda) y PayPhone (Confirm Approved/monto/moneda).
- ✅ **Aprobación ≠ captura (PayPal)**: el flujo captura con `/v2/checkout/orders/{id}/capture` o consulta estado `COMPLETED`; una mera aprobación (`APPROVED`) devuelve `payment_pending` (no verifica).
- ✅ **Deduplicación/idempotencia**: `order_id` único por venta; `bot-create` idempotente; `payments/status` y `paypal/capture` idempotentes; un mismo `order_id` no crea dos filas por proveedor.
- ✅ **Custodia de cuentas**: todo (PayPal/PayPhone) se ejecuta en ActivaQR; **ALL no recibe secretos de pasarela**.
- ✅ **Entrega en chat**: ALL recibe `vcf_url`, `card_url`, `qr_url`, `qr_whatsapp_url`, `edit_url`, `edit_code`.
- ✅ **Correo independiente**: `send_email: true` hace que ActivaQR envíe el correo (vCard + QRs + edit_code). El resultado llega en `email_delivery` (`success: true/false`), para que ALL informe por separado.
- ⚠️ **Sin push/webhook hacia ALL**: ALL debe consultar `GET /api/payments/status?order_id=...` (polling) para enterarse del pago. Si se necesita notificación push a ALL, se puede agregar un callback autenticado más adelante.
- ⚠️ **Facturación**: `bot-create` **no acepta `datos_factura`** todavía (solo `/api/vcard/register` web). Si ALL va a capturar datos de facturación, coordinar con César para agregarlo.
- ⚠️ **Instructivo**: no existe en ActivaQR. Pendiente de crear si aplica.
- ⚠️ **Enlace privado de edición**: no existe con token por perfil; se entrega `edit_url` (`#editar`) + `edit_code`.

---

## 1. Credenciales y seguridad

| Credencial | Header | Para qué puede usarla ALL |
|---|---|---|
| `ADMIN_API_KEY` | `x-admin-key` | `payments/*`, `admin/payments/confirm`, `orders/bot-create`, `send-vcard`, `orders/status` (no requiere auth), `edit/*` (solo `edit_code`), `external/*` no. **Da acceso admin: guardar solo en backend, nunca en el prompt, widget, front ni trazas.** |
| `EXTERNAL_API_KEY` | `x-api-key` | Solo lectura: `GET /api/external/vcard?slug=...` y `GET /api/external/registros`. |
| — | `edit_code` | Credencial privada del cliente para editar (`/api/edit/validate-code`, `/api/edit/update`, `/api/edit/change-slug`). **No exponerla en el historial del modelo ni en logs.** |

❌ **ALL NO necesita ni debe recibir:** `PAYPAL_SECRET`, `PAYPHONE_TOKEN`, `NEXT_PUBLIC_PAYPAL_CLIENT_ID`, `NEXT_PUBLIC_PAYPHONE_TOKEN`, `NEXT_PUBLIC_PAYPHONE_STORE_ID`. Todo eso vive en ActivaQR.

### 1.1 Configuración exacta en el servidor de ALL (.env)

ALL solo necesita **estas 3 variables** en su backend (más nada de PayPhone/PayPal):

```env
ACTIVAQR_BASE_URL=https://activaqr.com
ACTIVAQR_ADMIN_KEY=<valor real de ADMIN_API_KEY>
ACTIVAQR_EXTERNAL_KEY=<valor real de EXTERNAL_API_KEY>
```

**¿Qué significa `<ADMIN_API_KEY>` y `<EXTERNAL_API_KEY>`?**
Son **placeholders**: NO se escriben con los signos `< >` ni con el nombre literal. Hay que poner el **valor real** que está en el archivo `.env` del proyecto ActivaQR (raíz del repo):

```env
# .env de ActivaQR (ejemplo ilustrativo, NO son valores reales)
ADMIN_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxxx
EXTERNAL_API_KEY=yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy
```

- `ACTIVAQR_ADMIN_KEY` en ALL = el valor que está a la derecha de `ADMIN_API_KEY=` en el `.env` de ActivaQR (25 caracteres aprox.).
- `ACTIVAQR_EXTERNAL_KEY` en ALL = el valor que está a la derecha de `EXTERNAL_API_KEY=` en el `.env` de ActivaQR (33 caracteres aprox.).
- **No se envían por chat, repo, documento ni prompt.** Se pasan por canal seguro (gestor de secretos/mensaje privado) y se pegan solo en las variables de entorno del backend de ALL.
- **Importante:** el `ADMIN_API_KEY` del deploy de ActivaQR debe ser **el mismo** que se le entrega a ALL; si no coincide, ALL recibirá **401**.

**No existe `ALL_PAYPHONE_TEST_KEY` ni ninguna otra clave de PayPhone para ALL.** Si ALL usa el link `payment_url`, no toca PayPhone directamente. Las credenciales de PayPhone (modo Prueba) están solo en el `.env` del servidor de ActivaQR.

Cómo se usan en las peticiones de ALL:
```http
POST https://activaqr.com/api/payments/payphone/create
Content-Type: application/json
x-admin-key: <valor de ACTIVAQR_ADMIN_KEY>
```
```http
GET https://activaqr.com/api/external/vcard?slug=...
x-api-key: <valor de ACTIVAQR_EXTERNAL_KEY>
```

**Base URL:** `https://activaqr.com` (para pruebas y producción actual; usar sin `www`).
**Formato:** JSON (`Content-Type: application/json`), llamadas server-to-server desde el backend de ALL. No hay captcha ni CSRF.

> 🧪 **Modo de pruebas (actualizado 29-dic-2026):** el panel de **PayPhone está en modo Prueba** y ActivaQR quedó configurado para pruebas usando el mismo dominio base **`https://activaqr.com`** (sin `www`). No hay subdominio staging separado.
> - **URL base de la API:** `https://activaqr.com` (producción/dominio actual; ahora con credenciales de prueba de PayPhone configuradas en las variables de entorno del servidor de ActivaQR, nunca en repo/chat).
> - La página de PayPhone **no tiene URL fija**: se obtiene dinámicamente al llamar `POST /api/payments/payphone/create`, que devuelve `payment_url = https://activaqr.com/pagar/payphone/<token>` (el `<token>` es aleatorio y lo genera ActivaQR por cada intención de pago; no se construye a mano).
> - Igual para PayPal: el `approve_url` lo devuelve `POST /api/payments/paypal/create`.
> - Configuración del panel PayPhone: **Dominio web** `http://localhost:3000/;https://activaqr.com/` y **Url de respuesta** `https://activaqr.com/registro`. ⚠️ PayPhone solo acepta esa URL de respuesta: la Cajita de `/pagar/payphone/<token>` usa `PAYPHONE_RESPONSE_URL` (`https://activaqr.com/registro`) como `responseUrl`/`cancellationUrl`; al volver, `/registro` detecta el pago del chatbot, confirma contra `registraya_payment_orders` con `/api/payments/payphone/confirm` y redirige a la página hospedada de confirmación.
> - ⚠️ En el deploy de ActivaQR debe estar `NEXT_PUBLIC_SITE_URL=https://activaqr.com` (sin `www`), para que los links coincidan con el "Dominio web" permitido en PayPhone.
> - ⚠️ **iframe:** ActivaQR no envía `X-Frame-Options` ni CSP `frame-ancestors`, pero **no está probado** que la Cajita de PayPhone funcione dentro de un iframe. El flujo recomendado es enviar `payment_url` como **link**, no incrustarlo. Si ALL renderiza su propio formulario PayPhone en `http://127.0.0.1:8000`, debe agregar ese dominio al "Dominio web" del panel PayPhone (hoy solo tiene `localhost:3000` y `activaqr.com`).
> - ⚠️ **PayPal:** confirmar si también se pasó a sandbox; si no, el flujo PayPal sigue usando las credenciales de producción.
> - **Credenciales de prueba:** van solo en variables de entorno del backend de ActivaQR (`PAYPHONE_TOKEN`, `PAYPHONE_STORE_ID`, `NEXT_PUBLIC_PAYPHONE_TOKEN`, `NEXT_PUBLIC_PAYPHONE_STORE_ID`); ALL no las necesita si usa el link `payment_url` (solo `x-admin-key`).

---

## 2. Precios oficiales (vigentes en código `lib/plans.ts`)

| Concepto | Valor |
|---|---|
| Base Contacto Digital | $35.00 (3500 centavos) |
| IVA 15% | $5.25 (525 centavos) |
| **Total PayPal / Transferencia** | **$40.25 → 4025 centavos** |
| Recargo tarjeta PayPhone 5.6% | $2.25 (225 centavos) |
| **Total PayPhone** | **$42.50 → 4250 centavos** |
| Moneda | USD |
| Periodicidad | Anual, sin mensualidad |

Los montos **no los elige ALL ni el modelo**: cada endpoint de pago calcula el total oficial en el servidor. `bot-create` valida `expected_amount_cents` (4025 o 4250 según método). Si hay cambio de tarifa se actualiza `lib/plans.ts` y se redeploya.

---

## 3. Flujo completo recomendado (paso a paso)

```
PASO 0. ALL conversa, recolecta datos y confirma el resumen con el cliente.
        ALL genera un order_id único y estable (ej. WA-2026-000123 o UUID).

PASO 1 (opcional). validar_asesor / subir_foto / generar_etiquetas.

PASO 2. Cliente elige método y ALL crea el pago en ActivaQR:
   A) PayPal:
      POST /api/payments/paypal/create  { order_id, email?, whatsapp?, name? }
      → { paypal_order_id, approve_url, payment_url: "https://activaqr.com/pagar/paypal/<token>", amount_cents: 4025, currency: "USD" }
      ALL envía payment_url (página de ActivaQR con resumen + módulo PayPal embebido, igual que /registro).
      El cliente paga/aprueba en el módulo de PayPal → ActivaQR captura y verifica automáticamente
      (si PayPal redirige de vuelta a https://www.activaqr.com/pagar/paypal/<token>, también verifica).
      Si el cliente cerró la ventana antes de volver, ALL llama:
      POST /api/payments/paypal/capture  { order_id }

   B) PayPhone:
      POST /api/payments/payphone/create  { order_id, email?, whatsapp?, name? }
      → { payment_url: "https://www.activaqr.com/pagar/payphone/<token>",
          amount_cents: 4250, ... }
      ALL envía payment_url al cliente.
      La página hospedada en ActivaQR renderiza la Cajita de Pagos; al completar
      el cliente, ActivaQR confirma en servidor (<5 min) con PayPhone y marca verified.

   C) Transferencia:
      POST /api/payments/transfer/create  { order_id, email?, whatsapp?, name? }
      → { bank_details: { banco, tipo_cuenta, cuenta, titular, identificacion, correo },
          amount_cents: 4025, status: "pending", instructions }
      ALL muestra los datos bancarios y pide el comprobante.
      ALL sube el comprobante con POST /api/upload → receipt_url
      y se lo pasa a ActivaQR (re-llamar transfer/create con receipt_url o admin lo adjunta).
      Admin/César confirma:
      POST /api/admin/payments/confirm  { order_id, action: "confirm", receipt_url? }

PASO 3. ALL consulta el estado hasta ver verified=true:
      GET /api/payments/status?order_id=<order_id>
      → { success: true, order_id, verified: true, payments: [...] }

PASO 4. Solo con verified=true, ALL llama:
      POST /api/orders/bot-create  (x-admin-key)
      { order_id, confirmado: true, payment_verified: true,
        payment_method: "paypal" | "payphone" | "transfer",
        expected_amount_cents: 4025 | 4250,
        send_email: true,
        plan: "digital", ...datos recolectados }
      → { id, slug, edit_code, status, vcf_url, card_url, qr_url,
          qr_whatsapp_url, edit_url, order_breakdown, email_delivery }

PASO 5. ALL entrega en el chat:
      📲 Mi Contacto Digital      → card_url (o vcf_url para descargar .vcf)
      📥 Descargar QR imprimible  → qr_url
      💬 Descargar QR de WhatsApp → qr_whatsapp_url
      🔐 Acceso de edición        → edit_url + edit_code
      (Si send_email=true y email_delivery.success=true: avisar que también llegó al correo.)
```

**Regla clave:** nunca llamar `bot-create` con `payment_verified: true` sin tener `verified: true` en `payments/status`. Si existe una intención de pago en ActivaQR y no está verificada, `bot-create` responde **HTTP 402 `payment_not_verified`**.

---

## 4. Endpoints de Pagos (NUEVOS — implementados 29-dic-2026)

Tabla `registraya_payment_orders` (se crea automáticamente la primera vez).
Estados posibles: `created` (esperando pago PayPal/PayPhone), `pending` (transferencia esperando confirmación), `verified`, `failed`, `cancelled`.

### 4.0 Atajo TODO-EN-UNO (recomendado para ALL): `POST /api/payments/chat/create`

> Guía aparte ultra simple con ejemplos copy-paste: [`docs/PAGOS-CHAT-SIMPLE.md`](./PAGOS-CHAT-SIMPLE.md).
> ALL solo necesita implementar **este endpoint** (más `payments/status` y `bot-create`).

**Auth:** `x-admin-key`.
**Body:** `{ "order_id": "WA-2026-000123", "method": "paypal" | "payphone" | "transfer", "email"?, "whatsapp"?, "name"? }`.
Acepta alias de método (`payment_method`, `metodo`, `provider`; `transferencia`, mayúsculas, etc.).

**Respuesta 200 (misma forma para los 3 métodos):**

```json
{
  "success": true,
  "order_id": "WA-2026-000123",
  "method": "payphone",
  "provider": "payphone",
  "status": "created",
  "paid": false,
  "amount_cents": 4250,
  "amount_usd": "42.50",
  "currency": "USD",
  "payment_url": "https://activaqr.com/pagar/payphone/<public_token>",
  "message": "Hola Juan Pérez, para pagar tu Contacto Digital (USD 42.50) con tarjeta (PayPhone), entra aquí: https://activaqr.com/pagar/payphone/<public_token>",
  "bank_details": null,
  "next_step": "Envía el campo \"message\" al cliente tal cual..."
}
```

- **PayPal:** `payment_url` = página hospedada `/pagar/paypal/<token>` (resumen + módulo PayPal embebido con `PayPalButtons`/`NEXT_PUBLIC_PAYPAL_CLIENT_ID`, igual que `/registro`; al aprobar, captura, verifica sola y muestra el modal “¡Pago aceptado! Continúa en el chat”; si el SDK no carga, queda el botón alternativo al `approve_url`).
- **PayPhone:** `payment_url` = página hospedada `/pagar/payphone/<token>`.
- **Transferencia:** `payment_url` = página hospedada `/pagar/transferencia/<token>` (datos bancarios, monto exacto, botón para enviar comprobante por WhatsApp) + `bank_details`.
- **`message`** es el texto listo para enviar al cliente por WhatsApp (incluye link o datos bancarios).
- Internamente usa los endpoints de las secciones 4.1, 4.4 y 4.6; es idempotente por `order_id` + método.

### 4.1 `POST /api/payments/paypal/create`
**Auth:** `x-admin-key`.
**Body:**
```json
{ "order_id": "WA-2026-000123", "email": "juan@correo.com", "whatsapp": "0987654321", "name": "Juan Pérez" }
```
**Respuesta 200 (creado o reutilizado):**
```json
{
  "success": true,
  "order_id": "WA-2026-000123",
  "provider": "paypal",
  "status": "created",
  "paypal_order_id": "5O190127TN364715T",
  "approve_url": "https://www.paypal.com/checkoutnow?token=5O190127TN364715T",
  "payment_url": "https://activaqr.com/pagar/paypal/<public_token>",
  "amount_cents": 4025,
  "base_amount_cents": 3500,
  "tax_amount_cents": 525,
  "service_fee_cents": 0,
  "currency": "USD"
}
```
- Idempotente por `order_id`: si ya está `created` devuelve el mismo `approve_url`/`payment_url` (`reused: true`); si ya está `verified` devuelve `status: "verified", already_paid: true`.
- El `payment_url` es la página de ActivaQR que se envía al cliente; muestra el resumen y el **módulo de PayPal embebido** (`PayPalButtons` con `fundingSource="card"`, mismo esquema que `/registro`) usando el `paypal_order_id` creado en servidor. Si el SDK no está disponible, muestra un botón alternativo al `approve_url`.
- Al aprobar en el módulo (o al volver a `https://activaqr.com/pagar/paypal/<token>` si PayPal redirige), la página llama a `/api/payments/paypal/confirm`, que **captura y verifica** automáticamente (el resultado se ve en `payments/status`).
- Errores: 400 falta `order_id`; 401; 409/500; 502 si PayPal no devolvió `approve_url`.

### 4.2 `POST /api/payments/paypal/capture`
**Auth:** `x-admin-key`.
**Body:** `{ "order_id": "WA-2026-000123" }` o `{ "paypal_order_id": "..." }`.
**Respuesta 200 verificado:**
```json
{
  "success": true, "order_id": "WA-2026-000123", "provider": "paypal",
  "status": "verified", "amount_cents": 4025, "currency": "USD",
  "provider_transaction_id": "3C679366HH908993F"
}
```
- Si el cliente aún no aprobó o está aprobado pero no capturado: **402** `{ success: false, status: "pending", code: "payment_pending", error }`.
- Si monto/moneda no coincide o estado fallido: **402** `{ code: "payment_failed" }` (no marca verificado).
- Idempotente: si ya estaba verificado devuelve 200.
- Sirve para que ALL fuerce la captura si el cliente cerró la página de retorno.

### 4.3 `POST /api/payments/paypal/confirm` y `/cancel` (páginas hospedadas)
- `confirm` (público con `token` de la fila): body `{ "token": "<public_token>" }`. Lo llama `/pagar/paypal/<token>` al volver de PayPal; captura y verifica.
- `cancel` (público con `token`): body `{ "token": "<public_token>" }`. Marca `cancelled` si no está verificado.
- ALL **no necesita** llamarlos (los usa la página); se documentan por completitud.

### 4.4 `POST /api/payments/payphone/create`
**Auth:** `x-admin-key`.
**Body:** `{ order_id, email?, whatsapp?, name? }`.
**Respuesta 200:**
```json
{
  "success": true,
  "order_id": "WA-2026-000123",
  "provider": "payphone",
  "status": "created",
  "payment_url": "https://www.activaqr.com/pagar/payphone/<public_token>",
  "amount_cents": 4250,
  "base_amount_cents": 3500,
  "tax_amount_cents": 525,
  "service_fee_cents": 225,
  "currency": "USD"
}
```
- ALL envía `payment_url` al cliente.
- La página hospedada `/pagar/payphone/[token]` muestra el resumen (base+IVA, comisión, total $42.50) y la **Cajita de Pagos PayPhone** (`PPaymentButtonBox`) usando `PAYPHONE_RESPONSE_URL` (`https://activaqr.com/registro`) como URL de respuesta (única aceptada por PayPhone).
- Al completarse (`onComplete`) o al volver por `/registro?clientTransactionId=...`, ActivaQR llama a `/api/payments/payphone/confirm` y **confirma en el servidor dentro de los 5 minutos**; si el retorno llegó a `/registro`, esa página redirige a la página hospedada de confirmación.
- La página muestra un modal "¡Pago aceptado! Continúa en el chat de WhatsApp para recibir tu Contacto Digital." al cliente (y `/registro` redirige al instante, sin mostrar el formulario, cuando el retorno pertenece a una intención de pago del chatbot).
- Errores: 400 falta `order_id`; 401; 500.

### 4.5 `POST /api/payments/payphone/confirm`
**Auth:** token público **o** `x-admin-key`.
**Body público (página):** `{ "token": "<public_token>", "id": "<payphone_tx_id>", "clientTransactionId": "<order_id>" }`.
**Body admin:** `{ "order_id": "...", "id": "<payphone_tx_id>", "clientTransactionId": "..." }` + `x-admin-key`.
**Respuesta 200:**
```json
{
  "success": true, "order_id": "WA-2026-000123", "provider": "payphone",
  "status": "verified", "amount_cents": 4250, "currency": "USD",
  "provider_transaction_id": "<payphone_tx_id>"
}
```
- Ejecuta `https://pay.payphonetodoesposible.com/api/button/V2/Confirm` con `PAYPHONE_TOKEN`, valida `Approved`, moneda y monto (±5 cents) contra la fila.
- Errores: 402 `payment_pending` / `payment_closed` / `amount_mismatch` / `currency_mismatch`; 400/401/404/429/500.
- Idempotente: si ya está verificado devuelve 200 `already_confirmed: true`.

### 4.6 `POST /api/payments/transfer/create`
**Auth:** `x-admin-key`.
**Body:** `{ "order_id": "...", "email"?, "whatsapp"?, "name"?, "receipt_url"? }`.
**Respuesta 200:**
```json
{
  "success": true,
  "order_id": "WA-2026-000123",
  "provider": "transfer",
  "status": "pending",
  "method": "transfer",
  "amount_cents": 4025,
  "amount_usd": "40.25",
  "base_amount_cents": 3500,
  "tax_amount_cents": 525,
  "service_fee_cents": 0,
  "currency": "USD",
  "payment_url": "https://activaqr.com/pagar/transferencia/<public_token>",
  "bank_details": {
    "banco": "Banco de Loja",
    "tipo_cuenta": "Ahorros",
    "cuenta": "2901861882",
    "titular": "Cristhopher Abel Reyes Pardo",
    "identificacion": "1105106866",
    "correo": "cristhopheryeah113@gmail.com"
  },
  "instructions": "Realiza la transferencia por el monto exacto y envía el comprobante. La confirmación es manual y puede tardar unos minutos."
}
```
- Idempotente por `order_id`; si ya está `verified` devuelve `status: "verified", already_verified: true`.
- Devuelve `payment_url` apuntando a la página hospedada `/pagar/transferencia/<public_token>` (datos bancarios, monto exacto, botón para **subir comprobante** en imagen/PDF y opción de WhatsApp). El cliente sube el comprobante a `/api/upload` y la página lo adjunta con `POST /api/payments/transfer/receipt { token, receipt_url }`. Ese endpoint ejecuta **OCR con Gemini** (`lib/transfer-ocr.ts`): si detecta comprobante de transferencia con el monto exacto, cuenta/banca/fecha/referencia válidos y referencia no duplicada, marca el pago como `verified` automáticamente (ALL lo ve en `payments/status` y sigue con `bot-create` sin cambiar nada). Si el OCR no valida, queda `pending` y el admin lo revisa/confirma en `/admin` → **Pagos Chatbot** (muestra comprobante + resumen OCR) con `/api/admin/payments/confirm`. Al subirlo se muestra "¡Comprobante enviado!" o "¡Pago aceptado!" si el OCR lo validó. ALL puede enviar ese link al cliente o los `bank_details`.
- Acepta `receipt_url` (ALL sube antes el comprobante con `POST /api/upload`).
- ⚠️ Datos bancarios configurables con `BANK_NAME`, `BANK_ACCOUNT_TYPE`, `BANK_ACCOUNT`, `BANK_HOLDER`, `BANK_ID`, `BANK_EMAIL`; hoy los valores por defecto son los de `/mi-qr`. **Confirmar con César si son los oficiales para el bot.**

### 4.7 `POST /api/admin/payments/confirm`
**Auth:** `x-admin-key`.
**Body:** `{ "order_id": "...", "action": "confirm" | "reject", "note"?: "...", "receipt_url"?: "..." }`.
**Respuesta 200:** `{ success: true, payment: { order_id, provider: "transfer", status: "verified" | "failed", ... } }`.
- Solo para transferencias (`provider: "transfer"`). `confirm` → `verified` (ALL ya puede llamar `bot-create`); `reject` → `failed`.
- Auditado en `raw_payload` (`admin_note`, fecha). 404 si no existe la intención.
- ⚠️ Lo ejecuta César/admin, no ALL en automático (a menos que César lo autorice).
- Panel admin: `/admin` → botón **Pagos Chatbot** (`GET /api/admin/payments?limit=300`) lista las intenciones de pago con comprobante, datos del cliente y botones Confirmar/Rechazar.
- Comprobante desde la página de transferencia: `POST /api/payments/transfer/receipt` (público con token de la página) body `{ token, receipt_url }`.

### 4.8 `GET /api/payments/status`
**Auth:** `x-admin-key`.
**Query:** `order_id` (obligatorio), `provider` opcional (`paypal|payphone|transfer`).
**Respuesta 200:**
```json
{
  "success": true,
  "order_id": "WA-2026-000123",
  "verified": true,
  "payments": [
    {
      "order_id": "WA-2026-000123",
      "provider": "paypal",
      "status": "verified",
      "amount_cents": 4025,
      "currency": "USD",
      "base_amount_cents": 3500,
      "tax_amount_cents": 525,
      "service_fee_cents": 0,
      "provider_order_id": "5O190127TN364715T",
      "provider_transaction_id": "3C679366HH908993F",
      "approve_url": "https://www.paypal.com/checkoutnow?token=...",
      "payment_url": null,
      "receipt_url": null,
      "vcard_registro_id": null,
      "verified_at": "2026-12-29T18:00:00.000Z",
      "created_at": "...",
      "updated_at": "..."
    }
  ]
}
```
- `verified: true` si alguna fila de pago de ese `order_id` (o del proveedor filtrado) está en `status: "verified"`.
- Cada fila incluye `amount_usd` y `payment_url`: PayPal (`https://activaqr.com/pagar/paypal/<token>`), PayPhone (`https://activaqr.com/pagar/payphone/<token>`) y Transferencia (`https://activaqr.com/pagar/transferencia/<token>`).
- No devuelve `raw_payload` ni `public_token`.

---

## 5. Generación del producto: `POST /api/orders/bot-create`

**Auth:** `x-admin-key`.

### 5.1 Comportamiento actualizado (29-dic-2026)
- Si existe una fila en `registraya_payment_orders` para ese `order_id`, y `payment_verified: true`, **valida**:
  - que exista fila con `status = "verified"`,
  - que su proveedor corresponda al `payment_method` (`paypal`→`paypal`, `payphone`→`payphone`, `transfer`→`transfer`),
  - y que `amount_cents` sea igual al total oficial (`expected_amount_cents`).
  - Si no cumple → **HTTP 402** `{ error: "El pago no está verificado en ActivaQR para este order_id, método o importe.", code: "payment_not_verified", detail }`.
- Si NO existe fila de pago para ese `order_id` (llamadas directas de confianza con admin key), mantiene compatibilidad: crea según `payment_verified`.
- Al crear con pago verificado, enlaza `vcard_registro_id` en la fila de pago.
- **Nunca crea registros pendientes antes del pago** (la regla de César se cumple).
- `send_email: true` solo envía correo si el status queda `pagado` (es decir, con `payment_verified: true`).

### 5.2 Campos del body

**Obligatorios:** `order_id` (único, ≤120), `confirmado: true`, `email`, `whatsapp`, `tipo_perfil` (`persona|negocio`), y nombre (`nombres`+`apellidos` persona / `nombre_negocio` negocio). `plan` por defecto `"digital"`.

> **Nombre/slug:** el `slug` de la vCard, el nombre del `.vcf` y el contenido del QR se generan con el nombre de la persona o empresa. Si ALL envía `card_reference` como `ALL-<uuid>` (o `TEST-ALL-...`), se conserva como referencia del contacto, pero **no** se usa como slug público; usar siempre el `slug` devuelto por `bot-create` en `vcf_url`, `card_url`, `qr_url` y `qr_whatsapp_url`. El plan cobrado es `digital` ($35 + IVA); el correo usa ese mismo plan y no lo convierte en Business ($100) por portadas o catálogo.

**Control:** `payment_verified`, `payment_method` (`paypal|payphone|transfer|efectivo|otro`), `expected_amount_cents` (`4025` para PayPal/transfer; `4250` para payphone), `send_email`, `dry_run`, `plan: "digital"`, `seller_id`/`seller_code`, `slug`, `template_id`, `origen`, `atribucion_referente`.

**Perfil (opcionales):** `profesion`, `empresa`, `bio`, `direccion`, `productos_servicios`, `etiquetas`, `web`, `google_business`, `instagram`, `facebook`, `linkedin`, `tiktok`, `youtube`, `x`, `foto_url`, `nombre` (override), `contacto_nombre`, `contacto_apellido`.
**No soportado aún:** `datos_factura` (pendiente si ALL lo requiere).

### 5.3 Respuesta `created` (HTTP 201) — ejemplo
```json
{
  "success": true,
  "action": "created",
  "id": "uuid",
  "order_id": "WA-2026-000123",
  "slug": "juan-carlos-perez-morales-ab12",
  "edit_code": "RYA-2026-BOT-AB12CD",
  "status": "pagado",
  "plan": "digital",
  "seller_id": null,
  "order_breakdown": {
    "planId": "digital", "planName": "Contacto Digital", "planVersion": "2026-12-v1",
    "baseAmount": 35, "taxRate": 0.15, "taxAmount": 5.25, "subtotalWithTax": 40.25,
    "gatewayFeeRate": 0.056, "gatewayFeeAmount": 2.25, "totalAmount": 42.5,
    "currency": "USD",
    "amountWithoutTaxInCents": 3500, "taxInCents": 525,
    "gatewayFeeInCents": 225, "amountInCents": 4250
  },
  "vcf_url": "https://www.activaqr.com/api/vcard/juan-carlos-perez-morales-ab12",
  "card_url": "https://www.activaqr.com/card/juan-carlos-perez-morales-ab12",
  "qr_url": "https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=https%3A%2F%2F...%2Fapi%2Fvcard%2Fslug",
  "qr_whatsapp_url": "https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=https%3A%2F%2Fwa.me%2F593963425323%3Ftext%3DContacto%253Aslug",
  "edit_url": "https://www.activaqr.com/#editar",
  "email_delivery": { "attempted": true, "success": true }
}
```

### 5.4 Respuesta `existing` (idempotente, HTTP 200)
Al repetir con el mismo `order_id`:
```json
{
  "success": true,
  "action": "existing",
  "id": "uuid",
  "order_id": "WA-2026-000123",
  "slug": "juan-carlos-perez-morales-ab12",
  "edit_code": "RYA-2026-BOT-AB12CD",
  "status": "entregado",
  "plan": "digital",
  "vcf_url": "...",
  "card_url": "...",
  "qr_url": "...",
  "qr_whatsapp_url": "...",
  "edit_url": "https://www.activaqr.com/#editar"
}
```
✅ **Ahora sí incluye `edit_code`** (resuelve la recuperación si se perdió la primera respuesta).

### 5.5 `dry_run`
`dry_run: true` no escribe en BD ni envía correo; devuelve `preview_urls: { vcf_url, card_url, qr_whatsapp_url, edit_url }` y `order_breakdown`. Útil para pruebas.

### 5.6 Errores
| HTTP | Cuándo | Body |
|---|---|---|
| 401 | `x-admin-key` inválida | `{ error }` |
| 400 | falta `order_id`, `confirmado !== true`, plan inválido, falta email/whatsapp/tipo_perfil, sin nombre | `{ error }` |
| 409 | `expected_amount_cents` no coincide con catálogo | `{ error, code: "amount_mismatch", expected_server_cents, received_cents, order_breakdown }` |
| 402 | pago no verificado en ActivaQR (cuando existe fila) | `{ error, code: "payment_not_verified", detail }` |
| 500 | error interno/BD | `{ error }` |

---

## 6. Entregables y qué significan

| Campo | Qué es | Uso en el chat |
|---|---|---|
| `vcf_url` | `GET https://www.activaqr.com/api/vcard/<slug>` → archivo `.vcf` (vCard 3.0 con foto embebida, redes, etc.) | Botón "Descargar Contacto" / ALL puede descargarlo y enviarlo como documento |
| `card_url` | Página pública del perfil | Botón "Mi Contacto Digital" / compartir |
| `qr_url` | Imagen QR (500×500) que codifica `vcf_url` (descarga directa del contacto) | Botón/archivo "Descargar QR imprimible" |
| `qr_whatsapp_url` | Imagen QR (500×500) que codifica `https://wa.me/593963425323?text=Contacto:<slug>` (el mismo QR que va en el correo) | Botón/archivo "Descargar QR de WhatsApp" |
| `edit_url` | `https://www.activaqr.com/#editar` (editor principal, hay que ingresar el código) | Botón "Acceso de edición" (enviar junto a `edit_code`) |
| `edit_code` | Clave de edición (`RYA-2026-BOT-XXXXXX`) | Enviar privado al cliente; **no exponerlo en logs/trazas/modelo** |
| `email_delivery` | `{ attempted, success, error? }` | Informar por separado "también te llegó al correo" solo si `success: true` |

> **Nota:** `card_url` **no** es editor. En Digital se edita en `edit_url` + `edit_code`.
> **Instructivo:** no existe endpoint/URL en ActivaQR. Pendiente crearlo si aplica.

### Correo que envía ActivaQR (cuando `send_email: true`)
- Asunto: `ActivaQR: Tu Contacto Digital está listo`
- Incluye: botón "Descargar Contacto (.vcf)", **QR adjunto** `qr-code.png`, **QR de WhatsApp incrustado**, sección "Ediciones Ilimitadas" con `edit_code`, botón "Ir al Editor Principal →" (`https://activaqr.com/#editar`) y pie de ActivaQR.
- Si el correo falla: `email_delivery.success = false`; el registro queda `pagado` (no `entregado`). ALL puede pedir reenvío con `POST /api/send-vcard` (admin) sin duplicar pedido.

---

## 7. Editar el contacto después (con `edit_code`)

| Endpoint | Body | Nota |
|---|---|---|
| `POST /api/edit/validate-code` | `{ code, slug? }` | Valida código y devuelve todos los datos del perfil. |
| `POST /api/edit/update` | `{ code, slug?, data: {...} }` | **Pisa todos los campos con `data.campo ?? null`**. ALL debe traer el perfil, hacer merge y enviar el objeto completo. Ediciones ilimitadas. |
| `POST /api/edit/change-slug` | `{ code, current_slug, new_slug }` | Slug: solo `a-z0-9-`, 5–100 chars, único. Devuelve `new_url`. |

**Recuperar `edit_code`:** ya viene en `existing`; alternativa `GET /api/admin/registros/single?id=<id>` con `x-admin-key`; reenvío de correo con `POST /api/send-vcard`.

---

## 8. Otros endpoints disponibles para ALL (opcionales)

| Endpoint | Auth | Uso |
|---|---|---|
| `GET /api/vcard/validate-seller?code=XXX` | — | Validar código de asesor → `{ success, id, nombre, codigo }` |
| `POST /api/upload` (multipart `file`, `slug`) | — | Subir foto/logo o comprobante → `{ url }` (imágenes → WebP 1200px; otros archivos tal cual; sin rate limit) |
| `POST /api/generate-tags` `{ company, profession, bio, products, plan:"digital" }` | — | 30 etiquetas SEO con IA → `{ tags }` |
| `POST /api/analyze-image` `{ image: "data:image/...;base64", profession }` | — | Extrae productos/servicios de un menú/flyer → `{ text }` |
| `GET /api/orders/status?clientTransactionId=...&email=...&reference=...` | — | Estado del pedido en `registraya_vcard_registros` |
| `GET /api/external/vcard?slug=...` | `x-api-key` | Datos públicos + `vcf_url`, `card_url`, `mensaje` (solo pagado/entregado; 30/min) |
| `GET /api/external/registros?page=&limit=&search=&plan=&status=&slug=` | `x-api-key` | Listado paginado (máx 200; 20/min) |
| `POST /api/send-vcard` | `x-admin-key` | Reenviar correo con vCard+QR+edit_code (10/min) |
| `GET /api/vcard/check-footprint?whatsapp=&email=` | — | Ver si un vendedor visitó antes al lead (90 días) |
| `POST /api/consentimiento` | — | Registrar consentimiento LOPDP → `audit_id` |
| `POST /api/vcard/feedback` / `GET ...?registro_id=&code=&format=json\|csv` | — / `code` | Opiniones internas 1-5 del contacto |
| `GET /api/strategic-cards?category=` | — | Ficha de venta por categoría (dolor, gancho, objeción) |
| `POST /api/vcard/register` | — | Flujo web `/mi-qr` (no usar en ALL si ya usa bot-create) |
| `POST /api/webhook/chatbot-register` | `x-admin-key` | LEGACY (`plan: "contacto"`) — **no usar** |
| `POST /api/bridge/register-lead` | HMAC | ❌ No configurado; no interviene |

---

## 9. Manejo de errores y reintentos (reglas para ALL)

1. **Idempotencia:** usar el mismo `order_id` en todos los reintentos y llamadas de la venta. `payments/*/create`, `capture`, `confirm` y `bot-create` son idempotentes.
2. **Si `payments/status` da `verified: false`:** seguir consultando o esperar aviso del cliente; no llamar `bot-create` con `payment_verified: true`.
3. **PayPal `capture` 402 `payment_pending`:** el cliente aún no aprobó o falta captura; reintentar tras unos segundos; si sigue, pedir al cliente que complete el flujo.
4. **PayPhone:** el cliente debe completar la Cajita en `payment_url`; si cancela, puede reintentar el pago (mismo `order_id` reutiliza el link o crear uno nuevo con otro `order_id`).
5. **`bot-create` 402 `payment_not_verified`:** el pago no está verificado para ese `order_id`/método/monto. Revisar `payments/status`; no reintentar con datos cambiados.
6. **`bot-create` 409 `amount_mismatch`:** usar `expected_server_cents` de la respuesta con el mismo `order_id`.
7. **`bot-create` 400:** corregir campos obligatorios.
8. **`existing`:** ya existe la vCard; usar los links devueltos, no crear otro `order_id`.
9. **Correo fallido (`email_delivery.success=false`):** informar que se reenviará; no duplicar pedido. Reenvío con `/api/send-vcard`.
10. **Nunca guardar en trazas del modelo:** `x-admin-key`, `edit_code` completo, tokens, datos bancarios sensibles. Enviar `edit_code` solo al cliente final por chat privado.

---

## 10. Ejemplos cURL

### PayPal
```bash
# 1) Crear orden
curl -X POST https://www.activaqr.com/api/payments/paypal/create \
  -H "Content-Type: application/json" \
  -H "x-admin-key: $ADMIN_API_KEY" \
  -d '{"order_id":"WA-2026-000123","email":"juan@correo.com","whatsapp":"0987654321","name":"Juan Perez"}'

# 2) (Opcional) Forzar captura/verificación si el cliente cerró la ventana
curl -X POST https://www.activaqr.com/api/payments/paypal/capture \
  -H "Content-Type: application/json" \
  -H "x-admin-key: $ADMIN_API_KEY" \
  -d '{"order_id":"WA-2026-000123"}'
```

### PayPhone
```bash
curl -X POST https://www.activaqr.com/api/payments/payphone/create \
  -H "Content-Type: application/json" \
  -H "x-admin-key: $ADMIN_API_KEY" \
  -d '{"order_id":"WA-2026-000123","email":"juan@correo.com","whatsapp":"0987654321","name":"Juan Perez"}'
```

### Transferencia
```bash
curl -X POST https://www.activaqr.com/api/payments/transfer/create \
  -H "Content-Type: application/json" \
  -H "x-admin-key: $ADMIN_API_KEY" \
  -d '{"order_id":"WA-2026-000123","email":"juan@correo.com","whatsapp":"0987654321","name":"Juan Perez"}'
```

### Consultar estado
```bash
curl "https://www.activaqr.com/api/payments/status?order_id=WA-2026-000123" \
  -H "x-admin-key: $ADMIN_API_KEY"
```

### Crear la vCard (cuando `verified: true`)
```bash
curl -X POST https://www.activaqr.com/api/orders/bot-create \
  -H "Content-Type: application/json" \
  -H "x-admin-key: $ADMIN_API_KEY" \
  -d '{
    "order_id":"WA-2026-000123",
    "confirmado":true,
    "payment_verified":true,
    "payment_method":"paypal",
    "expected_amount_cents":4025,
    "send_email":true,
    "plan":"digital",
    "tipo_perfil":"persona",
    "nombres":"Juan Carlos",
    "apellidos":"Pérez Morales",
    "email":"juan@correo.com",
    "whatsapp":"0987654321",
    "profesion":"Electricista",
    "direccion":"Quito, Ecuador",
    "etiquetas":"electricidad, instalaciones, Quito",
    "origen":"whatsapp_bot"
  }'
```

---

## 11. Herramientas sugeridas para el modelo de ALL (tool → HTTP)

| Tool | HTTP | Notas |
|---|---|---|
| `crear_pago_paypal` | `POST /api/payments/paypal/create` | body `order_id, email?, whatsapp?, name?` → `approve_url` |
| `capturar_pago_paypal` | `POST /api/payments/paypal/capture` | body `order_id` (opcional, forzar captura) |
| `crear_pago_payphone` | `POST /api/payments/payphone/create` | → `payment_url` |
| `crear_pago_transferencia` | `POST /api/payments/transfer/create` | → `bank_details` |
| `consultar_estado_pago` | `GET /api/payments/status?order_id=` | → `verified` |
| `crear_contacto_digital` | `POST /api/orders/bot-create` | solo con `payment_verified:true` y pago `verified` |
| `validar_asesor` | `GET /api/vcard/validate-seller?code=` | opcional |
| `subir_foto` | `POST /api/upload` | opcional |
| `generar_etiquetas` | `POST /api/generate-tags` | opcional |
| `reenviar_correo` | `POST /api/send-vcard` | admin, opcional |

**Prompt/regla para el modelo:**
- Ofrecer las 3 opciones de pago (PayPal, PayPhone, Transferencia) al confirmar el resumen.
- No decir "pago confirmado" hasta que `consultar_estado_pago` devuelva `verified: true`.
- El modelo **no** elige montos ni order_id: los genera/inyecta el backend (4025/4250).
- No mostrar `edit_code` en el razonamiento/trazas; entregarlo solo al cliente final.
- Si `payment_method` cambia, usar un `order_id` nuevo o coordinar con el backend (hoy `order_id` + `provider` es único; un mismo `order_id` puede tener filas de distintos proveedores, pero `bot-create` exige la fila verificada del método elegido).

---

## 12. Checklist de prueba post-deploy

1. `GET https://www.activaqr.com/api/payments/status?order_id=TEST-1` con `x-admin-key` → 200 `verified:false, payments:[]` (y crea la tabla si no existía).
2. `POST /api/payments/payphone/create` con `order_id: "TEST-PP-1"` → abrir `payment_url`, ver la Cajita y el total $42.50.
3. `POST /api/payments/paypal/create` con `order_id: "TEST-PAYPAL-1"` → abrir `approve_url` y verificar el flujo (pago real/prueba según cuenta).
4. Tras pagar: `GET /api/payments/status?order_id=...` → `verified: true`.
5. `POST /api/orders/bot-create` con `payment_verified: true`, `expected_amount_cents` correcto → recibir `vcf_url`, `qr_url`, `qr_whatsapp_url`, `edit_url`, `edit_code`, `email_delivery`.
6. Abrir `card_url`, descargar `vcf_url` (revisar foto/redes/etiquetas), abrir `qr_url` y `qr_whatsapp_url`.
7. Reintentar el mismo `bot-create` con el mismo `order_id` → `action: "existing"` con `edit_code`.
8. Transferencia: `transfer/create` → admin `admin/payments/confirm {action:"confirm"}` → status `verified` → `bot-create`.
9. Error forzado: `bot-create` con `payment_verified:true` y `order_id` de un pago no verificado → 402 `payment_not_verified`.
10. `bot-create` con `expected_amount_cents` incorrecto → 409 `amount_mismatch`.
11. Editar: `edit/validate-code` → `edit/update` (objeto completo) → `edit/change-slug`.

---

## 13. Pendientes / decisiones de César (no bloquean el deploy)

| Tema | Estado |
|---|---|
| Instructivo | ❌ No existe en ActivaQR; hay que crearlo (contenido + URL) si está en la promesa comercial. |
| Enlace privado de edición con token | ❌ No existe; hoy es `https://www.activaqr.com/#editar` + `edit_code`. Se puede implementar. |
| Datos bancarios oficiales para transferencia | ⚠️ Hoy se usan los de `/mi-qr` (Banco de Loja, etc.) como fallback configurable por `BANK_*`; confirmar con César. |
| Quién confirma transferencias | ⚠️ Admin/César con `POST /api/admin/payments/confirm`; definir si ALL avisa por WhatsApp/correo al admin. |
| Tarifa PayPhone 5.6% vs 5.8% e IVA/facturación | ⚠️ El código usa 5.6% ($42.50). Cualquier cambio se hace en `lib/plans.ts` + redeploy. |
| Datos de facturación en bot-create | ⚠️ No soportado aún; si ALL los captura, hay que agregarlo. |
| Notificaciones externas PayPhone | ❌ No configuradas; el flujo no las necesita (ActivaQR confirma en servidor). |
| Webhook PayPal con firma | ⚠️ `/api/webhook/paypal` actual no valida firma; el flujo nuevo no lo usa (usa capture/confirm). No usarlo como fuente de verdad. |
| Push de pago hacia ALL | ⚠️ Hoy es polling a `payments/status`. Si se requiere webhook/callback a ALL, implementarlo aparte. |
| Verificadores viejos `/api/paypal/verify` y `/api/payphone/verify` | Siguen existiendo para el flujo web; **no usarlos en ALL** (exigen registro previo). |

---

## 14. Resumen en una línea para ALL

> Usa `POST /api/payments/paypal/create` (manda `approve_url`) o `POST /api/payments/payphone/create` (manda `payment_url`) o `POST /api/payments/transfer/create` (manda `bank_details`), espera `GET /api/payments/status?order_id=...` con `verified: true`, luego llama `POST /api/orders/bot-create` con `payment_verified: true` y los datos recolectados, y entrega al cliente `card_url`, `vcf_url`, `qr_url`, `qr_whatsapp_url`, `edit_url` y `edit_code`. Todo con `x-admin-key` desde el backend de ALL. Credenciales de PayPal/PayPhone nunca salen de ActivaQR.

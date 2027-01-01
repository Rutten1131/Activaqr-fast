# Pagos en el chat — guía súper simple para el programador del chatbot

**Fecha:** 29-dic-2026
**Para:** quien programa el chatbot (ALL / n8n / Node / Python / Make / lo que sea)
**Regla número 1:** **NO tienes que programar PayPal, PayPhone ni transferencia.** ActivaQR ya lo hace.
Tú solo haces **3 llamadas HTTP** a ActivaQR y envías al cliente el texto que ActivaQR te devuelve.

---

## 1. Lo único que necesitas configurar

En el **backend** del chatbot (nunca en el navegador, nunca en el prompt, nunca en un mensaje de chat):

```env
ACTIVAQR_BASE_URL=https://activaqr.com
ACTIVAQR_ADMIN_KEY=<el valor real de ADMIN_API_KEY del .env de ActivaQR>
```

En cada llamada a ActivaQR manda estos headers:

```http
Content-Type: application/json
x-admin-key: <tu ACTIVAQR_ADMIN_KEY>
```

> ❌ **No** necesitas `PAYPAL_SECRET`, `PAYPHONE_TOKEN`, `NEXT_PUBLIC_*` ni nada de las pasarelas.
> Todo eso vive solo dentro de ActivaQR. Tú solo usas `x-admin-key`.

---

## 2. Las 3 llamadas (todo el flujo)

```
1) CREAR EL LINK      POST /api/payments/chat/create
                      → te devuelve "payment_url" y "message"
                      → envías "message" tal cual al cliente

2) VER SI YA PAGÓ     GET  /api/payments/status?order_id=...
                      → cuando "verified": true, el pago está confirmado

3) ENTREGAR PRODUCTO  POST /api/orders/bot-create
                      → te devuelve card_url, vcf_url, qr_url, edit_code...
                      → se los envías al cliente
```

### Llamada 1 — Crear el link de pago (un solo endpoint para los 3 métodos)

```http
POST https://activaqr.com/api/payments/chat/create
Content-Type: application/json
x-admin-key: <ACTIVAQR_ADMIN_KEY>
```

Body mínimo:

```json
{
  "order_id": "WA-2026-000123",
  "method": "paypal",
  "name": "Juan Pérez",
  "email": "juan@correo.com",
  "whatsapp": "0987654321"
}
```

`method` puede ser:

| Método que eligió el cliente | Pon `"method":` | Monto que cobra ActivaQR |
|---|---|---|
| PayPal | `"paypal"` | USD 40.25 |
| PayPhone (tarjeta) | `"payphone"` | USD 42.50 |
| Transferencia bancaria | `"transfer"` (o `"transferencia"`) | USD 40.25 |

**Respuesta (siempre tiene la misma forma para los 3 métodos):**

```json
{
  "success": true,
  "order_id": "WA-2026-000123",
  "method": "paypal",
  "status": "created",
  "paid": false,
  "amount_cents": 4025,
  "amount_usd": "40.25",
  "currency": "USD",
  "payment_url": "https://activaqr.com/pagar/paypal/<token>",
  "message": "Hola Juan Pérez, para pagar tu Contacto Digital (USD 40.25) con PayPal, entra aquí: https://activaqr.com/pagar/paypal/<token>",
  "bank_details": null,
  "next_step": "Envía el campo \"message\" al cliente tal cual..."
}
```

**Lo que hace tu chatbot:**
1. Llamas al endpoint de arriba (la primera vez, con el `order_id` que tú generaste).
2. **Envías `message` tal cual al cliente por WhatsApp.** Ahí ya va el link correcto.
3. Guardas `payment_url` por si quieres armar tu propio texto:

| Método | `payment_url` que devuelve | Qué ve el cliente al abrirlo |
|---|---|---|
| PayPal | `https://activaqr.com/pagar/paypal/<token>` | Página de ActivaQR con el resumen (USD 40.25) y el **módulo de pago de PayPal** embebido (botones/tarjeta, igual que `/registro`); al aprobar el pago se verifica solo y muestra un modal **“¡Pago aceptado! Continúa en el chat”** |
| PayPhone | `https://activaqr.com/pagar/payphone/<token>` | Página de ActivaQR con la Cajita de PayPhone (pago con tarjeta). Al pagar, PayPhone vuelve por `/registro` (la única URL de respuesta configurada), ActivaQR lo redirige al instante a la página de pago y muestra el modal **“¡Pago aceptado! Continúa en el chat”** |
| Transferencia | `https://activaqr.com/pagar/transferencia/<token>` | Página de ActivaQR con los datos bancarios, monto exacto y botón para **subir comprobante (imagen o PDF)**; el comprobante se guarda en el pago y se muestra en `/admin` → botón **Pagos Chatbot** para que el admin confirme. Al subirlo aparece el modal **“¡Comprobante enviado! Continúa en el chat; te avisaremos cuando nos haya llegado el pago”** (cuando el admin confirma, aparece **“¡Pago aceptado!”**). También queda el envío por WhatsApp |

**Transferencia (`method: "transfer"`)** además devuelve:

```json
{
  "success": true,
  "order_id": "WA-2026-000123",
  "method": "transfer",
  "status": "pending",
  "paid": false,
  "amount_cents": 4025,
  "amount_usd": "40.25",
  "currency": "USD",
  "payment_url": "https://activaqr.com/pagar/transferencia/<token>",
  "message": "Hola Juan Pérez, para pagar tu Contacto Digital (USD 40.25) por transferencia, usa estos datos:\nBanco: Banco de Loja\nTipo de cuenta: Ahorros\nCuenta: 2901861882\nTitular: Cristhopher Abel Reyes Pardo\nCédula/RUC: 1105106866\nCorreo: cristhopheryeah113@gmail.com\nMonto exacto: USD 40.25\nPedido: WA-2026-000123\nDatos y comprobante aquí: https://activaqr.com/pagar/transferencia/<token>",
  "bank_details": {
    "banco": "Banco de Loja",
    "tipo_cuenta": "Ahorros",
    "cuenta": "2901861882",
    "titular": "Cristhopher Abel Reyes Pardo",
    "identificacion": "1105106866",
    "correo": "cristhopheryeah113@gmail.com"
  }
}
```

> **Truco:** si el cliente dice "transferencia" también funciona con `"method": "transferencia"`.
> Si repites la llamada con el **mismo `order_id` y mismo método**, ActivaQR devuelve el **mismo link** (no duplica nada). No generes un `order_id` nuevo por cada reintento.

---

### Llamada 2 — Preguntar si ya pagó (polling)

```http
GET https://activaqr.com/api/payments/status?order_id=WA-2026-000123
x-admin-key: <ACTIVAQR_ADMIN_KEY>
```

Respuesta mientras falta pagar:

```json
{
  "success": true,
  "order_id": "WA-2026-000123",
  "verified": false,
  "payments": [
    {
      "order_id": "WA-2026-000123",
      "provider": "paypal",
      "status": "created",
      "amount_cents": 4025,
      "amount_usd": "40.25",
      "payment_url": "https://activaqr.com/pagar/paypal/<token>"
    }
  ]
}
```

Respuesta cuando ya pagó:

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
      "amount_usd": "40.25",
      "provider_transaction_id": "3C679366HH908993F",
      "verified_at": "2026-12-29T20:15:00.000Z"
    }
  ]
}
```

- Consulta cada **15 segundos** (o cuando el cliente escriba "ya pagué").
- Para **PayPal**: el cliente abre la página de ActivaQR y paga con el módulo embebido de PayPal (botones/tarjeta, igual que en `/registro`). Al aprobar, ActivaQR captura y verifica el pago automáticamente. Si cerró la ventana antes de completar la verificación, tú puedes forzarla con `POST /api/payments/paypal/capture` body `{ "order_id": "WA-2026-000123" }` (mismo header). Si aún no pagó responde 402 `payment_pending`; vuelve a consultar `status`.
- Para **PayPhone**: el cliente paga en la página de ActivaQR (`/pagar/payphone/<token>`). Al completar, PayPhone redirige a `/registro` (la URL de respuesta configurada en el panel) y ActivaQR confirma el pago en el servidor automáticamente y muestra la confirmación. Tú solo consultas `status`; no dependes de `/registro`.
- Para **transferencia**: al subir el comprobante en la página, ActivaQR le hace **OCR con Gemini** y valida monto/cuenta/fecha/referencia; si todo coincide, el pago pasa **automáticamente** a `verified: true` y tu bot sigue el flujo normal (llama a `bot-create` y entrega la vCard). Si el OCR no logra validarlo (monto distinto, borroso, etc.), queda `verified: false` y Abel/César lo revisa/confirma manualmente en `/admin` → **Pagos Chatbot** viendo el comprobante. No des el producto antes de `verified: true`.

---

### Llamada 3 — Entregar el Contacto Digital (solo cuando `verified: true`)

```http
POST https://activaqr.com/api/orders/bot-create
Content-Type: application/json
x-admin-key: <ACTIVAQR_ADMIN_KEY>
```

Body (ejemplo con lo mínimo):

```json
{
  "order_id": "WA-2026-000123",
  "confirmado": true,
  "payment_verified": true,
  "payment_method": "paypal",
  "expected_amount_cents": 4025,
  "send_email": true,
  "plan": "digital",
  "tipo_perfil": "persona",
  "nombres": "Juan Carlos",
  "apellidos": "Pérez Morales",
  "email": "juan@correo.com",
  "whatsapp": "0987654321",
  "profesion": "Electricista"
}
```

⚠️ Reglas importantes:

| Método | `payment_method` | `expected_amount_cents` |
|---|---|---|
| PayPal | `"paypal"` | `4025` |
| PayPhone | `"payphone"` | `4250` |
| Transferencia | `"transfer"` | `4025` |

- El `order_id` debe ser **exactamente el mismo** que usaste en la llamada 1.
- Si llamas `bot-create` con `payment_verified: true` y el pago aún no está verificado en ActivaQR, responde **HTTP 402** `{ "code": "payment_not_verified" }`. En ese caso vuelve a consultar `status`; no insistas.
- Respuesta OK:

```json
{
  "success": true,
  "action": "created",
  "id": "...",
  "order_id": "WA-2026-000123",
  "slug": "juan-carlos-perez-morales",
  "status": "pagado",
  "card_url": "https://activaqr.com/card/juan-carlos-perez-morales",
  "vcf_url": "https://activaqr.com/api/vcard/juan-carlos-perez-morales",
  "qr_url": "https://api.qrserver.com/...",
  "qr_whatsapp_url": "https://api.qrserver.com/...",
  "edit_url": "https://www.activaqr.com/#editar",
  "edit_code": "123456",
  "email_delivery": { "success": true }
}
```

Envía al cliente: `card_url`, `vcf_url`, `qr_url`, `qr_whatsapp_url`, `edit_url` + `edit_code`.

---

### Cambiar de método con el pedido pendiente (opcional)
Si el cliente quiere cambiar de método antes de pagar: `POST /api/payments/chat/change-method` con `x-admin-key` y body `{ order_id, current_method, new_method, idempotency_key }`. Contrato completo, errores y limitaciones por pasarela en [`docs/PAGOS-CAMBIAR-METODO.md`](./PAGOS-CAMBIAR-METODO.md).

## 3. Código listo para copiar (Node 18+)

```js
// pagos-chat.js
const BASE = process.env.ACTIVAQR_BASE_URL || 'https://activaqr.com';
const KEY = process.env.ACTIVAQR_ADMIN_KEY;

async function activaqr(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-admin-key': KEY,
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || `ActivaQR respondió ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

// PASO 1: crear el link. metodo = 'paypal' | 'payphone' | 'transfer'
export async function crearLinkDePago({ orderId, metodo, nombre, email, whatsapp }) {
  return activaqr('/api/payments/chat/create', {
    method: 'POST',
    body: JSON.stringify({
      order_id: orderId,
      method: metodo,
      name: nombre,
      email,
      whatsapp,
    }),
  });
  // -> { payment_url, message, amount_cents, ... }
  // Envía `message` al cliente por WhatsApp.
}

// PASO 2: esperar hasta que verified === true (revisa cada 15s)
export async function esperarPagoConfirmado(orderId, { intentos = 60, intervaloMs = 15000 } = {}) {
  for (let i = 0; i < intentos; i++) {
    const data = await activaqr(`/api/payments/status?order_id=${encodeURIComponent(orderId)}`);
    if (data.verified) return data;
    // Si es PayPal y el cliente ya aprobó pero cerró la ventana, intenta capturar:
    if (i > 0 && i % 4 === 0) {
      await activaqr('/api/payments/paypal/capture', {
        method: 'POST',
        body: JSON.stringify({ order_id: orderId }),
      }).catch(() => {}); // 402 payment_pending es normal
    }
    await new Promise((r) => setTimeout(r, intervaloMs));
  }
  return null; // no pagó a tiempo -> recuérdale o genera otro link con el MISMO order_id
}

// PASO 3: crear el contacto (solo con verified === true)
export async function entregarContactoDigital(datosCliente) {
  return activaqr('/api/orders/bot-create', {
    method: 'POST',
    body: JSON.stringify({
      ...datosCliente,
      plan: 'digital',
      confirmado: true,
      payment_verified: true,
      send_email: true,
    }),
  });
}

/* EJEMPLO COMPLETO:
const orderId = 'WA-2026-000123';
const link = await crearLinkDePago({ orderId, metodo: 'payphone', nombre: 'Juan Pérez', email: 'juan@correo.com', whatsapp: '0987654321' });
await enviarWhatsApp(telefonoCliente, link.message); // tu función de WhatsApp

const pago = await esperarPagoConfirmado(orderId);
if (!pago) { /* avisar que no llegó el pago */ }
else {
  const contacto = await entregarContactoDigital({
    order_id: orderId,
    payment_method: 'payphone',
    expected_amount_cents: 4250,
    tipo_perfil: 'persona',
    nombres: 'Juan Carlos',
    apellidos: 'Pérez Morales',
    email: 'juan@correo.com',
    whatsapp: '0987654321',
    profesion: 'Electricista',
  });
  // enviar contacto.card_url, contacto.vcf_url, contacto.qr_url, contacto.qr_whatsapp_url, contacto.edit_url, contacto.edit_code
}
*/
```

---

## 4. Si usas n8n (sin código)

1. **HTTP Request** (crear pago)
   - Method: `POST`
   - URL: `https://activaqr.com/api/payments/chat/create`
   - Headers: `x-admin-key` = `{{ $env.ACTIVAQR_ADMIN_KEY }}` · `Content-Type` = `application/json`
   - Body (JSON): `{ "order_id": "{{ $json.orderId }}", "method": "{{ $json.metodo }}", "name": "{{ $json.nombre }}", "email": "{{ $json.email }}", "whatsapp": "{{ $json.whatsapp }}" }`
2. **Enviar mensaje WhatsApp** con el texto `{{ $json.message }}` (ese nodo ya lo tienes).
3. **Wait** 15 segundos → **HTTP Request** (estado)
   - Method: `GET`
   - URL: `https://activaqr.com/api/payments/status?order_id={{ $('HTTP Request').item.json.order_id }}`
   - Header: `x-admin-key`
4. **IF** `{{ $json.verified }}` es `true` → **HTTP Request** a `/api/orders/bot-create` con `payment_verified: true` y el `payment_method` / `expected_amount_cents` correctos (tabla de arriba).
   Si es `false` → volver al Wait (con un contador máximo de ~60 vueltas = 15 minutos).

> Si puedes hacerlo en código (Node/Python), usa el código de la sección 3: es más fácil de depurar que el loop en n8n.

---

## 5. Probar con curl (cópialo y pégalo en tu terminal)

Reemplaza `<KEY>` por el `ADMIN_API_KEY` real. Usa `order_id` de prueba único (ej. `TEST-ALL-001`).

**PayPal:**
```bash
curl -X POST "https://activaqr.com/api/payments/chat/create" \
  -H "Content-Type: application/json" \
  -H "x-admin-key: <KEY>" \
  -d '{"order_id":"TEST-ALL-001","method":"paypal","name":"Juan Perez","email":"juan@correo.com","whatsapp":"0987654321"}'
```

**PayPhone:**
```bash
curl -X POST "https://activaqr.com/api/payments/chat/create" \
  -H "Content-Type: application/json" \
  -H "x-admin-key: <KEY>" \
  -d '{"order_id":"TEST-ALL-002","method":"payphone","name":"Juan Perez","email":"juan@correo.com","whatsapp":"0987654321"}'
```

**Transferencia:**
```bash
curl -X POST "https://activaqr.com/api/payments/chat/create" \
  -H "Content-Type: application/json" \
  -H "x-admin-key: <KEY>" \
  -d '{"order_id":"TEST-ALL-003","method":"transfer","name":"Juan Perez","email":"juan@correo.com","whatsapp":"0987654321"}'
```

**Estado:**
```bash
curl "https://activaqr.com/api/payments/status?order_id=TEST-ALL-001" \
  -H "x-admin-key: <KEY>"
```

Lo que debes ver: `success: true`, `payment_url` con `https://` y `message` con el texto listo para el cliente.
Abre `payment_url` en el navegador: PayPal muestra la página de ActivaQR con el módulo de PayPal embebido (igual que `/registro`), PayPhone muestra la Cajita y transferencia muestra los datos bancarios.

---

## 6. Errores comunes y qué hacer

| Respuesta | Qué significa | Solución |
|---|---|---|
| `401 No autorizado` | El `x-admin-key` no coincide con `ADMIN_API_KEY` de ActivaQR. | Pide a Abel el valor exacto del `.env` de ActivaQR y pégalo en la variable de entorno del backend del chatbot. Sin `< >`, sin espacios. |
| `404` con HTML o `Cannot POST` | URL mal escrita o el deploy de ActivaQR aún no tiene el endpoint. | Usa exactamente `https://activaqr.com/api/payments/chat/create` (sin `www`). Avisa a Abel si sigue saliendo. |
| `400 missing_order_id` | No enviaste `order_id`. | Genera uno único y estable por venta (ej. `WA-2026-000123`). |
| `400 invalid_method` | El `method` no es `paypal`, `payphone` ni `transfer`. | Usa uno de esos 3 valores. |
| `402 payment_not_verified` (en `bot-create`) | Llamaste `bot-create` con `payment_verified: true` sin que `status` diera `verified: true`. | Espera a que `GET /api/payments/status` devuelva `verified: true`. |
| El cliente abrió el link de PayPal pero no ve el módulo de pago | La página `/pagar/paypal/<token>` carga el SDK de PayPal (`NEXT_PUBLIC_PAYPAL_CLIENT_ID`) y el `paypal_order_id` guardado; si el SDK no carga, muestra un botón alternativo hacia PayPal. | Usa el `payment_url` que devolvió `chat/create` (no lo armes a mano) y recarga la página. |
| `Pago pendiente` en `paypal/capture` | El cliente aún no aprueba el pago en PayPal. | Vuelve a consultar `status` cada 15s. |
| **Transferencia** sigue `verified: false` | La transferencia la confirma manualmente el admin. | El cliente envía el comprobante desde la página del link; avisa a Abel/César para que confirme. Luego `status` cambia a `verified: true`. |
| PayPhone abre la página pero no carga la Cajita | Problema de configuración/credenciales de PayPhone en el servidor de ActivaQR. | No es del chatbot. Envía a Abel una captura de la página y la hora exacta. |
| `502` / `500` al crear link de PayPal | Credenciales o configuración de PayPal en el servidor de ActivaQR. | Envía a Abel el `order_id`, la hora y el body de la respuesta. |

**Qué enviarle a Abel si algo falla:** método usado, `order_id`, hora exacta, código HTTP y el JSON completo de respuesta. Con eso se ubica en 1 minuto en los logs de ActivaQR.

---

## 7. Lo que NO debes hacer (para no romper el flujo)

- ❌ No llames a las APIs de PayPal ni de PayPhone directamente. No pidas esas credenciales.
- ❌ No uses los endpoints viejos `/api/paypal/verify` ni `/api/payphone/verify` (son de la web de ActivaQR y exigen un registro previo; no son para el chatbot).
- ❌ No crees el vCard antes de que el pago esté verificado. No hace falta "pre-registrar" nada.
- ❌ No pongas `payment_verified: true` en `bot-create` si `payments/status` no devolvió `verified: true`.
- ❌ No generes un `order_id` distinto por cada reintento de la llamada 1: reusa el mismo para que el link sea idempotente.
- ❌ No mandes al cliente el `edit_code` antes de que el pago esté verificado.
- ❌ No pongas el `ADMIN_API_KEY` en el frontend, en el prompt del modelo ni en capturas de chat.

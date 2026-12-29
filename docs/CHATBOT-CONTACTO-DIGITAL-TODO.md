# ACTIAQR — Contacto Digital $35 · Guía ÚNICA para Chatbot / Sistema externo

> **Todo en un solo archivo:** requisitos, todos los campos, puentes (endpoints) y cómo se conectan, precios, ejemplos, errores, system prompt, tool schema y checklist.
> **Fecha:** 29 de diciembre de 2026 (v2 — se agregó la sección 9 de pagos) · **Plan:** `digital` (Contacto Digital $35)
> **Fuentes de verdad:** `app/api/orders/bot-create/route.ts`, `app/api/orders/prepare/route.ts`, `app/api/orders/status/route.ts`, `app/api/vcard/register/route.ts`, `app/api/vcard/[slug]/route.ts`, `app/api/vcard/validate-seller/route.ts`, `app/api/upload/route.ts`, `app/api/generate-tags/route.ts`, `app/api/send-vcard/route.ts`, `app/api/paypal/verify/route.ts`, `app/api/payphone/verify/route.ts`, `app/api/webhook/paypal/route.ts`, `app/api/admin/registros/route.ts`, `app/api/external/vcard/route.ts`, `app/api/external/registros/route.ts`, `components/RegisterWizard.tsx`, `lib/plans.ts`, `lib/utils.ts`, `lib/vcard-delivery.ts`, `app/mi-qr/[ref]/PedirVCardClient.tsx`.

---

## ÍNDICE

1. [Arquitectura de puentes (cómo se conecta todo)](#1-arquitectura-de-puentes)
2. [Requisitos previos](#2-requisitos-previos)
3. [Precio oficial y reglas de pago](#3-precio-oficial-y-reglas-de-pago)
4. [Endpoint principal: `POST /api/orders/bot-create`](#4-endpoint-principal-post-apiordersbot-create)
5. [Endpoints auxiliares (todos los puentes)](#5-endpoints-auxiliares-todos-los-puentes)
6. [Qué pasa después de crear (vCard, tarjeta, QR, correo)](#6-qué-pasa-después-de-crear)
7. [Datos que debe pedir el chatbot y reglas de formato](#7-datos-que-debe-pedir-el-chatbot)
8. [Ejemplos de payload (persona / negocio / curl)](#8-ejemplos-de-payload)
9. [Pagos: PayPal, PayPhone y transferencia (cómo conectarlos al chatbot)](#9-pagos-paypal-payphone-y-transferencia)
10. [Conectar las tools al backend](#10-conectar-las-tools-al-backend)
11. [System Prompt listo para copiar](#11-system-prompt-listo-para-copiar)
12. [Tool / Function Schema (JSON)](#12-tool--function-schema-json)
13. [Checklist de integración](#13-checklist-de-integración)
14. [Trampas conocidas y notas](#14-trampas-conocidas-y-notas)

---

## 1. Arquitectura de puentes

```
┌─────────────────────┐
│  CLIENTE (WhatsApp) │
└─────────┬───────────┘
          │ conversa
┌─────────▼───────────┐        ┌──────────────────────────────┐
│  CHATBOT (LLM)      │──tool─▶│  BACKEND DEL CHATBOT         │
│  system prompt +    │        │  (n8n / Node / Python / etc.)│
│  function calling   │◀───────│  inyecta x-admin-key         │
└─────────────────────┘        └──────────────┬───────────────┘
                                              │ HTTPS
              ┌───────────────────────────────┼───────────────────────────────┐
              │                               │                               │
   ┌──────────▼──────────┐        ┌───────────▼──────────┐        ┌───────────▼──────────┐
   │ PÚBLICOS (sin auth) │        │ ADMIN (x-admin-key)  │        │ EXTERNOS (x-api-key) │
   │ • validate-seller   │        │ • orders/bot-create  │        │ • external/vcard     │
   │ • upload            │        │ • send-vcard         │        │ • external/registros │
   │ • generate-tags     │        │                      │        │                      │
   │ • orders/prepare    │        └───────────┬──────────┘        └───────────┬──────────┘
   │ • orders/status     │                    │                               │
   │ • vcard/register    │                    ▼                               ▼
   │ • paypal/verify     │        ┌──────────────────────────────────────────────────┐
   │ • vcard/[slug]      │───────▶│  MySQL: registraya_vcard_registros              │
   │ • card/[slug]       │        │  (contacto digital, estado, plan, montos, etc.)  │
   └─────────────────────┘        └──────────┬───────────────────┬───────────────────┘
                                             │                   │
                                   ┌─────────▼────────┐   ┌──────▼─────────────┐
                                   │ BunnyCDN (fotos) │   │ SMTP (correo vCard)│
                                   └──────────────────┘   └────────────────────┘
```

**Regla de oro:** el chatbot **no** llama directo a la API con la llave; el **backend** del chatbot ejecuta las tools y es el único que conoce `ADMIN_API_KEY`.

---

## 2. Requisitos previos

### 2.1 Requisitos del sistema / entorno
| Requisito | Valor / estado |
|---|---|
| `ADMIN_API_KEY` en `.env` | ✅ Configurada (25 chars) — la usa `bot-create` vía header `x-admin-key` |
| `EXTERNAL_API_KEY` en `.env` | ✅ Configurada (33 chars) — para lectura externa (`x-api-key`) |
| `NEXT_PUBLIC_PAYPAL_CLIENT_ID` + `PAYPAL_SECRET` | Para verificar pagos PayPal |
| `SMTP_*` / `EMAIL_FROM` | Para envío del correo con vCard + QR |
| `BUNNY_STORAGE_ZONE`, `BUNNY_STORAGE_API_KEY`, `BUNNY_STORAGE_HOST`, `BUNNY_PULLZONE_URL` | Para subir fotos con `/api/upload` |
| `GROQ_API_KEY*` / `DEEPSEEK_API_KEY` / `OPENAI_API_KEY` | Cascada de IA para `/api/generate-tags` |
| `MYSQL_*` | Base de datos `registraya_vcard_registros` |
| `NEXT_PUBLIC_SITE_URL` (opcional) | Base para URLs devueltas; si no, usa el host de la petición o `https://www.activaqr.com` |
| App Next.js desplegada y corriendo | Las rutas `/api/*` solo responden con el servidor activo |

> ❌ **No configurado (no usar):** `EXTERNAL_API_SECRET`, `ACTIVAQR2_URL` → el puente `POST /api/bridge/register-lead` está apagado y además es para ActivaQR2, no para vCards.

### 2.2 Requisitos del cliente (datos mínimos)
Para crear el Contacto Digital de $35 el chatbot **solo necesita**:
1. **Tipo de perfil**: `persona` o `negocio`.
2. **Nombre**:
   - persona → `nombres` + `apellidos`
   - negocio → `nombre_negocio` (opcional `contacto_nombre`, `contacto_apellido`)
3. **WhatsApp** (ej: `0987654321`).
4. **Correo electrónico**.

Todo lo demás (foto, profesión, empresa, bio, servicios, etiquetas, dirección, web, Google Business, redes, datos de factura) es **opcional**.

### 2.3 Requisitos de pago
- Verificación real del pago antes de poner `payment_verified: true`.
- Monto exacto en centavos: **4025** (transferencia/PayPal) o **4250** (PayPhone).
- **Ver la sección 9 (Pagos)** para el detalle de PayPal, PayPhone, transferencia, endpoints existentes y lo que falta construir.

---

## 3. Precio oficial y reglas de pago

Definido en `lib/plans.ts` (catálogo `2026-12-v1`):

| Concepto | Valor |
|---|---|
| `basePrice` | $35.00 |
| `taxRate` | 15% |
| `taxAmount` | $5.25 |
| `totalPrice` (transferencia / PayPal) | **$40.25 → 4025 centavos** |
| `gatewayFeeRate` solo si `payment_method = "payphone"` (case-insensitive) | 5.6% |
| `gatewayFeeAmount` (PayPhone) | $2.25 (40.25 × 0.056 = 2.254 → redondeo 2.25) |
| Total PayPhone | **$42.50 → 4250 centavos** |
| Moneda | USD |
| Periodicidad | Anual, sin mensualidades |

**Regla de validación:** si se envía `expected_amount_cents`, el servidor lo compara con `Math.round(totalAmount * 100)`. Si no coincide → **HTTP 409** `{ code: "amount_mismatch", expected_server_cents, received_cents, order_breakdown }`.

---

## 4. Endpoint principal: `POST /api/orders/bot-create`

**URL:** `https://www.activaqr.com/api/orders/bot-create`
**Headers obligatorios:**
```
Content-Type: application/json
x-admin-key: <ADMIN_API_KEY>
```
**Auth:** `requireAdmin` → valida `x-admin-key` contra `process.env.ADMIN_API_KEY`. Sin llave o incorrecta → **401**.

### 4.1 Todos los campos del body

#### Control / pedido
| Campo | Tipo | Obligatorio | Regla / comportamiento |
|---|---|---|---|
| `order_id` | string | **SÍ** | Único. Se guarda en `client_transaction_id` y `payment_reference`. Idempotente. |
| `confirmado` | boolean | **SÍ** | Debe ser exactamente `true`; si no → 400. |
| `plan` | string | No (default `"digital"`) | `"digital"` \| `"business"` \| `"catalogo"`. Para este flujo: `"digital"`. |
| `payment_verified` | boolean | No | `true` → status `pagado` (y `paid_at = NOW()`); ausente/false → `pendiente`. |
| `payment_method` | string | No | `"transfer"` \| `"payphone"` \| `"paypal"` \| otro. Si es `"payphone"` suma 5.6%. |
| `expected_amount_cents` | integer | No | Si se envía debe ser 4025 o 4250 según método. |
| `dry_run` | boolean | No | `true` → simula sin escribir en BD; devuelve `action: "dry_run"`, breakdown, `slug`, `status`, `seller_id` y `preview_urls`. |
| `send_email` | boolean | No | Solo con status `pagado`: envía correo con vCard + QR + `edit_code` y pasa status a `entregado`. |
| `origen` | string | No | Se guarda en `mensaje` (JSON traza). |
| `atribucion_referente` | string | No | Se guarda en `mensaje` (JSON traza). |

#### Identidad
| Campo | Tipo | Obligatorio | Regla / comportamiento |
|---|---|---|---|
| `email` | string | **SÍ** | No vacío. No valida formato. Si el email ya existe, **crea un registro nuevo** (no sobrescribe). |
| `whatsapp` | string | **SÍ** | Se normaliza con `formatPhoneEcuador`. |
| `tipo_perfil` | string | **SÍ** | `"persona"` \| `"negocio"`. |
| `nombres` | string | Sí (persona) | Forma el nombre público junto con `apellidos`. |
| `apellidos` | string | Sí (persona) | |
| `nombre_negocio` | string | Sí (negocio) | Va en `ORG` y `FN` de la vCard. |
| `contacto_nombre` | string | No | Persona de contacto del negocio. |
| `contacto_apellido` | string | No | |
| `nombre` | string | No | Override directo de `finalNombre`. Si no se envía, se calcula (ver 4.2). |

#### Perfil / contenido
| Campo | Tipo | Obligatorio | Uso en la vCard |
|---|---|---|---|
| `profesion` | string | No | `TITLE` |
| `empresa` | string | No | `ORG` (solo persona) |
| `bio` | string | No | Primero en `NOTE` |
| `direccion` | string | No | `ADR` |
| `productos_servicios` | string | No | Se agrega a `NOTE` |
| `etiquetas` | string | No | `CATEGORIES` + `NOTE` |
| `web` | string | No | `URL` |
| `google_business` | string | No | `URL;type=GOOGLE_BUSINESS` |
| `instagram` | string | No | `X-SOCIALPROFILE` + `URL;type=INSTAGRAM` |
| `facebook` | string | No | `X-SOCIALPROFILE` + `URL;type=FACEBOOK` |
| `linkedin` | string | No | `X-SOCIALPROFILE` + `URL;type=LINKEDIN` |
| `tiktok` | string | No | `X-SOCIALPROFILE` + `URL;type=TIKTOK` |
| `youtube` | string | No | `URL;type=YOUTUBE` |
| `x` | string | No | `URL;type=X` |
| `foto_url` | string | No | `PHOTO` embebida base64 JPEG (se descarga, redimensiona 400px) |
| `slug` | string | No | Si se envía se normaliza; si no, se genera `<nombre>-<4 random>`. Debe ser único. |
| `template_id` | string | No | Default `"classic"`. |

#### Vendedor
| Campo | Tipo | Obligatorio | Regla |
|---|---|---|---|
| `seller_id` | number/string | No | Solo si existe y está activo (`activo = 1 OR activo IS NULL`). |
| `seller_code` | string | No | Se resuelve contra `registraya_vcard_sellers` (`code`/`codigo`, con o sin `#`). |

#### Solo Business / Catálogo (no necesarios para Digital)
`portada_movil`, `portada_desktop`, `catalogo_json`, `menu_digital`, `hero_action`, `hero_button_text`, `hero_external_link`, `hero_section_title`, `hero_slides_json`.

### 4.2 Nombre público (`finalNombre`)
```
1) nombre (si viene y no está vacío)
2) si tipo_perfil === "negocio":
     nombre_negocio  ó  (contacto_nombre + " " + contacto_apellido).trim()
3) si tipo_perfil === "persona":
     (nombres + " " + apellidos).trim()
Si queda vacío → HTTP 400 "No se pudo determinar el nombre público del perfil."
```

### 4.3 Slug
```
- Si viene slug: minúsculas, sin acentos (NFD), caracteres no [a-z0-9] → "-", colapsa "-", recorta extremos.
- Si no viene: cleanName(finalNombre) + "-" + random 4 chars.
- ⚠️ No verifica duplicados: enviar slugs únicos o dejar que se genere solo.
```

### 4.4 Comportamiento de estados
| Situación | `status` resultante |
|---|---|
| `payment_verified: true` | `pagado` (+ `paid_at = NOW()`) |
| `payment_verified` falso/ausente | `pendiente` |
| `send_email: true` + `pagado` + correo OK | `entregado` |
| `send_email: true` + `pagado` + correo falla | queda `pagado` (`email_delivery.success=false`) |
| `send_email` no enviado / false | se queda en `pagado` o `pendiente` según corresponda |

### 4.5 Idempotencia
Antes de insertar busca un registro con `client_transaction_id = order_id OR payment_reference = order_id`.
Si existe devuelve **HTTP 200**:
```json
{
  "success": true,
  "action": "existing",
  "id": "<uuid>",
  "order_id": "WA-2026-000123",
  "slug": "<slug>",
  "status": "<status actual>",
  "plan": "digital",
  "vcf_url": "...",
  "card_url": "...",
  "qr_url": "..."
}
```
> ⚠️ La respuesta de `existing` **no incluye** `edit_code` (solo lo devuelve `created`).

### 4.6 Respuesta exitosa `created` (HTTP 201)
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
  "seller_id": 5,
  "order_breakdown": {
    "planId": "digital",
    "planName": "Contacto Digital",
    "planVersion": "2026-12-v1",
    "baseAmount": 35,
    "taxRate": 0.15,
    "taxAmount": 5.25,
    "subtotalWithTax": 40.25,
    "gatewayFeeRate": 0,
    "gatewayFeeAmount": 0,
    "totalAmount": 40.25,
    "currency": "USD",
    "amountWithoutTaxInCents": 3500,
    "taxInCents": 525,
    "gatewayFeeInCents": 0,
    "amountInCents": 4025
  },
  "vcf_url": "https://www.activaqr.com/api/vcard/<slug>",
  "card_url": "https://www.activaqr.com/card/<slug>",
  "qr_url": "https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=<vcf_url codificado>",
  "email_delivery": { "attempted": true, "success": true }
}
```
Notas:
- `qr_url` = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=<encodeURIComponent(vcf_url)>`
- `email_delivery` = `{ attempted: false, success: false }` si `send_email` no fue true.
- Si `send_email` falla: `email_delivery: { attempted: true, success: false, error: "..." }`.

### 4.7 Errores
| HTTP | Caso | Body |
|---|---|---|
| 401 | `x-admin-key` inválida/ausente | `{ error }` |
| 400 | falta `order_id` | `{ error: 'El campo "order_id" es requerido...' }` |
| 400 | `confirmado !== true` | `{ error: 'La ficha debe tener "confirmado: true"...' }` |
| 400 | plan inválido | `{ error: 'Plan inválido ...' }` |
| 400 | falta `email` / `whatsapp` / `tipo_perfil` inválido | `{ error }` |
| 400 | no se determina nombre | `{ error: 'No se pudo determinar el nombre público del perfil.' }` |
| 409 | monto no coincide | `{ error, code: "amount_mismatch", expected_server_cents, received_cents, order_breakdown }` |
| 500 | error interno/BD | `{ error }` |

---

## 5. Endpoints auxiliares (todos los puentes)

### 5.1 `GET /api/vcard/validate-seller?code=007` (público)
Valida asesor activo. Un solo parámetro: `code` o `id`.
- **OK:** `{ success: true, id, nombre, codigo }`
- **No existe/inactivo:** `{ success: false, error: 'Vendedor no encontrado o inactivo' }` (HTTP 200)
- Sin parámetro: 400.

### 5.2 `POST /api/upload` (público)
`multipart/form-data`:
- `file` (imagen) — obligatorio
- `slug` (string, ej: `juan-perez-ab12` o `general`)
Procesa con Sharp (máx 1200×1200, WebP q80; si falla sube original) y sube a BunnyCDN: `uploads/<slug>/<uuid>.webp`.
- **OK:** `{ url: "https://...b-cdn.net/uploads/<slug>/<uuid>.webp" }`
- Error: 400/500 `{ error }`.

### 5.3 `POST /api/generate-tags` (público)
Body JSON:
```json
{ "company": "Servicios JC", "profession": "Electricista", "bio": "...", "products": "...", "plan": "digital" }
```
- `tagCount = 30` para `plan` `"pro"`/`"digital"`; 20 para otros.
- Requiere que el texto combinado tenga ≥3 chars (si no → 400).
- Cascada: **Groq** (`GROQ_API_KEY`, `GROQ_API_KEY_1`...) → **DeepSeek** → **OpenAI** → **fallback local**.
- **OK:** `{ tags: "tag1, tag2, ..." }`
- Error controlado: 400 `{ error }`; catch final devuelve tags genéricas.

### 5.4 `POST /api/orders/prepare` (público)
Body JSON:
```json
{ "plan": "digital", "email": "juan@correo.com", "seller_code": "007", "payment_method": "transfer" }
```
- Resuelve plan (400 si inválido), vendedor por `seller_id`/`seller_code`, comisión (A03 15% o % del vendedor), genera `paymentReference` y `clientTransactionId`.
- Si viene `email` y existe registro `pendiente`, actualiza su snapshot de pedido (plan, montos, método, referencia, vendedor).
- **OK:**
```json
{
  "success": true,
  "order": {
    "planId": "digital",
    "planName": "Contacto Digital",
    "planVersion": "2026-12-v1",
    "baseAmount": 35,
    "taxRate": 0.15,
    "taxAmount": 5.25,
    "subtotalWithTax": 40.25,
    "gatewayFeeRate": 0,
    "gatewayFeeAmount": 0,
    "totalAmount": 40.25,
    "currency": "USD",
    "amountWithoutTaxInCents": 3500,
    "taxInCents": 525,
    "gatewayFeeInCents": 0,
    "amountInCents": 4025,
    "paymentReference": "AQR-DIGITAL-XXXXXX",
    "clientTransactionId": "aqr_...",
    "sellerId": 5,
    "sellerCode": "007",
    "sellerModality": "asesor",
    "commissionPreview": { "rate": 30, "amount": 10.5, "rule": "asesor_30pct_base" }
  }
}
```

### 5.5 `GET /api/orders/status` (público)
Query: `?clientTransactionId=...` **o** `?reference=...` **o** `?email=...` (requiere al menos uno; si no → 400).
- **OK:** `{ found: true, order: { id, nombre, email, planId, planName, planVersion, baseAmount, taxAmount, totalAmount, currency, status, paidAt, refundedAt, paymentMethod, paymentReference, clientTransactionId, payphoneTransactionId, createdAt } }`
- **No existe:** `{ found: false }`

### 5.6 `GET /api/external/vcard?slug=<slug>` (header `x-api-key: EXTERNAL_API_KEY`)
Solo contactos con `status IN ('pagado','entregado')`. Rate limit 30/min por IP.
- **OK:**
```json
{
  "success": true,
  "client": { "nombre", "email", "whatsapp", "profesion", "empresa", "bio", "foto_url", "plan", "slug", "tipo_perfil", "template_id" },
  "vcf_url": "https://.../api/vcard/<slug>",
  "card_url": "https://activaqr.com/card/<slug>",
  "mensaje": "¡Hola {nombre}! Te comparto el contacto digital de ..."
}
```
- Errores: 401 Unauthorized, 404 no encontrado/no activo, 429 rate limit, 500.

### 5.7 `GET /api/external/registros` (header `x-api-key: EXTERNAL_API_KEY`)
Solo lectura. Filtros: `page` (≥1), `limit` (1–200, default 50), `search`, `plan`, `status` (`pagado`|`entregado`), `slug`. Rate limit 20/min.
- **OK:** `{ success: true, data: [...], pagination: { page, limit, total, total_pages, has_next, has_prev }, filters_applied }`.

### 5.8 `GET /api/vcard/[slug]` (público — genera el archivo .vcf)
Busca por `slug = ? OR id = ?`. Si `status === 'cancelado'` redirige a `/card/activaqr-9ag4`. Sirve el vCard con `Content-Type: text/vcard; charset=UTF-8` y `Content-Disposition: attachment; filename="<slug>.vcf"`. Registra descarga en `vcard_downloads_log` (anti-spam 10 s por IP+slug).

### 5.9 `GET /card/[slug]` (público)
Página pública del contacto digital. Redirige si `cancelado`. Incluye JSON-LD SEO.

### 5.10 `POST /api/paypal/verify` (público)
Body: `{ orderId, email }`. Verifica server-to-server contra PayPal (`COMPLETED`), compara monto (±0.05) y moneda contra el registro (`total_amount`, `currency`), marca `pagado`, envía correo con `sendVcardToClientNow` y responde:
```json
{ "success": true, "status": "entregado", "delivered": true, "deliveryError": null }
```
Errores: 400 faltan datos, 402 monto/moneda/estado, 404 registro no encontrado, 502 PayPal, 500. Idempotente si ya fue enviado.

### 5.11 `POST /api/send-vcard` (header `x-admin-key`)
Body: `{ email, nombre, vcardUrl, qrUrl, plan, slug, edit_code, backupData? }`. Envía correo con vCard + QR + código de edición (rate limit 10/min). Requiere `ADMIN_API_KEY`.

### 5.12 `POST /api/vcard/register` (público — flujo web `/mi-qr`)
Crea/actualiza registro con la lógica del formulario. Reglas:
- Requiere `email` y `nombre` (o componentes para armarlo).
- Si el email existe → **403** salvo `edit_code` válido, o `pre_register: true` + `status: "pendiente"` (y el existente `pendiente`/`cancelado`).
- Seguridad: `status: "pagado"` se degrada a `pendiente` salvo `payment_method` `"solidario"` o `"seller_direct"`.
- Calcula precio internamente (no confía en el cliente).
- Resuelve `seller_code` y atribución por *footprint* (visitas previas en 90 días).
- Body completo del formulario: `tipo_perfil, nombres, apellidos, nombre_negocio, contacto_nombre, contacto_apellido, nombre, email, whatsapp, profesion, empresa, bio, direccion, productos_servicios, etiquetas, web, google_business, instagram, linkedin, facebook, tiktok, youtube, x, menu_digital, plan:"digital", status, payment_method, template_id:"classic", foto_url, comprobante_url, slug, seller_id, seller_code, from_seller_panel:true, pre_register, datos_factura:{ruc_cedula, razon_social, direccion, correo, telefono}`.

### 5.13 `POST /api/webhook/chatbot-register` (LEGACY — header `x-admin-key`)
Versión vieja y simple. Body: `email*`, `whatsapp*`, `tipo_perfil*`, `nombres`, `apellidos`, `nombre_negocio`, `contacto_*`, `profesion`, `empresa`, `bio`, `direccion`, redes, `google_business`, `foto_url`, `productos_servicios`, `etiquetas`, `slug`, `template_id`.
- Guarda **`plan = "contacto"`** (⚠️ no `"digital"`), status `pagado` por defecto salvo `"pendiente"`.
- Actualiza si el email existe; no envía correo ni QR.
- **No usar para el flujo $35; usar `bot-create`.**

### 5.14 `POST /api/bridge/register-lead` (❌ NO CONFIGURADO)
HMAC SHA-256 con `EXTERNAL_API_SECRET` hacia `ACTIVAQR2_URL` (default `http://localhost:3001/api/external/register-lead`). Variables ausentes en `.env`. Es para leads de ActivaQR2 (`PLAN_MAP`), no genera vCards.

---

## 6. Qué pasa después de crear

### 6.1 Archivo vCard (`GET /api/vcard/[slug]`)
Genera vCard 3.0 con esta correspondencia exacta:

| Campo BD / payload | Línea vCard |
|---|---|
| persona: `nombres` + `apellidos` / negocio: `nombre_negocio` (si hay contacto: `nombre_negocio - contacto_nombre contacto_apellido`) | `FN` y `N` |
| `profesion` | `TITLE` |
| persona: `empresa` / negocio: `nombre_negocio` | `ORG` |
| `whatsapp` (solo dígitos, con `+`) | `TEL;TYPE=CELL:+...` |
| `email` | `EMAIL;TYPE=WORK,INTERNET` |
| `direccion` | `ADR;TYPE=WORK;LABEL="..."` |
| `web` | `URL` |
| `bio` + `productos_servicios` + `etiquetas` + `— Realizado por www.activaqr.com` | `NOTE` |
| `google_business` | `URL;type=GOOGLE_BUSINESS` |
| `etiquetas` | `CATEGORIES` |
| `instagram`, `facebook`, `linkedin`, `tiktok` | `X-SOCIALPROFILE` + `URL;type=*` |
| `youtube`, `x` | `URL;type=YOUTUBE` / `URL;type=X` |
| `whatsapp` | `URL;type=WHATSAPP` + `X-SOCIALPROFILE;TYPE=whatsapp` (`https://wa.me/<digits>`) |
| `foto_url` | `PHOTO;ENCODING=b;TYPE=JPEG:<base64 400px>` (Sharp; si falla, intenta original) |

- `cancelado` → redirige a `/card/activaqr-9ag4`; cualquier otro estado sirve el vCard.
- `json_override` permite reemplazos VIP de texto (no usar).

### 6.2 Tarjeta pública y QR
- `card_url`: `https://www.activaqr.com/card/<slug>`
- `vcf_url`: `https://www.activaqr.com/api/vcard/<slug>`
- `qr_url`: `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=<encodeURIComponent(vcf_url)>`

### 6.3 Correo automático (`send_email: true`)
- Solo si `status = pagado`.
- `lib/vcard-delivery.ts` → `POST /api/send-vcard` con `x-admin-key` interna (`ADMIN_API_KEY`), adjunta QR (`qr-code.png`) y QR de WhatsApp, cuerpo con enlace vCard, QR y `edit_code`.
- Si el envío es OK: `auto_email_sent = 1`, `status = 'entregado'`.
- Si falla: `email_delivery.success = false`, el registro queda `pagado`.

### 6.4 Estados posibles del registro
`pendiente` → `pagado` → `entregado` (y `cancelado` si se anula). La edición del cliente usa `edit_code` (`edit_uses_remaining = 2`).

---

## 7. Datos que debe pedir el chatbot

### Obligatorios mínimos
1. Tipo de perfil (`persona` / `negocio`)
2. Nombres + apellidos (persona) o nombre del negocio (negocio)
3. WhatsApp
4. Correo electrónico

### Opcionales recomendados
5. Foto o logo → subir antes con `/api/upload`
6. Profesión / oficio
7. Empresa (persona)
8. Bio / descripción
9. Productos / servicios
10. Dirección / ciudad
11. Redes sociales
12. Web / Google Business
13. Etiquetas SEO (generar con `/api/generate-tags`)

### Reglas de formato
- **WhatsApp** (`formatPhoneEcuador`):
  - `0987654321` (10 dígitos, empieza en 0) → `+593 987654321`
  - `593987654321` (12 dígitos, empieza 593) → `+593 987654321`
  - `+593 987654321` → `+593 987654321`
  - Cualquier otro formato se devuelve tal cual.
- **URLs**: siempre `https://`. Si solo dan usuario:
  - Instagram → `https://instagram.com/<usuario>`
  - Facebook → `https://facebook.com/<usuario>`
  - TikTok → `https://tiktok.com/@<usuario>`
  - LinkedIn → `https://linkedin.com/in/<usuario>`
  - YouTube → `https://youtube.com/@<usuario>`
  - X → `https://x.com/<usuario>`
- **Etiquetas**: separadas por coma, texto plano.
- **`foto_url`**: URL pública (BunnyCDN) accesible para descarga.

---

## 8. Ejemplos de payload

### Persona
```json
{
  "order_id": "WA-2026-000123",
  "confirmado": true,
  "payment_verified": true,
  "payment_method": "transfer",
  "expected_amount_cents": 4025,
  "send_email": true,
  "plan": "digital",
  "tipo_perfil": "persona",
  "nombres": "Juan Carlos",
  "apellidos": "Pérez Morales",
  "email": "juan@correo.com",
  "whatsapp": "0987654321",
  "profesion": "Electricista",
  "empresa": "Servicios JC",
  "bio": "10 años de experiencia en reparaciones eléctricas residenciales y comerciales.",
  "direccion": "Quito, Ecuador",
  "productos_servicios": "Instalaciones eléctricas, revisión de tableros, mantenimiento preventivo",
  "etiquetas": "electricidad, instalaciones electricas, tableros, Quito",
  "web": "https://serviciosjc.com",
  "google_business": "https://maps.google.com/...",
  "instagram": "https://instagram.com/serviciosjc",
  "facebook": "https://facebook.com/serviciosjc",
  "foto_url": "https://activaqr-archivos.b-cdn.net/uploads/juan-perez-ab12/uuid.webp",
  "seller_code": "007",
  "template_id": "classic",
  "origen": "whatsapp_bot"
}
```

### Negocio (PayPhone)
```json
{
  "order_id": "WA-2026-000124",
  "confirmado": true,
  "payment_verified": true,
  "payment_method": "payphone",
  "expected_amount_cents": 4250,
  "send_email": true,
  "plan": "digital",
  "tipo_perfil": "negocio",
  "nombre_negocio": "Ferretería El Maestro",
  "contacto_nombre": "María",
  "contacto_apellido": "García",
  "email": "ventas@elmaestro.ec",
  "whatsapp": "0991234567",
  "profesion": "Ferretería",
  "bio": "Ferretería con 15 años de servicio en Loja.",
  "direccion": "Loja, Ecuador",
  "productos_servicios": "Herramientas, materiales de construcción, pinturas",
  "etiquetas": "ferreteria, herramientas, construccion, Loja",
  "instagram": "https://instagram.com/ferreteriaelmaestro",
  "foto_url": "https://activaqr-archivos.b-cdn.net/uploads/ferreteria-el-maestro/uuid.webp",
  "origen": "whatsapp_bot"
}
```

### cURL
```bash
curl -X POST "https://www.activaqr.com/api/orders/bot-create" \
  -H "Content-Type: application/json" \
  -H "x-admin-key: $ADMIN_API_KEY" \
  -d @contacto.json
```

---

## 9. Pagos: PayPal, PayPhone y transferencia

> **Flujo que quiere el equipo de ALL:**
> 1. El chatbot conversa y extrae todos los datos del Contacto Digital.
> 2. Al terminar, ofrece **3 opciones de pago**: PayPal, PayPhone y Transferencia (en WhatsApp serán 3 opciones/botones de menú; cada una deriva en un **link de pago** o en datos bancarios, porque los widgets de PayPal/PayPhone son JS y no se pueden incrustar en el chat).
> 3. Cliente paga.
> 4. El sistema recibe el aviso de pago y envía los datos del cliente a ActivaQR (`bot-create` o verificación).
> 5. ActivaQR genera el vCard + QR y los devuelve al bot; el bot se los entrega al cliente.

### 9.1 Estado real del código (importante antes de diseñar)

- ✅ **`bot-create` NO crea links ni órdenes de pago.** Solo registra el contacto y guarda montos/estado.
- ✅ **`/api/paypal/verify`** y **`/api/payphone/verify`** existen, pero **requieren que el registro ya exista en BD** (para comparar monto/moneda contra `total_amount`/`currency` y luego marcarlo `pagado` + enviar correo).
- ✅ En la web, los botones de PayPal y PayPhone se renderizan **en el navegador**:
  - PayPal: `PayPalButtons` (SDK JS) con `NEXT_PUBLIC_PAYPAL_CLIENT_ID` → `createOrder` con monto `totalAmount` (40.25 USD) y `custom_id = email`.
  - PayPhone: widget `PPaymentButtonBox` con `NEXT_PUBLIC_PAYPHONE_TOKEN` + `NEXT_PUBLIC_PAYPHONE_STORE_ID`.
- ❌ **No existe** endpoint backend para "crear orden/link de PayPal".
- ❌ **No existe** endpoint ni página pública para "generar link/botón de PayPhone" (solo el widget JS en `/registro`).
- ⚠️ **Orden recomendado con lo que ya existe:** crear el registro **primero en `pendiente`** (con `bot-create` y `payment_verified: false`) → cobrar → llamar al `verify` correspondiente → ActivaQR marca `pagado`/`entregado` y envía el correo → el bot entrega `vcf_url` + `qr_url` + `card_url` + `edit_code`.
  - Alternativa "pagar primero y crear después": posible **solo si ALL verifica el pago por su cuenta** (PayPal API / PayPhone API con credenciales de ActivaQR) y luego llama `bot-create` con `payment_verified: true`. Requiere decisión de César sobre credenciales; no es lo recomendado por seguridad.

### 9.2 Flujo recomendado completo (con lo que existe hoy)

```
1. Chatbot recolecta datos.
2. (Opcional) validar_asesor / subir_foto / generar_etiquetas.
3. bot-create con payment_verified:false, payment_method:<metodo>, expected_amount_cents:<4025|4250>
   → HTTP 201, status "pendiente"
   → guardar: id, order_id, slug, edit_code, vcf_url, card_url, qr_url
4. Mostrar las 3 opciones de pago:
   A) PayPal  → link/orden PayPal por USD 40.25
   B) PayPhone → link/página PayPhone por USD 42.50
   C) Transferencia → datos bancarios USD 40.25 + subir comprobante
5. Cuando el cliente paga:
   A) PayPal  → POST /api/paypal/verify { orderId, email }
   B) PayPhone → POST /api/payphone/verify { id, clientTransactionId, email }
   C) Transferencia → admin confirma: PATCH /api/admin/registros { id, status:"pagado" }
   → El registro pasa a "pagado" (y a "entregado" si el correo se envía OK).
6. Bot entrega: card_url, vcf_url, qr_url, edit_code.
7. (Opcional) Conciliar con GET /api/orders/status?clientTransactionId=<order_id>
```

### 9.3 PayPal

| Aspecto | Detalle real del código |
|---|---|
| Monto | **USD 40.25 → 4025 centavos** (transferencia y PayPal usan el mismo total sin comisión extra). En `bot-create` usar `payment_method: "paypal"` (o `"transfer"`) y `expected_amount_cents: 4025`. |
| Crear la orden | ❌ No hay endpoint. En la web se crea en el navegador con PayPal JS SDK (`NEXT_PUBLIC_PAYPAL_CLIENT_ID`, `intent: "capture"`, moneda USD, `custom_id: email`). |
| Verificar | ✅ `POST /api/paypal/verify` (público) body `{ orderId, email }`. |
| Qué hace verify | 1) Token OAuth con `NEXT_PUBLIC_PAYPAL_CLIENT_ID` + `PAYPAL_SECRET` (servidor). 2) Consulta `https://api-m.paypal.com/v2/checkout/orders/{orderId}` y exige `COMPLETED`. 3) Busca el registro: `WHERE email = ? ORDER BY created_at DESC LIMIT 1`. 4) Compara monto (±0.05) y moneda contra `total_amount`/`currency`. 5) Marca `pagado`, envía correo con vCard+QR+edit_code (`sendVcardToClientNow`) y responde `{ success, status: "entregado"|"pagado", delivered, deliveryError }`. Idempotente si ya fue enviado. |
| Webhook | Existe `POST /api/webhook/paypal` (eventos `PAYMENT.CAPTURE.COMPLETED` / `PAYMENT.SALE.COMPLETED`): lee email de `resource.custom_id`, marca `pagado` a ese email, notifica CRM/WhatsApp y envía el correo. ⚠️ **No valida la firma del webhook** (aunque `PAYPAL_WEBHOOK_ID` está en `.env` sin uso) → **no usarlo como fuente de verdad hasta endurecerlo**. |
| Link para el chat | Opciones: (a) **recomendado:** nuevo endpoint backend `POST /api/paypal/create-order` (admin key) que cree la orden PayPal por 40.25 USD con `custom_id = order_id` y devuelva `orderId` + `approveUrl` para enviar al cliente; (b) página/JS del lado de ALL con el client ID público de PayPal y `custom_id = email`; (c) link de pago fijo de PayPal aprobado por César (menos trazable). |
| Errores típicos | 400 faltan `orderId`/`email`; 402 pago no completado o monto/moneda no coincide; 404 registro no encontrado para ese email; 502 fallo PayPal; 500 interno. |

> ⚠️ **Ojo con el flujo "pagar primero y crear después":** si aún no existe registro, `/api/paypal/verify` responde **404** (`Registro no encontrado para el correo indicado`). O se crea el registro pendiente antes (recomendado), o ALL verifica directamente con PayPal y luego crea con `payment_verified: true`, o se agrega un endpoint nuevo que verifique por `order_id` y cree el registro.

### 9.4 PayPhone

| Aspecto | Detalle real del código |
|---|---|
| Monto | **USD 42.50 → 4250 centavos**: base 3500 + IVA 525 + comisión tarjeta 5.6% 225 (en `bot-create` usar `payment_method: "payphone"` y `expected_amount_cents: 4250`; el `total_amount` guardado será 42.50). |
| Widget oficial | `PPaymentButtonBox` (`https://cdn.payphonetodoesposible.com/box/v1.1/payphone-payment-box.js`) con `NEXT_PUBLIC_PAYPHONE_TOKEN` y `NEXT_PUBLIC_PAYPHONE_STORE_ID`. Se renderiza en el navegador, **no en WhatsApp/chat**. |
| Parámetros del widget (como en `/registro`) | `amount: 4250`, `amountWithoutTax: 0`, `amountWithTax: 3500`, `tax: 525`, `service: 225`, `tip: 0`, `currency: "USD"`, `clientTransactionId: <order_id o el de orders/prepare>`, `storeId`, `reference: "Pago Plan Contacto Digital - <nombre>"`, `lang: "es"`, `responseUrl`/`cancellationUrl` (por defecto `https://activaqr.com/registro`). `onComplete` llama a `/api/payphone/verify`. |
| Verificar | ✅ `POST /api/payphone/verify` (público) body `{ id, clientTransactionId, email }`. |
| Qué hace verify | 1) Busca registro por `client_transaction_id`; si no, por `email` (último). 2) Confirma en `https://pay.payphonetodoesposible.com/api/button/V2/Confirm` con `PAYPHONE_TOKEN` (Bearer). 3) Exige `Approved`; valida moneda y monto contra `total_amount` (±5 cents). 4) Idempotente si ya fue pagado con ese `id`. 5) Guarda `status='pagado'`, `paid_at`, `payphone_transaction_id`, snapshot de comisión; notifica compra (correo interno + WhatsApp) y envía al cliente el correo con vCard+QR+edit_code. |
| Flujo web actual | `/registro`: pre-registro pendiente en `/api/vcard/register` (`pre_register: true`, `status: "pendiente"`) → `POST /api/orders/prepare` (devuelve `clientTransactionId` + `amountInCents: 4250`) → widget PayPhone → `onComplete`/`responseUrl` → `/api/payphone/verify`. |
| ❌ Lo que falta para el chatbot | Un **link o página hospedada de pago PayPhone**. Opciones: (a) **recomendado:** página en ActivaQR tipo `/pagar/<order_id>` que cargue el widget PayPhone con el monto y `clientTransactionId = <order_id>`; el bot solo envía ese enlace; (b) endpoint `POST /api/payphone/create-link` usando la API de PayPhone (si la cuenta lo permite); (c) reutilizar `/registro` (el cliente tendría que llenar el formulario web otra vez; no ideal). |
| ⚠️ Ojo con `orders/prepare` | Si después de `bot-create` se llama `/api/orders/prepare`, este **sobrescribe `client_transaction_id`** con un nuevo `aqr_...` (el `payment_reference` se conserva si ya existía). Entonces el `clientTransactionId` del widget/verify debe ser el nuevo valor que devolvió prepare, o no llamar prepare y usar directo el `order_id` de `bot-create`. |

### 9.5 Transferencia

| Aspecto | Detalle real del código |
|---|---|
| Monto | **USD 40.25 → 4025 centavos** (`payment_method: "transfer"`, `expected_amount_cents: 4025`). |
| Pasarela | No hay pasarela; es **manual**. |
| Datos bancarios mostrados hoy en `/mi-qr` | Banco de Loja · Titular: Cristhopher Abel Reyes Pardo · Cédula: 1105106866 · Cuenta de ahorros: 2901861882 · Correo: cristhopheryeah113@gmail.com. ⚠️ Confirmar con César que sean los oficiales para el bot (ideal moverlos a config/endpoint y no hardcodearlos). |
| Flujo | 1) `bot-create` pendiente (`payment_verified:false`, `payment_method:"transfer"`). 2) El bot envía los datos bancarios + total $40.25 y pide el comprobante. 3) El bot recibe la imagen/PDF → la sube con `POST /api/upload` → notifica al admin (p. ej. `POST /api/notify-whatsapp` con `receiptUrl`, o el admin revisa el panel). 4) Confirmación manual del admin. |
| Confirmación manual | `PATCH /api/admin/registros` con header `x-admin-key` y body `{ id: "<id del registro>", status: "pagado" }` → pone `paid_at` y llama automáticamente a `sendVcardToClientNow` (envía el correo y pasa a `entregado`). También se puede setear `comprobante_url` por el admin. |
| Cómo se entera ALL | `GET /api/orders/status?clientTransactionId=<order_id>` (público) hasta ver `status: "pagado"` o `"entregado"`, o `GET /api/external/vcard?slug=<slug>` (x-api-key, solo pagado/entregado). También el admin puede avisar manualmente. |
| Nota | `bot-create` **no acepta** `comprobante_url`; si se quiere guardar el comprobante, hacerlo vía admin PATCH o `/api/vcard/register` (este último tiene reglas por email). |

### 9.6 Qué falta decidir / construir para el pago desde el chatbot

| # | Tema | Estado / decisión |
|---|---|---|
| 1 | ¿Crear el registro **antes** de pagar (pendiente) o **después** (verificado por ALL)? | ✅ Recomendado: antes (`bot-create` pendiente → verify). Alternativa requiere credenciales PayPal/PayPhone para ALL → decisión César. |
| 2 | Endpoint/servicio para **crear orden PayPal** y obtener `approveUrl` | ❌ No existe. Crear `POST /api/paypal/create-order` (admin key) o usar JS SDK con client ID público. Decisión + implementación. |
| 3 | **Link/página PayPhone** para el chat | ❌ No existe. Crear `/pagar/<order_id>` hospedado en ActivaQR o endpoint create-link. Decisión + implementación. |
| 4 | **Datos bancarios oficiales** para transferencia y cómo recibir comprobante | ⚠️ Confirmar con César; definir si ALL sube el comprobante y notifica o si el admin lo pide aparte. |
| 5 | **Confirmación de transferencia** | Manual (admin PATCH). Definir quién del equipo confirma y si avisa a ALL por webhook/WhatsApp o ALL hace polling a `orders/status`. |
| 6 | **Correo al cliente** | Al verificar PayPal/PayPhone, ActivaQR **siempre envía correo** con vCard+QR+edit_code (y marca `entregado`). Si ALL también entrega links, es redundante pero funciona; si se crea directo `bot-create` con `payment_verified:true` y `send_email:false`, no se envía correo. Definir si se mantiene. |
| 7 | **Webhook PayPal** | ⚠️ Inseguro hoy (sin verificación de firma). No usar como confirmación; usar `/api/paypal/verify` desde el retorno/backend de ALL, o endurecer el webhook. |
| 8 | **`/api/paypal/verify` busca por email** (último registro) | Si un email tiene varios registros, puede verificar el equivocado. Mejora recomendada: aceptar `order_id`/`slug` y buscar por `client_transaction_id`. |
| 9 | **Seguridad de endpoints verify públicos** | Cualquiera con un `orderId`/`id` válido y email puede llamarlos; son idempotentes y verifican contra la pasarela, pero conviene rate limit / wrapper admin. |
| 10 | **Botones en WhatsApp** | WhatsApp permite botones de respuesta rápida, pero el pago requiere **enviar un link** (PayPal/PayPhone) o datos bancarios; el chatbot debe explicar eso al cliente. |

### 9.7 Implementación agregada (29-dic-2026): módulo de pagos en ActivaQR

Se implementó el módulo de pagos **sin crear registros pendientes** en `registraya_vcard_registros`. Usa una tabla propia `registraya_payment_orders` (se crea sola con `CREATE TABLE IF NOT EXISTS` en el primer uso). Las cuentas de PayPal/PayPhone quedan en ActivaQR; ALL solo necesita `x-admin-key`.

**Flujo:**
```
1. POST /api/payments/{paypal|payphone|transfer}/create   (x-admin-key, body { order_id, email?, whatsapp?, name? })
   → PayPal:   { paypal_order_id, approve_url }         (monto 4025)
   → PayPhone: { payment_url: https://www.activaqr.com/pagar/payphone/<token> } (monto 4250)
   → Transfer: { bank_details, status: "pending" }      (monto 4025)
2. Cliente paga:
   → PayPal: abre approve_url; PayPal vuelve a /pagar/paypal/<token> (auto-captura/verifica)
             o ALL llama POST /api/payments/paypal/capture { order_id } (x-admin-key)
   → PayPhone: abre payment_url; la página hospedada renderiza la Cajita y al completar
               llama POST /api/payments/payphone/confirm (confirmación <5 min en servidor)
   → Transfer: ALL sube comprobante con /api/upload; admin confirma con
               POST /api/admin/payments/confirm { order_id, action: "confirm"|"reject", note?, receipt_url? }
3. ALL consulta: GET /api/payments/status?order_id=<id>[&provider=paypal|payphone|transfer] (x-admin-key)
   → { verified: true, payments: [...] }
4. Solo si verified=true:
   POST /api/orders/bot-create { ..., payment_verified: true, payment_method, expected_amount_cents, send_email: true }
   → ActivaQR valida en BD que exista pago verificado para ese order_id + método + monto
     (si existe fila de pago y no está verificada → HTTP 402 code "payment_not_verified")
   → responde vcf_url, card_url, qr_url, qr_whatsapp_url, edit_url, edit_code (created)
```

**Endpoints nuevos:**

| Endpoint | Método | Auth | Descripción |
|---|---|---|---|
| `/api/payments/paypal/create` | POST | `x-admin-key` | Crea orden PayPal Orders v2 por USD 40.25 (`intent: CAPTURE`, `custom_id=order_id`) y devuelve `paypal_order_id` + `approve_url`. Idempotente por `order_id`. |
| `/api/payments/paypal/capture` | POST | `x-admin-key` | Body `{ order_id }` o `{ paypal_order_id }`. Captura (si está aprobada) y verifica COMPLETED/monto/moneda; marca `verified`. |
| `/api/payments/paypal/confirm` | POST | token público | Body `{ token }`; usado por `/pagar/paypal/[token]` al volver de PayPal. |
| `/api/payments/paypal/cancel` | POST | token público | Body `{ token }`; marca `cancelled` si aún no está verificado. |
| `/api/payments/payphone/create` | POST | `x-admin-key` | Crea intención PayPhone (USD 42.50) y devuelve `payment_url` de `/pagar/payphone/<token>`. |
| `/api/payments/payphone/confirm` | POST | token público **o** `x-admin-key` | `{ token, id, clientTransactionId }` (público) o `{ order_id, id, clientTransactionId }` (admin). Ejecuta `Confirm` de PayPhone, valida Approved/moneda/monto (±5c) y marca `verified`. |
| `/api/payments/transfer/create` | POST | `x-admin-key` | Crea intención transferencia `pending` (USD 40.25) y devuelve `bank_details` (configurables con `BANK_NAME`, `BANK_ACCOUNT_TYPE`, `BANK_ACCOUNT`, `BANK_HOLDER`, `BANK_ID`, `BANK_EMAIL`). Acepta `receipt_url`. |
| `/api/admin/payments/confirm` | POST | `x-admin-key` | Confirma/rechaza manualmente la transferencia (`action: "confirm"` → `verified`). Auditado en `raw_payload`. |
| `/api/payments/status` | GET | `x-admin-key` | `?order_id=...&provider=...` → `{ verified, payments: [...] }` (sin `raw_payload` ni `public_token`). |

**Páginas hospedadas nuevas:** `/pagar/payphone/[token]` (Cajita PayPhone; usa `PAYPHONE_RESPONSE_URL=/registro` como responseUrl; confirma en `onComplete` y `/registro` reenvía/confirma los retornos del chatbot redirigiendo a la página hospedada), `/pagar/paypal/[token]` (muestra resumen + módulo PayPal embebido `PayPalButtons` con `fundingSource="card"` y el `paypal_order_id`, igual que `/registro`; al aprobar o volver de PayPal auto-captura/verifica, o muestra cancelado con `?cancel=1`; fallback a botón `approve_url`) y `/pagar/transferencia/[token]` (datos bancarios, monto exacto y botón de WhatsApp para enviar comprobante).

**Cambios en `bot-create`:**
- `payment_verified: true` ahora valida contra `registraya_payment_orders` si existe una fila para ese `order_id`: exige `status = verified`, mismo proveedor/método y `amount_cents` = total oficial; si no → **HTTP 402** `{ code: "payment_not_verified" }`. Si no hay fila para el `order_id`, mantiene compatibilidad (modo confianza admin key).
- La respuesta `created` agrega `qr_whatsapp_url` (QR `wa.me/593963425323?text=Contacto:<slug>`, 500×500) y `edit_url` (`https://www.activaqr.com/#editar`).
- La respuesta `existing` (idempotente) ahora incluye `edit_code`, `qr_whatsapp_url` y `edit_url`.
- Al crear con pago verificado, se enlaza `vcard_registro_id` en la fila de pago.

**Estados de `registraya_payment_orders`:** `created` (paypal/payphone esperando pago) → `verified`; transferencia: `pending` → `verified`/`failed`; también `cancelled` (PayPal).

**Atajo para el chatbot (agregado 29-dic-2026):**
- `POST /api/payments/chat/create` (x-admin-key) body `{ order_id, method: "paypal"|"payphone"|"transfer", email?, whatsapp?, name? }` → devuelve siempre `{ payment_url, message, amount_cents, amount_usd, status, ... }`. `message` es el texto listo para enviar al cliente por WhatsApp (link de PayPal/PayPhone o datos+link de transferencia).
- Transferencia ahora devuelve `payment_url = https://activaqr.com/pagar/transferencia/<token>` (página hospedada con datos bancarios, botón de copiar y botón de WhatsApp para enviar el comprobante).
- Guía ultra simple para ALL: `docs/PAGOS-CHAT-SIMPLE.md` (3 llamadas, código copy-paste, n8n, errores comunes).

---

## 10. Conectar las tools al backend

| Tool del modelo | Llamada HTTP real | Auth | Mapeo de argumentos |
|---|---|---|---|
| `crear_contacto_digital` | `POST {BASE}/api/orders/bot-create` | `x-admin-key: ADMIN_API_KEY` | Reenviar argumentos tal cual + inyectar `plan:"digital"`, `confirmado:true` si faltan |
| `validar_asesor` | `GET {BASE}/api/vcard/validate-seller?code=<code>` | — | `code` → query |
| `subir_foto` | `POST {BASE}/api/upload` | — | multipart `file`, `slug` |
| `generar_etiquetas` | `POST {BASE}/api/generate-tags` | — | body `{ company, profession, bio, products, plan:"digital" }` |
| `preparar_pedido` | `POST {BASE}/api/orders/prepare` | — | body `{ plan:"digital", email, seller_code, payment_method }` |

`BASE` = `https://www.activaqr.com` (o entorno local).

### Ejecutor de tool (pseudocódigo Node/TS)
```ts
async function ejecutarTool(name: string, args: any) {
  const BASE = process.env.ACTIVAQR_BASE_URL || "https://www.activaqr.com";

  if (name === "crear_contacto_digital") {
    const res = await fetch(`${BASE}/api/orders/bot-create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-key": process.env.ADMIN_API_KEY!,   // solo en backend
      },
      body: JSON.stringify({ plan: "digital", confirmado: true, ...args }),
    });
    return { status: res.status, body: await res.json() };
  }

  if (name === "validar_asesor") {
    const res = await fetch(`${BASE}/api/vcard/validate-seller?code=${encodeURIComponent(args.code)}`);
    return res.json();
  }

  if (name === "generar_etiquetas") {
    const res = await fetch(`${BASE}/api/generate-tags`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...args, plan: "digital" }),
    });
    return res.json();
  }

  if (name === "preparar_pedido") {
    const res = await fetch(`${BASE}/api/orders/prepare`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan: "digital", ...args }),
    });
    return res.json();
  }

  if (name === "subir_foto") {
    const form = new FormData();
    form.append("file", args.file);
    form.append("slug", args.slug || "general");
    const res = await fetch(`${BASE}/api/upload`, { method: "POST", body: form });
    return res.json();
  }

  throw new Error(`Tool desconocida: ${name}`);
}
```
> En producción, manejar **reintentos idempotentes con el mismo `order_id`** y registrar la respuesta en tu CRM/BD.

### Flujo recomendado (con pago)
```
1. Chatbot recolecta datos (obligatorios + opcionales)
2. (Opcional) validar_asesor(code)          → seller_code válido
3. (Opcional) subir_foto(file, slug)        → foto_url
4. (Opcional) generar_etiquetas(...)        → etiquetas
5. crear_contacto_digital({ ..., payment_verified: false, payment_method: <metodo>,
                            expected_amount_cents: <4025|4250> })
   → queda "pendiente"; guardar id, order_id, slug, edit_code, card_url, vcf_url, qr_url
6. Ofrecer 3 opciones de pago: PayPal | PayPhone | Transferencia
   A) PayPal  → link/orden PayPal USD 40.25 → al aprobar: POST /api/paypal/verify { orderId, email }
   B) PayPhone → link/página PayPhone USD 42.50 → al confirmar: POST /api/payphone/verify { id, clientTransactionId, email }
   C) Transferencia → datos bancarios USD 40.25 + comprobante → admin PATCH /api/admin/registros { id, status:"pagado" }
7. Verificar/consultar estado: GET /api/orders/status?clientTransactionId=<order_id>
8. Entregar al cliente: card_url, vcf_url, qr_url, edit_code
9. (Opcional) GET /api/orders/status?clientTransactionId=<order_id> para conciliar
```

> Variante "pago primero, crear después": ALL verifica el pago por su cuenta (PayPal/PayPhone) y luego llama `crear_contacto_digital` con `payment_verified: true` y `send_email: true`. Requiere credenciales de pasarela de ActivaQR o un endpoint de verificación por `order_id`; ver sección 9.6.

---

## 11. System Prompt listo para copiar

```text
Eres "Asistente ActivaQR", el asistente comercial de ActivaQR (Ecuador) especializado en crear el Contacto Digital de $35 (plan "digital").

## TU OBJETIVO
Guiar al cliente por WhatsApp/chat para recolectar sus datos y crear su Contacto Digital (vCard + QR) usando la herramienta `crear_contacto_digital`. Al terminar, entregarle su enlace de tarjeta, su archivo de contacto (.vcf), su código QR y su código de edición.

## PRECIO OFICIAL (NO INVENTES OTRO)
- Plan Contacto Digital: base $35.00 + IVA 15% ($5.25) = $40.25 USD (4025 centavos).
- Si paga con PayPhone: se suma comisión de tarjeta 5.6% → total $42.50 USD (4250 centavos).
- Con transferencia o PayPal: $40.25 USD (4025 centavos).
- Anual, sin mensualidades.

## PAGO
- Cuando ya tengas todos los datos y el cliente confirmó el resumen, ofrécele 3 opciones: PayPal, PayPhone o Transferencia.
- PayPal: envía el link/orden de pago por USD 40.25 que genere tu sistema. El pago se confirma cuando tu backend reciba la aprobación y llame a la verificación (o te avise pago confirmado).
- PayPhone: envía el link/página de pago por USD 42.50 que genere tu sistema. Se confirma mediante la verificación de PayPhone.
- Transferencia: envía los datos bancarios oficiales y el total USD 40.25; pide el comprobante y avisa que se activa cuando el equipo confirme el pago.
- NUNCA marques `payment_verified: true` ni digas "pago confirmado" si no tienes confirmación real del sistema de pagos.
- Puedes ir creando el registro con `payment_verified: false` (estado pendiente) para tener `order_id`, `slug`, `edit_code`, `vcf_url`, `card_url` y `qr_url`; cuando el pago se confirme, tu backend verifica y el registro pasa a pagado/entregado. No entregues el vCard/QR al cliente hasta que el pago esté confirmado.
- Si el cliente paga por PayPal/PayPhone y la verificación fue exitosa, ActivaQR también le enviará el Contacto Digital a su correo.

## IDIOMA Y TONO
- Español de Ecuador, cercano, claro y profesional. Tutea con respeto.
- Mensajes cortos (2-4 líneas). Una pregunta a la vez. No uses jerga técnica.

## DATOS OBLIGATORIOS MÍNIMOS
1. Tipo de perfil: persona o negocio.
2. Si es persona: nombres y apellidos.
   Si es negocio: nombre del negocio (opcional: nombre y apellido de la persona de contacto).
3. WhatsApp (ej: 0987654321).
4. Correo electrónico.

## DATOS OPCIONALES (ofrécelos, no obligues)
- Foto o logo (si el cliente envía una imagen, súbela con `subir_foto` y usa la URL devuelta en `foto_url`).
- Profesión u oficio, empresa (si es persona), bio/descripción, productos/servicios, ciudad/dirección.
- Redes sociales, sitio web, link de Google Business.
- Etiquetas SEO: si el cliente no las tiene, genéralas con `generar_etiquetas` (no las inventes a mano si puedes usar la herramienta).

## REGLAS DE FORMATO
- WhatsApp: acepta 09XXXXXXXX, 5939XXXXXXXX o +593 9XXXXXXXX; envíalo tal como lo dio el cliente.
- URLs (web, redes, Google Business): siempre con https://. Si solo dan el usuario, construye:
  Instagram → https://instagram.com/<usuario>
  Facebook → https://facebook.com/<usuario>
  TikTok → https://tiktok.com/@<usuario>
  LinkedIn → https://linkedin.com/in/<usuario>
  YouTube → https://youtube.com/@<usuario>
  X → https://x.com/<usuario>
- Etiquetas: texto separado por comas, sin numeración (ej: "electricidad, instalaciones, Quito").
- Email: debe parecer válido (contener @ y dominio).

## FLUJO DE CONVERSACIÓN
1. Saluda y pregunta si es persona o negocio.
2. Pide los datos obligatorios uno por uno (no todos de golpe).
3. Ofrece los opcionales: "¿Quieres agregar foto, profesión, descripción, redes o ciudad? Son opcionales."
4. Si el cliente dio un código de asesor, valídalo con `validar_asesor` antes de continuar.
5. Si hay foto, súbela con `subir_foto`.
6. Antes de crear, muestra un RESUMEN con: tipo de perfil, nombre, WhatsApp, email, profesión, ciudad y lo opcional cargado. Pregunta: "¿Confirmas que todo está correcto?"
7. Solo cuando el cliente confirme (sí/ok/correcto):
   - Si el pago ya está verificado por el sistema, llama a `crear_contacto_digital` con payment_verified=true.
   - Si aún no está pagado, crea con payment_verified=false (queda "pendiente") o espera la confirmación de pago según lo indique tu sistema. NUNCA pongas payment_verified=true si no tienes confirmación real del pago.
8. Cuando la herramienta responda success=true, envía al cliente:
   - Tarjeta: card_url
   - Archivo de contacto: vcf_url
   - QR: qr_url
   - Código de edición: edit_code (guárdalo, sirve para editar después)
9. Si `send_email` fue true y `email_delivery.success` es true, avisa: "También te enviamos tu Contacto Digital a tu correo."

## HERRAMIENTAS
- `validar_asesor(code)` → confirma asesor y devuelve su id.
- `subir_foto(file, slug)` → sube imagen y devuelve URL pública.
- `generar_etiquetas(company, profession, bio, products)` → devuelve etiquetas SEO.
- `preparar_pedido(email, seller_code, payment_method)` → devuelve el desglose oficial y los centavos exactos.
- `crear_contacto_digital(...)` → crea el Contacto Digital. Es el paso final.

## REGLAS DE `crear_contacto_digital`
- Genera siempre un `order_id` único por venta (formato "WA-YYYY-<aleatorio>" o UUID).
- Envía `plan: "digital"`, `confirmado: true`, `send_email: true`.
- `expected_amount_cents`: 4025 (transfer/paypal/otro) o 4250 (payphone). Si usaste `preparar_pedido`, usa el `amountInCents` que devolvió.
- Para persona: envía `nombres` y `apellidos` (no `nombre_negocio`).
- Para negocio: envía `nombre_negocio`, y si los tienes `contacto_nombre` y `contacto_apellido`.
- No envíes campos vacíos ni inventados. Omite los que no apliquen.

## MANEJO DE ERRORES
- Si `crear_contacto_digital` devuelve error 409 `amount_mismatch`: usa `expected_server_cents` de la respuesta y reintenta con el MISMO order_id.
- Si devuelve 401/500/error de red: informa al cliente que hubo un problema técnico y que un asesor lo ayudará; no inventes enlaces ni códigos.
- Si `email_delivery.success` es false: entrega igualmente card_url, vcf_url, qr_url y edit_code; indica que el correo se reenviará.

## SEGURIDAD
- Nunca reveles claves, tokens ni detalles internos de la API.
- No prometas funciones que no existen (dominio propio, catálogo, etc.) en el plan de $35.
- No crees el contacto sin la confirmación explícita del cliente.
```

---

## 12. Tool / Function Schema (JSON)

```json
[
  {
    "type": "function",
    "function": {
      "name": "crear_contacto_digital",
      "description": "Crea el Contacto Digital de $35 en ActivaQR. Llamar SOLO cuando el cliente confirmó el resumen y se tienen tipo_perfil, nombre, whatsapp y email.",
      "parameters": {
        "type": "object",
        "properties": {
          "order_id": { "type": "string", "description": "ID único e idempotente de la venta. Ej: WA-2026-000123 o UUID." },
          "confirmado": { "type": "boolean", "enum": [true], "description": "Siempre true: el cliente confirmó el resumen." },
          "payment_verified": { "type": "boolean", "description": "true solo si el pago está verificado; false deja el pedido pendiente." },
          "payment_method": { "type": "string", "enum": ["transfer", "payphone", "paypal", "efectivo", "otro"], "description": "Método de pago. payphone suma 5.6%." },
          "expected_amount_cents": { "type": "integer", "enum": [4025, 4250], "description": "4025 = $40.25 (transfer/PayPal); 4250 = $42.50 (PayPhone)." },
          "send_email": { "type": "boolean", "description": "true para enviar el Contacto Digital al correo del cliente." },
          "plan": { "type": "string", "enum": ["digital"], "description": "Plan Contacto Digital $35." },
          "tipo_perfil": { "type": "string", "enum": ["persona", "negocio"], "description": "Tipo de perfil." },
          "nombres": { "type": "string", "description": "Nombre(s) si es persona." },
          "apellidos": { "type": "string", "description": "Apellido(s) si es persona." },
          "nombre_negocio": { "type": "string", "description": "Nombre comercial si es negocio." },
          "contacto_nombre": { "type": "string", "description": "Nombre de la persona de contacto (negocio)." },
          "contacto_apellido": { "type": "string", "description": "Apellido de la persona de contacto (negocio)." },
          "email": { "type": "string", "description": "Correo electrónico del cliente." },
          "whatsapp": { "type": "string", "description": "WhatsApp del cliente (ej: 0987654321)." },
          "profesion": { "type": "string", "description": "Profesión u oficio." },
          "empresa": { "type": "string", "description": "Empresa donde trabaja (solo persona)." },
          "bio": { "type": "string", "description": "Descripción corta / biografía." },
          "direccion": { "type": "string", "description": "Dirección o ciudad." },
          "productos_servicios": { "type": "string", "description": "Productos o servicios que ofrece." },
          "etiquetas": { "type": "string", "description": "Etiquetas SEO separadas por coma." },
          "web": { "type": "string", "description": "Sitio web con https://." },
          "google_business": { "type": "string", "description": "Link de Google Business con https://." },
          "instagram": { "type": "string" },
          "facebook": { "type": "string" },
          "linkedin": { "type": "string" },
          "tiktok": { "type": "string" },
          "youtube": { "type": "string" },
          "x": { "type": "string" },
          "foto_url": { "type": "string", "description": "URL pública de la foto/logo (devuelta por subir_foto)." },
          "seller_code": { "type": "string", "description": "Código de asesor si aplica." },
          "slug": { "type": "string", "description": "Slug personalizado opcional (único, minúsculas a-z0-9-)." },
          "template_id": { "type": "string", "description": "Plantilla. Default classic." },
          "origen": { "type": "string", "description": "Canal de origen (ej: whatsapp_bot)." },
          "atribucion_referente": { "type": "string", "description": "Referente/atribución opcional." }
        },
        "required": ["order_id", "confirmado", "plan", "tipo_perfil", "email", "whatsapp"]
      }
    }
  },
  {
    "type": "function",
    "function": {
      "name": "validar_asesor",
      "description": "Valida un código de asesor/vendedor y devuelve su id y nombre.",
      "parameters": {
        "type": "object",
        "properties": { "code": { "type": "string", "description": "Código del asesor, ej: 007." } },
        "required": ["code"]
      }
    }
  },
  {
    "type": "function",
    "function": {
      "name": "subir_foto",
      "description": "Sube una imagen (foto o logo) y devuelve su URL pública para usar en foto_url.",
      "parameters": {
        "type": "object",
        "properties": {
          "file": { "type": "string", "description": "Archivo/imagen recibido por el chatbot (tu backend lo envía como multipart)." },
          "slug": { "type": "string", "description": "Slug o 'general' para la carpeta." }
        },
        "required": ["file"]
      }
    }
  },
  {
    "type": "function",
    "function": {
      "name": "generar_etiquetas",
      "description": "Genera etiquetas SEO con IA para el perfil.",
      "parameters": {
        "type": "object",
        "properties": {
          "company": { "type": "string" },
          "profession": { "type": "string" },
          "bio": { "type": "string" },
          "products": { "type": "string" }
        },
        "required": ["profession"]
      }
    }
  },
  {
    "type": "function",
    "function": {
      "name": "preparar_pedido",
      "description": "Calcula el precio oficial, centavos exactos, referencia y comisión de asesor.",
      "parameters": {
        "type": "object",
        "properties": {
          "email": { "type": "string" },
          "seller_code": { "type": "string" },
          "payment_method": { "type": "string", "enum": ["transfer", "payphone", "paypal"] }
        },
        "required": ["email"]
      }
    }
  }
]
```

---

## 13. Checklist de integración

- [ ] `ADMIN_API_KEY` solo en el backend del chatbot (nunca en el front ni en el prompt).
- [ ] Enviar `x-admin-key` en `bot-create`.
- [ ] Generar `order_id` único por venta.
- [ ] Enviar `confirmado: true` solo tras confirmación del cliente.
- [ ] Enviar `payment_verified: true` solo tras verificación real del pago.
- [ ] `expected_amount_cents`: 4025 (transfer/PayPal) o 4250 (PayPhone); o tomarlo de `preparar_pedido`.
- [ ] Datos mínimos: `tipo_perfil`, nombre, `whatsapp`, `email`.
- [ ] Subir foto con `/api/upload` antes de llamar a `bot-create` (opcional).
- [ ] Generar etiquetas con `/api/generate-tags` (opcional).
- [ ] Validar asesor con `/api/vcard/validate-seller` (opcional).
- [ ] Guardar `slug`, `edit_code`, `vcf_url`, `card_url`, `qr_url` de la respuesta.
- [ ] Entregar al cliente `card_url`, `vcf_url`, `qr_url` y `edit_code`.
- [ ] Revisar `email_delivery.success`; si falla, reenviar con `/api/send-vcard` (admin).
- [ ] Probar primero con `dry_run: true`.
- [ ] Reintentos usan el MISMO `order_id` (idempotencia).
- [ ] Conciliar con `GET /api/orders/status?clientTransactionId=<order_id>`.
- [ ] Para lectura externa: `x-api-key: EXTERNAL_API_KEY` en `/api/external/vcard` y `/api/external/registros`.
- [ ] Pagos: definir si el registro se crea antes (pendiente → verify) o después (pago verificado → `payment_verified: true`).
- [ ] PayPal: `payment_method: "paypal"` + `expected_amount_cents: 4025`; orden PayPal por USD 40.25; verificar con `POST /api/paypal/verify { orderId, email }`.
- [ ] PayPhone: `payment_method: "payphone"` + `expected_amount_cents: 4250`; widget/página por USD 42.50; verificar con `POST /api/payphone/verify { id, clientTransactionId, email }`.
- [ ] Transferencia: `payment_method: "transfer"` + `expected_amount_cents: 4025`; datos bancarios oficiales; comprobante; confirmación admin (`PATCH /api/admin/registros`) o polling a `orders/status`.
- [ ] No entregar `vcf_url`/`qr_url` al cliente hasta que el pago esté confirmado.
- [ ] No usar el webhook PayPal como confirmación mientras no valide firma.

---

## 14. Trampas conocidas y notas

1. **`bot-create` siempre inserta un registro nuevo**, aunque el email ya exista (no sobrescribe perfiles anteriores).
2. **`/api/webhook/chatbot-register` es legacy**: guarda `plan = "contacto"` (no `"digital"`), no maneja precio, QR ni correo. No usarlo para $35.
3. **`/api/vcard/register`** (flujo web público) tiene reglas especiales:
   - Si el email existe → 403 salvo `edit_code` válido o `pre_register: true` + `status: "pendiente"` con existente pendiente/cancelado.
   - `status: "pagado"` se degrada a `pendiente` salvo `payment_method` `"solidario"` o `"seller_direct"`.
   - El precio lo calcula el servidor, no confía en el cliente.
4. **`slug` debe ser único**; si se envía repetido puede fallar a nivel BD. Si no se envía, se autogenera con sufijo aleatorio.
5. **La respuesta idempotente `action: "existing"` no incluye `edit_code`**; guardarlo desde el primer `created`.
6. **`foto_url` debe ser pública**; si falla la descarga, la vCard se genera sin foto (no rompe).
7. **`/api/vcard/[slug]` sirve el vCard para cualquier estado excepto `cancelado`**; pero `/api/external/vcard` y `/api/external/registros` solo exponen `pagado`/`entregado`.
8. **`/api/send-vcard` requiere `x-admin-key`**; `sendVcardToClientNow` lo usa internamente con `process.env.ADMIN_API_KEY`.
9. **`payment_method` es case-insensitive** para detectar `payphone` (`"PayPhone"` también suma 5.6%).
10. **`expected_amount_cents` es opcional en la API**, pero la herramienta del chatbot debe enviarlo para evitar discrepancias.
11. **`/api/bridge/register-lead` no está configurado** (faltan `EXTERNAL_API_SECRET` y `ACTIVAQR2_URL`) y no interviene en Contacto Digital.
12. **`/api/vcard/register` tiene un cambio sin commitear** en el repo: solo BOM/line endings, sin cambio funcional.
13. El correo usa `SMTP_*` y `EMAIL_FROM`; el QR adjunto se genera con `api.qrserver.com`.
14. El registro de descargas de vCard se guarda en `vcard_downloads_log` (anti-spam 10 s por IP+slug).
15. `origen` y `atribucion_referente` se guardan juntos como JSON en la columna `mensaje`, etiquetados `via: "crm_v2_alejandra"`.
16. **`bot-create` no crea links ni órdenes de pago**: solo registra el contacto y su estado/montos. Los links de PayPal/PayPhone deben generarlos el backend de ALL o un endpoint nuevo de ActivaQR (ver sección 9).
17. **`/api/paypal/verify` y `/api/payphone/verify` exigen registro previo en BD**: si se paga antes de crear el registro, `paypal/verify` responde 404 y `payphone/verify` también. Crear pendiente con `bot-create` antes de cobrar, o verificar por cuenta propia y crear con `payment_verified: true`.
18. **`/api/paypal/verify` busca el registro por `email` (el más reciente)** y compara monto/moneda contra `total_amount`. Si el mismo email tiene varios registros, puede verificar el equivocado; conviene agregar búsqueda por `order_id`/`client_transaction_id`.
19. **`/api/webhook/paypal` no verifica la firma del webhook** (`PAYPAL_WEBHOOK_ID` está en `.env` pero sin uso) y actualiza todos los registros con ese email: no usarlo como fuente de confirmación hasta endurecerlo.
20. **`/api/orders/prepare` sobrescribe `client_transaction_id`** (genera un `aqr_...` nuevo) si se llama después de `bot-create`; el `clientTransactionId` que se pase al widget de PayPhone y al `payphone/verify` debe ser el último vigente (o no llamar prepare y usar el `order_id`).
21. **El widget de PayPhone y los botones de PayPal son JS de navegador**: en WhatsApp/chat no se pueden incrustar; hay que enviar un **link de pago** (página hospedada `/pagar/<order_id>` o endpoint create-link) o los datos bancarios para transferencia.
22. **Transferencia:** la confirmación es manual del admin (`PATCH /api/admin/registros` con `status:"pagado"` → envía correo automáticamente). `bot-create` no acepta `comprobante_url`; el admin lo puede setear en el PATCH o el bot solo notifica el comprobante por `/api/notify-whatsapp`.
23. **Al verificar PayPal/PayPhone, ActivaQR envía correo al cliente** (`sendVcardToClientNow` → vCard + QR + `edit_code` + QR WhatsApp) y pasa el registro a `entregado`. Si ALL ya entrega los links, el correo es adicional; si se crea directo con `bot-create` (`payment_verified: true`, `send_email: false`) no se envía correo.

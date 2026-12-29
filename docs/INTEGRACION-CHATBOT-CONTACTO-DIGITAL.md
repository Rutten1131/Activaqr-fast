# Integración Chatbot → Contacto Digital $35 (ActivaQR)

> Guía completa para que un chatbot/sistema externo genere Contactos Digitales (`plan: "digital"`, $35 + IVA).
> Fuente de verdad: `app/api/orders/bot-create/route.ts`, `lib/plans.ts`, `app/api/vcard/[slug]/route.ts`, `app/mi-qr/[ref]/PedirVCardClient.tsx`.

---

## 1. Resumen del flujo

```
[Chatbot recolecta datos]
        │
        ├─ (opcional) GET  /api/vcard/validate-seller?code=XXX      → seller_id
        ├─ (opcional) POST /api/upload                              → foto_url
        ├─ (opcional) POST /api/generate-tags                       → etiquetas
        ├─ (opcional) POST /api/orders/prepare                      → precio/referencia
        │
        ├─ [Cobro: transferencia / PayPhone / PayPal]
        │
        └─ POST /api/orders/bot-create   (header x-admin-key)
                 → { id, slug, edit_code, status, vcf_url, card_url, qr_url, ... }
```

## 2. Autenticación

| Endpoint | Header | Variable |
|---|---|---|
| `POST /api/orders/bot-create` | `x-admin-key: <ADMIN_API_KEY>` | `ADMIN_API_KEY` |
| `GET /api/external/vcard` | `x-api-key: <EXTERNAL_API_KEY>` | `EXTERNAL_API_KEY` |
| `GET /api/external/registros` | `x-api-key: <EXTERNAL_API_KEY>` | `EXTERNAL_API_KEY` |

Públicos (sin auth): `validate-seller`, `upload`, `generate-tags`, `orders/prepare`, `orders/status`, `vcard/register`, `paypal/verify`.

---

## 3. Endpoint principal: `POST /api/orders/bot-create`

### 3.1 Campos del body

| Campo | Tipo | Obligatorio | Regla / Nota |
|---|---|---|---|
| `order_id` | string | **SÍ** | Único. Se guarda en `client_transaction_id` y `payment_reference`. Idempotente. |
| `confirmado` | boolean | **SÍ** | Debe ser `true` exactamente. |
| `plan` | string | No | `"digital"` (default), `"business"`, `"catalogo"`. Para este flujo: `"digital"`. |
| `payment_verified` | boolean | No | `true` → status `pagado` (y `paid_at = NOW()`); si falta/false → `pendiente`. |
| `payment_method` | string | No | `"transfer"`, `"payphone"`, `"paypal"`, etc. Si es `payphone` (case-insensitive) el total oficial suma 5.6%. |
| `expected_amount_cents` | number | No | Si se envía, debe coincidir con el total oficial en centavos. Si no: HTTP 409 `code: "amount_mismatch"`. |
| `dry_run` | boolean | No | `true` = simula, no escribe en BD, devuelve preview + breakdown. |
| `send_email` | boolean | No | Con status `pagado`, envía al cliente el correo con vCard + QR + edit_code y pasa status a `entregado`. |
| `email` | string | **SÍ** | No vacío. No se valida formato. Si el correo ya existe, `bot-create` **crea un registro nuevo** (no pisa el anterior). |
| `whatsapp` | string | **SÍ** | Se formatea a Ecuador con `formatPhoneEcuador`. |
| `tipo_perfil` | string | **SÍ** | `"persona"` o `"negocio"`. |
| `nombres` | string | Sí (persona) | Junto con `apellidos` forma el nombre público. |
| `apellidos` | string | Sí (persona) | |
| `nombre_negocio` | string | Sí (negocio) | Nombre comercial. En vCard va en `ORG` y `FN`. |
| `contacto_nombre` | string | No | Persona de contacto del negocio. |
| `contacto_apellido` | string | No | |
| `nombre` | string | No | Override directo del nombre público (`finalNombre`). Si se omite se calcula. |
| `profesion` | string | No | Va en `TITLE` de la vCard. |
| `empresa` | string | No | Solo persona. Va en `ORG` de la vCard. |
| `bio` | string | No | Va primero en `NOTE`. |
| `direccion` | string | No | Va en `ADR`. |
| `productos_servicios` | string | No | Se añade a `NOTE`. |
| `etiquetas` | string | No | Coma-separadas. Va en `CATEGORIES` y en `NOTE`. |
| `web` | string | No | URL completa. Va en `URL`. |
| `google_business` | string | No | URL completa. |
| `instagram`, `facebook`, `linkedin`, `tiktok`, `youtube`, `x` | string | No | URLs completas. |
| `foto_url` | string | No | URL pública de la imagen (subida con `/api/upload`). Se incrusta en la vCard como `PHOTO` base64 JPEG. |
| `slug` | string | No | Si se envía, se normaliza a minúsculas/sin acentos/solo `a-z0-9-`. Si se omite se genera `<nombre>-<4 random>`. Debe ser único. |
| `template_id` | string | No | Default `"classic"`. |
| `seller_id` | number/string | No | ID de vendedor activo. |
| `seller_code` | string | No | Código de vendedor (se resuelve a ID). |
| `origen`, `atribucion_referente` | string | No | Trazabilidad; se guarda JSON en `mensaje`. |
| `portada_movil`, `portada_desktop`, `catalogo_json`, `menu_digital`, `hero_*` | varios | No | Solo planes Business/Catálogo; no necesarios para Digital. |

### 3.2 Nombre público (`finalNombre`)

```
1) nombre (si viene)
2) si tipo_perfil === "negocio":
     nombre_negocio  ó  contacto_nombre + contacto_apellido
3) si tipo_perfil === "persona":
     nombres + apellidos
Si queda vacío → HTTP 400.
```

### 3.3 Precio oficial (`lib/plans.ts`)

| Concepto | Valor |
|---|---|
| `basePrice` | 35.00 |
| `taxRate` | 0.15 |
| `taxAmount` | 5.25 |
| `totalPrice` (transferencia / PayPal) | **40.25 USD → 4025 cents** |
| `gatewayFeeRate` (solo `payment_method: "payphone"`) | 0.056 |
| Total PayPhone | **42.504 → 42.50 USD → 4250 cents** |

`expected_amount_cents` compara contra `round(totalAmount * 100)`.

### 3.4 Respuesta exitosa (HTTP 201)

```json
{
  "success": true,
  "action": "created",
  "id": "uuid",
  "order_id": "ORD-2026-0001",
  "slug": "juan-carlos-perez-morales-ab12",
  "edit_code": "RYA-2026-BOT-XXXXXX",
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
  "qr_url": "https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=<encoded vcf_url>",
  "email_delivery": { "attempted": true, "success": true }
}
```

Idempotencia: si `order_id` ya existe devuelve `action: "existing"` con los mismos datos/links (HTTP 200).

### 3.5 Errores

| HTTP | Cuándo | Body |
|---|---|---|
| 401 | falta/incorrecta `x-admin-key` | `{ error }` |
| 400 | falta `order_id`, `confirmado !== true`, plan inválido, falta `email`/`whatsapp`/`tipo_perfil`, sin nombre | `{ error }` |
| 409 | `expected_amount_cents` no coincide | `{ error, code: "amount_mismatch", expected_server_cents, received_cents, order_breakdown }` |
| 500 | error interno/BD | `{ error }` |

---

## 4. Endpoints auxiliares

### 4.1 `GET /api/vcard/validate-seller?code=XXX`
Respuesta: `{ success: true, id, nombre, codigo }` o `{ success: false, error }`.
Aplica a vendedores con `activo = 1 OR activo IS NULL`.

### 4.2 `POST /api/upload`
`multipart/form-data`: `file` (imagen), `slug` (slug o `"general"`).
Procesa con Sharp (máx 1200×1200, WebP q80) y sube a BunnyCDN.
Respuesta: `{ url }`.

### 4.3 `POST /api/generate-tags`
Body: `{ company, profession, bio, products, plan: "digital" }`.
`tagCount = 30` para `plan` `"pro"`/`"digital"`.
Cascada: Groq (`GROQ_API_KEY*`) → DeepSeek → OpenAI → fallback local.
Respuesta: `{ tags: "a, b, c, ..." }`.

### 4.4 `POST /api/orders/prepare`
Body: `{ plan: "digital", email?, seller_id?, seller_code?, payment_method? }`.
Respuesta: `{ success, order: { planId, planName, planVersion, baseAmount, taxRate, taxAmount, subtotalWithTax, gatewayFeeRate, gatewayFeeAmount, totalAmount, currency, amountWithoutTaxInCents, taxInCents, gatewayFeeInCents, amountInCents, paymentReference, clientTransactionId, sellerId, sellerCode, sellerModality, commissionPreview } }`.
Si viene `email` y existe un registro `pendiente`, actualiza sus datos de pedido.

### 4.5 `GET /api/orders/status?clientTransactionId=...&reference=...&email=...`
Respuesta: `{ found, order: { ..., status, paidAt, paymentMethod, paymentReference, ... } }`.

### 4.6 `GET /api/external/vcard?slug=...` (header `x-api-key`)
Solo devuelve registros con status `pagado` o `entregado`.
Respuesta: `{ success, client: { nombre, email, whatsapp, profesion, empresa, bio, foto_url, plan, slug, tipo_perfil, template_id }, vcf_url, card_url, mensaje }`.
`mensaje` es texto sugerido para WhatsApp (si `mensaje` en BD está vacío lo arma dinámicamente).

### 4.7 `GET /api/external/registros` (header `x-api-key`)
Query: `page=1`, `limit=50` (máx 200), `search`, `plan`, `status` (`pagado`|`entregado`), `slug`.
Respuesta paginada con `data[]`, `pagination`, `filters_applied`.

### 4.8 `GET /api/vcard/[slug]` (público)
Devuelve el archivo `.vcf` (vCard 3.0, `Content-Type: text/vcard`).
Campos generados:
- `FN` / `N`: persona → nombres + apellidos; negocio → `nombre_negocio` (o `nombre_negocio - contacto_nombre contacto_apellido`).
- `TITLE`: `profesion`.
- `ORG`: persona → `empresa`; negocio → `nombre_negocio`.
- `TEL`: `+<solo dígitos de whatsapp>`.
- `EMAIL`: `email`.
- `ADR`: `direccion`.
- `URL`: `web`.
- `NOTE`: `bio` + `\n\nProductos/Servicios:\n<productos_servicios>` + `\n\nEtiquetas: <etiquetas>` + `\n\n- Realizado por www.activaqr.com`.
- `URL;type=GOOGLE_BUSINESS`: `google_business`.
- `CATEGORIES`: `etiquetas`.
- `X-SOCIALPROFILE` + `URL;type=...` por cada red.
- `URL;type=WHATSAPP`: `https://wa.me/<digits>`.
- `PHOTO`: descarga `foto_url`, la redimensiona 400px y la incrusta base64 JPEG.
- Si status `cancelado` → redirige a `/card/activaqr-9ag4`. Otros status igual sirven el vCard.

### 4.9 `GET /card/[slug]` (público)
Página pública del contacto digital (la que comparten los clientes).

---

## 5. Datos que debe pedir el chatbot

### Obligatorios mínimos
1. Tipo de perfil: persona o negocio.
2. Si persona: nombres y apellidos.
3. Si negocio: nombre del negocio (opcional: nombre/apellido del contacto).
4. WhatsApp (ej: `0987654321`, `+593 98 765 4321`, `593987654321`).
5. Correo electrónico.

### Recomendados (mejoran el contacto)
6. Foto o logo (subir con `/api/upload`).
7. Profesión/oficio.
8. Empresa (si es persona).
9. Bio/descripción.
10. Productos/servicios.
11. Ciudad/dirección.
12. Ciudad/país.
13. Redes sociales (URLs o usuario).
14. Web / Google Business.
15. Etiquetas SEO (pueden generarse con IA desde el chatbot).

### Reglas de formato
- **WhatsApp**: `formatPhoneEcuador`:
  - `0987654321` (10 dígitos empieza con 0) → `+593 987654321`
  - `593987654321` (12 dígitos empieza 593) → `+593 987654321`
  - `+593 987654321` → `+593 987654321`
  - Otro formato → se devuelve tal cual (evitar).
- **URLs**: enviar con `https://`. Para redes, si solo se tiene usuario, construir `https://instagram.com/usuario`, etc.
- **foto_url**: debe ser URL pública accesible (BunnyCDN). Si el chatbot recibe una imagen, primero subirla con `/api/upload`.

---

## 6. Ejemplos de payload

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
  "template_id": "classic"
}
```

### Negocio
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
  "foto_url": "https://activaqr-archivos.b-cdn.net/uploads/ferreteria-el-maestro/uuid.webp"
}
```

---

## 7. Checklist de integración

- [ ] El chatbot tiene `ADMIN_API_KEY` en su backend (nunca expuesta al navegador).
- [ ] Genera un `order_id` único por venta (UUID / prefijo + timestamp).
- [ ] Envía `confirmado: true` solo tras aprobación del cliente.
- [ ] Envía `payment_verified: true` solo tras verificar el pago.
- [ ] Calcula `expected_amount_cents`: 4025 (transferencia/PayPal) o 4250 (PayPhone), o lo toma de `/api/orders/prepare`.
- [ ] Recolecta como mínimo: tipo_perfil, nombre(s), WhatsApp, email.
- [ ] Sube la foto con `/api/upload` antes de llamar a `bot-create` (opcional).
- [ ] Genera etiquetas con `/api/generate-tags` (opcional).
- [ ] Guarda `slug`, `edit_code`, `vcf_url`, `card_url`, `qr_url` de la respuesta.
- [ ] Entrega al cliente `card_url`, `vcf_url`, `qr_url` y `edit_code`.
- [ ] Si `send_email: true`, revisa `email_delivery.success` (si falla, el status queda `pagado` y se puede reenviar con `/api/send-vcard`).
- [ ] Prueba con `dry_run: true` antes de producción.
- [ ] Repetir la misma llamada con el mismo `order_id` devuelve `action: "existing"` (no duplica).
- [ ] Usa `GET /api/orders/status?clientTransactionId=<order_id>` para conciliar estado.

---

## 8. Notas y trampas conocidas

1. **`bot-create` inserta siempre un registro nuevo**, aunque el email ya exista (no sobrescribe perfiles).
2. **`/api/webhook/chatbot-register` es legacy**: guarda `plan = "contacto"` y no maneja precio/QR/email. No usarlo para el flujo $35.
3. **`/api/vcard/register`** (público, flujo web) sí tiene reglas especiales: 403 si el email existe sin `edit_code`/`pre_register`; degrada `status: "pagado"` a `pendiente` salvo `payment_method` `solidario` o `seller_direct`.
4. **`slug` debe ser único**; si se envía uno repetido puede fallar a nivel BD.
5. **`foto_url` debe ser pública**; si falla la descarga, la vCard se genera sin foto.
6. **`/api/vcard/[slug]` sirve el vCard para cualquier status excepto `cancelado`**; pero `/api/external/vcard` solo expone `pagado`/`entregado`.
7. **`/api/send-vcard` requiere `x-admin-key`**; `sendVcardToClientNow` lo usa internamente con `process.env.ADMIN_API_KEY`.
8. **`/api/bridge/register-lead` no está configurado** (faltan `EXTERNAL_API_SECRET`, `ACTIVAQR2_URL`) y es para otro sistema; no interviene en el Contacto Digital.

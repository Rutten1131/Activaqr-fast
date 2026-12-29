# Respuestas para ALL — Integración real de Contacto Digital ($35)

**Para:** equipo de ALL (chatbot)
**De:** Abel / ActivaQR
**Fecha:** 2026-12-26
**Base de código revisada:** commit `0c8c6cfcd857352cf5fcd0628c0dda04f6bfab70` (2026-12-23 16:06 -0500)
**Documento de referencia:** `docs/CHATBOT-CONTACTO-DIGITAL-TODO.md` (v1, 2026-12-26)

> **Leyenda:**
> ✅ = Confirmado con el código de ActivaQR.
> ⚠️ = Decisión de negocio/operación de César; se completa en este documento cuando él lo defina.
> ❌ = No existe en el repo / supuesto incorrecto.

> **Seguridad:** ninguna clave, token ni secreto se envía por este documento. Las credenciales se coordinan por canal seguro con César y viven solo en backend/`.env`.

---

## Resumen ejecutivo

- De las 20 preguntas, **la mayoría se responden con el código actual** (items 1–4, 6–18).
- **Dependen de César/Abel:** estado real de despliegue y commit de `docs/` (1), texto aprobado de FAQ/correo (4), política de datos de ALL en Hito 6 (5), entrega/rotación de credenciales (10), crear o no staging (19) y responsable de validación funcional (20).
- **Correcciones a supuestos:**
  1. La guía `CHATBOT-CONTACTO-DIGITAL-TODO.md` está en el repo pero **aún sin commitear (untracked)**; su correspondencia con producción debe confirmarla César.
  2. `edit_uses_remaining = 2` ya **no se aplica**: el código actual permite **ediciones ilimitadas** con `edit_code`.

---

## Prioridad 0 — bloqueantes

### 1. Vigencia de la guía y endpoint canónico
✅ **`POST /api/orders/bot-create` sigue siendo el endpoint canónico** para el plan `digital` (Contacto Digital $35). Está presente en el commit `0c8c6cf` (2026-12-23) y la guía se armó el 2026-12-26 a partir de ese código.

Estado de archivos:
- `docs/CHATBOT-CONTACTO-DIGITAL-TODO.md`, `docs/INTEGRACION-CHATBOT-CONTACTO-DIGITAL.md` y `docs/PROMPT-CHATBOT-CONTACTO-DIGITAL.md`: **untracked** (creados 24–26 dic, pendientes de commit).
- `app/api/vcard/register/route.ts`: modificado sin commitear; el diff es **solo BOM y finales de línea**, sin cambio funcional.
- ⚠️ **Confirmación de César:** si el commit actual está desplegado en producción y si se commitearán los `docs/`.

### 2. Contrato versionado y reglas de validación
❌ **No existe OpenAPI/Swagger en el repo.**
✅ El contrato está documentado como **JSON Schema de function calling** en `docs/CHATBOT-CONTACTO-DIGITAL-TODO.md`, sección 11 (tools: `crear_contacto_digital`, `validar_asesor`, `subir_foto`, `generar_etiquetas`, `preparar_pedido`).

Reglas reales de `bot-create` (según código):
- **Obligatorios:** `order_id` no vacío, `confirmado === true`, `plan` válido, `email` no vacío, `whatsapp` no vacío, `tipo_perfil` ∈ `persona|negocio`, y que se pueda determinar el nombre público.
- **Email:** NO se valida formato en el servidor (debe validarlo ALL).
- **Longitudes/caracteres:** no hay validaciones de longitud en `bot-create`; se recomienda limitar en ALL (p. ej. nombre/bio razonables) para evitar basura.
- **`nombre` override:** si viene no vacío, se usa como `finalNombre`; si no, se calcula según `tipo_perfil`.
- **WhatsApp:** se normaliza con `formatPhoneEcuador` (solo 3 patrones; si no coincide, queda igual). No hay validación de longitud en `bot-create`.
- **`slug`:** si viene, se sanea a minúsculas, sin acentos, solo `a-z0-9-`; si no, se genera `<nombre>-<4 random>`. **El endpoint no verifica unicidad**; un choque falla a nivel BD (error 500). Enviar slug solo si ALL garantiza unicidad.
- **`foto_url`:** no se valida; si al generar la vCard falla la descarga de la imagen, la vCard se genera **sin foto** sin romper el flujo.
- **Campos extra no reconocidos:** se ignoran.

### 3. Staging/sandbox y `dry_run`
❌ **No existe un entorno de staging separado en el repo.** Hay un único `.env` (una BD MySQL y SMTP configurados).

✅ **`dry_run: true` sí garantiza cero escrituras en BD y cero envíos de correo**: hace únicamente lecturas (`SELECT` de idempotencia y resolución de vendedor) y responde `action: "dry_run"` con `order_breakdown`, `slug`, `status`, `seller_id` y `preview_urls`.

✅ `bot-create` **no tiene rate limit** implementado.

⚠️ **Pendiente César:** si se habilita un entorno staging con URL/BD/correo de pruebas y cómo se entregan sus credenciales por canal seguro.

### 4. Precio, IVA, comisión y métodos de pago
✅ Confirmado en código (`lib/plans.ts`, catálogo `2026-12-v1`):
- Base: **USD 35.00**
- IVA 15%: **USD 5.25**
- Total transferencia/PayPal: **USD 40.25 → 4025 centavos**
- PayPhone: comisión 5.6% → **USD 42.50 → 4250 centavos**

✅ Métodos implementados en la web: **transferencia, PayPhone y PayPal**.
⚠️ **Pendiente César:** texto oficial aprobado para responder al cliente y actualización de la FAQ (048/049/050/053) con métodos/procedimientos vigentes.

### 5. Privacidad, consentimiento y retención (LOPDP)
✅ Referencia vigente en el sitio:
- Página `/privacidad` (Política de Privacidad, LOPDP).
- Base legal: consentimiento (Art. 7.1) y ejecución contractual (Art. 7.5).
- Retención: mientras dure la relación comercial o hasta solicitud de eliminación; revisión cada 2 años.
- Contacto de privacidad: `negocios@cesarreyesjaramillo.com`; ejercicios de derechos a `registro@activaqr.com`; respuesta en máximo 15 días hábiles.
- Baja/revocatoria: palabra **"BAJA"** por WhatsApp.
- Existe `POST /api/consentimiento` (registra consentimiento y devuelve `audit_id`), y también `POST /api/privacidad`.
- No existe auto-eliminación por parte del cliente; la eliminación se gestiona manualmente (admin DELETE permanente).

⚠️ **Pendiente César:** qué datos exactamente puede guardar ALL en Hito 6, por cuánto tiempo, si exige confirmación explícita antes de crear el pedido y cómo se canalizan rectificación/eliminación desde el bot.

### 6. Límite de responsabilidad y sistema de registro
✅ El registro se guarda en la BD de ActivaQR (`registraya_vcard_registros`):
- `order_id` lo genera ALL y se almacena en `client_transaction_id` y `payment_reference` (idempotencia).
- `slug` y `edit_code` (`RYA-2026-BOT-XXXXXX`) los genera ActivaQR (salvo slug enviado).
- El `status` depende de `payment_verified`: `true` → `pagado`; si no → `pendiente`.
- **`send_email: true` solo envía correo cuando el status queda `pagado`.** Si el correo falla, el registro queda `pagado` y devuelve `email_delivery.success: false`.
- ALL solo necesita escribir vía `bot-create`. Opcionalmente, para consultar/concluir: `GET /api/orders/status` y `GET /api/external/vcard` (lectura). No es necesario que ALL use `send-vcard`.
- **Identificadores recomendados a conservar en Hito 6:** `id`, `slug`, `edit_code`, `order_id`. No guardar secretos.
- **Conciliación con pagos web:** `GET /api/orders/status?clientTransactionId=<order_id>` o por `email`/`reference`. `PayPal/verify` y `PayPhone/verify` buscan el registro por `clientTransactionId`/email; si el pago ocurre en la web, ALL debe conservar el `order_id` generado y el mismo email para poder conciliar.

---

## Prioridad 1 — flujo completo

### 7. `/api/upload` y `foto_url`
✅ Estado real del endpoint:
- **Público** (sin auth), **sin rate limit, sin captcha, sin antivirus y sin límite de tamaño en el código**.
- Acepta `multipart/form-data` con `file` + `slug`.
- Imágenes: se procesan con Sharp (máx 1200×1200) y se convierten a **WebP** (q80).
- Archivos que no son imagen: **se suben tal cual** con su extensión original.
- Devuelve URL pública estable: `https://activaqr-archivos.b-cdn.net/uploads/<slug>/<uuid>.<ext>`.
- No existe endpoint de borrado.
- Si la descarga de `foto_url` falla al generar la vCard, **la vCard se genera sin foto** (no rompe).

✅ **Recomendación:** que ALL suba fotos solo desde su backend con validación propia de tipo/tamaño; o derivar al cliente a la web. ⚠️ Si se va a abrir a producción con volumen, César debe definir si se agrega rate limit/validación al endpoint.

### 8. `/api/generate-tags`
✅ Es público, sin rate limit. Usa las llaves de IA de ActivaQR (cascada: Groq → DeepSeek → OpenAI → fallback local). El costo lo asume ActivaQR.
- Contrato: `POST { company, profession, bio, products, plan: "digital" }` → `{ tags: "a, b, c, ..." }`.
- Para `plan` `"pro"`/`"digital"` genera **30 etiquetas**; para otros, 20.
- Si falla el cuerpo puede devolver 400 `{ error }`; ante error extremo devuelve etiquetas genéricas.
- Recomendación: que ALL tenga su propio rate limit y lo use cuando el cliente lo pida o lo necesite; no obligatorio.

### 9. Envío de correo (`send_email` / `/api/send-vcard`)
✅ Proveedor: **Nodemailer con SMTP propio** (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`; por defecto `"ActivaQR" <registro@activaqr.com>`).
- En `bot-create`: **un único intento de envío**; si falla responde `email_delivery: { attempted: true, success: false, error }`, el registro queda `pagado`. No hay reintento automático dentro de `bot-create`.
- El correo incluye enlace vCard, QR y `edit_code`, además de datos del cliente.
- `/api/send-vcard` requiere `x-admin-key` y tiene rate limit 10/min.
- ❌ No hay buzón de pruebas configurado en el repo.

⚠️ **Pendiente César:** si se habilita buzón de pruebas/staging y aprobación del contenido del correo.

### 10. Credenciales, alcance y rotación
✅ Variables configuradas en `.env` (sin exponer valores):
- `ADMIN_API_KEY`: alcance **admin total** (bot-create, send-vcard, admin/*).
- `EXTERNAL_API_KEY`: **solo lectura** (`external/vcard`, `external/registros`).
- `CRM_API_KEY`: **solo lectura** de endpoints CRM (`GET /api/crm/*`).

✅ No hay IP allowlist, HMAC ni rotación automática para estos endpoints; la autenticación es por header (`x-admin-key`, `x-api-key`, `x-crm-api-key`).
⚠️ **Pendiente César:** entrega de credenciales de producción/staging por canal seguro, alcance exacto y política/frecuencia de rotación.

### 11. `validate-seller`, `origen`, `atribucion_referente`, `seller_code`
✅ `GET /api/vcard/validate-seller?code=XXX` (público): devuelve `{ success, id, nombre, codigo }` para vendedores activos.
✅ `seller_code`: opcional; `bot-create` lo resuelve a `seller_id` (si es inválido queda `null`, no da error). `seller_id` también se acepta.
✅ `origen` y `atribucion_referente`: texto libre opcional; se guardan juntos como JSON en la columna `mensaje` (el código agrega `via: "crm_v2_alejandra"`). No hay valores permitidos ni obligación en el flujo automático.
⚠️ Si se quieren reglas de campañas/referidos (valores permitidos), definirlas con César.

### 12. `orders/status`, `external/vcard`, `external/registros`
✅ Detalle:
- **`GET /api/orders/status`** (público): acepta `clientTransactionId`, `reference` o `email` (prioridad en ese orden). Devuelve estado del pedido, montos, método, nombre, email. Útil para conciliación; al ser público, no exponer datos sensibles innecesariamente.
- **`GET /api/external/vcard?slug=...`** (`x-api-key`): solo registros `pagado`/`entregado`; devuelve datos públicos + `vcf_url`, `card_url`, `mensaje`. Límite 30 req/min.
- **`GET /api/external/registros`** (`x-api-key`): solo `pagado`/`entregado`; paginado (`page`, `limit` máx 200, default 50), filtros `search`, `plan`, `status`, `slug`. Límite 20 req/min. **Sí expone datos personales** (nombre, email, whatsapp, etc.).
✅ Uso sugerido para ALL: `orders/status` para estado/conciliación; `external/vcard` para confirmar entrega/enlace; `external/registros` solo para sincronización autorizada.

### 13. Idempotencia y duplicados en `bot-create`
✅ La clave de idempotencia es `order_id` (se busca en `client_transaction_id` o `payment_reference`).
- Si el `order_id` ya existe → HTTP 200 `{ success: true, action: "existing", id, order_id, slug, status, plan, vcf_url, card_url, qr_url }` (**no incluye `edit_code`**).
- No existe un header `Idempotency-Key` aparte: se usa `order_id`.
- **Con otro `order_id` (o mismo email) se crea un registro nuevo**; `bot-create` no sobrescribe registros por email.
- ✅ Recomendación: ALL genera un `order_id` único por venta/conversación, lo persiste, reintenta con el **mismo** `order_id`, guarda `edit_code` desde el primer `created`, y si tiene duda consulta `orders/status` antes de crear otro.

### 14. Límites y disponibilidad
✅ Rate limits existentes: `external/vcard` 30/min, `external/registros` 20/min, `send-vcard` 10/min, `survey/submit` 5/min.
✅ Sin rate limit implementado: `bot-create`, `upload`, `generate-tags`, `validate-seller`.
❌ No hay documentación en el repo de timeouts, tamaño máximo de payload/foto ni ventanas de mantenimiento. Aplican límites de plataforma (Next.js/Vercel).
✅ Códigos de error de `bot-create`: 400 (validación), 401 (admin key), 409 (`amount_mismatch`), 500 (error interno); `email_delivery.success` indica envío de correo.

---

## Prioridad 2 — aclaraciones de bajo bloqueo

### 15. Legacy
✅ Confirmado:
- `/api/webhook/chatbot-register` es **legacy**: guarda `plan = "contacto"` (no `"digital"`), actualiza por email y no maneja precio/QR/correo → **no usar** para $35.
- `/api/bridge/register-lead` **no está configurado** (faltan `EXTERNAL_API_SECRET` y `ACTIVAQR2_URL`) y es para otro sistema (ActivaQR2), no interviene en Contacto Digital.

### 16. Pre-registro y edición
✅ `pre_register` solo existe en `POST /api/vcard/register` (flujo web): `pre_register: true` + `status: "pendiente"` permite actualizar un registro existente si está `pendiente` o `cancelado`. **No existe en `bot-create`**.
✅ Edición: en BD se guarda `edit_uses_remaining = 2`, pero el código actual de edición lo ignora (`validate-code` responde `usesRemaining: "Ilimitado"`; `update` pone 999) → **ediciones ilimitadas con `edit_code`**.
✅ Medios: `POST /api/edit/validate-code` ({code, slug?}), `POST /api/edit/update` ({code, slug?, data}), `POST /api/edit/change-slug` ({code, current_slug, new_slug}).
⚠️ **Advertencia importante para ALL:** `edit/update` sobrescribe **todos** los campos con `data.campo ?? null`; el bot debe hacer `validate-code` → merge → enviar el objeto completo.
⚠️ **Pendiente César:** texto aprobado que debe decir el bot sobre edición y reenvío.

### 17. Formato de WhatsApp
✅ **`+593 991234567` SÍ se acepta.** `formatPhoneEcuador`:
- `0987654321` → `+593 987654321`
- `593987654321` → `+593 987654321`
- `+593 987654321` → `+593 987654321`
- Cualquier otro formato se devuelve tal cual.
En la vCard se usan solo dígitos con `+` al inicio. En `bot-create` solo se exige que no esté vacío. ALL puede enviar el original o el normalizado a `+593`.

### 18. Captcha, CSRF u otros headers
✅ No hay captcha ni CSRF. No se requieren headers adicionales a los indicados:
- JSON: `Content-Type: application/json`.
- Admin: `x-admin-key`.
- Externo: `x-api-key`.
- CRM: `x-crm-api-key`.
Llamadas desde backend (server-to-server) funcionan sin cookies/origen.

### 19. Staging con datos de prueba y limpieza
❌ No hay staging en el repo (un solo `.env`/BD). ⚠️ **Pendiente César:** si se crea entorno de pruebas, datos de prueba y responsable de limpieza.

### 20. Validación funcional y checklist
⚠️ **Pendiente César/Abel:** asignar responsable.
✅ Checklist propuesto:
1. Probar `bot-create` con `dry_run: true` (sin escrituras ni correos).
2. Crear con `order_id` único y verificar respuesta (`id`, `slug`, `edit_code`, `vcf_url`, `card_url`, `qr_url`).
3. Abrir `card_url` y descargar `vcf_url` (revisar foto, redes, etiquetas).
4. `send_email: true` con correo de prueba (si hay staging/buzón).
5. Reintentar con el mismo `order_id` → `action: "existing"`.
6. Probar errores: 401 (sin key), 400 (`confirmado` ausente), 409 (`expected_amount_cents` incorrecto).
7. Editar: `edit/validate-code` → `edit/update` (objeto completo) → `edit/change-slug`.
8. Consultar `GET /api/orders/status?clientTransactionId=<order_id>`.

---

## Anexo — Tabla rápida de endpoints de la integración

| Endpoint | Método | Auth | Uso para ALL |
|---|---|---|---|
| `/api/orders/bot-create` | POST | `x-admin-key` | Crear Contacto Digital (canónico) |
| `/api/vcard/validate-seller` | GET | — | Validar código de asesor |
| `/api/upload` | POST | — | Subir foto/logo → `foto_url` |
| `/api/generate-tags` | POST | — | Etiquetas SEO con IA |
| `/api/orders/prepare` | POST | — | Precio/centavos/referencia de pedido |
| `/api/orders/status` | GET | — | Estado/conciliación del pedido |
| `/api/send-vcard` | POST | `x-admin-key` | Reenviar correo con vCard + QR |
| `/api/vcard/[slug]` | GET | — | Archivo `.vcf` |
| `/card/[slug]` | GET | — | Página pública |
| `/api/external/vcard` | GET | `x-api-key` | Consultar contacto activo |
| `/api/external/registros` | GET | `x-api-key` | Listar contactos activos |
| `/api/edit/validate-code` | POST | `edit_code` | Verificar código y traer perfil |
| `/api/edit/update` | POST | `edit_code` | Actualizar perfil (enviar objeto completo) |
| `/api/edit/change-slug` | POST | `edit_code` | Cambiar slug |
| `/api/vcard/feedback` | POST/GET | `code` (para GET) | Opiniones del contacto |
| `/api/vcard/check-footprint` | GET | — | Ver si un vendedor visitó al lead |
| `/api/consentimiento` | POST | — | Registrar consentimiento LOPDP |

---

## Preguntas que quedan abiertas para César

| # | Tema | Qué falta definir |
|---|---|---|
| 1 | Deploy | Confirmar si el commit actual está desplegado y commitear `docs/` |
| 3 | Staging | Si se crea entorno de pruebas y cómo se entregan credenciales |
| 4 | FAQ/Textos | Texto aprobado de precios/métodos y actualizar FAQ 048/049/050/053 |
| 5 | LOPDP | Datos que ALL puede guardar en Hito 6, retención, confirmación y bajas |
| 9 | Correo | Buzón de pruebas/staging y contenido aprobado del correo |
| 10 | Credenciales | Entrega por canal seguro y política de rotación |
| 11 | Campañas | Si `origen`/`atribucion_referente` tendrán valores permitidos |
| 16 | Edición | Texto aprobado sobre edición/reenvío |
| 19 | Staging | Datos de prueba y limpieza |
| 20 | Validación | Responsable de la validación funcional |

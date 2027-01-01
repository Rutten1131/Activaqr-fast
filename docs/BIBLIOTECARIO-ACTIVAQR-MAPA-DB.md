# Bibliotecario ActivaQR · mapa real de la base de producción

**Fecha:** 31-dic-2026
**Base:** MySQL de producción de ActivaQR (consulta real `SHOW TABLES` / `DESCRIBE`, 25 tablas).
**Referencia:** `ABEL-ACTIVAQR-BIBLIOTECARIO-58.md` (diseño de separación del historial de ActivaQR y el transporte de WhatsApp).

---

## 1. Regla principal: no duplicar lo que ya existe

Antes de crear cualquier tabla o fila nueva, revisar esta lista. ActivaQR **ya tiene** tablas para:

- registros/clientes de vCards,
- descargas de `.vcf`,
- pagos (PayPal, PayPhone, transferencia con OCR),
- conversaciones/leads/sesiones del bot WhatsApp actual de ActivaQR,
- vendedores, comisiones, menús, etc.

No se debe crear una tabla paralela de clientes, vCards, descargas ni pagos. Solo se creará algo nuevo si el contrato del Bibliotecario exige un dato que **no existe** (ver sección 4).

---

## 2. Inventario actual de la DB de producción (25 tablas)

### 2.1 Clientes, vCards y descargas

| Tabla | Filas aprox. | Uso real |
|---|---:|---|
| `registraya_vcard_registros` | 150 | Ficha completa del Contacto Digital: `id` (UUID), `slug`, `nombre`, `email`, `whatsapp`, `plan`, `status`, `paid_at`, `payment_method`, `total_amount`, `currency`, `payment_reference`, `client_transaction_id`, `payphone_transaction_id`, `edit_code`, `seller_id`, `foto_url`, `comprobante_url`, `created_at`, etc. |
| `vcard_downloads_log` | 671 | Registro de descargas de `.vcf`: `id`, `slug`, `method`, `ip_address`, `user_agent`, `created_at`. **Esto es lo que ya existe de “descargas de vcf”.** |
| `vcard_feedbacks` | — | Feedback de tarjetas. |
| `registraya_vcard_field_visits` | 21 | Visitas de campo de vendedores (CRM comercial, no chat del bot). |
| `registraya_vcard_follow_ups` | 10 | Seguimientos de vendedores. |
| `registraya_vcard_strategic_cards` | — | Tarjetas estratégicas. |

### 2.2 Pagos

| Tabla | Filas aprox. | Uso real |
|---|---:|---|
| `registraya_payment_orders` | 16 | Intenciones y pagos de ALL/chatbot: `order_id`, `provider` (`paypal`/`payphone`/`transfer`), `status` (`created`/`pending`/`verified`/`failed`/`cancelled`), `amount_cents`, `currency`, `buyer_*`, `provider_order_id`, `provider_transaction_id`, `approve_url`, `public_token`, `receipt_url`, `raw_payload`, `vcard_registro_id`, `verified_at`, `created_at`. La transferencia guarda comprobante y resultado OCR en `raw_payload`. |
| `registraya_payment_method_changes` | — | Nueva (auto-creada): idempotencia e historial de `POST /api/payments/chat/change-method` (`idempotency_key` único, `order_id`, `previous_method`, `new_method`, `previous_row_id`, `new_row_id`, `previous_payment_invalidated`, `status`, `response_json`). |

### 2.3 Bot / WhatsApp actual de ActivaQR

| Tabla | Filas aprox. | Uso real |
|---|---:|---|
| `registraya_whatsapp_sessions` | 10 | Estado por `jid`: `last_interaction`, `last_human_interaction`, `bot_muted_until`, `bot_state`, `bot_metadata`. |
| `registraya_whatsapp_messages` | 209 | Historial de mensajes del bot actual: `id`, `jid`, `role`, `content`, `created_at`. |
| `registraya_whatsapp_leads` | 11 | Lead/perfil conversacional: `jid`, nombre/negocio/profesión/ciudad, `interes`, `estado_conversacion`, `deep_profile`, `notas`, `registration_json`, `registration_step`, `bot_mode`. |
| `registraya_whatsapp_message_queue` | 0 | Cola de entrada del bot actual (`jid`, `push_name`, `combined_content`, `processed`). |

> ⚠️ Estas 4 tablas son del bot propio de ActivaQR. **No son automáticamente el historial multi-empresa de ALL/CRM V2.** Se pueden reutilizar si el contrato acordado les da el mismo significado; si no, no se deben mezclar conversaciones de otros negocios ahí.

### 2.4 Vendedores y comercial

- `registraya_vcard_sellers` (8): vendedores, códigos, modalidad, comisión, datos bancarios, `password` (sensible).
- `registraya_comisiones` (0), `registraya_seller_terms_acceptances`, `ventas_leads` (1), `registraya_aliados`, `registraya_casos_exito`.
- `registraya_pipeline_restaurantes`, `registraya_menu_categorias`, `registraya_menu_productos`, `registraya_menu_onboarding`.
- `feria_negocios`, `feria_votos`, `consentimientos`, `contratos`.

---

## 3. Lo que el documento del Bibliotecario pide y lo que NO existe aún

El documento `ABEL-ACTIVAQR-BIBLIOTECARIO-58.md` habla de:

- `qr_vcard_scan`, `qr_vcard_trigger`, `discovery_lead_id`, `researchData.activaqr`: **esos nombres NO existen en la MySQL de ActivaQR**; son del CRM V2 (otra base/otro sistema). No buscarlos aquí.
- Operaciones del Bibliotecario:
  1. **Registrar solicitud** de vCard (conexión, proveedor, ID de mensaje, referencia de tarjeta, remitente limitado al servicio, hora).
  2. **Registrar resultado** (ID de solicitud, ID de intento, estado, fecha, evidencia).
  3. **Consultar historial** (ámbito autorizado, periodo, filtros, paginación).

Hoy en la DB de ActivaQR:

- ✅ Existe la **ficha de vCard** (`registraya_vcard_registros`).
- ✅ Existe el **log de descargas .vcf** (`vcard_downloads_log`).
- ✅ Existe el **pago** (`registraya_payment_orders`).
- ✅ Existe el **historial del bot actual** (`registraya_whatsapp_messages`, `sessions`, `leads`).
- ❌ **No existe** una tabla dedicada de “solicitud de vCard + intento de envío + resultado/entrega” con idempotencia por `conexión + proveedor + ID mensaje + referencia tarjeta`. Eso es lo que falta definir antes de crear.

### Implementado (31-dic-2026) · Opción A: servicio Bibliotecario

Se crearon **solo 2 tablas nuevas** (auto-creadas con `CREATE TABLE IF NOT EXISTS` en el primer uso, sin tocar las existentes):

- `registraya_vcard_requests`: solicitud de vCard con clave idempotente única `(connection_id, provider, message_id, card_reference)`, `content_hash` para detectar contenido incompatible, `vcard_registro_id` enlazado por `slug` si existe, `sender_ref`, `requested_at`, `status`, `last_attempt_id`, `raw_payload`, fechas.
- `registraya_vcard_request_attempts`: intentos/resultados de una solicitud (`request_id`, `attempt_id` único por solicitud, `status`, `occurred_at`, `evidence`).

Endpoints implementados (auth: header `x-api-key`, valor `BIBLIOTECARIO_API_KEY` o, mientras no exista, `EXTERNAL_API_KEY`):

| Operación | Endpoint | Body / Query | Respuesta |
|---|---|---|---|
| Registrar solicitud | `POST /api/bibliotecario/vcard-requests` | `{ connection_id, provider, message_id, card_reference, sender_ref, requested_at?, metadata? }` | 201 `action:"created"` / 200 `action:"repeated"` / 409 `conflict` / 400 validación |
| Registrar resultado | `POST /api/bibliotecario/vcard-requests/[id]/attempts` | `{ attempt_id, status: "accepted"\|"sent"\|"delivered"\|"failed"\|"rejected"\|"pending", occurred_at?, evidence? }` | 201 `action:"created"` / 200 `action:"repeated"` / 409 `conflict`; actualiza `request_status` |
| Consultar historial | `GET /api/bibliotecario/vcard-requests?connection_id=&provider=&message_id=&card_reference=&sender_ref=&status=&from=&to=&page=&limit=&include_attempts=true` | filtros + paginación | `{ success, requests:[{...,attempts:[...]}], pagination:{page,limit,total,has_more} }` |

Probado local: crear → 201; repetir mismo contenido → 200 `repeated` sin duplicar; mismo ID con remitente distinto → 409 `conflict`; intento `accepted` → `delivered`; historial devuelve solicitud con 2 intentos. Filas de prueba eliminadas; tablas quedan listas.

- Enlaza por `card_reference` = `registraya_vcard_registros.slug` → `vcard_registro_id` cuando existe; **no copia ni modifica** la ficha comercial de Objetivo.
- No crea tablas de clientes, vCards, pagos ni descargas nuevas: usa las existentes.

---

### Implementado (31-dic-2026) · Conversaciones y ficha de Contacto Digital (v1, MySQL, misma base `activaqr_prod`)

Tablas nuevas (solo `CREATE TABLE IF NOT EXISTS`, sin tocar las existentes; prefijo `registraya_cd_`):
`registraya_cd_contacts`, `registraya_cd_contact_identities`, `registraya_cd_conversations`, `registraya_cd_conversation_turns`, `registraya_cd_conversation_messages`, `registraya_cd_message_display`, `registraya_cd_product_dossiers`, `registraya_cd_correction_witnesses`, `registraya_cd_card_email_choices`, vista `registraya_cd_v_crm_product_dossier` y auditoría `bibliotecario_access_log`.

Endpoints (`x-api-key` = `BIBLIOTECARIO_API_KEY` o `EXTERNAL_API_KEY`; `company_id` + `product_id` UUID obligatorios; envelope `ok/status/code/version/trace_id/data`):

| Operación | Endpoint |
|---|---|
| Abrir/crear conversación (idempotente por `connection_id+provider+external_conversation_id`) y contacto | `POST /api/bibliotecario/v1/conversations` |
| Leer conversación, contacto y turnos | `GET /api/bibliotecario/v1/conversations/[id]?company_id=&product_id=` |
| Guardar turno (idempotente por `turn_key`) y actualizar `state` | `POST /api/bibliotecario/v1/conversations/[id]/turns` · `PATCH .../turns/[turnId]` |
| Guardar mensaje (`shown:true` crea `message_display`) y leer mensajes (filtro `only_displayed`) | `POST/GET /api/bibliotecario/v1/conversations/[id]/messages` |
| Guardar ficha con evidencia H5 + `correction_witness` obligatorio (nueva versión + testigo en transacción) | `PUT /api/bibliotecario/v1/dossiers` |
| Leer ficha vigente (`registraya_cd_v_crm_product_dossier`) | `GET /api/bibliotecario/v1/dossiers?company_id=&product_id=&card_reference=` |
| Decisión de correo público (`publish` siempre `true`, `chosen_at`) | `POST/GET /api/bibliotecario/v1/card-email-choices` |
| Historial de versiones de la ficha con testigos | `GET /api/bibliotecario/v1/dossiers/history?company_id=&product_id=&card_reference=` |
| H1 · Actualización parcial del contacto (solo campos enviados; `null` limpia) | `PATCH /api/bibliotecario/v1/contacts/{id}` |
| Continuidad WhatsApp · resolver (solo lectura) / registrar (idempotente) | `GET/POST /api/bibliotecario/v1/whatsapp-continuity` (tabla `whatsapp_continuity`) |
| Reset de pruebas SOLO conversaciones del contacto autorizado (`TEST_RESET_ENABLED=1` + `TEST_RESET_ALLOWED_CONTACTS` + `TEST_RESET_ALLOWED_WHATSAPP`) | `POST /api/bibliotecario/v1/test/reset` |

H1 (cliente único): `registraya_cd_contacts` recibió columnas aditivas nullable de perfil (`tipo_perfil`, `nombre`, `nombres`, `apellidos`, `nombre_negocio`, `empresa`, `ocupacion`, `cargo`, `ciudad`), contacto (`whatsapp`, `email`, `direccion`, `web`), contenido (`bio`, `productos_servicios`, `etiquetas`, redes, `menu_digital`, `foto_url`) y emisión (`card_reference` única, `vcard_registro_id`). `POST /api/orders/bot-create` acepta `contact_id` y `card_reference`, mapea `ocupacion`→`profesion`, reserva la referencia y la usa como `slug` (si está ocupada → `409 card_reference_taken`). Las tablas de ficha (`registraya_cd_product_dossiers` etc.) se conservan pero ya no son parte del flujo de ALL.

Contrato completo y ejemplos: `docs/BIBLIOTECARIO-CONTRATO-V1.md` y `docs/bibliotecario-openapi.yaml`.
Ámbitos fijos: `company_id` `74a8c00d-76cd-4161-b4b2-d3fd0b257168`; `product_id` producción `c00755dd-3c9b-4465-8d76-1fba6890dad6`, pruebas `36071772-c042-49cd-ba2a-da79fedbd4cb`; `connection_id` `all-contacto-digital-prod`/`all-contacto-digital-test`; `provider` `whatsapp`. Allowlist en VPS vía `BIBLIOTECARIO_ALLOWED_SCOPES`.

Archivos: `lib/bibliotecario-contacto.ts`, `lib/bibliotecario-http.ts`, `scripts/bibliotecario/001_contacto_digital_schema.sql`, `scripts/bibliotecario/002_grants.sql`, `scripts/bibliotecario-migrate.mjs`, `scripts/bibliotecario-acceptance-v1.mjs`.
Probado local: 27/27 comprobaciones OK (crear/repetir/conflicto, mensajes mostrados, ficha v1→v2 con testigo, aislamiento entre ámbitos, auth y validación de scope); filas de prueba eliminadas. En VPS aplicar `node scripts/bibliotecario-migrate.mjs` tras desplegar (o se auto-crean al primer uso).

---

## 4. Cómo dar acceso (recomendación)

### Opción recomendada (la que pide el documento): servicio Bibliotecario en ActivaQR

ALL/CRM **no** recibe usuario/contraseña de MySQL. ActivaQR expone un servicio/API interno con operaciones cerradas y autenticación de servicio (`x-api-key`/token de servicio):

- `registrar_solicitud` (idempotente; mismo ID con contenido incompatible → conflicto).
- `registrar_resultado` (no crea otra solicitud; separa aceptación de entrega).
- `consultar_historial` (ámbito autorizado, periodo, filtros, paginación; sin filas completas por defecto).
- Operaciones ya existentes: `POST /api/orders/bot-create`, `GET /api/payments/status`, `POST /api/payments/chat/create`, etc.

Reglas: credenciales solo en el servidor, nunca SQL generado por el modelo, separar lectura/alta/corrección, respuestas filtradas y trazabilidad. Esto cumple el “acceso cerrado” del documento.

### Opción alternativa (solo si César autoriza acceso directo a MySQL)

Si ALL corre en el VPS y se decide unificar todo en la misma MySQL de producción:

- Crear un usuario MySQL **dedicado y mínimo** (no root, no admin), por ejemplo `all_bibliotecario`, limitado por IP del VPS.
- Permisos solo sobre las tablas/vistas necesarias: `SELECT` en `registraya_vcard_registros` (campos permitidos), `vcard_downloads_log`, `registraya_payment_orders`; `SELECT/INSERT/UPDATE` solo en las tablas de solicitudes/resultados si se crean.
- **No** dar acceso a `registraya_vcard_sellers.password`, `consentimientos`, `contratos` ni tablas de otros negocios sin autorización.
- Credenciales solo en el `.env` del backend de ALL en el VPS; nunca en frontend, prompt, repo ni chat.
- Aun así, el documento recomienda la opción de servicio cerrado; el acceso directo a DB se salta el contrato y la auditoría por operación.

### Lo que falta confirmar antes de ejecutar

1. ¿ALL solo necesita **leer** (historial/descargas/clientes) o también **escribir** solicitudes/resultados?
2. ¿Puede trabajar con las tablas existentes (`registraya_vcard_registros`, `vcard_downloads_log`, `registraya_payment_orders`, `registraya_whatsapp_*`) o necesita el contrato de solicitudes/intentos nuevo?
3. ¿César autoriza la Opción A (servicio Bibliotecario) o la Opción B (usuario MySQL restringido)?
4. Si es acceso directo: IP pública del VPS de ALL para permitirla en MySQL y nombre de usuario/acceso a crear.
5. Si es servicio: qué operaciones exactas y qué campos devolver como mínimo.

### Pendiente de definir con el otro programador: datos del cliente (mensajes/recordatorios/productos)

- **Perfil, productos/servicios y estado de pago del cliente:** ya están en `registraya_vcard_registros` (`productos_servicios`, `plan`, `status`, `paid_at`, `total_amount`, etc.) y `registraya_payment_orders`. No crear tablas paralelas.
- **Mensajes de conversación:** ya existen `registraya_whatsapp_messages`, `registraya_whatsapp_sessions`, `registraya_whatsapp_leads` (uso actual del bot de ActivaQR). Si ALL las va a usar como su historial, hay que acordar que sea el único escritor y si necesita campos extra (empresa, producto, canal), para agregarlos sin duplicar.
- **Recordatorios por cliente:** NO existe una tabla general de recordatorios del bot (solo `registraya_vcard_follow_ups` para visitas de vendedores). Si ALL necesita guardar recordatorios/seguimientos de clientes, falta que el otro programador pase los campos exactos para crear UNA tabla nueva (p. ej. `registraya_client_reminders`) y su operación en el Bibliotecario.

---

## 5. Nota de transferencia con OCR

El módulo de pagos (`registraya_payment_orders`) ya ejecuta OCR con Gemini al subir el comprobante de transferencia (`lib/transfer-ocr.ts`): valida monto exacto (USD 40.25), moneda, cuenta destino/titular/banco, fecha, estado y referencia única. Si coincide, el pago pasa a `verified` automáticamente; ALL lo ve con `GET /api/payments/status` y sigue con `bot-create` para entregar la vCard. Si no coincide, queda `pending` para revisión manual en `/admin` → **Pagos Chatbot**. No requiere tablas nuevas: usa `registraya_payment_orders.receipt_url` y `raw_payload`.

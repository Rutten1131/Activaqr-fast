# Contrato de integración ALL ↔ ActivaQR · Contacto Digital · v1.0

**Fecha:** 31-dic-2026
**Base URL producción:** `https://activaqr.com`
**Estado:** contrato vigente para implementación. ActivaQR es el único registro persistente de conversaciones y fichas de Contacto Digital; ALL consume y escribe exclusivamente por estas APIs (sin acceso a MySQL ni tablas propias en ActivaQR).
**Versión de esquema OpenAPI:** [`docs/bibliotecario-openapi.yaml`](./bibliotecario-openapi.yaml)

---

## 0. Resumen de decisiones cerradas

| Tema | Decisión |
|---|---|
| Fuente de verdad | Solo ActivaQR (MySQL `activaqr_prod`, tablas `registraya_cd_*`). ALL no mantiene una segunda base operativa equivalente. |
| Correo del cliente | **Siempre público.** `card-email-choices` registra el correo con `publish: true`. `publish` es opcional (por defecto `true`); enviar `publish: false` se rechaza con `400 publish_not_allowed`. No existe modo "ocultar correo". |
| Historial de ficha | `GET /api/bibliotecario/v1/dossiers` devuelve la ficha vigente; `GET /api/bibliotecario/v1/dossiers/history` devuelve todas las versiones con su `correction_witness`. |
| Reanudar conversación | `POST /api/bibliotecario/v1/conversations` con el mismo `external_conversation_id` devuelve la conversación existente (`repeated`) e incluye su `id`. Luego `GET /conversations/{id}`, `GET /conversations/{id}/messages`, `GET /dossiers`, `GET /card-email-choices`. |
| Staging | No existe. La prueba conjunta usa el `product_id` de pruebas y prefijos `TEST-ALL-<runId>-`; Abel limpia por SQL las filas de ese ámbito al terminar (no hay endpoint `DELETE`). |
| Recordatorios por cliente | No hay tabla; no forma parte de v1. Si se necesitan, ALL envía los campos exactos primero. |
| `conversation_context`, `extracted_fact`, `aclaracion_mostrada`, `handoff`, `attribution`, `checkout_version` | Se quedan del lado de ALL en v1. |

---

## 1. Autenticación, ámbito y convenciones

### 1.1 Credenciales (se entregan solo por canal seguro; nunca en este documento)
| Credencial | Header | Aplica a |
|---|---|---|
| `BIBLIOTECARIO_API_KEY` | `x-api-key: <key>` | Todo `/api/bibliotecario/**` (v1 conversaciones/ficha/correo y `vcard-requests`) |
| `ADMIN_API_KEY` | `x-admin-key: <key>` | `/api/payments/**` y `/api/orders/bot-create` |

La credencial del Bibliotecario permite únicamente los ámbitos autorizados listados en 1.2. No tiene acceso a MySQL ni a otras tablas de ActivaQR. Si el header falta o la clave no coincide: `401`.

### 1.2 Ámbitos fijos (UUID y conexión)
| Valor | Producción | Pruebas conjuntas (sin staging) |
|---|---|---|
| `company_id` | `74a8c00d-76cd-4161-b4b2-d3fd0b257168` | `74a8c00d-76cd-4161-b4b2-d3fd0b257168` |
| `product_id` | `c00755dd-3c9b-4465-8d76-1fba6890dad6` | `36071772-c042-49cd-ba2a-da79fedbd4cb` |
| `connection_id` | `all-contacto-digital-prod` | `all-contacto-digital-test` |
| `provider` | `whatsapp` | `whatsapp` |

- Los cuatro valores son estables. Solo cambia `product_id` (y `connection_id`) entre producción y pruebas para aislar los datos de prueba.
- `/api/bibliotecario/v1/**`: `company_id` y `product_id` son **obligatorios** (UUID válidos) en el body (POST/PUT/PATCH) o en query (GET). Si faltan → `403 DENIED missing_scope`; si no son UUID → `400 FAIL invalid_scope`; si el par no está autorizado → `403 DENIED scope_not_allowed`.
- `/api/bibliotecario/vcard-requests**`: **no** usan `company_id`/`product_id`. Se identifican por `connection_id` + `provider` (y el resto de sus campos).

### 1.3 Envelope de `/api/bibliotecario/**`
Los endpoints v1 devuelven siempre:
```json
{
  "ok": true,
  "status": "OK",
  "code": "created",
  "version": "v1",
  "trace_id": "uuid-de-la-peticion",
  "data": {},
  "message": null
}
```
| Campo | Tipo | Significado |
|---|---|---|
| `ok` | boolean | `true` solo para `OK` y `EMPTY` |
| `status` | string | `OK` (éxito con datos) · `EMPTY` (consulta válida sin resultados) · `DENIED` (sin permiso/ámbito) · `FAIL` (validación/conflicto/error) |
| `code` | string | código estable de resultado/error |
| `version` | string | `"v1"` |
| `trace_id` | UUID | identificador de la petición (también en auditoría) |
| `data` | object/null | datos |
| `message` | string/null | mensaje legible |

`vcard-requests`, pagos y `bot-create` usan el formato legacy documentado en su sección (`success`, `error`, `code`), sin envelope v1.

### 1.4 Convenciones de datos
- Fechas: ISO 8601 UTC (`2026-12-31T18:30:00.000Z`); `null` si no aplica.
- IDs UUID en minúsculas (`CHAR(36)`).
- Dinero: enteros en **centavos** (`amount_cents`) y texto con 2 decimales (`amount_usd`).
- `metadata`, `evidence_chain`, `correction_witness.changed_fields/previous_values/new_values` se guardan como JSON serializado en texto; al enviarlos pueden ser objeto/array JSON y al leerlos se devuelven como **string JSON** (o `null`).
- `provider` siempre en minúsculas (`whatsapp`).
- Idempotencia: repetir la misma petición devuelve `200` con `code: "repeated"` (o `action: "repeated"` / `existing` según endpoint) sin duplicar; mismo identificador con contenido incompatible → `409 conflict`.

---

## 2. Conversaciones y contactos

### 2.0 H1 · Fila única del cliente (`registraya_cd_contacts`)

Columnas **aditivas** (todas nullable, no modifican ni reutilizan columnas existentes; compatibles con filas previas):
- **Perfil:** `tipo_perfil` (`persona`|`negocio`), `nombre`, `nombres`, `apellidos`, `nombre_negocio`, `empresa`, `ocupacion`, `cargo`, `ciudad`
- **Contacto:** `whatsapp`, `email`, `direccion`, `web`
- **Contenido:** `bio`, `productos_servicios`, `etiquetas`, `google_business`, `instagram`, `facebook`, `linkedin`, `tiktok`, `youtube`, `x`, `menu_digital`, `foto_url`
- **Emisión:** `card_reference` (reserva única por contacto), `vcard_registro_id`
- Al emitir la vCard, `ocupacion` se mapea a `profesion`.

`GET /api/bibliotecario/v1/conversations/{id}` devuelve en `data.contact` todos estos campos (además de `id`, `company_id`, `product_id`, `external_ref`, `display_name`, `metadata`, `created_at`, `updated_at`).

### 2.0.1 `PATCH /api/bibliotecario/v1/contacts/{id}` — actualización parcial del contacto
Header `x-api-key`. Body: `company_id`, `product_id` (obligatorios), `source_message_id` (opcional, ≤191, solo trazabilidad en auditoría) y cualquiera de los campos editables: `external_ref`, `display_name`, `metadata`, `tipo_perfil`, `nombre`, `nombres`, `apellidos`, `nombre_negocio`, `empresa`, `ocupacion`, `cargo`, `ciudad`, `whatsapp`, `email`, `direccion`, `web`, `bio`, `productos_servicios`, `etiquetas`, `google_business`, `instagram`, `facebook`, `linkedin`, `tiktok`, `youtube`, `x`, `menu_digital`, `foto_url`, `card_reference`.
- Solo cambia los campos enviados; lo omitido permanece igual.
- Un `null` explícito limpia ese campo.
- No exige ficha, `correction_witness` ni `evidence_chain`.
- `vcard_registro_id` no es editable por PATCH (lo asigna `bot-create`).
- `card_reference` se normaliza a slug (`a-z0-9-`) y si ya está reservada por otro contacto → `409 card_reference_taken`.
- **Identidades (H2/H3):** opcionalmente `identity: { channel, value }` (o `identities: [{channel,value}, ...]`) asocia una identidad nueva al contacto sin crear otro cliente. `channel` acepta cualquier texto ≤40 (p. ej. `"web"`, `"whatsapp"`, `"email"`); `value` ≤191 (p. ej. UUID técnico o teléfono normalizado). Si esa identidad ya pertenece a otro contacto del mismo ámbito → `409 identity_conflict` (no hay fusión automática). Si ya pertenece a este mismo contacto, no duplica.
- Devuelve el contacto completo actualizado.

Ejemplo:
```json
{
  "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
  "product_id": "36071772-c042-49cd-ba2a-da79fedbd4cb",
  "source_message_id": "wamid.HBgMNTkz...",
  "nombres": "Juan Carlos",
  "ocupacion": "Electricista",
  "email": "prueba@example.invalid"
}
```
**200 `OK`** (`code: "updated"`, o `"unchanged"` si no se envió ningún campo editable):
```json
{
  "ok": true,
  "status": "OK",
  "code": "updated",
  "version": "v1",
  "trace_id": "a1b2c3d4-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
  "data": {
    "action": "updated",
    "contact": {
      "id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
      "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
      "product_id": "36071772-c042-49cd-ba2a-da79fedbd4cb",
      "external_ref": "TEST-ALL-RUN1-CT-0001",
      "display_name": "Juan Pérez",
      "metadata": null,
      "tipo_perfil": "persona",
      "nombre": null,
      "nombres": "Juan Carlos",
      "apellidos": "Pérez",
      "nombre_negocio": null,
      "empresa": null,
      "ocupacion": "Electricista",
      "cargo": null,
      "ciudad": null,
      "whatsapp": "593999000111",
      "email": "prueba@example.invalid",
      "direccion": null,
      "web": null,
      "bio": null,
      "productos_servicios": null,
      "etiquetas": null,
      "google_business": null,
      "instagram": null,
      "facebook": null,
      "linkedin": null,
      "tiktok": null,
      "youtube": null,
      "x": null,
      "menu_digital": null,
      "foto_url": null,
      "card_reference": null,
      "vcard_registro_id": null,
      "created_at": "2026-12-31T18:30:00.000Z",
      "updated_at": "2026-12-31T19:00:00.000Z"
    }
  },
  "message": null
}
```
**Errores:** `200 EMPTY contact_not_found` (no existe o es de otro ámbito); `400 FAIL invalid_body|invalid_scope|invalid_length|invalid_card_reference|invalid_identity|missing_scope` no (missing_scope/denied son 403); `401 DENIED unauthorized`; `403 DENIED missing_scope|scope_not_allowed`; `409 FAIL card_reference_taken|identity_conflict`; `500 FAIL internal_error`.
```json
{ "ok": false, "status": "FAIL", "code": "card_reference_taken", "version": "v1", "trace_id": "b2c3d4e5-6f7a-4b8c-9d0e-1f2a3b4c5d6e", "data": null, "message": "La card_reference ya está reservada por otro contacto." }
```

### 2.0.2 `GET/POST /api/bibliotecario/v1/whatsapp-continuity` — continuidad contacto + producto → conversación

Tabla `whatsapp_continuity` (`company_id`, `product_id`, `contact_id`, `conversation_id`, `created_at`, `updated_at`). Guarda una sola conversación canónica por `(company_id, product_id, contact_id)` y una conversación solo puede pertenecer a un contacto/producto. No devuelve datos personales (ni teléfonos, correos, perfiles ni mensajes).

**Resolver — `GET /api/bibliotecario/v1/whatsapp-continuity?company_id=&product_id=&contact_external_ref=ALL-...`** (header `x-api-key`; solo lectura)

**200 `found: true`**:
```json
{
  "ok": true,
  "status": "OK",
  "code": "found",
  "version": "v1",
  "trace_id": "c0ffee00-1111-4222-8333-444444444444",
  "data": {
    "found": true,
    "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
    "product_id": "36071772-c042-49cd-ba2a-da79fedbd4cb",
    "contact_id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
    "conversation_id": "0d1f2a3b-4c5d-4e6f-8a7b-9c0d1e2f3a4b",
    "contact_external_ref": "ALL-11111111-2222-4333-8444-555555555555",
    "external_conversation_id": "ALL-aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee",
    "created_at": "2027-01-01T00:00:00.000Z",
    "updated_at": "2027-01-01T00:00:00.000Z"
  }
}
```
**200 `found: false`** (contacto inexistente: `contact_id: null`; si el contacto existe pero no hay correspondencia, `contact_id` es su UUID interno):
```json
{
  "ok": true,
  "status": "OK",
  "code": "not_found",
  "version": "v1",
  "trace_id": "c0ffee00-1111-4222-8333-444444444444",
  "data": {
    "found": false,
    "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
    "product_id": "36071772-c042-49cd-ba2a-da79fedbd4cb",
    "contact_id": null,
    "conversation_id": null,
    "contact_external_ref": "ALL-11111111-2222-4333-8444-555555555555",
    "external_conversation_id": null,
    "created_at": null,
    "updated_at": null
  }
}
```

**Registrar — `POST /api/bibliotecario/v1/whatsapp-continuity`** (header `x-api-key`). Body:
```json
{
  "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
  "product_id": "36071772-c042-49cd-ba2a-da79fedbd4cb",
  "contact_external_ref": "ALL-11111111-2222-4333-8444-555555555555",
  "external_conversation_id": "ALL-aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee"
}
```
- **201 `created`**: `{ "ok": true, "status": "OK", "code": "created", "version": "v1", "trace_id": "...", "data": { ...mismo objeto que GET found:true... } }`.
- **200 `repeated`**: misma correspondencia exacta → mismo `data`, no modifica `created_at`.
- **409 `continuity_conflict`**: el contacto/producto ya tiene otra conversación; no sobrescribe:
```json
{
  "ok": false,
  "status": "FAIL",
  "code": "continuity_conflict",
  "version": "v1",
  "trace_id": "...",
  "data": {
    "existing": {
      "found": true,
      "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
      "product_id": "36071772-c042-49cd-ba2a-da79fedbd4cb",
      "contact_id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
      "conversation_id": "0d1f2a3b-4c5d-4e6f-8a7b-9c0d1e2f3a4b",
      "contact_external_ref": "ALL-11111111-2222-4333-8444-555555555555",
      "external_conversation_id": "ALL-bbbbbbbb-cccc-4ddd-8eee-ffffffffffff",
      "created_at": "2027-01-01T00:00:00.000Z",
      "updated_at": "2027-01-01T00:00:00.000Z"
    }
  },
  "error": "El contacto ya tiene otra conversación registrada para este producto.",
  "message": "El contacto ya tiene otra conversación registrada para este producto."
}
```
- **409 `conversation_already_bound`**: la conversación ya está asignada a otro contacto en `whatsapp_continuity`; sin cambios.
- **409 `conversation_contact_mismatch`**: la conversación no pertenece a ese contacto/producto.
- **404 `contact_not_found`** / **404 `conversation_not_found`**.
- **400** `invalid_body`, `missing_contact_external_ref`, `missing_external_conversation_id`, `invalid_length`, `invalid_scope`; **401** `unauthorized`; **403** `missing_scope` / `scope_not_allowed` (mismo patrón que el resto de v1; los errores incluyen `error` y `message`).
- Resolución de contacto: `registraya_cd_contacts` por `(company_id, product_id, external_ref = contact_external_ref)`. Conversación: `registraya_cd_conversations` por `(company_id, product_id, external_conversation_id)`. Concurrencia resuelta por las claves únicas de `whatsapp_continuity` (transacción + `ER_DUP_ENTRY` → `repeated` / `continuity_conflict` / `conversation_already_bound`).

### 2.0.3 `POST /api/bibliotecario/v1/test/reset` — reset EXCLUSIVO de pruebas para un contacto permitido

**Solo pruebas, apagado por defecto.** Requiere en el servidor:
- `TEST_RESET_ENABLED=1` (sin este flag → `403 test_reset_not_allowed`, no modifica nada).
- `TEST_RESET_ALLOWED_CONTACTS` = lista separada por comas de entradas `company_id:product_id:contact_external_ref` exactas (se configura por canal seguro; no se devuelve en respuestas ni logs). Si el contacto no está en la lista → `403 test_reset_not_allowed` sin revelar si existe.
- Header `x-api-key` (misma credencial del Bibliotecario) y ámbito `company_id`/`product_id` válido.

Body:
```json
{
  "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
  "product_id": "36071772-c042-49cd-ba2a-da79fedbd4cb",
  "contact_external_ref": "ALL-11111111-2222-4333-8444-555555555555"
}
```
**200 OK** (una transacción con bloqueo de tablas; solo afecta al `(company_id, product_id, contact_id)` permitido):
```json
{
  "ok": true,
  "status": "OK",
  "code": "reset",
  "version": "v1",
  "trace_id": "…",
  "data": {
    "reset": true,
    "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
    "product_id": "36071772-c042-49cd-ba2a-da79fedbd4cb",
    "contact_external_ref": "ALL-11111111-2222-4333-8444-555555555555",
    "reset_at": "2027-01-01T00:00:00.000Z",
    "already_clean": false,
    "removed": {
      "continuity": 1,
      "conversations": 1,
      "turns": 6,
      "messages": 12,
      "payments": 1,
      "vcard_requests": 0,
      "cards": 0,
      "contact_reset": true,
      "dossiers": 0,
      "card_email_choices": 0
    }
  }
}
```
- Repetición sobre contacto ya limpio: **200** con `code: "already_clean"`, contadores en `0`, `already_clean: true`, `contact_reset: true`; no crea ni modifica nada.
- **403 `test_reset_not_allowed`**: flag apagado o `contact_external_ref` fuera de la lista permitida (mismo error; no revela existencia del contacto).
- **404 `contact_not_found`**: contacto permitido pero inexistente en el ámbito.
- **400** `invalid_body`, `missing_contact_external_ref`, `invalid_length`, `invalid_scope`; **401** `unauthorized`; **403** `missing_scope` / `scope_not_allowed`; **500** `internal_error`.
- Qué limpia para el contacto permitido dentro de su `(company_id, product_id)`:
  - `whatsapp_continuity` del contacto/producto.
  - Todas las conversaciones del contacto en ese producto + `registraya_cd_conversation_turns`, `registraya_cd_conversation_messages` y `registraya_cd_message_display`.
  - Tarjetas (`registraya_vcard_registros`) vinculadas por `contact.vcard_registro_id` o `slug = contact.card_reference`; solicitudes de vCard (`registraya_vcard_requests`) e intentos ligados a esas tarjetas/slug; descargas asociadas.
  - Pagos: (a) cualquiera con `vcard_registro_id` de las tarjetas del contacto; (b) **no verificados** (`status <> 'verified'`) cuyo `buyer_email` coincida con el email del contacto o cuyos últimos 9 dígitos de `buyer_whatsapp` coincidan con los del teléfono del contacto. **Los pagos verificados sin relación con las tarjetas del contacto no se tocan.**
  - Ficha legacy (`registraya_cd_product_dossiers`, testigos, `registraya_cd_card_email_choices`) del contacto/producto.
  - Identidades del contacto (`registraya_cd_contact_identities`) y todos los campos de perfil/contacto/contenido/emisión del contacto (se conserva la fila con `id`, `company_id`, `product_id` y `external_ref`; `card_reference` y `vcard_registro_id` quedan `NULL`).
- No crea conversación/turno/mensaje/continuidad ni guarda `/reset` en historial.

### 2.1 `POST /api/bibliotecario/v1/conversations` — abrir o recuperar conversación
Header: `x-api-key`. Crea o recupera la conversación y, si se envía, el contacto/identidad.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `company_id` | UUID | sí | ámbito |
| `product_id` | UUID | sí | ámbito |
| `connection_id` | string ≤120 | sí | conexión de WhatsApp acordada |
| `provider` | string ≤40 | sí | `"whatsapp"` |
| `external_conversation_id` | string ≤191 | no | ID de conversación del canal; si se envía, la operación es idempotente por `(connection_id, provider, external_conversation_id)` |
| `contact_id` | UUID | no | contacto existente del mismo ámbito |
| `contact.external_ref` | string ≤191 | no | referencia externa del contacto (idempotente por ámbito) |
| `contact.display_name` | string ≤255 | no | nombre visible |
| `contact.metadata` | JSON | no | metadata del contacto |
| `contact.identity.channel` + `contact.identity.value` | string ≤40 / ≤191 | no | identidad del remitente (p. ej. `whatsapp` + teléfono, o `web` + UUID). Si ya existe se reutiliza el contacto; si se envía `contact_id` de un contacto existente, la identidad se asocia a ese contacto (sin duplicarlo); si pertenece a otro contacto → `409 identity_conflict` |
| `status` | string ≤30 | no | default `"open"` |
| `opened_at` | ISO date | no | default ahora |
| `metadata` | JSON | no | metadata de la conversación |

**Respuesta 201 `created`**
```json
{
  "ok": true,
  "status": "OK",
  "code": "created",
  "version": "v1",
  "trace_id": "b1f0c2d4-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
  "data": {
    "action": "created",
    "conversation": {
      "id": "0d1f2a3b-4c5d-4e6f-8a7b-9c0d1e2f3a4b",
      "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
      "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
      "contact_id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
      "connection_id": "all-contacto-digital-prod",
      "provider": "whatsapp",
      "external_conversation_id": "573001112233@s.whatsapp.net",
      "status": "open",
      "opened_at": "2026-12-31T18:30:00.000Z",
      "closed_at": null,
      "metadata": "{\"origen\":\"contacto_digital\"}",
      "created_at": "2026-12-31T18:30:00.000Z",
      "updated_at": "2026-12-31T18:30:00.000Z"
    },
    "contact": {
      "id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
      "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
      "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
      "external_ref": "CT-0001",
      "display_name": "Juan Pérez",
      "metadata": null,
      "created_at": "2026-12-31T18:30:00.000Z",
      "updated_at": "2026-12-31T18:30:00.000Z"
    }
  },
  "message": null
}
```
**Respuesta 200 `repeated`** (mismo `conversation`, `contact: null`)
```json
{
  "ok": true,
  "status": "OK",
  "code": "repeated",
  "version": "v1",
  "trace_id": "c2e1d3f4-6a7b-4c8d-9e0f-1a2b3c4d5e6f",
  "data": {
    "action": "repeated",
    "conversation": {
      "id": "0d1f2a3b-4c5d-4e6f-8a7b-9c0d1e2f3a4b",
      "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
      "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
      "contact_id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
      "connection_id": "all-contacto-digital-prod",
      "provider": "whatsapp",
      "external_conversation_id": "573001112233@s.whatsapp.net",
      "status": "open",
      "opened_at": "2026-12-31T18:30:00.000Z",
      "closed_at": null,
      "metadata": "{\"origen\":\"contacto_digital\"}",
      "created_at": "2026-12-31T18:30:00.000Z",
      "updated_at": "2026-12-31T18:30:00.000Z"
    },
    "contact": null
  },
  "message": null
}
```
**Errores**
| HTTP | status | code | Cuándo |
|---|---|---|---|
| 400 | FAIL | `invalid_body` | body no JSON/objeto |
| 400 | FAIL | `missing_connection_id` / `missing_provider` | faltan campos |
| 400 | FAIL | `invalid_length` / `invalid_date` | campo excede largo o fecha inválida |
| 400 | FAIL | `invalid_scope` | `company_id`/`product_id` no son UUID |
| 401 | DENIED | `unauthorized` | falta/mal `x-api-key` |
| 403 | DENIED | `missing_scope` | falta `company_id` o `product_id` |
| 403 | DENIED | `scope_not_allowed` | par no autorizado |
| 403 | DENIED | `scope_mismatch` | misma conversación externa pertenece a otro ámbito |
| 500 | FAIL | `internal_error` | fallo interno |

Ejemplo denegación:
```json
{ "ok": false, "status": "DENIED", "code": "missing_scope", "version": "v1", "trace_id": "d3f4a5b6-7c8d-4e9f-8a0b-1c2d3e4f5a6b", "data": null, "message": "Los campos \"company_id\" y \"product_id\" son obligatorios." }
```

### 2.2 `GET /api/bibliotecario/v1/conversations/{id}` — leer conversación, contacto y turnos
Query: `company_id`, `product_id` (obligatorios), `include_turns` (`false` para omitir turnos; default `true`).

**Respuesta 200 `OK`** (completa):
```json
{
  "ok": true,
  "status": "OK",
  "code": "ok",
  "version": "v1",
  "trace_id": "e4a5b6c7-8d9e-4f0a-9b1c-2d3e4f5a6b7c",
  "data": {
    "conversation": {
      "id": "0d1f2a3b-4c5d-4e6f-8a7b-9c0d1e2f3a4b",
      "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
      "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
      "contact_id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
      "connection_id": "all-contacto-digital-prod",
      "provider": "whatsapp",
      "external_conversation_id": "573001112233@s.whatsapp.net",
      "status": "open",
      "opened_at": "2026-12-31T18:30:00.000Z",
      "closed_at": null,
      "metadata": null,
      "created_at": "2026-12-31T18:30:00.000Z",
      "updated_at": "2026-12-31T18:30:00.000Z"
    },
    "contact": {
      "id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
      "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
      "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
      "external_ref": "CT-0001",
      "display_name": "Juan Pérez",
      "metadata": null,
      "created_at": "2026-12-31T18:30:00.000Z",
      "updated_at": "2026-12-31T18:30:00.000Z"
    },
    "turns": [
      {
        "id": "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
        "conversation_id": "0d1f2a3b-4c5d-4e6f-8a7b-9c0d1e2f3a4b",
        "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
        "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
        "turn_key": "turn-0001",
        "input_event_id": "2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e",
        "trace_id": "3c4d5e6f-7a8b-4c9d-8e0f-2a3b4c5d6e7f",
        "state": "answered",
        "turn_at": "2026-12-31T18:30:05.000Z",
        "metadata": null,
        "created_at": "2026-12-31T18:30:05.000Z",
        "updated_at": "2026-12-31T18:30:20.000Z"
      }
    ]
  },
  "message": null
}
```
**Respuesta 200 `EMPTY`** (no existe en ese ámbito):
```json
{ "ok": true, "status": "EMPTY", "code": "conversation_not_found", "version": "v1", "trace_id": "f5a6b7c8-9d0e-4a1b-8c2d-3e4f5a6b7c8d", "data": null, "message": "Conversación no encontrada en este ámbito." }
```

---

## 3. Turnos

### 3.1 `POST /api/bibliotecario/v1/conversations/{id}/turns` — guardar turno
| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `company_id`, `product_id` | UUID | sí | ámbito |
| `turn_key` | string ≤191 | no | idempotencia por conversación; mismo `turn_key` con contenido distinto → `409` |
| `input_event_id` | string ≤36 | no | UUID de correlación (sin FK) |
| `trace_id` | string ≤36 | no | UUID de correlación (sin FK) |
| `state` | string ≤40 | no | default `"received"` |
| `turn_at` | ISO date | no | default ahora |
| `metadata` | JSON | no | |

**201 `created`** (200 `repeated` con el mismo `data.turn` y `code: "repeated"`):
```json
{
  "ok": true, "status": "OK", "code": "created", "version": "v1",
  "trace_id": "a6b7c8d9-0e1f-4a2b-9c3d-4e5f6a7b8c9d",
  "data": {
    "action": "created",
    "turn": {
      "id": "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
      "conversation_id": "0d1f2a3b-4c5d-4e6f-8a7b-9c0d1e2f3a4b",
      "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
      "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
      "turn_key": "turn-0001",
      "input_event_id": "2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e",
      "trace_id": "3c4d5e6f-7a8b-4c9d-8e0f-2a3b4c5d6e7f",
      "state": "received",
      "turn_at": "2026-12-31T18:30:05.000Z",
      "metadata": null,
      "created_at": "2026-12-31T18:30:05.000Z",
      "updated_at": "2026-12-31T18:30:05.000Z"
    }
  },
  "message": null
}
```
**Respuestas de error:** `200 EMPTY code:"conversation_not_found"`; `400 missing_scope/invalid_scope/invalid_body/invalid_length/invalid_date`; `401 unauthorized`; `403 DENIED missing_scope|scope_not_allowed|scope_mismatch`; `409 FAIL conflict`; `500 FAIL internal_error`.
Ejemplo conflicto:
```json
{ "ok": false, "status": "FAIL", "code": "conflict", "version": "v1", "trace_id": "b7c8d9e0-1f2a-4b3c-8d4e-5f6a7b8c9d0e", "data": null, "message": "Ya existe un turno con ese turn_key pero con contenido incompatible." }
```

### 3.2 `PATCH /api/bibliotecario/v1/conversations/{id}/turns/{turnId}` — actualizar `state`
Body: `{ "company_id", "product_id", "state" }` (`state` obligatorio, ≤40).
**200** (código `updated` o `repeated` si ya tenía ese estado):
```json
{
  "ok": true, "status": "OK", "code": "updated", "version": "v1",
  "trace_id": "c8d9e0f1-2a3b-4c4d-9e5f-6a7b8c9d0e1f",
  "data": {
    "action": "updated",
    "turn": {
      "id": "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
      "conversation_id": "0d1f2a3b-4c5d-4e6f-8a7b-9c0d1e2f3a4b",
      "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
      "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
      "turn_key": "turn-0001",
      "input_event_id": "2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e",
      "trace_id": "3c4d5e6f-7a8b-4c9d-8e0f-2a3b4c5d6e7f",
      "state": "answered",
      "turn_at": "2026-12-31T18:30:05.000Z",
      "metadata": null,
      "created_at": "2026-12-31T18:30:05.000Z",
      "updated_at": "2026-12-31T18:30:20.000Z"
    }
  },
  "message": null
}
```
Errores: `200 EMPTY` (`conversation_not_found` o `turn_not_found`), `400 FAIL missing_state|invalid_body|invalid_scope`, `401`, `403 DENIED missing_scope|scope_not_allowed`.

---

## 4. Mensajes y mensajes mostrados

### 4.1 `POST /api/bibliotecario/v1/conversations/{id}/messages` — guardar mensaje
| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `company_id`, `product_id` | UUID | sí | ámbito |
| `role` | string | sí | exactamente `"user"` o `"assistant"` |
| `raw_text` | string | sí | texto del mensaje (≤500000) |
| `turn_id` | UUID | no | turno de la misma conversación |
| `message_key` | string ≤191 | no | idempotencia por conversación; mismo key con otro contenido → `409` |
| `shown` | boolean | no | default `false`; `true` crea/registra la marca en `message_display` |
| `shown_at` | ISO date | no | default ahora (solo si `shown:true`) |
| `display_key` | string ≤191 | no | clave de la marca de mostrado (default `message_key`) |
| `metadata` | JSON | no | |

**201 `created`**:
```json
{
  "ok": true, "status": "OK", "code": "created", "version": "v1",
  "trace_id": "d9e0f1a2-3b4c-4d5e-8f6a-7b8c9d0e1f2a",
  "data": {
    "action": "created",
    "message": {
      "id": "4d5e6f7a-8b9c-4d0e-9f1a-2b3c4d5e6f7a",
      "conversation_id": "0d1f2a3b-4c5d-4e6f-8a7b-9c0d1e2f3a4b",
      "turn_id": "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
      "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
      "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
      "role": "user",
      "raw_text": "Hola, quiero mi Contacto Digital",
      "message_key": "wa-msg-001",
      "shown": true,
      "shown_at": "2026-12-31T18:30:06.000Z",
      "metadata": null,
      "created_at": "2026-12-31T18:30:06.000Z",
      "updated_at": "2026-12-31T18:30:06.000Z"
    }
  },
  "message": null
}
```
**200 `repeated`**: mismo objeto, `code: "repeated"`, `data.action: "repeated"` (si se reenvía con `shown:true` y no estaba marcado, se agrega la marca y se devuelve `shown:true`).
**Errores:** `200 EMPTY conversation_not_found`; `400 FAIL invalid_body|missing_scope`... (ver 1.2), `invalid_role`, `missing_raw_text`, `invalid_length`, `invalid_turn_id`, `turn_not_found`, `invalid_date`; `401 DENIED unauthorized`; `403 DENIED missing_scope|scope_not_allowed`; `409 FAIL conflict`; `500 FAIL internal_error`.

Ejemplo de conflicto:
```json
{ "ok": false, "status": "FAIL", "code": "conflict", "version": "v1", "trace_id": "e0f1a2b3-4c5d-4e6f-8a7b-9c0d1e2f3a4b", "data": null, "message": "Ya existe un mensaje con ese message_key pero con contenido incompatible." }
```

### 4.2 `GET /api/bibliotecario/v1/conversations/{id}/messages` — leer mensajes
Query: `company_id`, `product_id` (obligatorios), `only_displayed=true` (solo mensajes con marca de mostrado), `page` (default 1), `limit` (default 50, máximo 200).
**200 `OK`**:
```json
{
  "ok": true, "status": "OK", "code": "ok", "version": "v1",
  "trace_id": "f1a2b3c4-5d6e-4f7a-9b8c-0d1e2f3a4b5c",
  "data": {
    "messages": [
      {
        "id": "4d5e6f7a-8b9c-4d0e-9f1a-2b3c4d5e6f7a",
        "conversation_id": "0d1f2a3b-4c5d-4e6f-8a7b-9c0d1e2f3a4b",
        "turn_id": "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
        "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
        "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
        "role": "user",
        "raw_text": "Hola, quiero mi Contacto Digital",
        "message_key": "wa-msg-001",
        "shown": true,
        "shown_at": "2026-12-31T18:30:06.000Z",
        "metadata": null,
        "created_at": "2026-12-31T18:30:06.000Z",
        "updated_at": "2026-12-31T18:30:06.000Z"
      },
      {
        "id": "5e6f7a8b-9c0d-4e1f-8a2b-3c4d5e6f7a8b",
        "conversation_id": "0d1f2a3b-4c5d-4e6f-8a7b-9c0d1e2f3a4b",
        "turn_id": "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
        "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
        "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
        "role": "assistant",
        "raw_text": "¡Listo! Aquí tienes tu tarjeta.",
        "message_key": "wa-msg-002",
        "shown": false,
        "shown_at": null,
        "metadata": null,
        "created_at": "2026-12-31T18:30:10.000Z",
        "updated_at": "2026-12-31T18:30:10.000Z"
      }
    ],
    "pagination": { "page": 1, "limit": 50, "total": 2, "has_more": false }
  },
  "message": null
}
```
**200 `EMPTY`** con `code: "no_messages"` (conversación existe sin mensajes) y `data` con `messages: []` y `pagination`; o `code: "conversation_not_found"` con `data: null`. Errores de ámbito/auth según 1.2.

---

## 5. Fichas (dossier) e historial de versiones

### 5.1 `PUT /api/bibliotecario/v1/dossiers` — guardar nueva versión de la ficha
| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `company_id`, `product_id` | UUID | sí | ámbito |
| `card_reference` | string ≤255 | sí | referencia de la tarjeta (p. ej. slug) |
| `contact_id` | UUID | no | contacto del ámbito |
| `finalidad` | string | no | columna H5 |
| `titular` | string ≤255 | no | columna H5 |
| `origen_resolucion` | string ≤120 | no | columna H5 |
| `doubt_id` | string ≤120 | no | columna H5 |
| `evidence_chain` | JSON (objeto/array o string) | sí | evidencia H5; no vacío |
| `correction_witness` | object | **sí** | testigo del cambio |
| `correction_witness.reason` | string ≤500 | sí | motivo del cambio |
| `correction_witness.actor` | string ≤191 | sí | quién/cuál proceso cambió |
| `correction_witness.evidence_ref` | string ≤255 | no | referencia de evidencia |
| `correction_witness.changed_fields` | string[] | no | si se omite se calcula la diferencia |
| `correction_witness.witnessed_at` | ISO date | no | default ahora |

Sin `correction_witness` → `400 FAIL missing_correction_witness` (no se escribe nada). Guarda versión nueva (`version` anterior + 1), marca la anterior `is_current=0` e inserta el testigo en una transacción.

**200 `saved`**:
```json
{
  "ok": true, "status": "OK", "code": "saved", "version": "v1",
  "trace_id": "a2b3c4d5-6e7f-4a8b-9c0d-1e2f3a4b5c6d",
  "data": {
    "dossier": {
      "id": "6f7a8b9c-0d1e-4f2a-8b3c-4d5e6f7a8b9c",
      "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
      "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
      "contact_id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
      "card_reference": "juan-perez-ab12",
      "finalidad": "Contacto Digital",
      "titular": "Juan Pérez",
      "origen_resolucion": "conversacion",
      "doubt_id": null,
      "evidence_chain": "[{\"stage\":\"H5\",\"ref\":\"ev-001\"}]",
      "version": 1,
      "witness_id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
      "created_at": "2026-12-31T18:35:00.000Z",
      "updated_at": "2026-12-31T18:35:00.000Z"
    },
    "correction_witness": {
      "id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
      "dossier_id": "6f7a8b9c-0d1e-4f2a-8b3c-4d5e6f7a8b9c",
      "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
      "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
      "previous_version": null,
      "new_version": 1,
      "changed_fields": "[\"finalidad\",\"titular\",\"origen_resolucion\",\"doubt_id\",\"evidence_chain\"]",
      "previous_values": null,
      "new_values": "{\"finalidad\":\"Contacto Digital\",\"titular\":\"Juan Pérez\",\"origen_resolucion\":\"conversacion\",\"doubt_id\":null,\"evidence_chain\":[{\"stage\":\"H5\",\"ref\":\"ev-001\"}]}",
      "reason": "Alta inicial",
      "evidence_ref": null,
      "actor": "bot-all",
      "witnessed_at": "2026-12-31T18:35:00.000Z"
    },
    "changed_fields": ["finalidad", "titular", "origen_resolucion", "doubt_id", "evidence_chain"]
  },
  "message": null
}
```
**Errores:** `400 FAIL missing_card_reference|missing_evidence_chain|missing_correction_witness|invalid_correction_witness|invalid_length|invalid_date|contact_not_found|invalid_body|invalid_scope`; `401 DENIED unauthorized`; `403 DENIED missing_scope|scope_not_allowed`; `500 FAIL internal_error`.
```json
{ "ok": false, "status": "FAIL", "code": "missing_correction_witness", "version": "v1", "trace_id": "b3c4d5e6-7f8a-4b9c-8d0e-1f2a3b4c5d6e", "data": null, "message": "El campo \"correction_witness\" es obligatorio para guardar la ficha." }
```

### 5.2 `GET /api/bibliotecario/v1/dossiers` — leer ficha vigente
Query: `company_id`, `product_id` (obligatorios), `card_reference` (opcional; si se omite devuelve hasta 100 fichas vigentes del ámbito), `contact_id` (opcional UUID).
**200 `OK`** (hasta 100, orden `updated_at DESC`):
```json
{
  "ok": true, "status": "OK", "code": "ok", "version": "v1",
  "trace_id": "c4d5e6f7-8a9b-4c0d-9e1f-2a3b4c5d6e7f",
  "data": {
    "dossiers": [
      {
        "id": "8b9c0d1e-2f3a-4b4c-8d5e-6f7a8b9c0d1e",
        "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
        "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
        "contact_id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
        "card_reference": "juan-perez-ab12",
        "finalidad": "Contacto Digital",
        "titular": "Juan Pérez",
        "origen_resolucion": "conversacion",
        "doubt_id": null,
        "evidence_chain": "[{\"stage\":\"H5\",\"ref\":\"ev-001\"}]",
        "version": 2,
        "witness_id": "9c0d1e2f-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
        "created_at": "2026-12-31T18:40:00.000Z",
        "updated_at": "2026-12-31T18:40:00.000Z"
      }
    ]
  },
  "message": null
}
```
Sin resultados: `200 EMPTY code:"no_dossier" data:{"dossiers":[]}`.

### 5.3 `GET /api/bibliotecario/v1/dossiers/history` — historial de versiones de la ficha
Query: `company_id`, `product_id` (obligatorios), `card_reference` (**obligatorio**), `contact_id` (opcional), `page` (default 1), `limit` (default 50, máx 200). Orden: versión más reciente primero.

**200 `OK`**:
```json
{
  "ok": true, "status": "OK", "code": "ok", "version": "v1",
  "trace_id": "d5e6f7a8-9b0c-4d1e-8f2a-3b4c5d6e7f8a",
  "data": {
    "card_reference": "juan-perez-ab12",
    "versions": [
      {
        "id": "8b9c0d1e-2f3a-4b4c-8d5e-6f7a8b9c0d1e",
        "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
        "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
        "contact_id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
        "card_reference": "juan-perez-ab12",
        "finalidad": "Contacto Digital",
        "titular": "Juan Pérez",
        "origen_resolucion": "conversacion",
        "doubt_id": null,
        "evidence_chain": "[{\"stage\":\"H5\",\"ref\":\"ev-001\"}]",
        "version": 2,
        "witness_id": "9c0d1e2f-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
        "created_at": "2026-12-31T18:40:00.000Z",
        "updated_at": "2026-12-31T18:40:00.000Z",
        "is_current": true,
        "correction_witness": {
          "id": "9c0d1e2f-3a4b-4c5d-8e6f-7a8b9c0d1e2f",
          "dossier_id": "8b9c0d1e-2f3a-4b4c-8d5e-6f7a8b9c0d1e",
          "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
          "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
          "previous_version": 1,
          "new_version": 2,
          "changed_fields": "[\"titular\"]",
          "previous_values": "{\"finalidad\":\"Contacto Digital\",\"titular\":\"Juan Perez\",\"origen_resolucion\":\"conversacion\",\"doubt_id\":null,\"evidence_chain\":[{\"stage\":\"H5\",\"ref\":\"ev-001\"}]}",
          "new_values": "{\"finalidad\":\"Contacto Digital\",\"titular\":\"Juan Pérez\",\"origen_resolucion\":\"conversacion\",\"doubt_id\":null,\"evidence_chain\":[{\"stage\":\"H5\",\"ref\":\"ev-001\"}]}",
          "reason": "Corrección de tilde en titular",
          "evidence_ref": "ev-002",
          "actor": "bot-all",
          "witnessed_at": "2026-12-31T18:40:00.000Z"
        }
      },
      {
        "id": "6f7a8b9c-0d1e-4f2a-8b3c-4d5e6f7a8b9c",
        "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
        "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
        "contact_id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
        "card_reference": "juan-perez-ab12",
        "finalidad": "Contacto Digital",
        "titular": "Juan Perez",
        "origen_resolucion": "conversacion",
        "doubt_id": null,
        "evidence_chain": "[{\"stage\":\"H5\",\"ref\":\"ev-001\"}]",
        "version": 1,
        "witness_id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
        "created_at": "2026-12-31T18:35:00.000Z",
        "updated_at": "2026-12-31T18:35:00.000Z",
        "is_current": false,
        "correction_witness": {
          "id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
          "dossier_id": "6f7a8b9c-0d1e-4f2a-8b3c-4d5e6f7a8b9c",
          "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
          "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
          "previous_version": null,
          "new_version": 1,
          "changed_fields": "[\"finalidad\",\"titular\",\"origen_resolucion\",\"doubt_id\",\"evidence_chain\"]",
          "previous_values": null,
          "new_values": "{\"finalidad\":\"Contacto Digital\",\"titular\":\"Juan Perez\",\"origen_resolucion\":\"conversacion\",\"doubt_id\":null,\"evidence_chain\":[{\"stage\":\"H5\",\"ref\":\"ev-001\"}]}",
          "reason": "Alta inicial",
          "evidence_ref": null,
          "actor": "bot-all",
          "witnessed_at": "2026-12-31T18:35:00.000Z"
        }
      }
    ],
    "pagination": { "page": 1, "limit": 50, "total": 2, "has_more": false }
  },
  "message": null
}
```
Sin resultados: `200 EMPTY code:"no_history"` con `data.versions: []` y `pagination`. Sin `card_reference`: `400 FAIL missing_card_reference`.

---

## 6. Decisión de correo público

> **El correo del cliente siempre es público.** No hay modo ocultar. `publish` debe ser `true` o omitirse (default `true`). `publish: false` → `400 FAIL publish_not_allowed`.

### 6.1 `POST /api/bibliotecario/v1/card-email-choices` — registrar correo público
| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `company_id`, `product_id` | UUID | sí | ámbito |
| `card_reference` | string ≤255 | sí | tarjeta |
| `publish` | boolean | no | default `true`; solo se acepta `true` |
| `chosen_at` | ISO date | no | default ahora |
| `email` | string ≤255 | no | correo del cliente (se conserva el anterior si se omite en una actualización) |
| `contact_id` | UUID | no | contacto del ámbito |
| `decision_key` | string ≤191 | no | idempotencia; mismo key con distinto contenido → `409` |

Una fila por `(company_id, product_id, card_reference)`. Nueva `decision_key` actualiza la decisión (siempre `publish=true`).

**200 `saved`** (o `repeated` si mismo `decision_key` y mismo contenido):
```json
{
  "ok": true, "status": "OK", "code": "saved", "version": "v1",
  "trace_id": "e6f7a8b9-0c1d-4e2f-9a3b-4c5d6e7f8a9b",
  "data": {
    "action": "saved",
    "choice": {
      "id": "a8b9c0d1-2e3f-4a4b-9c5d-6e7f8a9b0c1d",
      "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
      "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
      "contact_id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
      "card_reference": "juan-perez-ab12",
      "email": "juan@correo.com",
      "publish": true,
      "chosen_at": "2026-12-31T18:45:00.000Z",
      "decision_key": "email-public-001",
      "created_at": "2026-12-31T18:45:00.000Z",
      "updated_at": "2026-12-31T18:45:00.000Z"
    }
  },
  "message": null
}
```
**Errores:** `400 FAIL missing_card_reference|invalid_publish|publish_not_allowed|invalid_length|invalid_date|contact_not_found|invalid_body|invalid_scope`; `401 DENIED unauthorized`; `403 DENIED missing_scope|scope_not_allowed`; `409 FAIL conflict`; `500 FAIL internal_error`.
```json
{ "ok": false, "status": "FAIL", "code": "publish_not_allowed", "version": "v1", "trace_id": "f7a8b9c0-1d2e-4f3a-8b4c-5d6e7f8a9b0c", "data": null, "message": "El correo del cliente siempre es público: \"publish\" debe ser true u omitirse." }
```

### 6.2 `GET /api/bibliotecario/v1/card-email-choices` — leer decisión
Query: `company_id`, `product_id` (obligatorios), `card_reference` (opcional), `contact_id` (opcional UUID). Hasta 100, orden `updated_at DESC`.
**200 `OK`**:
```json
{
  "ok": true, "status": "OK", "code": "ok", "version": "v1",
  "trace_id": "a9b0c1d2-3e4f-4a5b-9c6d-7e8f9a0b1c2d",
  "data": {
    "choices": [
      {
        "id": "a8b9c0d1-2e3f-4a4b-9c5d-6e7f8a9b0c1d",
        "company_id": "74a8c00d-76cd-4161-b4b2-d3fd0b257168",
        "product_id": "c00755dd-3c9b-4465-8d76-1fba6890dad6",
        "contact_id": "7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d",
        "card_reference": "juan-perez-ab12",
        "email": "juan@correo.com",
        "publish": true,
        "chosen_at": "2026-12-31T18:45:00.000Z",
        "decision_key": "email-public-001",
        "created_at": "2026-12-31T18:45:00.000Z",
        "updated_at": "2026-12-31T18:45:00.000Z"
      }
    ]
  },
  "message": null
}
```
Sin resultados: `200 EMPTY code:"no_choice" data:{"choices":[]}`.

---

## 7. Solicitudes de vCard (Bibliotecario · formato legacy)

> **Ámbito:** estos endpoints **no** llevan `company_id`/`product_id`. El ámbito es `connection_id` + `provider` (usa `all-contacto-digital-prod`/`test` y `whatsapp` si quieres el mismo convenio). Header `x-api-key`.

### 7.1 `POST /api/bibliotecario/vcard-requests`
Body: `{ "connection_id", "provider", "message_id", "card_reference", "sender_ref", "requested_at"?, "metadata"? }` (strings; `provider` se guarda en minúsculas; `card_reference` = slug de la tarjeta; `requested_at` ISO opcional).
Idempotencia: `(connection_id, provider, message_id, card_reference)`.

**201 `created`** / **200 `repeated`**:
```json
{
  "success": true,
  "action": "created",
  "request": {
    "id": "b1c2d3e4-5f6a-4b7c-8d9e-0f1a2b3c4d5e",
    "connection_id": "all-contacto-digital-prod",
    "provider": "whatsapp",
    "message_id": "wamid.HBgMNTkz...",
    "card_reference": "juan-perez-ab12",
    "vcard_registro_id": "9c80fbb8-249b-4f8d-9e46-cf02fafb3753",
    "sender_ref": "573001112233@s.whatsapp.net",
    "requested_at": "2026-12-31T18:20:00.000Z",
    "status": "received",
    "last_attempt_id": null,
    "created_at": "2026-12-31T18:20:01.000Z",
    "updated_at": "2026-12-31T18:20:01.000Z"
  }
}
```
`vcard_registro_id` es el `id` de `registraya_vcard_registros` enlazado por `slug` si existe (o `null`).
**409 `conflict`**:
```json
{ "success": false, "code": "conflict", "error": "Ya existe una solicitud con la misma conexión/proveedor/mensaje/tarjeta pero con contenido incompatible." }
```
**400** `{ "success": false, "code": "missing_connection_id|missing_provider|missing_message_id|missing_card_reference|missing_sender_ref|invalid_length|invalid_date|invalid_body", "error": "..." }`.
**401** `{ "success": false, "error": "No autorizado" }`. **500** `{ "success": false, "code": "internal_error", "error": "..." }`.

### 7.2 `POST /api/bibliotecario/vcard-requests/{id}/attempts`
Body: `{ "attempt_id", "status": "accepted"|"sent"|"delivered"|"failed"|"rejected"|"pending", "occurred_at"?, "evidence"? }` (`evidence` objeto/array/string ≤60000; `occurred_at` default ahora).
**201 `created`** / **200 `repeated`** (mismo `attempt_id` y mismo contenido):
```json
{
  "success": true,
  "action": "created",
  "attempt": {
    "id": "c2d3e4f5-6a7b-4c8d-9e0f-1a2b3c4d5e6f",
    "request_id": "b1c2d3e4-5f6a-4b7c-8d9e-0f1a2b3c4d5e",
    "attempt_id": "att-001",
    "status": "delivered",
    "occurred_at": "2026-12-31T18:21:00.000Z",
    "evidence": "{\"wamid\":\"wamid.HBgMNTkz...\"}",
    "created_at": "2026-12-31T18:21:01.000Z",
    "updated_at": "2026-12-31T18:21:01.000Z"
  },
  "request_status": "delivered"
}
```
**404** `{ "success": false, "code": "request_not_found", "error": "Solicitud de vCard no encontrada." }`; **409** `code:"conflict"`; **400** `missing_request_id|missing_attempt_id|invalid_status|invalid_length|invalid_date|invalid_evidence|invalid_body`; **401**; **500**.

### 7.3 `GET /api/bibliotecario/vcard-requests`
Query: `connection_id?`, `provider?`, `message_id?`, `card_reference?`, `sender_ref?`, `status?`, `from?`, `to?` (ISO), `page=1`, `limit=50` (máx 200), `include_attempts=true` (`false` para omitir intentos).
**200**:
```json
{
  "success": true,
  "requests": [
    {
      "id": "b1c2d3e4-5f6a-4b7c-8d9e-0f1a2b3c4d5e",
      "connection_id": "all-contacto-digital-prod",
      "provider": "whatsapp",
      "message_id": "wamid.HBgMNTkz...",
      "card_reference": "juan-perez-ab12",
      "vcard_registro_id": "9c80fbb8-249b-4f8d-9e46-cf02fafb3753",
      "sender_ref": "573001112233@s.whatsapp.net",
      "requested_at": "2026-12-31T18:20:00.000Z",
      "status": "delivered",
      "last_attempt_id": "att-001",
      "created_at": "2026-12-31T18:20:01.000Z",
      "updated_at": "2026-12-31T18:21:01.000Z",
      "attempts": [
        {
          "id": "c2d3e4f5-6a7b-4c8d-9e0f-1a2b3c4d5e6f",
          "request_id": "b1c2d3e4-5f6a-4b7c-8d9e-0f1a2b3c4d5e",
          "attempt_id": "att-001",
          "status": "delivered",
          "occurred_at": "2026-12-31T18:21:00.000Z",
          "evidence": "{\"wamid\":\"wamid.HBgMNTkz...\"}",
          "created_at": "2026-12-31T18:21:01.000Z",
          "updated_at": "2026-12-31T18:21:01.000Z"
        }
      ]
    }
  ],
  "pagination": { "page": 1, "limit": 50, "total": 1, "has_more": false },
  "filters": { "connection_id": "all-contacto-digital-prod", "provider": null, "message_id": null, "card_reference": null, "sender_ref": null, "status": null, "from": null, "to": null }
}
```
**401** `{ "success": false, "error": "No autorizado" }`; **500** `{ "success": false, "code": "internal_error", "error": "..." }`.

---

## 8. Pagos (header `x-admin-key`)

### 8.1 `POST /api/payments/chat/create`
Body: `{ "order_id", "method": "paypal"|"payphone"|"transfer", "name"?, "email"?, "whatsapp"? }`
- Acepta alias de método: `transferencia`, `payment_method`/`metodo`/`provider`, `PayPal`, `PayPhone`, `tarjeta`, etc. (se normaliza).
- `order_id` ≤120, único por venta; reutilízalo en los reintentos. Idempotente por `order_id + método` (devuelve el mismo link).
- Montos oficiales: PayPal/transferencia USD 40.25 (`4025`), PayPhone USD 42.50 (`4250`).
- `transfer` acepta además `receipt_url`/`comprobante_url` opcional.

**200** (siempre esta forma):
```json
{
  "success": true,
  "order_id": "WA-2026-000123",
  "method": "transfer",
  "provider": "transfer",
  "status": "pending",
  "paid": false,
  "amount_cents": 4025,
  "amount_usd": "40.25",
  "currency": "USD",
  "payment_url": "https://activaqr.com/pagar/transferencia/61e5caaa1b25cd14a3d447007878c13a22d0aa9fdb1e4c1a",
  "message": "Hola Juan Pérez, para pagar tu Contacto Digital (USD 40.25) por transferencia, usa estos datos:\nBanco: Banco de Loja\nTipo de cuenta: Ahorros\nCuenta: 2901861882\nTitular: Cristhopher Abel Reyes Pardo\nCédula/RUC: 1105106866\nCorreo: cristhopheryeah113@gmail.com\nMonto exacto: USD 40.25\nPedido: WA-2026-000123\nDatos y comprobante aquí: https://activaqr.com/pagar/transferencia/61e5caaa1b25cd14a3d447007878c13a22d0aa9fdb1e4c1a",
  "bank_details": {
    "banco": "Banco de Loja",
    "tipo_cuenta": "Ahorros",
    "cuenta": "2901861882",
    "titular": "Cristhopher Abel Reyes Pardo",
    "identificacion": "1105106866",
    "correo": "cristhopheryeah113@gmail.com"
  },
  "next_step": "Envía el campo \"message\" al cliente tal cual. Luego consulta GET /api/payments/status?order_id=<order_id> cada 15 segundos; cuando verified=true llama POST /api/orders/bot-create con payment_verified=true."
}
```
Para `paypal`/`payphone`: `status` suele ser `"created"` (o `"verified"` si ya estaba pagado), `paid` correspondiente, `bank_details: null`, `message` con el link de la página `/pagar/...`; si ya estaba pagado `message` dice que el pago ya fue confirmado.
**Errores:**
| HTTP | JSON |
|---|---|
| 400 | `{ "success": false, "code": "missing_order_id", "error": "Falta \"order_id\"..." }` |
| 400 | `{ "success": false, "code": "invalid_method", "error": "...", "allowed_methods": ["paypal","payphone","transfer"] }` |
| 401 | `{ "error": "No autorizado. Se requiere clave de administrador." }` |
| 4xx/5xx proveedor | `{ "success": false, "order_id": "...", "method": "paypal", "code": "provider_error|...", "error": "...", "provider_status": 502 }` |
| 500 | `{ "success": false, "code": "internal_error", "error": "..." }` |

### 8.2 `GET /api/payments/status?order_id=...&provider=paypal|payphone|transfer`
`provider` opcional. **200** (respuesta completa; `payments` con todos los campos):
```json
{
  "success": true,
  "order_id": "WA-2026-000123",
  "verified": true,
  "payments": [
    {
      "order_id": "WA-2026-000123",
      "provider": "transfer",
      "status": "verified",
      "amount_cents": 4025,
      "amount_usd": "40.25",
      "currency": "USD",
      "base_amount_cents": 3500,
      "tax_amount_cents": 525,
      "service_fee_cents": 0,
      "provider_order_id": null,
      "provider_transaction_id": null,
      "approve_url": null,
      "payment_url": "https://activaqr.com/pagar/transferencia/61e5caaa1b25cd14a3d447007878c13a22d0aa9fdb1e4c1a",
      "receipt_url": "https://.../comprobante.jpg",
      "vcard_registro_id": "9c80fbb8-249b-4f8d-9e46-cf02fafb3753",
      "verified_at": "2026-12-31T18:50:00.000Z",
      "created_at": "2026-12-31T18:30:00.000Z",
      "updated_at": "2026-12-31T18:50:00.000Z"
    }
  ]
}
```
- `status` de cada pago: `created` | `pending` | `verified` | `failed` | `cancelled`.
- `verified` es `true` si al menos un pago del `order_id` tiene `status:"verified"`.
- Sin pagos: `{ "success": true, "order_id": "...", "verified": false, "payments": [] }`.
- Pagos pendientes: mismo shape con `verified:false`.
- **400** `{ "error": "El parámetro \"order_id\" es requerido." }`; **401** `{ "error": "No autorizado. Se requiere clave de administrador." }`; **500** `{ "error": "..." }`.

### 8.3 `POST /api/payments/paypal/capture`
Body: `{ "order_id": "..." }` o `{ "paypal_order_id": "..." }`. Captura/verifica la orden PayPal contra monto/moneda guardados.
**200 verificado**:
```json
{
  "success": true,
  "order_id": "WA-2026-000123",
  "provider": "paypal",
  "status": "verified",
  "amount_cents": 4025,
  "currency": "USD",
  "provider_transaction_id": "3C679366HH908993F"
}
```
**402 pendiente/fallido**:
```json
{ "success": false, "order_id": "WA-2026-000123", "provider": "paypal", "status": "pending", "code": "payment_pending", "error": "El pago aún no está aprobado." }
```
(`status:"failed"` → `code:"payment_failed"`; ambos HTTP 402).
**404** `{ "success": false, "error": "No se encontró la intención de pago PayPal para ese order_id." }`; **401**; **500** `{ "success": false, "error": "..." }`.

---

## 9. Entrega de la vCard / .vcf (`x-admin-key`)

### 9.1 `POST /api/orders/bot-create`
Llamar **solo** cuando `GET /api/payments/status` devolvió `verified: true`.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `order_id` | string ≤120 | sí | mismo `order_id` del pago |
| `contact_id` | UUID | no | **H1:** lee los datos vigentes de `registraya_cd_contacts` (perfil, contacto y contenido); `ocupacion` → `profesion`. Si no existe → `404 contact_not_found`. No escribe en `registraya_vcard_registros` antes de pago verificado |
| `card_reference` | string ≤255 | no | **H1:** referencia de la tarjeta para el contacto. Se normaliza a slug, se reserva en `registraya_cd_contacts` y se usa como `slug` de la vCard. Si ya está reservada por otro contacto → `409 card_reference_taken`; si difiere de la reservada del contacto o del `slug` enviado → `409 card_reference_conflict` |
| `confirmado` | boolean | sí | debe ser `true` |
| `payment_verified` | boolean | no* | enviar `true`; si existe pago registrado en ActivaQR se exige verificado con el mismo proveedor y monto |
| `payment_method` | string | sí* | `"paypal"` `"payphone"` `"transfer"` (alias aceptados); requerido para validar pago |
| `expected_amount_cents` | number | no | si se envía debe coincidir con el catálogo: 4025 PayPal/transfer, 4250 PayPhone |
| `plan` | string | no | default `"digital"` |
| `tipo_perfil` | string | sí | `"persona"` o `"negocio"` |
| `nombres`, `apellidos` | string | sí (persona) | nombre público |
| `nombre_negocio`, `contacto_nombre`, `contacto_apellido` | string | sí (negocio) | alternativa |
| `email` | string | sí | correo del cliente |
| `whatsapp` | string | sí | se normaliza a formato Ecuador |
| `profesion`, `empresa`, `bio`, `direccion`, `web`, `google_business`, `instagram`, `linkedin`, `facebook`, `tiktok`, `youtube`, `x`, `productos_servicios`, `etiquetas`, `foto_url`, `portada_movil`, `portada_desktop`, `catalogo_json`, `menu_digital`, `hero_action`, `hero_button_text`, `hero_external_link`, `hero_section_title`, `hero_slides_json`, `slug`, `template_id`, `seller_id`, `seller_code`, `origen`, `atribucion_referente` | varios | no | campos opcionales de la tarjeta (`slug` se normaliza; si no se envía se genera) |
| `send_email` | boolean | no | si `true` (y `status:"pagado"`) envía la vCard por correo |
| `dry_run` | boolean | no | `true` simula y devuelve `preview_urls` sin escribir en BD (solo si pasa la validación de pago) |

**201 `created`** (respuesta completa):
```json
{
  "success": true,
  "action": "created",
  "id": "9c80fbb8-249b-4f8d-9e46-cf02fafb3753",
  "order_id": "WA-2026-000123",
  "slug": "juan-carlos-perez-morales",
  "edit_code": "RYA-2026-BOT-ABC123",
  "status": "pagado",
  "plan": "digital",
  "seller_id": null,
  "order_breakdown": {
    "planId": "digital",
    "planName": "Contacto Digital",
    "planVersion": "v1",
    "baseAmount": 35,
    "taxRate": 0.15,
    "taxAmount": 5.25,
    "subtotalWithTax": 40.25,
    "gatewayFeeRate": 0,
    "gatewayFeeAmount": 0,
    "totalAmount": 40.25,
    "amountInCents": 4025,
    "currency": "USD"
  },
  "vcf_url": "https://activaqr.com/api/vcard/juan-carlos-perez-morales",
  "card_url": "https://activaqr.com/card/juan-carlos-perez-morales",
  "qr_url": "https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=https%3A%2F%2Factivaqr.com%2Fapi%2Fvcard%2Fjuan-carlos-perez-morales",
  "qr_whatsapp_url": "https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=https%3A%2F%2Fwa.me%2F593963425323%3Ftext%3DContacto%253Ajuan-carlos-perez-morales",
  "edit_url": "https://www.activaqr.com/#editar",
  "email_delivery": { "attempted": false, "success": false }
}
```
**200 `existing`** (repetición idempotente por `order_id`; **sí incluye `edit_code`**, y no incluye `order_breakdown` ni `email_delivery`):
```json
{
  "success": true,
  "action": "existing",
  "id": "9c80fbb8-249b-4f8d-9e46-cf02fafb3753",
  "order_id": "WA-2026-000123",
  "slug": "juan-carlos-perez-morales",
  "edit_code": "RYA-2026-BOT-ABC123",
  "status": "pagado",
  "plan": "digital",
  "vcf_url": "https://activaqr.com/api/vcard/juan-carlos-perez-morales",
  "card_url": "https://activaqr.com/card/juan-carlos-perez-morales",
  "qr_url": "https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=https%3A%2F%2Factivaqr.com%2Fapi%2Fvcard%2Fjuan-carlos-perez-morales",
  "qr_whatsapp_url": "https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=https%3A%2F%2Fwa.me%2F593963425323%3Ftext%3DContacto%253Ajuan-carlos-perez-morales",
  "edit_url": "https://www.activaqr.com/#editar"
}
```
**200 `dry_run`** (si `dry_run:true`; no escribe BD):
```json
{
  "success": true,
  "action": "dry_run",
  "order_id": "WA-2026-000123",
  "slug": "juan-carlos-perez-morales",
  "status": "pagado",
  "seller_id": null,
  "order_breakdown": { "planId": "digital", "planName": "Contacto Digital", "planVersion": "v1", "baseAmount": 35, "taxRate": 0.15, "taxAmount": 5.25, "subtotalWithTax": 40.25, "gatewayFeeRate": 0, "gatewayFeeAmount": 0, "totalAmount": 40.25, "amountInCents": 4025, "currency": "USD" },
  "preview_urls": {
    "vcf_url": "https://activaqr.com/api/vcard/juan-carlos-perez-morales",
    "card_url": "https://activaqr.com/card/juan-carlos-perez-morales",
    "qr_whatsapp_url": "https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=...",
    "edit_url": "https://www.activaqr.com/#editar"
  }
}
```
**Errores:**
| HTTP | JSON |
|---|---|
| 400 | `{ "error": "El campo \"order_id\" es requerido para garantizar idempotencia." }` |
| 400 | `{ "error": "La ficha debe tener \"confirmado: true\" tras aprobación del comprador antes de enviarla al receptor." }` |
| 400 | `{ "error": "El campo \"email\" es requerido." }` / `"whatsapp"` / `"tipo_perfil"` / `"No se pudo determinar el nombre público del perfil."` |
| 402 | `{ "error": "El pago no está verificado en ActivaQR para este order_id, método o importe.", "code": "payment_not_verified", "detail": "No existe pago verificado en ActivaQR para order_id=..., proveedor=transfer, monto=4025 centavos" }` |
| 409 | `{ "error": "Discrepancia entre el importe esperado por el bot y el catálogo oficial.", "code": "amount_mismatch", "expected_server_cents": 4025, "received_cents": 4000, "order_breakdown": {} }` |
| 409 | `{ "error": "La card_reference ya está reservada por otro contacto.", "code": "card_reference_taken" }` (o `code: "card_reference_conflict"` si `card_reference`/`slug`/reserva del contacto no coinciden) |
| 404 | `{ "error": "Contacto no encontrado para \"contact_id\".", "code": "contact_not_found" }` |
| 401 | `{ "error": "No autorizado. Se requiere clave de administrador." }` |
| 500 | `{ "error": "..." }` |

---

## 10. Flujo recomendado y reglas

1. `POST /api/payments/chat/create` con `x-admin-key` → enviar `message` al cliente tal cual; guardar `payment_url`.
2. `GET /api/payments/status?order_id=...` cada ~15 s (o cuando el cliente diga "ya pagué") hasta `verified: true`.
   - PayPal: si aprobó y cerró ventana, `POST /api/payments/paypal/capture` con `{ order_id }` (402 `payment_pending` es normal).
   - Transferencia: el cliente sube comprobante en la página; OCR auto-verifica o queda `pending` hasta confirmación admin en `/admin` → Pagos Chatbot.
3. Solo con `verified: true`: `POST /api/orders/bot-create` con el mismo `order_id`, `payment_method`, `expected_amount_cents` correcto → enviar al cliente `card_url`, `vcf_url`, `qr_url`, `qr_whatsapp_url`, `edit_url`, `edit_code`.
4. **Nunca** crear la vCard antes de `verified: true`; **nunca** generar un `order_id` nuevo por reintento; **nunca** llamar a PayPal/PayPhone directamente ni pedir credenciales de pasarela; **nunca** poner claves en frontend/prompt/chat.
5. Conversaciones: abrir/recuperar con `external_conversation_id` estable; guardar cada turno con `turn_key` y cada mensaje con `message_key` para reintentos idempotentes; marcar mostrado con `shown: true`.

## 11. Identificación y limpieza de datos de prueba

- Usar el **ámbito de pruebas** (`company_id` + `product_id` de pruebas de la tabla 1.2) y `connection_id: all-contacto-digital-test`.
- Prefijar valores sintéticos con `TEST-ALL-<runId>-` en `external_ref`, `external_conversation_id`, `card_reference`, `turn_key`, `message_key`, `decision_key`, `order_id`.
- No hay endpoint `DELETE`. Al terminar la prueba conjunta, Abel limpia por SQL todas las filas de las tablas `registraya_cd_*`, `bibliotecario_access_log` y, si aplica, `registraya_payment_orders`/`registraya_vcard_registros` de ese `product_id`/prefijo. ALL no necesita (ni tiene) acceso a MySQL.
- Los endpoints de pagos/vCard no tienen ámbito `company_id/product_id`; para la prueba conjunta usar `order_id` con el prefijo anterior y limpiar por ese `order_id`/slug.

## 12. Endpoints de prueba sugeridos para la prueba conjunta
1. `POST /v1/conversations` (crear) y repetir (recovered same id).
2. `POST /v1/conversations/{id}/turns` + repetir + `PATCH state`.
3. `POST /v1/conversations/{id}/messages` (user mostrado) + `GET .../messages?only_displayed=true`.
4. `PUT /v1/dossiers` con `correction_witness` (2 versiones) + `GET /v1/dossiers` + `GET /v1/dossiers/history`.
5. `POST /v1/card-email-choices` con `publish:true` + `GET`; probar `publish:false` → `400 publish_not_allowed`.
6. `POST /api/payments/chat/create` (transfer) → `payments/status` (false) → confirmación admin (en la prueba conjunta Abel confirma o se usa un comprobante real) → `status` (true).
7. `POST /api/orders/bot-create` → verificar `vcf_url` (`GET` devuelve `BEGIN:VCARD`), `card_url`, repetir (`action:"existing"` con `edit_code`).
8. `vcard-requests`: crear solicitud, repetir, intento `accepted`→`delivered`, historial.

**Documentos de referencia:** `docs/ALL-GUIA-INTEGRACION-CONTACTO-DIGITAL.md`, `docs/PAGOS-CHAT-SIMPLE.md`, `docs/BIBLIOTECARIO-ACTIVAQR-MAPA-DB.md`, este contrato y `docs/bibliotecario-openapi.yaml`.

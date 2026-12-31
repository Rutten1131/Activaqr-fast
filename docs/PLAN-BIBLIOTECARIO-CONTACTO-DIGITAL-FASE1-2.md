# Plan · Bibliotecario ActivaQR para Contacto Digital (MySQL, una sola base)

**Fecha:** 31-dic-2026 · **Estado:** PROPUESTA, no ejecutada.
**Decisiones de Abel (31-dic-2026):**
- Solo **MySQL** y **una sola base**: `activaqr_prod`. No se crean bases nuevas.
- Solo se crean las **tablas nuevas** que el bot necesita (conversación/ficha de Contacto Digital). Las tablas que ya existen **no se recrean ni se duplican**.
- ALL no entrega SQL de referencia: el esquema físico lo define Abel en MySQL. ALL se adapta al contrato y al acceso que le demos.
- Objetivo de acceso para ALL, en 3 frentes: **(1) conversaciones**, **(2) crear la vCard/.vcf**, **(3) comprobar pagos y luego enviar la vCard**.

---

## 1. Qué YA existe en `activaqr_prod` (no se toca ni se duplica)

| Necesidad | Tabla / pieza existente |
|---|---|
| Ficha del cliente y de la vCard (nombre, slug, plan, estado, `paid_at`, `foto_url`, `productos_servicios`, etc.) | `registraya_vcard_registros` |
| Pagos de los 3 métodos y estado verificado | `registraya_payment_orders` |
| Solicitudes de vCard e intentos (Bibliotecario, Fase 1 inicial) | `registraya_vcard_requests`, `registraya_vcard_request_attempts` |
| Descargas de `.vcf` | `vcard_downloads_log` |
| Bot propio actual de ActivaQR (no es el historial de ALL) | `registraya_whatsapp_sessions`, `registraya_whatsapp_messages`, `registraya_whatsapp_leads`, `registraya_whatsapp_message_queue` |
| Vendedores, contratos, consentimientos, menús, etc. | `registraya_vcard_sellers`, `contratos`, `consentimientos`, ... (uso interno, **sin acceso para ALL**) |

Endpoints ya hechos para los frentes 2 y 3 (código en repo, probado local; parte pendiente de deploy):
- **Crear vCard/.vcf:** `POST /api/orders/bot-create` (con `x-admin-key`) → crea la vCard y devuelve `card_url`, `vcf_url`, `qr_url`, `qr_whatsapp_url`, `edit_url`, `edit_code`.
- **Pagar:** `POST /api/payments/chat/create` (PayPal / PayPhone / transferencia) devuelve `payment_url` y `message`.
- **Comprobar pago:** `GET /api/payments/status?order_id=...` → `verified: true/false` (los 3 métodos; transferencia con OCR que auto-verifica o admin que confirma en `/admin` → Pagos Chatbot).
- **Bibliotecario vCard (solicitudes):** `POST/GET /api/bibliotecario/vcard-requests`, `POST .../[id]/attempts`.

---

## 2. Qué falta crear en `activaqr_prod` (solo tablas nuevas de conversación/ficha)

Nuevas, con prefijo propio para no mezclarlas con nada existente (propuesta de nombres; se cierran al aprobar):
- `registraya_cd_contacts`
- `registraya_cd_contact_identities` (`company_id` CHAR(36) de ámbito, sin FK a tablas de ALL)
- `registraya_cd_conversations` (sin `library_version`)
- `registraya_cd_conversation_turns` (`input_event_id`, `trace_id` opcionales, sin FK)
- `registraya_cd_conversation_messages` (`role` user/assistant, `raw_text`)
- `registraya_cd_message_display`
- `registraya_cd_product_dossiers` (columnas H5: finalidad, titular, origen_resolucion, doubt_id, evidence_chain)
- vista `registraya_cd_v_crm_product_dossier` (equivale a `v_crm_product_dossier`)
- `registraya_cd_correction_witnesses`
- `registraya_cd_card_email_choices` (`publish` TINYINT(1), `chosen_at`)
- `bibliotecario_access_log` (auditoría de llamadas a la API; solo la escribe ActivaQR)

No se crean (se quedan en ALL): `company`, `product_instance`, `input_event`, `execution_trace`, `system_log`, `evaluation_event`, `turn_evidence`, `follow_up_task/event/pass`. En Fase 1 tampoco: `checkout_version`, `handoff`, `attribution`, `conversation_context`, `extracted_fact`, `aclaracion_mostrada` (quedan en ALL salvo campos exactos). Recordatorios por cliente: no existe tabla general; se crea solo si ALL pasa campos exactos.

Todas las tablas nuevas: InnoDB, `utf8mb4_unicode_ci`, `DATETIME`, `CHAR(36)` para UUID, sin FKs hacia tablas de ALL y sin tocar tablas existentes.

---

## 3. Cómo se conecta ALL (3 frentes, mismo dominio `activaqr.com`)

**Vía principal recomendada: API del Bibliotecario con `x-api-key` (solo servidor).** No depende de MySQL directo, no expone tablas internas y permite cerrar/rotar acceso por operación.

| Frente | Operación | Endpoint / medio |
|---|---|---|
| 1 · Conversaciones | abrir/leer conversación y turnos, guardar/leer mensajes mostrados, guardar/leer ficha con `correction_witness`, decisión de correo público | **Nuevo** `/api/bibliotecario/v1/conversations...`, `/dossiers`, `/card-email-choices` (Fase 2) |
| 2 · Crear vCard/.vcf | crear tarjeta tras pago verificado y entregar links | **Existente** `POST /api/orders/bot-create` |
| 3 · Pagos | crear link (3 métodos), consultar si pagó, luego crear vCard | **Existente** `POST /api/payments/chat/create` + `GET /api/payments/status` |

### Fase 1 (desbloqueo, sin esperar la API de conversaciones)
ALL puede empezar contra las tablas nuevas con un **usuario MySQL restringido** en la misma `activaqr_prod`:
- `GRANT SELECT, INSERT` **solo tabla por tabla** sobre las `registraya_cd_*` y `registraya_vcard_requests*` pactadas; `UPDATE` solo por columna (`state`, `publish`, `chosen_at`).
- **Cero** permisos sobre las demás tablas de `activaqr_prod` (en especial `registraya_vcard_sellers`, `contratos`, `consentimientos`, `registraya_payment_orders` si no se acuerda, etc.). MySQL permite grant por tabla/columna, así que no hace falta base aparte.
- Sin `DELETE`, `CREATE`, `DROP`, `ALTER`, `TRUNCATE`, `FILE`, `SUPER`, `GRANT OPTION`.
- **Limitación a decirle a ALL:** MySQL no tiene RLS; con SQL directo, el filtrado por `company_id`/`product_id` es contractual (lo hace ALL). La barrera real por ámbito queda en la API (Fase 2).

### Fase 2 (cierre)
- Se implementan los endpoints de conversación/ficha sobre las mismas tablas (pool MySQL actual `lib/db.ts`, sin driver nuevo).
- El servicio valida `x-api-key` + `company_id`/`product_id`, escribe `bibliotecario_access_log` y devuelve envelope `{ ok, status: "OK"|"EMPTY"|"DENIED"|"FAIL", code, version, trace_id, data }`.
- `PUT dossiers` exige `evidence_chain` H5 + `correction_witness` en la misma transacción; sin testigo → rechazo.
- Cambio de idempotencia vCard a `(provider, message_id)` (mismo mensaje con distinta tarjeta/remitente → 409).
- ALL cambia su adaptador a la API y se hace `DROP USER` del acceso SQL directo. Mismas tablas, cero migración de datos.

**Alternativa si Abel prefiere solo SQL directo:** el usuario restringido cubre los 3 frentes igualmente (tablas `registraya_cd_*`, `registraya_vcard_registros` por columnas permitidas, `registraya_payment_orders` por columnas permitidas, `registraya_vcard_requests*`), pero se pierde la validación de ámbito y la auditoría por operación. Recomendación: API para los 3 frentes; SQL directo solo como puente temporal para conversaciones.

---

## 4. Pasos de ejecución (cuando Abel lo apruebe)
1. Escribir `scripts/bibliotecario/001_contacto_digital_schema.sql` (CREATE TABLE IF NOT EXISTS en `activaqr_prod`, solo tablas nuevas) y revisarlo.
2. Respaldo `mysqldump` de `activaqr_prod` (además del cron existente) y registrar commit del VPS.
3. Aplicar el SQL con el usuario administrador actual.
4. Crear usuario MySQL `all_bibliotecario` con grants por tabla/columna; contraseña solo en VPS, entrega por canal seguro.
5. Script `scripts/bibliotecario-acceptance-fase1.mjs`: recorrido completo en `registraya_cd_*` + lectura de vista + intentos denegados (DDL, DELETE, acceso a tablas de `activaqr_prod` no otorgadas) + limpieza de filas de prueba.
6. Implementar endpoints v1 de conversaciones/ficha y auditoría (Fase 2).
7. Incluir la auditoría y el backup: el cron actual ya respalda `activaqr_prod` completa, así que las tablas nuevas entran solas; verificar el `.sql.gz`.
8. Cutover de ALL a la API y revocación del usuario SQL directo; mantener como regresión el ensayo de vCards (M1 taller, M1 repetido, M2 café, M3 taller, M4 fallida → 3 solicitudes, 2 envíos exitosos, 1 intento fallido).

## 5. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| Usuario MySQL de ALL con acceso de más en la misma base | Grants explícitos por tabla/columna solo en tablas nuevas/pactadas; probar denegaciones en aceptación; nunca dar `activaqr_prod.*`. |
| ALL filtra mal por empresa en Fase 1 | Fase 1 temporal y sin datos reales sensibles; barrera real en la API (Fase 2). |
| Tablas nuevas chocan con las del bot actual | Prefijo `registraya_cd_` y sin tocar `registraya_whatsapp_*`. |
| `UPDATE` de columnas no permitidas | Grant por columna y prueba de una columna denegada en aceptación. |
| Sin auditoría en SQL directo | `bibliotecario_access_log` solo en la API; en Fase 1 no hay auditoría por operación (se acepta como puente). |

## 6. Pendientes que asume Abel / decisiones abiertas con ALL
- Abel se encarga de la coordinación y del acceso con ALL.
- Confirmar nombres finales de tablas `registraya_cd_*` y columnas con `UPDATE` permitido para `all_bibliotecario`.
- Definir si `registraya_vcard_registros` y `registraya_payment_orders` se comparten por SQL directo o solo por los endpoints ya existentes (`bot-create`, `payments/status`, `chat/create`).
- Dueño de `conversation_context`, `extracted_fact`, `aclaracion_mostrada`, `handoff`, `attribution`, `checkout_version` (propuesta: quedan en ALL).
- Campos exactos de recordatorios por cliente, si se necesitan.

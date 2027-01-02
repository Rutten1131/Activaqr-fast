# Pagos · Cambiar método de un pedido pendiente (`change-method`)

**Fecha:** 2027-01-01
**Base URL:** `https://activaqr.com`
**Endpoint:** `POST /api/payments/chat/change-method`
**Auth:** header `x-admin-key: <ADMIN_API_KEY>` (solo backend, nunca frontend/prompt)

---

## 1. Contrato definitivo

### Request
```json
{
  "order_id": "ALL-BAE9A935",
  "current_method": "transfer",
  "new_method": "payphone",
  "idempotency_key": "8c1d7b0e-2f44-4a8a-9b21-3f7c8d1e2a90"
}
```
| Campo | Tipo | Obligatorio | Notas |
|---|---|---|---|
| `order_id` | string ≤120 | sí | mismo `order_id` del pedido |
| `current_method` | string | no (recomendado) | `transfer` / `payphone` / `paypal` (acepta `transferencia`). Si se envía y no coincide con el método activo real → `409 current_method_mismatch`. |
| `new_method` | string | sí | `transfer` / `payphone` / `paypal` (acepta `transferencia`). También se acepta alias `method`. |
| `idempotency_key` | string ≤191 | sí | clave única de la operación; repetirla devuelve la misma respuesta sin duplicar ni cobrar dos veces. |

### Respuesta éxito (`HTTP 200`)
```json
{
  "success": true,
  "order_id": "ALL-BAE9A935",
  "previous_method": "transfer",
  "method": "payphone",
  "amount_cents": 4250,
  "amount_usd": "42.50",
  "currency": "USD",
  "payment_url": "https://activaqr.com/pagar/payphone/<token>",
  "previous_payment_invalidated": true,
  "status": "created",
  "idempotency_key": "8c1d7b0e-2f44-4a8a-9b21-3f7c8d1e2a90",
  "previous_payment_row_id": 123,
  "payment_row_id": 124
}
```
- `status`: `pending` para transferencia; `created` para PayPal/PayPhone (pendiente de pago). Para estado real usar `GET /api/payments/status?order_id=...`.
- Importes: PayPal/transferencia USD 40.25 (`4025`); PayPhone USD 42.50 (`4250`).
- `previous_payment_invalidated: true` significa que ActivaQR invalidó internamente las intenciones activas anteriores (no implica cancelación en la pasarela; ver sección 4).
- Repetir con la **misma `idempotency_key`** y misma operación → misma respuesta guardada, sin crear nuevas filas ni links (HTTP 200). Misma clave con distinto `order_id`/`new_method` → `409 idempotency_conflict`.

### Errores (`{ "success": false, "code": "...", "error": "..." }`)
| HTTP | `code` | Equivalente propuesto | Cuándo |
|---|---|---|---|
| 400 | `invalid_body` / `missing_order_id` / `invalid_order_id` / `invalid_method` / `invalid_current_method` / `missing_idempotency_key` / `invalid_idempotency_key` | — | validación de entrada |
| 401 | `unauthorized` (formato requireAdmin) | — | `x-admin-key` faltante/incorrecta |
| 404 | `order_not_found` | `ORDER_NOT_FOUND` | no existe ningún pago/orden con ese `order_id` |
| 409 | `payment_already_verified` | `PAYMENT_ALREADY_VERIFIED` | alguna fila del pedido está `verified` |
| 409 | `payment_in_progress` | `PAYMENT_IN_PROGRESS` | PayPal `APPROVED`/`COMPLETED`/`PAYER_ACTION_REQUIRED` o estado no permitido |
| 409 | `previous_payment_active` | `PREVIOUS_PAYMENT_ACTIVE` | no se pudo verificar el estado de la orden PayPal anterior o no tiene `provider_order_id` |
| 409 | `method_already_selected` | `METHOD_ALREADY_SELECTED` | el método activo ya es `new_method` |
| 409 | `current_method_mismatch` | — | `current_method` enviado no coincide con el método activo real |
| 409 | `idempotency_conflict` | — | misma `idempotency_key` usada para otra operación distinta |
| 503 | `operation_in_progress` | — | otra operación simultánea sobre el mismo `order_id` (bloqueo `GET_LOCK`, 10 s) |
| 4xx/5xx | `new_payment_failed` / `provider_error` | — | falló la creación del nuevo link; **se restauran** las intenciones anteriores |
| 500 | `internal_error` | — | error interno |

Además, desde esta versión los endpoints de creación (`POST /api/payments/chat/create`, `/api/payments/paypal/create`, `/api/payments/payphone/create`, `/api/payments/transfer/create`) rechazan con `409 active_payment_other_method` si el pedido ya tiene una intención activa (`created`/`pending`) de otro proveedor. El cambio de método debe hacerse por `change-method`.

---

## 2. Qué conserva y qué cambia

- **Conserva:** `order_id`, datos del comprador (`buyer_name`, `buyer_email`, `buyer_whatsapp`) se copian del intento anterior al nuevo; la ficha/tarjeta y la emisión única por pedido no se tocan (la vCard solo se crea con `bot-create` tras pago verificado).
- **Recalcula importe** según el nuevo método (tabla de arriba) y guarda el desglose (`base/tax/service`).
- **Historial:** las intenciones activas anteriores se marcan `status = 'cancelled'` (no se borran sus filas); los proveedores anteriores conservan su fila en `registraya_payment_orders`. Cada operación de cambio queda registrada en `registraya_payment_method_changes` (idempotency_key, order_id, previous_method, new_method, previous_row_id, new_row_id, previous_payment_invalidated, status, response_json, fechas).
  - Nota: la tabla existente tiene `UNIQUE (order_id, provider)`. Si un pedido vuelve a un método que ya había usado (`A → B → A`), se reactualiza la fila de `A` (nuevo token/orden); el evento de cambio queda en `registraya_payment_method_changes`.
- **Una sola tarjeta por pedido:** `bot-create` sigue siendo idempotente por `order_id`; un pedido con pago verificado ya no permite cambio; el nuevo método solo puede verificarse con su propio `provider` y monto.

---

## 3. Seguridad implementada

1. Verifica estado real antes de modificar: rechaza `verified` y (PayPal) orden `APPROVED`/`COMPLETED`/`PAYER_ACTION_REQUIRED` o estado no consultable. Un comprobante de transferencia subido y pendiente de revisión **no** bloquea el cambio; el OCR se sigue procesando al subir la imagen (aprueba o deja pendiente), y si ya verificó el pago se rechaza por `payment_already_verified`.
2. Serializa por `order_id` con `GET_LOCK('pmc:<hash>')` para evitar carreras entre clics/reintentos.
3. Idempotencia persistente por `idempotency_key` (tabla `registraya_payment_method_changes`).
4. Marca las intenciones activas anteriores como `cancelled` **antes** de crear el nuevo link; si la creación falla, restaura el estado anterior (compensación).
5. Los endpoints de pago ya rechazan filas `cancelled`:
   - transferencia: `/api/payments/transfer/receipt` → `409`; `/api/admin/payments/confirm` → `409 payment_cancelled`;
   - PayPhone: confirm rechaza `cancelled` (`payment_closed`, 402);
   - PayPal: confirm/capture rechazan `cancelled`.
6. `chat/create` y los `*/create` bloquean crear una segunda intención activa de otro método (`active_payment_other_method`).

---

## 4. Limitaciones reales por pasarela

| Pasarela | ¿Se puede "invalidar" el link? | Qué hace ActivaQR | Riesgo residual |
|---|---|---|---|
| **Transferencia** | En ActivaQR sí | Fila `cancelled`; su página muestra estado cancelado; receipt endpoint rechaza; admin no puede confirmar. | Una transferencia bancaria ya hecha por el cliente no se puede revertir automáticamente; si ocurriera, se maneja como reembolso/soporte manual. |
| **PayPal** | No existe cancelación de Orders v2 en PayPal | Fila `cancelled`; ActivaQR se niega a capturar/confirmar la orden antigua. El dinero no se captura sin nuestro capture. | El comprador podría ver la UI de PayPal de la orden vieja, pero no se captura: no hay cobro. |
| **PayPhone** | La Cajita ya cargada en el navegador no se puede revocar desde PayPhone | Fila `cancelled` + token antiguo rechazado/reemplazado; confirmación rechazada. | Si el cliente paga en una pestaña vieja ya abierta, PayPhone no recibe confirmación y **auto-revierte en ≤5 min**; no se marca pagado ni se entrega tarjeta. Para evitar la molestia, pedir al cliente usar el nuevo link. |

Por eso `previous_payment_invalidated: true` significa "invalidado en ActivaQR para efectos de confirmación/captura"; no es una cancelación nativa en PayPal/PayPhone.

---

## 5. Pruebas de aceptación (locales, ejecutadas)

- 6/6 combinaciones: transferencia→PayPhone, transferencia→PayPal, PayPhone→transferencia, PayPhone→PayPal, PayPal→transferencia, PayPal→PayPhone: `200 success`, importe recalculado (`4250` PayPhone / `4025` otros), fila anterior `cancelled`, nueva activa, repetición con misma `idempotency_key` devuelve la misma respuesta sin duplicar filas.
- Rechazos: mismo método (`method_already_selected`), pedido inexistente (`order_not_found`), pago verificado (`payment_already_verified`), segundo `chat/create` de otro método (`active_payment_other_method`), clave idempotente reutilizada con otra operación (`idempotency_conflict`), clave admin inválida (`401`).
- Transferencia con comprobante subido y OCR pendiente: el cambio de método se permite; la fila anterior queda `cancelled` y conserva su historial/comprobante.
- Datos sintéticos eliminados.

## 6. Esquema

- Tabla nueva `registraya_payment_method_changes` (creada con `CREATE TABLE IF NOT EXISTS` por la propia librería; no modifica tablas existentes).
- No se modificaron columnas de `registraya_payment_orders` ni de otras tablas.

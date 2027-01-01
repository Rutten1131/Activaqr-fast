import crypto from 'crypto';
import { NextRequest } from 'next/server';
import pool from '@/lib/db';
import {
    getPaymentsByOrderId,
    updatePaymentOrder,
    normalizePaymentMethod,
    PaymentProvider,
    PaymentOrderRow,
} from '@/lib/payment-orders';
import { getPayPalOrder } from '@/lib/paypal';
import { POST as createPayPalPayment } from '@/app/api/payments/paypal/create/route';
import { POST as createPayPhonePayment } from '@/app/api/payments/payphone/create/route';
import { POST as createTransferPayment } from '@/app/api/payments/transfer/create/route';

export class PaymentChangeError extends Error {
    status: number;
    code: string;
    constructor(status: number, code: string, message: string) {
        super(message);
        this.name = 'PaymentChangeError';
        this.status = status;
        this.code = code;
    }
}

let ensuringTable: Promise<void> | null = null;

export async function ensurePaymentMethodChangesTable(): Promise<void> {
    if (!ensuringTable) {
        ensuringTable = (async () => {
            await pool.query(`
                CREATE TABLE IF NOT EXISTS registraya_payment_method_changes (
                    id CHAR(36) NOT NULL PRIMARY KEY,
                    idempotency_key VARCHAR(191) NOT NULL,
                    order_id VARCHAR(120) NOT NULL,
                    previous_method VARCHAR(20) NULL,
                    new_method VARCHAR(20) NOT NULL,
                    previous_row_id INT NULL,
                    new_row_id INT NULL,
                    previous_payment_invalidated TINYINT(1) NOT NULL DEFAULT 0,
                    status VARCHAR(30) NOT NULL,
                    response_json LONGTEXT NULL,
                    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    UNIQUE KEY uniq_pmc_idempotency (idempotency_key),
                    KEY idx_pmc_order (order_id, created_at)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            `);
        })().catch((err) => {
            ensuringTable = null;
            throw err;
        });
    }
    return ensuringTable;
}

function normalizeString(v: any): string {
    return String(v ?? '').trim();
}

function orderLockName(orderId: string): string {
    return 'pmc:' + crypto.createHash('sha256').update(orderId).digest('hex').slice(0, 48);
}

async function getChangeByIdempotencyKey(key: string): Promise<any | null> {
    const [rows]: any = await pool.execute(
        'SELECT * FROM registraya_payment_method_changes WHERE idempotency_key = ? LIMIT 1',
        [key]
    );
    return rows[0] || null;
}

export interface ChangeMethodInput {
    order_id?: string;
    current_method?: string;
    new_method?: string;
    method?: string;
    idempotency_key?: string;
    adminKey: string;
    requestUrl: string;
}

export async function changePaymentMethod(input: ChangeMethodInput): Promise<any> {
    await ensurePaymentMethodChangesTable();

    const orderId = normalizeString(input.order_id);
    if (!orderId) throw new PaymentChangeError(400, 'missing_order_id', 'El campo "order_id" es requerido.');
    if (orderId.length > 120) throw new PaymentChangeError(400, 'invalid_order_id', 'El "order_id" no puede superar 120 caracteres.');

    const newMethod = normalizePaymentMethod(input.new_method ?? input.method);
    if (!newMethod) {
        throw new PaymentChangeError(400, 'invalid_method', 'Método inválido. Usa "paypal", "payphone" o "transfer" (o "transferencia").');
    }
    const rawCurrent = input.current_method;
    let currentMethod: PaymentProvider | null = null;
    if (rawCurrent !== undefined && rawCurrent !== null && String(rawCurrent).trim()) {
        currentMethod = normalizePaymentMethod(String(rawCurrent));
        if (!currentMethod) {
            throw new PaymentChangeError(400, 'invalid_current_method', 'El campo "current_method" no es un método válido.');
        }
        if (currentMethod === newMethod) {
            throw new PaymentChangeError(409, 'method_already_selected', 'El pedido ya está usando ese método de pago.');
        }
    }

    const idempotencyKey = normalizeString(input.idempotency_key);
    if (!idempotencyKey) throw new PaymentChangeError(400, 'missing_idempotency_key', 'El campo "idempotency_key" es requerido.');
    if (idempotencyKey.length > 191) throw new PaymentChangeError(400, 'invalid_idempotency_key', 'El "idempotency_key" no puede superar 191 caracteres.');

    const lockConn = await pool.getConnection();
    const lockName = orderLockName(orderId);
    let lockAcquired = false;
    try {
        const [lockRows]: any = await lockConn.query('SELECT GET_LOCK(?, 10) AS ok', [lockName]);
        lockAcquired = Number(lockRows?.[0]?.ok) === 1;
        if (!lockAcquired) {
            throw new PaymentChangeError(503, 'operation_in_progress', 'Hay otra operación en curso para este pedido. Reintenta en unos segundos.');
        }

        // Idempotencia: misma clave -> misma respuesta guardada; no duplica nada.
        const prior = await getChangeByIdempotencyKey(idempotencyKey);
        if (prior) {
            if (prior.order_id !== orderId || prior.new_method !== newMethod) {
                throw new PaymentChangeError(409, 'idempotency_conflict', 'La idempotency_key ya fue usada para otra operación distinta.');
            }
            try {
                return JSON.parse(prior.response_json || '{}');
            } catch {
                throw new PaymentChangeError(500, 'internal_error', 'No se pudo leer la respuesta idempotente guardada.');
            }
        }

        const rows = (await getPaymentsByOrderId(orderId)) as PaymentOrderRow[];
        if (rows.length === 0) {
            throw new PaymentChangeError(404, 'order_not_found', 'Pedido no encontrado en ActivaQR.');
        }

        if (rows.some((r) => r.status === 'verified')) {
            throw new PaymentChangeError(409, 'payment_already_verified', 'El pago ya fue confirmado; no se puede cambiar el método.');
        }

        // Filas que aún representan un enlace/intención activa.
        const activeRows = rows.filter((r) => r.status === 'created' || r.status === 'pending');
        const latestRow = activeRows[0] || rows[0];

        // Verificar estado real de las intenciones activas antes de tocar nada.
        for (const row of activeRows) {
            if (row.provider === 'transfer') {
                if (row.receipt_url) {
                    throw new PaymentChangeError(409, 'receipt_under_review', 'Hay un comprobante de transferencia pendiente de revisión.');
                }
                if (row.status !== 'pending' && row.status !== 'created') {
                    throw new PaymentChangeError(409, 'payment_in_progress', 'La transferencia está en un estado que requiere revisión.');
                }
            } else if (row.provider === 'paypal') {
                if (!row.provider_order_id) {
                    throw new PaymentChangeError(409, 'previous_payment_active', 'La orden PayPal anterior no tiene identificador para verificar su estado.');
                }
                const pp = await getPayPalOrder(row.provider_order_id).catch(() => ({ ok: false, status: 0, data: {} as any }));
                if (!pp.ok) {
                    throw new PaymentChangeError(409, 'previous_payment_active', 'No se pudo verificar en PayPal el estado de la orden anterior; cambio no permitido.');
                }
                const st = String(pp.data?.status || '').toUpperCase();
                if (st === 'COMPLETED' || st === 'APPROVED' || st === 'PAYER_ACTION_REQUIRED') {
                    throw new PaymentChangeError(409, 'payment_in_progress', 'La orden PayPal anterior ya fue aprobada o está en procesamiento.');
                }
                if (st && st !== 'CREATED' && st !== 'VOIDED' && st !== 'CANCELLED') {
                    throw new PaymentChangeError(409, 'payment_in_progress', 'La orden PayPal anterior está en un estado que no permite el cambio.');
                }
            } else if (row.provider === 'payphone') {
                if (row.status !== 'created' && row.status !== 'pending') {
                    throw new PaymentChangeError(409, 'payment_in_progress', 'La orden PayPhone está en un estado que no permite el cambio.');
                }
            }
        }

        if (activeRows.some((r) => r.provider === newMethod)) {
            throw new PaymentChangeError(409, 'method_already_selected', 'El pedido ya está usando ese método de pago.');
        }

        const actualPrevious = (latestRow?.provider || currentMethod) as PaymentProvider | null;
        if (currentMethod && actualPrevious && currentMethod !== actualPrevious) {
            throw new PaymentChangeError(409, 'current_method_mismatch', `El método actual del pedido es "${actualPrevious}", no "${currentMethod}".`);
        }
        if (actualPrevious === newMethod) {
            throw new PaymentChangeError(409, 'method_already_selected', 'El pedido ya está usando ese método de pago.');
        }

        // Invalidar todas las intenciones activas (deja historial en sus filas como cancelled).
        const cancelled: Array<{ id: number; previousStatus: string }> = [];
        for (const row of activeRows) {
            cancelled.push({ id: Number(row.id), previousStatus: row.status });
            await updatePaymentOrder(row.id, { status: 'cancelled' });
        }

        // Crear el nuevo intento con la pasarela elegida (reutiliza el handler del chat).
        const payload = {
            order_id: orderId,
            email: latestRow.buyer_email || undefined,
            whatsapp: latestRow.buyer_whatsapp || undefined,
            name: latestRow.buyer_name || undefined,
        };
        const handler =
            newMethod === 'paypal'
                ? createPayPalPayment
                : newMethod === 'payphone'
                  ? createPayPhonePayment
                  : createTransferPayment;
        const internalReq = new NextRequest(new URL('/api/payments/' + newMethod + '/create', input.requestUrl || 'http://localhost').toString(), {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                'x-admin-key': input.adminKey || '',
            },
            body: JSON.stringify(payload),
        });

        const providerRes = await handler(internalReq);
        const providerData: any = await providerRes.json().catch(() => ({}));
        if (!providerRes.ok || !providerData?.success) {
            // Compensación: restaurar las intenciones anteriores si el nuevo método no se pudo crear.
            for (const c of cancelled) {
                try { await updatePaymentOrder(c.id, { status: c.previousStatus }); } catch {}
            }
            throw new PaymentChangeError(
                providerRes.status || 502,
                providerData?.code || 'new_payment_failed',
                providerData?.error || 'No se pudo generar el nuevo enlace de pago.'
            );
        }

        const refreshedRows = (await getPaymentsByOrderId(orderId, newMethod)) as PaymentOrderRow[];
        const newRow = refreshedRows[0] || null;

        const amountCents = Number(newRow?.amount_cents ?? providerData.amount_cents ?? 0);
        const response = {
            success: true,
            order_id: orderId,
            previous_method: actualPrevious,
            method: newMethod,
            amount_cents: amountCents,
            amount_usd: (amountCents / 100).toFixed(2),
            currency: newRow?.currency || providerData.currency || 'USD',
            payment_url: providerData.payment_url || null,
            previous_payment_invalidated: true,
            status: newRow?.status || providerData.status || 'pending',
            idempotency_key: idempotencyKey,
            previous_payment_row_id: cancelled.length > 0 ? cancelled[0].id : null,
            payment_row_id: newRow?.id ?? null,
        };

        try {
            await pool.execute(
                `INSERT INTO registraya_payment_method_changes
                 (id, idempotency_key, order_id, previous_method, new_method, previous_row_id, new_row_id,
                  previous_payment_invalidated, status, response_json)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
                [
                    crypto.randomUUID(),
                    idempotencyKey,
                    orderId,
                    actualPrevious,
                    newMethod,
                    cancelled.length > 0 ? cancelled[0].id : null,
                    newRow?.id ?? null,
                    response.status,
                    JSON.stringify(response),
                ]
            );
        } catch (err: any) {
            if (err?.code === 'ER_DUP_ENTRY') {
                const raced = await getChangeByIdempotencyKey(idempotencyKey);
                if (raced) {
                    if (raced.order_id !== orderId || raced.new_method !== newMethod) {
                        throw new PaymentChangeError(409, 'idempotency_conflict', 'La idempotency_key ya fue usada para otra operación distinta.');
                    }
                    return JSON.parse(raced.response_json || '{}');
                }
            }
            console.error('[payment-method-change] No se pudo guardar auditoría de cambio:', err);
        }

        return response;
    } finally {
        if (lockAcquired) {
            try { await lockConn.query('SELECT RELEASE_LOCK(?)', [lockName]); } catch {}
        }
        lockConn.release();
    }
}

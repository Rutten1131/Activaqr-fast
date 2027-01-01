import pool from '@/lib/db';
import crypto from 'crypto';
import { resolvePlan, calculateOrderAmounts } from '@/lib/plans';

export type PaymentProvider = 'paypal' | 'payphone' | 'transfer';
export type PaymentStatus = 'created' | 'pending' | 'verified' | 'failed' | 'cancelled';

export interface PaymentOrderRow {
    id: number;
    order_id: string;
    provider: PaymentProvider;
    status: PaymentStatus;
    amount_cents: number;
    currency: string;
    base_amount_cents: number | null;
    tax_amount_cents: number | null;
    service_fee_cents: number | null;
    buyer_email: string | null;
    buyer_whatsapp: string | null;
    buyer_name: string | null;
    provider_order_id: string | null;
    provider_transaction_id: string | null;
    approve_url: string | null;
    public_token: string | null;
    receipt_url: string | null;
    raw_payload: string | null;
    vcard_registro_id: string | null;
    verified_at: string | Date | null;
    created_at: string | Date;
    updated_at: string | Date;
}

let ensuringTable: Promise<void> | null = null;

export async function ensurePaymentOrdersTable(): Promise<void> {
    if (!ensuringTable) {
        ensuringTable = (async () => {
            await pool.execute(`
                CREATE TABLE IF NOT EXISTS registraya_payment_orders (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    order_id VARCHAR(120) NOT NULL,
                    provider VARCHAR(20) NOT NULL,
                    status VARCHAR(20) NOT NULL DEFAULT 'created',
                    amount_cents INT NOT NULL,
                    currency VARCHAR(10) NOT NULL DEFAULT 'USD',
                    base_amount_cents INT NULL,
                    tax_amount_cents INT NULL,
                    service_fee_cents INT NULL,
                    buyer_email VARCHAR(255) NULL,
                    buyer_whatsapp VARCHAR(50) NULL,
                    buyer_name VARCHAR(255) NULL,
                    provider_order_id VARCHAR(120) NULL,
                    provider_transaction_id VARCHAR(120) NULL,
                    approve_url TEXT NULL,
                    public_token VARCHAR(64) NULL,
                    receipt_url TEXT NULL,
                    raw_payload LONGTEXT NULL,
                    vcard_registro_id VARCHAR(64) NULL,
                    verified_at DATETIME NULL,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    UNIQUE KEY uniq_order_provider (order_id, provider),
                    UNIQUE KEY uniq_public_token (public_token),
                    INDEX idx_payment_status (status)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            `);
        })().catch((err) => {
            ensuringTable = null;
            throw err;
        });
    }
    return ensuringTable;
}

export function getPaymentBaseUrl(): string {
    return (
        process.env.SITE_URL ||
        process.env.APP_URL ||
        process.env.NEXT_PUBLIC_SITE_URL ||
        process.env.NEXT_PUBLIC_APP_URL ||
        'https://activaqr.com'
    ).replace(/\/$/, '');
}

export function getPayphoneResponseUrl(): string {
    return (process.env.PAYPHONE_RESPONSE_URL || 'https://activaqr.com/registro').trim();
}

export function getDigitalPaymentBreakdown(provider: 'paypal' | 'payphone' | 'transfer') {
    const plan = resolvePlan('digital');
    if (!plan) throw new Error('Plan digital no configurado en lib/plans.ts');
    const amounts = calculateOrderAmounts(plan, provider === 'payphone' ? 'payphone' : provider);
    return {
        planId: plan.id,
        planName: plan.name,
        planVersion: plan.planVersion,
        baseCents: Math.round(amounts.baseAmount * 100),
        taxCents: Math.round(amounts.taxAmount * 100),
        serviceFeeCents: Math.round(amounts.gatewayFeeAmount * 100),
        totalCents: Math.round(amounts.totalAmount * 100),
        currency: plan.currency,
        amounts,
    };
}

export function generatePublicToken(): string {
    return crypto.randomBytes(24).toString('hex');
}

export async function getPaymentsByOrderId(orderId: string, provider?: PaymentProvider): Promise<PaymentOrderRow[]> {
    await ensurePaymentOrdersTable();
    const params: any[] = [orderId];
    let sql = 'SELECT * FROM registraya_payment_orders WHERE order_id = ?';
    if (provider) {
        sql += ' AND provider = ?';
        params.push(provider);
    }
    sql += ' ORDER BY id DESC';
    const [rows]: any = await pool.execute(sql, params);
    return rows as PaymentOrderRow[];
}

/**
 * Busca una intención de pago PayPhone por el clientTransactionId que usa la Cajita.
 * Formato propio: "pp_<12 chars del public_token>_<sufijo aleatorio>" (uno nuevo por cada carga de página).
 */
export async function getPayphonePaymentByClientTransactionId(clientTransactionId: string): Promise<PaymentOrderRow | null> {
    const tx = String(clientTransactionId || '').trim();
    if (!tx) return null;
    await ensurePaymentOrdersTable();
    const match = /^pp_([a-f0-9]{12})_[a-z0-9]+$/i.exec(tx);
    const tokenPrefix = match ? match[1].toLowerCase() : null;
    const [rows]: any = await pool.execute(
        `SELECT * FROM registraya_payment_orders
         WHERE provider = 'payphone'
           AND (provider_order_id = ? OR order_id = ? OR (? IS NOT NULL AND LOWER(public_token) LIKE CONCAT(?, '%')))
         ORDER BY id DESC LIMIT 1`,
        [tx, tx, tokenPrefix, tokenPrefix]
    );
    return (rows as PaymentOrderRow[])[0] || null;
}

/**
 * Devuelve una intención activa (created/pending) de OTRO proveedor para el mismo order_id.
 * Se usa para impedir dos enlaces activos capaces de cobrar el mismo pedido.
 */
export async function findActiveOtherProviderPayment(orderId: string, provider: PaymentProvider): Promise<PaymentOrderRow | null> {
    await ensurePaymentOrdersTable();
    const [rows]: any = await pool.execute(
        `SELECT * FROM registraya_payment_orders
         WHERE order_id = ? AND status IN ('created', 'pending') AND provider <> ?
         ORDER BY id DESC LIMIT 1`,
        [orderId, provider]
    );
    return (rows as PaymentOrderRow[])[0] || null;
}

export async function listPaymentOrders(filters: {
    provider?: PaymentProvider;
    status?: string;
    limit?: number;
} = {}): Promise<PaymentOrderRow[]> {
    await ensurePaymentOrdersTable();
    const where: string[] = [];
    const params: any[] = [];
    if (filters.provider) {
        where.push('provider = ?');
        params.push(filters.provider);
    }
    if (filters.status) {
        where.push('status = ?');
        params.push(filters.status);
    }
    const limit = Math.min(Math.max(Number(filters.limit) || 200, 1), 500);
    const sql = `SELECT * FROM registraya_payment_orders${where.length ? ` WHERE ${where.join(' AND ')}` : ''} ORDER BY id DESC LIMIT ${limit}`;
    const [rows]: any = await pool.execute(sql, params);
    return rows as PaymentOrderRow[];
}

export async function getPaymentByToken(token: string): Promise<PaymentOrderRow | null> {
    await ensurePaymentOrdersTable();
    const [rows]: any = await pool.execute(
        'SELECT * FROM registraya_payment_orders WHERE public_token = ? LIMIT 1',
        [token]
    );
    return (rows as PaymentOrderRow[])[0] || null;
}

export async function getPaymentByProviderOrderId(providerOrderId: string): Promise<PaymentOrderRow | null> {
    await ensurePaymentOrdersTable();
    const [rows]: any = await pool.execute(
        'SELECT * FROM registraya_payment_orders WHERE provider_order_id = ? LIMIT 1',
        [providerOrderId]
    );
    return (rows as PaymentOrderRow[])[0] || null;
}

export async function insertPaymentOrder(data: {
    order_id: string;
    provider: PaymentProvider;
    status: PaymentStatus;
    amount_cents: number;
    currency: string;
    base_amount_cents?: number | null;
    tax_amount_cents?: number | null;
    service_fee_cents?: number | null;
    buyer_email?: string | null;
    buyer_whatsapp?: string | null;
    buyer_name?: string | null;
    provider_order_id?: string | null;
    provider_transaction_id?: string | null;
    approve_url?: string | null;
    public_token?: string | null;
    receipt_url?: string | null;
    raw_payload?: string | null;
}): Promise<number> {
    await ensurePaymentOrdersTable();
    const [result]: any = await pool.execute(
        `INSERT INTO registraya_payment_orders (
            order_id, provider, status, amount_cents, currency,
            base_amount_cents, tax_amount_cents, service_fee_cents,
            buyer_email, buyer_whatsapp, buyer_name,
            provider_order_id, provider_transaction_id, approve_url,
            public_token, receipt_url, raw_payload
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            data.order_id,
            data.provider,
            data.status,
            data.amount_cents,
            data.currency,
            data.base_amount_cents ?? null,
            data.tax_amount_cents ?? null,
            data.service_fee_cents ?? null,
            data.buyer_email ?? null,
            data.buyer_whatsapp ?? null,
            data.buyer_name ?? null,
            data.provider_order_id ?? null,
            data.provider_transaction_id ?? null,
            data.approve_url ?? null,
            data.public_token ?? null,
            data.receipt_url ?? null,
            data.raw_payload ?? null,
        ]
    );
    return result.insertId;
}

const PAYMENT_UPDATE_FIELDS = [
    'status',
    'amount_cents',
    'currency',
    'base_amount_cents',
    'tax_amount_cents',
    'service_fee_cents',
    'provider_order_id',
    'provider_transaction_id',
    'approve_url',
    'public_token',
    'receipt_url',
    'raw_payload',
    'verified_at',
    'vcard_registro_id',
    'buyer_email',
    'buyer_whatsapp',
    'buyer_name',
] as const;

export async function updatePaymentOrder(id: number, patch: Partial<Record<(typeof PAYMENT_UPDATE_FIELDS)[number], any>>): Promise<void> {
    await ensurePaymentOrdersTable();
    const keys = Object.keys(patch).filter((k) => (PAYMENT_UPDATE_FIELDS as readonly string[]).includes(k));
    if (keys.length === 0) return;
    const setClause = keys.map((k) => `${k} = ?`).join(', ');
    const values = keys.map((k) => (patch as any)[k] ?? null);
    await pool.execute(`UPDATE registraya_payment_orders SET ${setClause} WHERE id = ?`, [...values, id]);
}

export function normalizePaymentMethod(paymentMethod?: string | null): PaymentProvider | null {
    const raw = (paymentMethod || '').trim().toLowerCase();
    // Quitar acentos y separadores para aceptar variantes del chatbot
    const m = raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s-]+/g, '_');
    if (m === 'payphone' || m === 'pay_phone' || m === 'tarjeta') return 'payphone';
    if (m === 'paypal' || m === 'pay_pal') return 'paypal';
    if (['transfer', 'transferencia', 'transferencias', 'transferencia_bancaria', 'transfer_bancaria', 'deposito', 'bank', 'bank_transfer', 'banco'].includes(m)) return 'transfer';
    return null;
}

function normalizeMethodToProvider(paymentMethod?: string | null): PaymentProvider | null {
    return normalizePaymentMethod(paymentMethod);
}

/**
 * Verifica en la tabla de pagos que exista un pago verificado para el order_id,
 * con el proveedor correspondiente al método y el monto esperado.
 *
 * - Si NO existe ninguna fila de pago para ese order_id: devuelve { required: false, ok: true }
 *   para mantener compatibilidad con llamadas directas de confianza (admin key).
 * - Si existe al menos una fila: exige una fila con status 'verified', mismo proveedor
 *   y amount_cents igual al total esperado.
 */
export async function checkPaymentVerificationForOrder(params: {
    orderId: string;
    paymentMethod?: string | null;
    expectedCents: number;
}): Promise<{ required: boolean; ok: boolean; reason?: string; provider?: PaymentProvider | null }> {
    const rows = await getPaymentsByOrderId(params.orderId);
    if (rows.length === 0) return { required: false, ok: true };

    const provider = normalizeMethodToProvider(params.paymentMethod);
    if (!provider) {
        return { required: true, ok: false, reason: 'Método de pago sin proveedor verificable en ActivaQR' };
    }

    const verified = rows.filter(
        (r) => r.provider === provider && r.status === 'verified' && Number(r.amount_cents) === Number(params.expectedCents)
    );
    if (verified.length === 0) {
        return {
            required: true,
            ok: false,
            provider,
            reason: `No existe pago verificado en ActivaQR para order_id=${params.orderId}, proveedor=${provider}, monto=${params.expectedCents} centavos`,
        };
    }
    return { required: true, ok: true, provider };
}

export async function linkVerifiedPaymentToVcard(orderId: string, provider: PaymentProvider | null | undefined, recordId: string): Promise<void> {
    try {
        await ensurePaymentOrdersTable();
        if (provider) {
            await pool.execute(
                `UPDATE registraya_payment_orders SET vcard_registro_id = ? WHERE order_id = ? AND provider = ? AND status = 'verified'`,
                [recordId, orderId, provider]
            );
        } else {
            await pool.execute(
                `UPDATE registraya_payment_orders SET vcard_registro_id = ? WHERE order_id = ? AND status = 'verified'`,
                [recordId, orderId]
            );
        }
    } catch (e) {
        console.error('[payment-orders] No se pudo enlazar pago con vCard:', e);
    }
}

export function sanitizePaymentRow(row: PaymentOrderRow) {
    const base = getPaymentBaseUrl();
    let paymentUrl: string | null = null;
    if (row.provider === 'paypal') {
        paymentUrl = row.public_token
            ? `${base}/pagar/paypal/${row.public_token}`
            : (row.approve_url || null);
    } else if (row.provider === 'payphone' && row.public_token) {
        paymentUrl = `${base}/pagar/payphone/${row.public_token}`;
    } else if (row.provider === 'transfer' && row.public_token) {
        paymentUrl = `${base}/pagar/transferencia/${row.public_token}`;
    }
    return {
        order_id: row.order_id,
        provider: row.provider,
        status: row.status,
        amount_cents: Number(row.amount_cents),
        amount_usd: (Number(row.amount_cents) / 100).toFixed(2),
        currency: row.currency,
        base_amount_cents: row.base_amount_cents !== null ? Number(row.base_amount_cents) : null,
        tax_amount_cents: row.tax_amount_cents !== null ? Number(row.tax_amount_cents) : null,
        service_fee_cents: row.service_fee_cents !== null ? Number(row.service_fee_cents) : null,
        provider_order_id: row.provider_order_id,
        provider_transaction_id: row.provider_transaction_id,
        approve_url: row.approve_url,
        payment_url: paymentUrl,
        receipt_url: row.receipt_url,
        vcard_registro_id: row.vcard_registro_id,
        verified_at: row.verified_at,
        created_at: row.created_at,
        updated_at: row.updated_at,
    };
}

export function getTransferBankDetails() {
    return {
        banco: process.env.BANK_NAME || 'Banco de Loja',
        tipo_cuenta: process.env.BANK_ACCOUNT_TYPE || 'Ahorros',
        cuenta: process.env.BANK_ACCOUNT || '2901861882',
        titular: process.env.BANK_HOLDER || 'Cristhopher Abel Reyes Pardo',
        identificacion: process.env.BANK_ID || '1105106866',
        correo: process.env.BANK_EMAIL || 'cristhopheryeah113@gmail.com',
    };
}

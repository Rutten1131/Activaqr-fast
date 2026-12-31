import { NextRequest, NextResponse } from 'next/server';
import { validateAdminKey } from '@/lib/auth';
import { getPaymentByToken, getPaymentsByOrderId, getPayphonePaymentByClientTransactionId, updatePaymentOrder, getPaymentBaseUrl, PaymentOrderRow } from '@/lib/payment-orders';
import { isRateLimited, getClientIP } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

// Cajita de Pagos (PPaymentButtonBox): su confirmación usa paymentbox.../api/confirm
// con { id, clientTxId }. El endpoint pay.../api/button/V2/Confirm es del Botón de pago
// por redirección y para la Cajita responde "La transacción no existe" (errorCode 20).
const PAYPHONE_CONFIRM_URL = 'https://paymentbox.payphonetodoesposible.com/api/confirm';

async function confirmPayPhoneRow(row: PaymentOrderRow, id: string, clientTransactionId: string) {
    const hostedPageUrl = row.public_token ? `${getPaymentBaseUrl()}/pagar/payphone/${row.public_token}` : null;
    if (row.status === 'verified') {
        return {
            success: true,
            order_id: row.order_id,
            provider: 'payphone',
            status: 'verified',
            amount_cents: Number(row.amount_cents),
            currency: row.currency,
            provider_transaction_id: row.provider_transaction_id,
            payment_url: hostedPageUrl,
            already_confirmed: true,
        };
    }
    if (row.status === 'cancelled' || row.status === 'failed') {
        return { success: false, status: 402, code: 'payment_closed', error: `El pago está en estado ${row.status}` };
    }

    const token = process.env.PAYPHONE_TOKEN;
    if (!token) {
        return { success: false, status: 500, code: 'config_error', error: 'PAYPHONE_TOKEN no configurado' };
    }

    const numericId = parseInt(String(id), 10);
    if (!Number.isFinite(numericId) || numericId <= 0) {
        return { success: false, status: 400, code: 'invalid_id', error: 'El id de transacción de PayPhone es inválido' };
    }
    if (!clientTransactionId) {
        return { success: false, status: 400, code: 'invalid_client_transaction', error: 'clientTransactionId es requerido' };
    }

    const ppResponse = await fetch(PAYPHONE_CONFIRM_URL, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: numericId, clientTxId: clientTransactionId }),
        cache: 'no-store',
    });
    const ppData: any = await ppResponse.json().catch(() => ({}));

    const isApproved =
        ppResponse.ok &&
        (ppData?.transactionStatus === 'Approved' ||
            ppData?.status === 'Approved' ||
            Number(ppData?.statusCode) === 3);
    if (!isApproved) {
        return {
            success: false,
            status: 402,
            code: 'payment_pending',
            error: 'PayPhone no pudo confirmar el pago. Estado: ' + (ppData?.transactionStatus || ppData?.status || ppData?.message || 'Desconocido'),
        };
    }

    if (ppData?.currency && String(ppData.currency).toUpperCase() !== String(row.currency || 'USD').toUpperCase()) {
        return { success: false, status: 402, code: 'currency_mismatch', error: 'La moneda confirmada no coincide con la del pedido' };
    }

    const expectedCents = Number(row.amount_cents);
    const paidCents = typeof ppData?.amount === 'number' ? ppData.amount : null;
    if (paidCents !== null && expectedCents > 0 && Math.abs(paidCents - expectedCents) > 5) {
        return {
            success: false,
            status: 402,
            code: 'amount_mismatch',
            error: `El importe confirmado (${(paidCents / 100).toFixed(2)} USD) no coincide con el total del pedido (${(expectedCents / 100).toFixed(2)} USD).`,
        };
    }

    const providerTransactionId = String(ppData?.transactionId ?? numericId);

    await updatePaymentOrder(row.id, {
        status: 'verified',
        provider_transaction_id: providerTransactionId,
        verified_at: new Date(),
        raw_payload: JSON.stringify(ppData).slice(0, 60000),
    });

    return {
        success: true,
        order_id: row.order_id,
        provider: 'payphone',
        status: 'verified',
        amount_cents: expectedCents,
        currency: row.currency,
        provider_transaction_id: providerTransactionId,
        payment_url: hostedPageUrl,
    };
}

/**
 * POST /api/payments/payphone/confirm
 *
 * Tres modos:
 *  A) Público desde la página hospedada /pagar/payphone/[token]:
 *     Body: { token, id, clientTransactionId }
 *  B) Backend con admin key (x-admin-key):
 *     Body: { order_id, id, clientTransactionId }
 *  C) Retorno público desde /registro (PayPhone solo acepta esa responseUrl):
 *     Body: { order_id, id, clientTransactionId } sin token ni admin key.
 *     Solo confirma si clientTransactionId coincide con el order_id y PayPhone aprueba
 *     la transacción (Confirm server-to-server valida que la transacción sea de ese pedido).
 *
 * Ejecuta Confirm de PayPhone (ventana obligatoria < 5 min), valida Approved,
 * moneda y monto contra la intención, y marca status='verified'.
 */
export async function POST(req: NextRequest) {
    try {
        const ip = getClientIP(req);
        if (isRateLimited(`payphone-confirm:${ip}`, 40, 60000)) {
            return NextResponse.json({ success: false, error: 'Demasiadas solicitudes. Intenta en un momento.' }, { status: 429 });
        }

        const body = await req.json().catch(() => ({}));
        const id = body?.id ? String(body.id).trim() : '';
        const clientTransactionId = body?.clientTransactionId ? String(body.clientTransactionId).trim() : '';

        let row: PaymentOrderRow | null = null;

        if (body?.token) {
            const token = String(body.token).trim();
            const found = await getPaymentByToken(token);
            if (found && found.provider === 'payphone') row = found;
            if (!row) {
                return NextResponse.json({ success: false, error: 'Pago no encontrado' }, { status: 404 });
            }
            // El token identifica la intención de pago; PayPhone valida que la transacción
            // (id + clientTransactionId) exista y esté Approved.
        } else if (validateAdminKey(req)) {
            const orderId = String(body?.order_id || '').trim();
            if (!orderId) {
                return NextResponse.json({ success: false, error: 'order_id o token requerido' }, { status: 400 });
            }
            const rows = await getPaymentsByOrderId(orderId, 'payphone');
            row = rows[0] || null;
            if (!row) {
                return NextResponse.json({ success: false, error: 'Intención de pago PayPhone no encontrada' }, { status: 404 });
            }
        } else if (body?.order_id || body?.clientTransactionId) {
            // Retorno desde /registro (responseUrl permitida por PayPhone).
            const orderId = String(body?.order_id || '').trim();
            if (!id || !clientTransactionId) {
                return NextResponse.json(
                    { success: false, error: 'id y clientTransactionId son requeridos' },
                    { status: 400 }
                );
            }
            if (orderId) {
                const rows = await getPaymentsByOrderId(orderId, 'payphone');
                row = rows[0] || null;
            }
            if (!row) {
                row = await getPayphonePaymentByClientTransactionId(clientTransactionId);
            }
            if (!row) {
                return NextResponse.json({ success: false, error: 'Intención de pago PayPhone no encontrada' }, { status: 404 });
            }
        } else {
            return NextResponse.json({ success: false, error: 'No autorizado' }, { status: 401 });
        }

        const result = await confirmPayPhoneRow(row, id, clientTransactionId || row.order_id);
        if (result.success) {
            return NextResponse.json(result, { status: 200 });
        }
        const status = Number((result as any).status) || 402;
        const { success, status: _s, ...rest } = result as any;
        return NextResponse.json({ success: false, ...rest }, { status });
    } catch (err: any) {
        console.error('[payments/payphone/confirm] Error:', err);
        return NextResponse.json({ success: false, error: err?.message || 'Error confirmando el pago de PayPhone' }, { status: 500 });
    }
}

import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import {
    getPaymentsByOrderId,
    insertPaymentOrder,
    updatePaymentOrder,
    generatePublicToken,
    getPaymentBaseUrl,
    getDigitalPaymentBreakdown,
    getTransferBankDetails,
    findActiveOtherProviderPayment,
} from '@/lib/payment-orders';

export const dynamic = 'force-dynamic';

/**
 * POST /api/payments/transfer/create
 * Header: x-admin-key
 * Body: { order_id, email?, whatsapp?, name?, receipt_url? }
 *
 * Registra la intención de pago por transferencia (USD 40.25 = 4025 centavos)
 * en estado 'pending' y devuelve los datos bancarios oficiales + payment_url
 * a la página hospedada /pagar/transferencia/<token> con los datos para transferir.
 * La confirma manualmente el admin con POST /api/admin/payments/confirm.
 */
export async function POST(req: NextRequest) {
    const auth = requireAdmin(req);
    if (auth) return auth;

    try {
        const body = await req.json().catch(() => ({}));
        const orderId = String(body?.order_id || '').trim();
        if (!orderId) {
            return NextResponse.json({ error: 'El campo "order_id" es requerido.' }, { status: 400 });
        }
        if (orderId.length > 120) {
            return NextResponse.json({ error: 'El campo "order_id" no puede exceder 120 caracteres.' }, { status: 400 });
        }

        const activeOther = await findActiveOtherProviderPayment(orderId, 'transfer');
        if (activeOther) {
            return NextResponse.json(
                {
                    success: false,
                    code: 'active_payment_other_method',
                    error: `El pedido ya tiene una intención de pago activa con "${activeOther.provider}". Usa change-method para cambiarla.`,
                },
                { status: 409 }
            );
        }

        const breakdown = getDigitalPaymentBreakdown('transfer');
        const bank = getTransferBankDetails();
        const receiptUrl = body?.receipt_url ? String(body.receipt_url).trim() : null;
        const baseUrl = getPaymentBaseUrl();

        const existingRows = await getPaymentsByOrderId(orderId, 'transfer');
        const existing = existingRows[0];
        const token = existing?.public_token || generatePublicToken();

        if (existing) {
            const patch: Record<string, any> = {};
            if (!existing.public_token) patch.public_token = token;
            if (existing.status === 'cancelled' || existing.status === 'failed') {
                patch.status = 'pending';
                patch.verified_at = null;
                patch.provider_transaction_id = null;
                patch.receipt_url = receiptUrl || existing.receipt_url;
            } else if (receiptUrl && existing.status === 'pending') {
                patch.receipt_url = receiptUrl;
            }
            // Solo actualizar si hay algo real que cambiar (mantener idempotencia)
            if (Object.keys(patch).length > 0) {
                await updatePaymentOrder(existing.id, {
                    ...patch,
                    buyer_email: body?.email ? String(body.email).trim() : existing.buyer_email,
                    buyer_whatsapp: body?.whatsapp ? String(body.whatsapp).trim() : existing.buyer_whatsapp,
                    buyer_name: body?.name ? String(body.name).trim() : existing.buyer_name,
                });
            }
        } else {
            await insertPaymentOrder({
                order_id: orderId,
                provider: 'transfer',
                status: 'pending',
                amount_cents: breakdown.totalCents,
                currency: breakdown.currency,
                base_amount_cents: breakdown.baseCents,
                tax_amount_cents: breakdown.taxCents,
                service_fee_cents: breakdown.serviceFeeCents,
                buyer_email: body?.email ? String(body.email).trim() : null,
                buyer_whatsapp: body?.whatsapp ? String(body.whatsapp).trim() : null,
                buyer_name: body?.name ? String(body.name).trim() : null,
                public_token: token,
                receipt_url: receiptUrl,
                raw_payload: JSON.stringify({ bank_details: bank }),
            });
        }

        const alreadyVerified = existing?.status === 'verified';
        return NextResponse.json({
            success: true,
            order_id: orderId,
            provider: 'transfer',
            method: 'transfer',
            status: alreadyVerified ? 'verified' : 'pending',
            amount_cents: breakdown.totalCents,
            amount_usd: (breakdown.totalCents / 100).toFixed(2),
            base_amount_cents: breakdown.baseCents,
            tax_amount_cents: breakdown.taxCents,
            service_fee_cents: breakdown.serviceFeeCents,
            currency: breakdown.currency,
            payment_url: `${baseUrl}/pagar/transferencia/${token}`,
            bank_details: bank,
            instructions: 'Realiza la transferencia por el monto exacto y envía el comprobante. La confirmación es manual y puede tardar unos minutos.',
            already_verified: alreadyVerified,
        });
    } catch (err: any) {
        console.error('[payments/transfer/create] Error:', err);
        return NextResponse.json({ error: err?.message || 'Error registrando la transferencia' }, { status: 500 });
    }
}

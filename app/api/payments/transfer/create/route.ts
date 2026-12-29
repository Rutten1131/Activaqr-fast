import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import {
    getPaymentsByOrderId,
    insertPaymentOrder,
    updatePaymentOrder,
    getDigitalPaymentBreakdown,
    getTransferBankDetails,
} from '@/lib/payment-orders';

export const dynamic = 'force-dynamic';

/**
 * POST /api/payments/transfer/create
 * Header: x-admin-key
 * Body: { order_id, email?, whatsapp?, name?, receipt_url? }
 *
 * Registra la intención de pago por transferencia (USD 40.25 = 4025 centavos)
 * en estado 'pending' y devuelve los datos bancarios oficiales.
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

        const breakdown = getDigitalPaymentBreakdown('transfer');
        const bank = getTransferBankDetails();
        const receiptUrl = body?.receipt_url ? String(body.receipt_url).trim() : null;

        const existingRows = await getPaymentsByOrderId(orderId, 'transfer');
        const existing = existingRows[0];

        if (existing) {
            if (existing.status === 'cancelled' || existing.status === 'failed') {
                await updatePaymentOrder(existing.id, {
                    status: 'pending',
                    verified_at: null,
                    provider_transaction_id: null,
                    receipt_url: receiptUrl || existing.receipt_url,
                });
            } else if (receiptUrl && existing.status === 'pending') {
                await updatePaymentOrder(existing.id, { receipt_url: receiptUrl });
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
                receipt_url: receiptUrl,
                raw_payload: JSON.stringify({ bank_details: bank }),
            });
        }

        return NextResponse.json({
            success: true,
            order_id: orderId,
            provider: 'transfer',
            status: existing?.status === 'verified' ? 'verified' : 'pending',
            amount_cents: breakdown.totalCents,
            base_amount_cents: breakdown.baseCents,
            tax_amount_cents: breakdown.taxCents,
            service_fee_cents: breakdown.serviceFeeCents,
            currency: breakdown.currency,
            bank_details: bank,
            instructions: 'Realiza la transferencia por el monto exacto y envía el comprobante. La confirmación es manual y puede tardar unos minutos.',
            already_verified: existing?.status === 'verified',
        });
    } catch (err: any) {
        console.error('[payments/transfer/create] Error:', err);
        return NextResponse.json({ error: err?.message || 'Error registrando la transferencia' }, { status: 500 });
    }
}

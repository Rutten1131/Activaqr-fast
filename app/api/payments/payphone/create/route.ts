import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import {
    getPaymentsByOrderId,
    insertPaymentOrder,
    updatePaymentOrder,
    generatePublicToken,
    getPaymentBaseUrl,
    getDigitalPaymentBreakdown,
    findActiveOtherProviderPayment,
} from '@/lib/payment-orders';

export const dynamic = 'force-dynamic';

/**
 * POST /api/payments/payphone/create
 * Header: x-admin-key
 * Body: { order_id, email?, whatsapp?, name? }
 *
 * Crea la intención de pago PayPhone (total oficial USD 42.50 = 4250 centavos)
 * y devuelve payment_url apuntando a la página hospedada de ActivaQR que renderiza
 * la Cajita de Pagos (widget PPaymentButtonBox) y confirma en servidor.
 * No crea ningún registro en registraya_vcard_registros.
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

        const activeOther = await findActiveOtherProviderPayment(orderId, 'payphone');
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

        const breakdown = getDigitalPaymentBreakdown('payphone');
        const baseUrl = getPaymentBaseUrl();

        const existingRows = await getPaymentsByOrderId(orderId, 'payphone');
        const existing = existingRows[0];

        if (existing && existing.status === 'verified') {
            return NextResponse.json({
                success: true,
                order_id: orderId,
                provider: 'payphone',
                status: 'verified',
                payment_url: existing.public_token ? `${baseUrl}/pagar/payphone/${existing.public_token}` : null,
                amount_cents: Number(existing.amount_cents),
                base_amount_cents: existing.base_amount_cents !== null ? Number(existing.base_amount_cents) : breakdown.baseCents,
                tax_amount_cents: existing.tax_amount_cents !== null ? Number(existing.tax_amount_cents) : breakdown.taxCents,
                service_fee_cents: existing.service_fee_cents !== null ? Number(existing.service_fee_cents) : breakdown.serviceFeeCents,
                currency: existing.currency,
                already_paid: true,
            });
        }

        let token: string;
        if (existing && existing.public_token && (existing.status === 'created' || existing.status === 'pending')) {
            token = existing.public_token;
        } else {
            token = generatePublicToken();
        }

        if (existing) {
            if (
                existing.status !== 'created' ||
                existing.amount_cents !== breakdown.totalCents ||
                existing.public_token !== token
            ) {
                await updatePaymentOrder(existing.id, {
                    status: 'created',
                    amount_cents: breakdown.totalCents,
                    base_amount_cents: breakdown.baseCents,
                    tax_amount_cents: breakdown.taxCents,
                    service_fee_cents: breakdown.serviceFeeCents,
                    public_token: token,
                    provider_order_id: null,
                    provider_transaction_id: null,
                    verified_at: null,
                    buyer_email: body?.email ? String(body.email).trim() : existing.buyer_email,
                    buyer_whatsapp: body?.whatsapp ? String(body.whatsapp).trim() : existing.buyer_whatsapp,
                    buyer_name: body?.name ? String(body.name).trim() : existing.buyer_name,
                });
            }
        } else {
            await insertPaymentOrder({
                order_id: orderId,
                provider: 'payphone',
                status: 'created',
                amount_cents: breakdown.totalCents,
                currency: breakdown.currency,
                base_amount_cents: breakdown.baseCents,
                tax_amount_cents: breakdown.taxCents,
                service_fee_cents: breakdown.serviceFeeCents,
                buyer_email: body?.email ? String(body.email).trim() : null,
                buyer_whatsapp: body?.whatsapp ? String(body.whatsapp).trim() : null,
                buyer_name: body?.name ? String(body.name).trim() : null,
                public_token: token,
            });
        }

        return NextResponse.json({
            success: true,
            order_id: orderId,
            provider: 'payphone',
            status: 'created',
            payment_url: `${baseUrl}/pagar/payphone/${token}`,
            amount_cents: breakdown.totalCents,
            base_amount_cents: breakdown.baseCents,
            tax_amount_cents: breakdown.taxCents,
            service_fee_cents: breakdown.serviceFeeCents,
            currency: breakdown.currency,
        });
    } catch (err: any) {
        console.error('[payments/payphone/create] Error:', err);
        return NextResponse.json({ error: err?.message || 'Error creando el pago de PayPhone' }, { status: 500 });
    }
}

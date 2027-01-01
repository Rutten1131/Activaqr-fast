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
import { createPayPalOrder } from '@/lib/paypal';

export const dynamic = 'force-dynamic';

/**
 * POST /api/payments/paypal/create
 * Header: x-admin-key
 * Body: { order_id, email?, whatsapp?, name? }
 *
 * Crea una orden PayPal (Orders v2, intent CAPTURE) por el total oficial del plan digital
 * (USD 40.25 = 4025 centavos) usando las cuentas de ActivaQR y devuelve approve_url.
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

        const activeOther = await findActiveOtherProviderPayment(orderId, 'paypal');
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

        const breakdown = getDigitalPaymentBreakdown('paypal');
        const amountValue = (breakdown.totalCents / 100).toFixed(2);
        const baseUrl = getPaymentBaseUrl();

        const existingRows = await getPaymentsByOrderId(orderId, 'paypal');
        const existing = existingRows[0];

        if (existing && existing.status === 'verified') {
            return NextResponse.json({
                success: true,
                order_id: orderId,
                provider: 'paypal',
                status: 'verified',
                paypal_order_id: existing.provider_order_id,
                approve_url: existing.approve_url,
                payment_url: existing.public_token ? `${baseUrl}/pagar/paypal/${existing.public_token}` : existing.approve_url,
                amount_cents: Number(existing.amount_cents),
                currency: existing.currency,
                already_paid: true,
            });
        }

        if (
            existing &&
            existing.status === 'created' &&
            existing.provider_order_id &&
            existing.approve_url &&
            existing.public_token &&
            Number(existing.amount_cents) === breakdown.totalCents
        ) {
            return NextResponse.json({
                success: true,
                order_id: orderId,
                provider: 'paypal',
                status: 'created',
                paypal_order_id: existing.provider_order_id,
                approve_url: existing.approve_url,
                payment_url: `${baseUrl}/pagar/paypal/${existing.public_token}`,
                amount_cents: Number(existing.amount_cents),
                currency: existing.currency,
                reused: true,
            });
        }

        const token = existing && existing.public_token && existing.status === 'created'
            ? existing.public_token
            : generatePublicToken();

        const returnUrl = `${baseUrl}/pagar/paypal/${token}`;
        const cancelUrl = `${baseUrl}/pagar/paypal/${token}?cancel=1`;

        const paypalOrder = await createPayPalOrder({
            referenceId: orderId,
            amountValue,
            currency: breakdown.currency,
            returnUrl,
            cancelUrl,
            description: 'Contacto Digital - ActivaQR',
        });

        if (!paypalOrder.approveUrl) {
            return NextResponse.json(
                { error: 'PayPal no devolvió un enlace de aprobación (approve_url).' },
                { status: 502 }
            );
        }

        const rawPayload = JSON.stringify(paypalOrder.raw).slice(0, 60000);

        if (existing) {
            await updatePaymentOrder(existing.id, {
                status: 'created',
                provider_order_id: paypalOrder.id,
                provider_transaction_id: null,
                approve_url: paypalOrder.approveUrl,
                public_token: token,
                raw_payload: rawPayload,
                verified_at: null,
            });
        } else {
            await insertPaymentOrder({
                order_id: orderId,
                provider: 'paypal',
                status: 'created',
                amount_cents: breakdown.totalCents,
                currency: breakdown.currency,
                base_amount_cents: breakdown.baseCents,
                tax_amount_cents: breakdown.taxCents,
                service_fee_cents: breakdown.serviceFeeCents,
                buyer_email: body?.email ? String(body.email).trim() : null,
                buyer_whatsapp: body?.whatsapp ? String(body.whatsapp).trim() : null,
                buyer_name: body?.name ? String(body.name).trim() : null,
                provider_order_id: paypalOrder.id,
                approve_url: paypalOrder.approveUrl,
                public_token: token,
                raw_payload: rawPayload,
            });
        }

        return NextResponse.json({
            success: true,
            order_id: orderId,
            provider: 'paypal',
            status: 'created',
            paypal_order_id: paypalOrder.id,
            approve_url: paypalOrder.approveUrl,
            payment_url: `${baseUrl}/pagar/paypal/${token}`,
            amount_cents: breakdown.totalCents,
            base_amount_cents: breakdown.baseCents,
            tax_amount_cents: breakdown.taxCents,
            service_fee_cents: breakdown.serviceFeeCents,
            currency: breakdown.currency,
        });
    } catch (err: any) {
        console.error('[payments/paypal/create] Error:', err);
        return NextResponse.json({ error: err?.message || 'Error creando la orden de PayPal' }, { status: 500 });
    }
}

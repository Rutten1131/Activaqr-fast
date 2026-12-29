import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getPaymentsByOrderId, getPaymentByProviderOrderId } from '@/lib/payment-orders';
import { verifyPayPalPaymentForRow } from '@/lib/paypal';

export const dynamic = 'force-dynamic';

/**
 * POST /api/payments/paypal/capture
 * Header: x-admin-key
 * Body: { order_id }  ó  { paypal_order_id }
 *
 * Captura (si está aprobada) y verifica la orden PayPal contra el monto/moneda
 * guardados en registraya_payment_orders. Al verificar marca status='verified'.
 */
export async function POST(req: NextRequest) {
    const auth = requireAdmin(req);
    if (auth) return auth;

    try {
        const body = await req.json().catch(() => ({}));
        const orderId = body?.order_id ? String(body.order_id).trim() : '';
        const paypalOrderId = body?.paypal_order_id ? String(body.paypal_order_id).trim() : '';

        let row = null;

        if (orderId) {
            const rows = await getPaymentsByOrderId(orderId, 'paypal');
            row = rows[0] || null;
        } else if (paypalOrderId) {
            row = await getPaymentByProviderOrderId(paypalOrderId);
        }

        if (!row || row.provider !== 'paypal') {
            return NextResponse.json(
                { success: false, error: 'No se encontró la intención de pago PayPal para ese order_id.' },
                { status: 404 }
            );
        }

        const result = await verifyPayPalPaymentForRow(row);

        if (result.ok) {
            return NextResponse.json({
                success: true,
                order_id: row.order_id,
                provider: 'paypal',
                status: 'verified',
                amount_cents: Number(row.amount_cents),
                currency: row.currency,
                provider_transaction_id: result.provider_transaction_id || null,
            });
        }

        const httpStatus = result.status === 'pending' ? 402 : 402;
        return NextResponse.json(
            {
                success: false,
                order_id: row.order_id,
                provider: 'paypal',
                status: result.status,
                code: result.status === 'pending' ? 'payment_pending' : 'payment_failed',
                error: result.error || 'No se pudo verificar el pago de PayPal',
            },
            { status: httpStatus }
        );
    } catch (err: any) {
        console.error('[payments/paypal/capture] Error:', err);
        return NextResponse.json({ success: false, error: err?.message || 'Error verificando el pago de PayPal' }, { status: 500 });
    }
}

import { NextRequest, NextResponse } from 'next/server';
import { getPaymentByToken } from '@/lib/payment-orders';
import { verifyPayPalPaymentForRow } from '@/lib/paypal';
import { isRateLimited, getClientIP } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

/**
 * POST /api/payments/paypal/confirm
 * Público (usa token aleatorio de la fila de pago, no adivinable).
 * Body: { token }
 *
 * Lo llama la página hospedada /pagar/paypal/[token] al volver de PayPal.
 * Captura y verifica la orden; marca la intención como 'verified'.
 */
export async function POST(req: NextRequest) {
    try {
        const ip = getClientIP(req);
        if (isRateLimited(`paypal-confirm:${ip}`, 30, 60000)) {
            return NextResponse.json({ success: false, error: 'Demasiadas solicitudes. Intenta en un momento.' }, { status: 429 });
        }

        const body = await req.json().catch(() => ({}));
        const token = String(body?.token || '').trim();
        if (!token) {
            return NextResponse.json({ success: false, error: 'Token requerido' }, { status: 400 });
        }

        const row = await getPaymentByToken(token);
        if (!row || row.provider !== 'paypal') {
            return NextResponse.json({ success: false, error: 'Pago no encontrado' }, { status: 404 });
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

        return NextResponse.json(
            {
                success: false,
                order_id: row.order_id,
                status: result.status,
                code: result.status === 'pending' ? 'payment_pending' : 'payment_failed',
                error: result.error || 'No se pudo verificar el pago de PayPal',
            },
            { status: 402 }
        );
    } catch (err: any) {
        console.error('[payments/paypal/confirm] Error:', err);
        return NextResponse.json({ success: false, error: err?.message || 'Error verificando el pago de PayPal' }, { status: 500 });
    }
}

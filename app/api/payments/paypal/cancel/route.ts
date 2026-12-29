import { NextRequest, NextResponse } from 'next/server';
import { getPaymentByToken, updatePaymentOrder } from '@/lib/payment-orders';

export const dynamic = 'force-dynamic';

/**
 * POST /api/payments/paypal/cancel
 * Público (token aleatorio). Body: { token }
 * Marca la intención PayPal como 'cancelled' si aún no está verificada.
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json().catch(() => ({}));
        const token = String(body?.token || '').trim();
        if (!token) {
            return NextResponse.json({ success: false, error: 'Token requerido' }, { status: 400 });
        }

        const row = await getPaymentByToken(token);
        if (!row || row.provider !== 'paypal') {
            return NextResponse.json({ success: false, error: 'Pago no encontrado' }, { status: 404 });
        }

        if (row.status === 'verified') {
            return NextResponse.json({ success: true, order_id: row.order_id, status: 'verified' });
        }

        if (row.status !== 'cancelled') {
            await updatePaymentOrder(row.id, { status: 'cancelled' });
        }

        return NextResponse.json({ success: true, order_id: row.order_id, status: 'cancelled' });
    } catch (err: any) {
        console.error('[payments/paypal/cancel] Error:', err);
        return NextResponse.json({ success: false, error: err?.message || 'Error cancelando el pago' }, { status: 500 });
    }
}

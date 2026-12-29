import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getPaymentsByOrderId, sanitizePaymentRow, PaymentProvider } from '@/lib/payment-orders';

export const dynamic = 'force-dynamic';

/**
 * GET /api/payments/status?order_id=...&provider=paypal|payphone|transfer
 * Header: x-admin-key
 *
 * Devuelve el estado de las intenciones de pago de un order_id.
 */
export async function GET(req: NextRequest) {
    const auth = requireAdmin(req);
    if (auth) return auth;

    try {
        const { searchParams } = new URL(req.url);
        const orderId = (searchParams.get('order_id') || '').trim();
        const providerParam = (searchParams.get('provider') || '').trim().toLowerCase();
        if (!orderId) {
            return NextResponse.json({ error: 'El parámetro "order_id" es requerido.' }, { status: 400 });
        }

        const providers: PaymentProvider[] = ['paypal', 'payphone', 'transfer'];
        const provider = providers.includes(providerParam as PaymentProvider)
            ? (providerParam as PaymentProvider)
            : undefined;

        const rows = await getPaymentsByOrderId(orderId, provider);
        const payments = rows.map(sanitizePaymentRow);
        const verified = payments.some((p) => p.status === 'verified');

        return NextResponse.json({
            success: true,
            order_id: orderId,
            verified,
            payments,
        });
    } catch (err: any) {
        console.error('[payments/status] Error:', err);
        return NextResponse.json({ error: err?.message || 'Error consultando el estado de pagos' }, { status: 500 });
    }
}

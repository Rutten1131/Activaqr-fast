import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { listPaymentOrders, sanitizePaymentRow, PaymentProvider } from '@/lib/payment-orders';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/payments?provider=transfer&status=pending&limit=300
 * Header: x-admin-key
 * Lista las intenciones/pagos del chatbot (tabla registraya_payment_orders).
 */
export async function GET(req: NextRequest) {
    const auth = requireAdmin(req);
    if (auth) return auth;

    try {
        const { searchParams } = new URL(req.url);
        const providerParam = (searchParams.get('provider') || '').trim().toLowerCase();
        const provider = (['paypal', 'payphone', 'transfer'] as PaymentProvider[]).includes(providerParam as PaymentProvider)
            ? (providerParam as PaymentProvider)
            : undefined;
        const status = (searchParams.get('status') || '').trim().toLowerCase() || undefined;
        const limit = parseInt(searchParams.get('limit') || '300', 10);

        const rows = await listPaymentOrders({ provider, status, limit });
        const payments = rows.map((row) => ({
            ...sanitizePaymentRow(row),
            buyer_name: row.buyer_name,
            buyer_email: row.buyer_email,
            buyer_whatsapp: row.buyer_whatsapp,
        }));

        return NextResponse.json({ success: true, payments });
    } catch (err: any) {
        console.error('[admin/payments] Error:', err);
        return NextResponse.json({ error: err?.message || 'Error listando pagos' }, { status: 500 });
    }
}

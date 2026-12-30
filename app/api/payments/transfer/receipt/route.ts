import { NextRequest, NextResponse } from 'next/server';
import { getPaymentByToken, updatePaymentOrder } from '@/lib/payment-orders';
import { isRateLimited, getClientIP } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

/**
 * POST /api/payments/transfer/receipt
 * Público (token aleatorio de la página /pagar/transferencia/<token>)
 * Body: { token, receipt_url }
 *
 * Adjunta el comprobante subido por el cliente a la intención de transferencia.
 * El pago sigue en 'pending' hasta que un admin lo confirme en /admin.
 */
export async function POST(req: NextRequest) {
    try {
        const ip = getClientIP(req);
        if (isRateLimited(`transfer-receipt:${ip}`, 30, 60000)) {
            return NextResponse.json({ success: false, error: 'Demasiadas solicitudes. Intenta en un momento.' }, { status: 429 });
        }

        const body = await req.json().catch(() => ({}));
        const token = String(body?.token || '').trim();
        const receiptUrl = String(body?.receipt_url ?? body?.comprobante_url ?? '').trim();

        if (!token) {
            return NextResponse.json({ success: false, error: 'Token requerido' }, { status: 400 });
        }
        if (!receiptUrl || !/^https?:\/\//i.test(receiptUrl) || receiptUrl.length > 1500) {
            return NextResponse.json({ success: false, error: 'El comprobante debe ser una URL válida.' }, { status: 400 });
        }

        const row = await getPaymentByToken(token);
        if (!row || row.provider !== 'transfer') {
            return NextResponse.json({ success: false, error: 'Pago por transferencia no encontrado' }, { status: 404 });
        }
        if (row.status === 'failed' || row.status === 'cancelled') {
            return NextResponse.json(
                { success: false, error: 'Esta transferencia ya no está activa. Vuelve al chat para generar un nuevo pago.' },
                { status: 409 }
            );
        }

        await updatePaymentOrder(row.id, { receipt_url: receiptUrl });

        return NextResponse.json({
            success: true,
            order_id: row.order_id,
            status: row.status,
            receipt_url: receiptUrl,
        });
    } catch (err: any) {
        console.error('[payments/transfer/receipt] Error:', err);
        return NextResponse.json({ success: false, error: err?.message || 'Error guardando el comprobante' }, { status: 500 });
    }
}

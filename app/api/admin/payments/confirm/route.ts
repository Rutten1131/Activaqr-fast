import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getPaymentsByOrderId, updatePaymentOrder, sanitizePaymentRow } from '@/lib/payment-orders';

export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/payments/confirm
 * Header: x-admin-key
 * Body: { order_id, action: "confirm" | "reject", note?, receipt_url? }
 *
 * Confirmación manual y auditada de una transferencia (proveedor 'transfer').
 * - confirm → status 'verified' (ALL podrá llamar bot-create con payment_verified:true)
 * - reject  → status 'failed'
 */
export async function POST(req: NextRequest) {
    const auth = requireAdmin(req);
    if (auth) return auth;

    try {
        const body = await req.json().catch(() => ({}));
        const orderId = String(body?.order_id || '').trim();
        const action = String(body?.action || '').trim().toLowerCase();

        if (!orderId) {
            return NextResponse.json({ error: 'El campo "order_id" es requerido.' }, { status: 400 });
        }
        if (action !== 'confirm' && action !== 'reject') {
            return NextResponse.json({ error: 'El campo "action" debe ser "confirm" o "reject".' }, { status: 400 });
        }

        const rows = await getPaymentsByOrderId(orderId, 'transfer');
        const row = rows[0];
        if (!row) {
            return NextResponse.json({ error: 'No existe una intención de pago por transferencia para ese order_id.' }, { status: 404 });
        }

        if (row.status === 'cancelled') {
            return NextResponse.json(
                {
                    error: 'El pago por transferencia está cancelado/invalidado y no puede confirmarse.',
                    code: 'payment_cancelled',
                },
                { status: 409 }
            );
        }

        if (row.status === 'verified' && action === 'confirm') {
            return NextResponse.json({
                success: true,
                already_verified: true,
                payment: sanitizePaymentRow(row),
            });
        }

        const note = body?.note ? String(body.note).trim() : null;
        const receiptUrl = body?.receipt_url ? String(body.receipt_url).trim() : row.receipt_url;

        if (action === 'confirm') {
            await updatePaymentOrder(row.id, {
                status: 'verified',
                verified_at: new Date(),
                receipt_url: receiptUrl,
                raw_payload: JSON.stringify({ bank_details: undefined, admin_note: note, confirmed_by: 'admin', confirmed_at: new Date().toISOString() }),
            });
        } else {
            await updatePaymentOrder(row.id, {
                status: 'failed',
                verified_at: null,
                receipt_url: receiptUrl,
                raw_payload: JSON.stringify({ admin_note: note, rejected_by: 'admin', rejected_at: new Date().toISOString() }),
            });
        }

        const updatedRows = await getPaymentsByOrderId(orderId, 'transfer');
        const updated = updatedRows[0] || row;
        return NextResponse.json({
            success: true,
            payment: sanitizePaymentRow(updated),
        });
    } catch (err: any) {
        console.error('[admin/payments/confirm] Error:', err);
        return NextResponse.json({ error: err?.message || 'Error confirmando el pago' }, { status: 500 });
    }
}

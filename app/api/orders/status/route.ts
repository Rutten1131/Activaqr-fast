import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { resolvePlan } from '@/lib/plans';

export const dynamic = 'force-dynamic';

/**
 * GET /api/orders/status?clientTransactionId=...&email=...&reference=...
 * Permite consultar el estado real de una solicitud/transacción antes de permitir otro intento.
 */
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const clientTransactionId = searchParams.get('clientTransactionId');
        const email = searchParams.get('email');
        const reference = searchParams.get('reference');

        if (!clientTransactionId && !email && !reference) {
            return NextResponse.json({ error: 'Se requiere clientTransactionId, reference o email' }, { status: 400 });
        }

        let query = `
            SELECT id, nombre, email, plan, plan_version, base_amount, tax_amount, total_amount, currency,
                   status, paid_at, refunded_at, payment_method, payment_reference,
                   client_transaction_id, payphone_transaction_id, created_at
            FROM registraya_vcard_registros
            WHERE `;
        const params: any[] = [];

        if (clientTransactionId) {
            query += 'client_transaction_id = ?';
            params.push(clientTransactionId);
        } else if (reference) {
            query += 'payment_reference = ?';
            params.push(reference);
        } else {
            query += 'email = ?';
            params.push(email);
        }

        query += ' ORDER BY created_at DESC LIMIT 1';

        const [rows]: any = await pool.execute(query, params);
        if (rows.length === 0) {
            return NextResponse.json({ found: false }, { status: 200 });
        }

        const r = rows[0];
        const plan = resolvePlan(r.plan);

        return NextResponse.json({
            found: true,
            order: {
                id: r.id,
                nombre: r.nombre,
                email: r.email,
                planId: plan?.id || r.plan,
                planName: plan?.name || r.plan,
                planVersion: r.plan_version,
                baseAmount: r.base_amount !== null ? Number(r.base_amount) : (plan?.basePrice ?? null),
                taxAmount: r.tax_amount !== null ? Number(r.tax_amount) : (plan?.taxAmount ?? null),
                totalAmount: r.total_amount !== null ? Number(r.total_amount) : (plan?.totalPrice ?? null),
                currency: r.currency || 'USD',
                status: r.status,
                paidAt: r.paid_at,
                refundedAt: r.refunded_at,
                paymentMethod: r.payment_method,
                paymentReference: r.payment_reference || r.id,
                clientTransactionId: r.client_transaction_id,
                payphoneTransactionId: r.payphone_transaction_id,
            }
        });
    } catch (err: any) {
        console.error('[Orders Status] Error:', err);
        return NextResponse.json({ error: 'Error consultando estado del pedido' }, { status: 500 });
    }
}

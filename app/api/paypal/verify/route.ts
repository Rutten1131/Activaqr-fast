import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { sendVcardToClientNow } from '@/lib/vcard-delivery';

export const dynamic = 'force-dynamic';

/**
 * POST /api/paypal/verify
 * Verifica server-to-server contra PayPal que la orden esté COMPLETED y que el monto/coincida.
 * Si es válida: marca el registro como pagado, envía directamente el Contacto Digital al cliente
 * y deja el registro como entregado (auto_email_sent = 1).
 */
export async function POST(req: NextRequest) {
    try {
        const { orderId, email } = await req.json();

        if (!orderId || !email) {
            return NextResponse.json({ error: 'orderId y email son requeridos' }, { status: 400 });
        }

        const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
        const secret = process.env.PAYPAL_SECRET;
        if (!clientId || !secret) {
            console.error('[PayPal Verify] Faltan credenciales PAYPAL en variables de entorno');
            return NextResponse.json({ error: 'Configuración de PayPal incompleta' }, { status: 500 });
        }

        // 1. Obtener token OAuth de PayPal
        const basicAuth = Buffer.from(`${clientId}:${secret}`).toString('base64');
        const authRes = await fetch('https://api-m.paypal.com/v1/oauth2/token', {
            method: 'POST',
            headers: {
                Authorization: `Basic ${basicAuth}`,
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: 'grant_type=client_credentials',
        });
        const authData = await authRes.json();
        if (!authRes.ok || !authData.access_token) {
            console.error('[PayPal Verify] Error obteniendo token:', authData);
            return NextResponse.json({ success: false, error: 'No se pudo autenticar con PayPal' }, { status: 502 });
        }

        // 2. Consultar la orden en PayPal
        const orderRes = await fetch(`https://api-m.paypal.com/v2/checkout/orders/${encodeURIComponent(String(orderId))}`, {
            headers: {
                Authorization: `Bearer ${authData.access_token}`,
                'Content-Type': 'application/json',
            },
        });
        const orderData = await orderRes.json();
        if (!orderRes.ok) {
            console.error('[PayPal Verify] Error consultando orden:', orderData);
            return NextResponse.json({ success: false, error: 'No se pudo verificar la orden con PayPal' }, { status: 502 });
        }

        const purchaseUnit = orderData?.purchase_units?.[0];
        const captures = purchaseUnit?.payments?.captures || [];
        const completedCapture = captures.find((c: any) => c?.status === 'COMPLETED');
        const isCompleted = orderData?.status === 'COMPLETED' || Boolean(completedCapture);
        if (!isCompleted) {
            return NextResponse.json({
                success: false,
                error: 'El pago de PayPal aún no está completado',
                paypalStatus: orderData?.status,
            }, { status: 402 });
        }

        const paidAmount = Number(
            completedCapture?.amount?.value ??
            purchaseUnit?.amount?.value ??
            0
        );
        const paidCurrency = String(
            completedCapture?.amount?.currency_code ??
            purchaseUnit?.amount?.currency_code ??
            'USD'
        ).toUpperCase();

        // 3. Buscar el registro del cliente
        const [rows]: any = await pool.execute(
            'SELECT * FROM registraya_vcard_registros WHERE email = ? ORDER BY created_at DESC LIMIT 1',
            [email]
        );
        if (rows.length === 0) {
            return NextResponse.json({ success: false, error: 'Registro no encontrado para el correo indicado' }, { status: 404 });
        }
        const record = rows[0];

        const expectedAmount = Number(record.total_amount || 0);
        const expectedCurrency = String(record.currency || 'USD').toUpperCase();
        if (expectedAmount > 0 && Math.abs(paidAmount - expectedAmount) > 0.05) {
            console.error(`[PayPal Verify] Monto no coincide: esperado=${expectedAmount}, pagado=${paidAmount}`);
            return NextResponse.json({
                success: false,
                error: `El monto pagado (${paidAmount.toFixed(2)} USD) no coincide con el esperado (${expectedAmount.toFixed(2)} USD).`,
            }, { status: 402 });
        }
        if (expectedCurrency && paidCurrency !== expectedCurrency) {
            return NextResponse.json({
                success: false,
                error: 'La moneda pagada no coincide con la del pedido.',
            }, { status: 402 });
        }

        // 4. Idempotencia: si ya fue enviado/entregado, responder éxito sin duplicar
        if (record.auto_email_sent && (record.status === 'entregado' || record.status === 'pagado')) {
            return NextResponse.json({ success: true, status: record.status, delivered: true, alreadyProcessed: true });
        }

        // 5. Marcar pagado y enviar DIRECTAMENTE el Contacto Digital al cliente
        await pool.execute(
            `UPDATE registraya_vcard_registros
             SET status = ?, paid_at = COALESCE(paid_at, NOW()), payment_method = ?, payment_reference = COALESCE(payment_reference, ?)
             WHERE id = ?`,
            ['pagado', 'paypal', String(orderId), record.id]
        );

        const [updatedRows]: any = await pool.execute(
            'SELECT * FROM registraya_vcard_registros WHERE id = ?',
            [record.id]
        );
        const updatedRecord = updatedRows[0];

        const delivery = await sendVcardToClientNow({
            reqUrl: req.url,
            origin: req.headers.get('origin') || 'https://activaqr.com',
            registro: updatedRecord,
        });

        return NextResponse.json({
            success: true,
            status: delivery.success ? 'entregado' : 'pagado',
            delivered: delivery.success,
            deliveryError: delivery.error || null,
        });
    } catch (err: any) {
        console.error('[PayPal Verify] Error crítico:', err);
        return NextResponse.json({ success: false, error: err?.message || 'Error del servidor' }, { status: 500 });
    }
}

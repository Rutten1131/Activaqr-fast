import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { changePaymentMethod, PaymentChangeError } from '@/lib/payment-method-change';

export const dynamic = 'force-dynamic';

/**
 * POST /api/payments/chat/change-method
 * Header: x-admin-key
 * Body: {
 *   order_id: string,
 *   current_method?: "transfer"|"payphone"|"paypal",
 *   new_method: "transfer"|"payphone"|"paypal",
 *   idempotency_key: string
 * }
 *
 * Cambia el método de pago de un pedido aún no pagado:
 * - bloquea si ya está verificado o en proceso (un comprobante de transferencia
 *   pendiente de OCR/revisión no bloquea el cambio);
 * - invalida las intenciones activas anteriores (status cancelled) y conserva el historial;
 * - crea un nuevo enlace con la pasarela elegida y recalcula el importe;
 * - es idempotente por idempotency_key;
 * - serializa operaciones por order_id con GET_LOCK.
 */
export async function POST(req: NextRequest) {
    const auth = requireAdmin(req);
    if (auth) return auth;

    try {
        const body = await req.json().catch(() => null);
        if (!body || typeof body !== 'object' || Array.isArray(body)) {
            return NextResponse.json(
                { success: false, code: 'invalid_body', error: 'Body JSON inválido.' },
                { status: 400 }
            );
        }
        const result = await changePaymentMethod({
            order_id: body?.order_id,
            current_method: body?.current_method,
            new_method: body?.new_method ?? body?.method,
            idempotency_key: body?.idempotency_key,
            adminKey: req.headers.get('x-admin-key') || '',
            requestUrl: req.url,
        });
        return NextResponse.json(result, { status: 200 });
    } catch (err: any) {
        if (err instanceof PaymentChangeError) {
            return NextResponse.json(
                {
                    success: false,
                    code: err.code,
                    error: err.message,
                },
                { status: err.status }
            );
        }
        console.error('[payments/chat/change-method] Error:', err);
        return NextResponse.json(
            {
                success: false,
                code: 'internal_error',
                error: 'Error interno cambiando el método de pago.',
            },
            { status: 500 }
        );
    }
}

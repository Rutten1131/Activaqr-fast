import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { normalizePaymentMethod } from '@/lib/payment-orders';
import { POST as createPayPalPayment } from '@/app/api/payments/paypal/create/route';
import { POST as createPayPhonePayment } from '@/app/api/payments/payphone/create/route';
import { POST as createTransferPayment } from '@/app/api/payments/transfer/create/route';

export const dynamic = 'force-dynamic';

const NEXT_STEP =
    'Envía el campo "message" al cliente tal cual. Luego consulta GET /api/payments/status?order_id=<order_id> cada 15 segundos; cuando verified=true llama POST /api/orders/bot-create con payment_verified=true.';

/**
 * POST /api/payments/chat/create
 * Header: x-admin-key
 * Body: { order_id, method: "paypal" | "payphone" | "transfer", email?, whatsapp?, name? }
 *
 * Atajo de UNA sola llamada para el chatbot:
 * - Acepta el método como "method" (o "payment_method"/"metodo"/"provider") y variantes
 *   ("transferencia", "PayPal", "PayPhone", etc.).
 * - Crea el pago usando los endpoints existentes de ActivaQR.
 * - Devuelve SIEMPRE la misma forma: payment_url + message listo para WhatsApp.
 */
export async function POST(req: NextRequest) {
    const auth = requireAdmin(req);
    if (auth) return auth;

    try {
        const body = await req.json().catch(() => ({}));

        const orderId = String(body?.order_id ?? body?.orderId ?? body?.pedido ?? '').trim();
        if (!orderId) {
            return NextResponse.json(
                {
                    success: false,
                    code: 'missing_order_id',
                    error: 'Falta "order_id". Envía un identificador único de pedido, por ejemplo "WA-2026-000123".',
                },
                { status: 400 }
            );
        }
        if (orderId.length > 120) {
            return NextResponse.json(
                { success: false, code: 'invalid_order_id', error: 'El "order_id" no puede superar 120 caracteres.' },
                { status: 400 }
            );
        }

        const methodRaw = body?.method ?? body?.payment_method ?? body?.metodo ?? body?.provider;
        const method = normalizePaymentMethod(methodRaw);
        if (!method) {
            return NextResponse.json(
                {
                    success: false,
                    code: 'invalid_method',
                    error: 'Método de pago inválido. Usa "paypal", "payphone" o "transfer" (también se acepta "transferencia").',
                    allowed_methods: ['paypal', 'payphone', 'transfer'],
                },
                { status: 400 }
            );
        }

        const email = body?.email ?? body?.correo ?? null;
        const whatsapp = body?.whatsapp ?? body?.telefono ?? null;
        const name = body?.name ?? body?.nombre ?? null;
        const payload: Record<string, any> = {
            order_id: orderId,
            email: email ? String(email).trim() : undefined,
            whatsapp: whatsapp ? String(whatsapp).trim() : undefined,
            name: name ? String(name).trim() : undefined,
        };
        if (method === 'transfer' && (body?.receipt_url ?? body?.comprobante_url)) {
            payload.receipt_url = String(body.receipt_url ?? body.comprobante_url).trim();
        }

        const handler =
            method === 'paypal'
                ? createPayPalPayment
                : method === 'payphone'
                    ? createPayPhonePayment
                    : createTransferPayment;

        const internalReq = new NextRequest(req.url, {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                'x-admin-key': req.headers.get('x-admin-key') || '',
            },
            body: JSON.stringify(payload),
        });

        const providerRes = await handler(internalReq);
        const data: any = await providerRes.json().catch(() => ({}));

        if (!providerRes.ok) {
            return NextResponse.json(
                {
                    success: false,
                    order_id: orderId,
                    method,
                    code: data?.code || 'provider_error',
                    error: data?.error || `No se pudo crear el pago con ${method}.`,
                    provider_status: providerRes.status,
                },
                { status: providerRes.status }
            );
        }

        const amountCents = Number(data.amount_cents || 0);
        const amountUsd = (amountCents / 100).toFixed(2);
        const currency = data.currency || 'USD';
        const status = data.status || (method === 'transfer' ? 'pending' : 'created');
        const paid =
            status === 'verified' ||
            data.already_paid === true ||
            data.already_verified === true;

        let paymentUrl: string | null = null;
        let bankDetails: Record<string, string> | null = null;
        let message = '';

        const greeting = name ? `Hola ${String(name).trim()}` : 'Hola';

        if (method === 'paypal') {
            // Página hospedada de ActivaQR (/pagar/paypal/<token>) con resumen + botón a PayPal.
            paymentUrl = data.payment_url || data.approve_url || null;
            if (!paymentUrl) {
                return NextResponse.json(
                    {
                        success: false,
                        order_id: orderId,
                        method,
                        code: 'missing_payment_url',
                        error: 'PayPal no devolvió el enlace de pago (approve_url).',
                    },
                    { status: 502 }
                );
            }
            message = paid
                ? `${greeting}, tu pago con PayPal por USD ${amountUsd} ya fue confirmado.`
                : `${greeting}, para pagar tu Contacto Digital (USD ${amountUsd}) con PayPal, entra aquí: ${paymentUrl}`;
        } else if (method === 'payphone') {
            paymentUrl = data.payment_url || null;
            if (!paymentUrl) {
                return NextResponse.json(
                    {
                        success: false,
                        order_id: orderId,
                        method,
                        code: 'missing_payment_url',
                        error: 'PayPhone no devolvió el enlace de pago (payment_url).',
                    },
                    { status: 502 }
                );
            }
            message = paid
                ? `${greeting}, tu pago con PayPhone por USD ${amountUsd} ya fue confirmado.`
                : `${greeting}, para pagar tu Contacto Digital (USD ${amountUsd}) con tarjeta (PayPhone), entra aquí: ${paymentUrl}`;
        } else {
            paymentUrl = data.payment_url || null;
            bankDetails = data.bank_details || null;
            const bank = bankDetails;
            if (paid) {
                message = `${greeting}, tu pago por transferencia de USD ${amountUsd} ya fue confirmado.`;
            } else if (bank) {
                message = [
                    `${greeting}, para pagar tu Contacto Digital (USD ${amountUsd}) por transferencia, usa estos datos:`,
                    `Banco: ${bank.banco}`,
                    `Tipo de cuenta: ${bank.tipo_cuenta}`,
                    `Cuenta: ${bank.cuenta}`,
                    `Titular: ${bank.titular}`,
                    `Cédula/RUC: ${bank.identificacion}`,
                    `Correo: ${bank.correo}`,
                    `Monto exacto: USD ${amountUsd}`,
                    `Pedido: ${orderId}`,
                    paymentUrl ? `Datos y comprobante aquí: ${paymentUrl}` : '',
                ]
                    .filter(Boolean)
                    .join('\n');
            } else {
                message = `${greeting}, realiza la transferencia de USD ${amountUsd} y envía el comprobante.`;
            }
        }

        return NextResponse.json({
            success: true,
            order_id: orderId,
            method,
            provider: method,
            status,
            paid,
            amount_cents: amountCents,
            amount_usd: amountUsd,
            currency,
            payment_url: paymentUrl,
            message,
            bank_details: bankDetails,
            next_step: NEXT_STEP,
        });
    } catch (err: any) {
        console.error('[payments/chat/create] Error:', err);
        return NextResponse.json(
            {
                success: false,
                code: 'internal_error',
                error: err?.message || 'Error creando el enlace de pago.',
            },
            { status: 500 }
        );
    }
}

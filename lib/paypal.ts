import { updatePaymentOrder, PaymentOrderRow } from '@/lib/payment-orders';

const PAYPAL_API_BASE = process.env.PAYPAL_API_BASE || 'https://api-m.paypal.com';

export async function getPayPalAccessToken(): Promise<string> {
    // PAYPAL_CLIENT_ID permite override en runtime (p. ej. instancia sandbox);
    // NEXT_PUBLIC_PAYPAL_CLIENT_ID queda como fallback del build.
    const clientId = process.env.PAYPAL_CLIENT_ID || process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
    const secret = process.env.PAYPAL_SECRET;
    if (!clientId || !secret) {
        throw new Error('Credenciales de PayPal no configuradas (NEXT_PUBLIC_PAYPAL_CLIENT_ID / PAYPAL_SECRET)');
    }
    const basicAuth = Buffer.from(`${clientId}:${secret}`).toString('base64');
    const res = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
        method: 'POST',
        headers: {
            Authorization: `Basic ${basicAuth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'grant_type=client_credentials',
        cache: 'no-store',
    });
    const data: any = await res.json().catch(() => ({}));
    if (!res.ok || !data.access_token) {
        throw new Error(data?.error_description || data?.message || 'No se pudo autenticar con PayPal');
    }
    return String(data.access_token);
}

export async function createPayPalOrder(params: {
    referenceId: string;
    amountValue: string;
    currency: string;
    returnUrl: string;
    cancelUrl: string;
    description?: string;
}): Promise<{ id: string; status: string; approveUrl: string | null; raw: any }> {
    const token = await getPayPalAccessToken();
    const res = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            intent: 'CAPTURE',
            purchase_units: [
                {
                    reference_id: params.referenceId,
                    custom_id: params.referenceId,
                    description: params.description || 'Contacto Digital - ActivaQR',
                    amount: {
                        currency_code: params.currency,
                        value: params.amountValue,
                    },
                },
            ],
            application_context: {
                brand_name: 'ActivaQR',
                locale: 'es-EC',
                landing_page: 'NO_PREFERENCE',
                shipping_preference: 'NO_SHIPPING',
                user_action: 'PAY_NOW',
                return_url: params.returnUrl,
                cancel_url: params.cancelUrl,
            },
        }),
        cache: 'no-store',
    });
    const data: any = await res.json().catch(() => ({}));
    if (!res.ok || !data.id) {
        throw new Error(data?.message || data?.details?.[0]?.description || 'No se pudo crear la orden de PayPal');
    }
    const links: any[] = Array.isArray(data.links) ? data.links : [];
    const approve = links.find((l) => l?.rel === 'approve' || l?.rel === 'payer-action');
    return {
        id: String(data.id),
        status: String(data.status || 'CREATED'),
        approveUrl: approve?.href ? String(approve.href) : null,
        raw: data,
    };
}

export async function getPayPalOrder(paypalOrderId: string): Promise<{ ok: boolean; status: number; data: any }> {
    const token = await getPayPalAccessToken();
    const res = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}`, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        cache: 'no-store',
    });
    const data: any = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
}

export async function capturePayPalOrder(paypalOrderId: string): Promise<{ ok: boolean; status: number; data: any }> {
    const token = await getPayPalAccessToken();
    const res = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}/capture`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
        cache: 'no-store',
    });
    const data: any = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
}

export interface PayPalVerificationResult {
    ok: boolean;
    status: 'verified' | 'pending' | 'failed';
    error?: string;
    provider_transaction_id?: string;
    amount_value?: number;
    currency?: string;
}

/**
 * Captura (si hace falta) y verifica una orden PayPal asociada a una fila de pago.
 * Valida estado COMPLETED, monto (±5 centavos) y moneda contra la fila.
 * Actualiza la fila a status='verified' cuando todo coincide.
 */
export async function verifyPayPalPaymentForRow(row: PaymentOrderRow): Promise<PayPalVerificationResult> {
    if (row.status === 'verified') {
        return { ok: true, status: 'verified', provider_transaction_id: row.provider_transaction_id || undefined };
    }
    if (row.status === 'cancelled' || row.status === 'failed') {
        return { ok: false, status: 'failed', error: `El pago está en estado ${row.status}` };
    }
    if (!row.provider_order_id) {
        return { ok: false, status: 'failed', error: 'La orden de PayPal no tiene provider_order_id' };
    }

    let orderData: any = null;
    let captureRes = await capturePayPalOrder(row.provider_order_id).catch((e: any) => ({
        ok: false,
        status: 0,
        data: { message: e?.message || 'Error llamando a PayPal' },
    }));

    if (captureRes.ok) {
        orderData = captureRes.data;
    } else {
        // Puede estar ya capturada, aún no aprobada o en otro estado: consultamos la orden.
        const fetched = await getPayPalOrder(row.provider_order_id).catch((e: any) => ({
            ok: false,
            status: 0,
            data: { message: e?.message || 'Error consultando PayPal' },
        }));
        if (!fetched.ok) {
            return {
                ok: false,
                status: 'pending',
                error: fetched.data?.message || 'No se pudo consultar la orden en PayPal',
            };
        }
        orderData = fetched.data;

        if (orderData?.status === 'APPROVED') {
            // Reintentar captura una vez si estaba aprobada.
            const retry = await capturePayPalOrder(row.provider_order_id).catch(() => null);
            if (retry?.ok) orderData = retry.data;
        }
    }

    const paypalStatus = String(orderData?.status || '').toUpperCase();

    if (paypalStatus === 'CREATED') {
        return { ok: false, status: 'pending', error: 'El cliente aún no ha aprobado el pago en PayPal' };
    }
    if (paypalStatus === 'APPROVED') {
        return { ok: false, status: 'pending', error: 'Pago aprobado por el cliente pero aún no capturado' };
    }
    if (paypalStatus !== 'COMPLETED') {
        return {
            ok: false,
            status: 'failed',
            error: `PayPal devolvió estado ${paypalStatus || 'desconocido'}: ${orderData?.message || orderData?.details?.[0]?.description || ''}`.trim(),
        };
    }

    const purchaseUnit = orderData?.purchase_units?.[0];
    const captures: any[] = purchaseUnit?.payments?.captures || [];
    const completedCapture = captures.find((c: any) => String(c?.status || '').toUpperCase() === 'COMPLETED') || captures[0];

    const amountValue = Number(
        completedCapture?.amount?.value ??
        purchaseUnit?.amount?.value ??
        0
    );
    const currency = String(
        completedCapture?.amount?.currency_code ??
        purchaseUnit?.amount?.currency_code ??
        row.currency ??
        'USD'
    ).toUpperCase();

    const expectedCurrency = String(row.currency || 'USD').toUpperCase();
    if (!Number.isFinite(amountValue) || Math.abs(Math.round(amountValue * 100) - Number(row.amount_cents)) > 5) {
        return {
            ok: false,
            status: 'failed',
            error: `El monto pagado (${amountValue} ${currency}) no coincide con el esperado (${(Number(row.amount_cents) / 100).toFixed(2)} ${expectedCurrency})`,
        };
    }
    if (currency !== expectedCurrency) {
        return { ok: false, status: 'failed', error: `La moneda pagada (${currency}) no coincide con la esperada (${expectedCurrency})` };
    }

    const transactionId = String(completedCapture?.id || orderData?.id || row.provider_order_id);
    await updatePaymentOrder(row.id, {
        status: 'verified',
        provider_transaction_id: transactionId,
        verified_at: new Date(),
        raw_payload: JSON.stringify(orderData).slice(0, 60000),
    });

    return {
        ok: true,
        status: 'verified',
        provider_transaction_id: transactionId,
        amount_value: amountValue,
        currency,
    };
}

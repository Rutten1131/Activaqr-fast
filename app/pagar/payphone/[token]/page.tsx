import crypto from 'crypto';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ensurePaymentOrdersTable, getPaymentByToken, getPayphoneResponseUrl } from '@/lib/payment-orders';
import { getAllChatUrl } from '@/lib/all-chat';
import PayPhonePayClient from './PayPhonePayClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Pago con PayPhone — ActivaQR',
    description: 'Completa el pago de tu Contacto Digital con PayPhone.',
    robots: { index: false, follow: false },
};

export default async function PagarPayPhonePage({
    params,
}: {
    params: Promise<{ token: string }>;
}) {
    const { token } = await params;
    await ensurePaymentOrdersTable();
    const payment = await getPaymentByToken(token);

    if (!payment || payment.provider !== 'payphone') {
        notFound();
    }

    // Se leen en el servidor para no depender de que NEXT_PUBLIC_* esté congelado en el build.
    const widgetToken = process.env.NEXT_PUBLIC_PAYPHONE_TOKEN || process.env.PAYPHONE_TOKEN || '';
    const storeId = process.env.NEXT_PUBLIC_PAYPHONE_STORE_ID || process.env.PAYPHONE_STORE_ID || '';
    // PayPhone solo acepta la URL de respuesta configurada en el panel: PAYPHONE_RESPONSE_URL=/registro.
    const payphoneResponseUrl = getPayphoneResponseUrl();
    const chatUrl = getAllChatUrl();
    // PayPhone rechaza (400) un clientTransactionId repetido; generamos uno único por carga
    // de página (incluye 12 chars del token para poder mapear el retorno en /registro).
    const isOpenPayment = payment.status !== 'verified' && payment.status !== 'cancelled' && payment.status !== 'failed';
    const clientTransactionId = isOpenPayment
        ? `pp_${token.slice(0, 12).toLowerCase()}_${crypto.randomBytes(4).toString('hex')}`
        : payment.order_id;

    return (
        <main className="min-h-screen bg-[#050b1c] text-white flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md">
                <PayPhonePayClient
                    payment={{
                        token,
                        order_id: payment.order_id,
                        status: payment.status,
                        amount_cents: Number(payment.amount_cents),
                        base_amount_cents: Number(payment.base_amount_cents ?? 0),
                        tax_amount_cents: Number(payment.tax_amount_cents ?? 0),
                        service_fee_cents: Number(payment.service_fee_cents ?? 0),
                        currency: payment.currency,
                        buyer_name: payment.buyer_name || null,
                    }}
                    widgetToken={widgetToken}
                    storeId={storeId}
                    responseUrl={payphoneResponseUrl}
                    clientTransactionId={clientTransactionId}
                    chatUrl={chatUrl}
                />
            </div>
        </main>
    );
}

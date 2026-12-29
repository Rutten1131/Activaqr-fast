import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ensurePaymentOrdersTable, getPaymentByToken } from '@/lib/payment-orders';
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
                />
            </div>
        </main>
    );
}

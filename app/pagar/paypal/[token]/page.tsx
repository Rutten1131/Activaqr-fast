import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ensurePaymentOrdersTable, getPaymentByToken } from '@/lib/payment-orders';
import PayPalPayClient from './PayPalPayClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Pago con PayPal — ActivaQR',
    description: 'Confirma tu pago de Contacto Digital con PayPal.',
    robots: { index: false, follow: false },
};

export default async function PagarPayPalPage({
    params,
}: {
    params: Promise<{ token: string }>;
}) {
    const { token } = await params;
    await ensurePaymentOrdersTable();
    const payment = await getPaymentByToken(token);

    if (!payment || payment.provider !== 'paypal') {
        notFound();
    }

    return (
        <main className="min-h-screen bg-[#050b1c] text-white flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md">
                <PayPalPayClient
                    payment={{
                        token,
                        order_id: payment.order_id,
                        status: payment.status,
                        amount_cents: Number(payment.amount_cents),
                        currency: payment.currency,
                        approve_url: payment.approve_url || null,
                    }}
                />
            </div>
        </main>
    );
}

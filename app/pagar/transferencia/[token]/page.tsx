import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ensurePaymentOrdersTable, getPaymentByToken, getTransferBankDetails } from '@/lib/payment-orders';
import { getAllChatUrl } from '@/lib/all-chat';
import TransferenciaPayClient from './TransferenciaPayClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Pago por transferencia — ActivaQR',
    description: 'Completa tu Contacto Digital con transferencia bancaria.',
    robots: { index: false, follow: false },
};

export default async function PagarTransferenciaPage({
    params,
}: {
    params: Promise<{ token: string }>;
}) {
    const { token } = await params;
    await ensurePaymentOrdersTable();
    const payment = await getPaymentByToken(token);

    if (!payment || payment.provider !== 'transfer') {
        notFound();
    }

    const bank = getTransferBankDetails();
    const chatUrl = getAllChatUrl();

    return (
        <main className="min-h-screen bg-[#050b1c] text-white flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md">
                <TransferenciaPayClient
                    payment={{
                        token,
                        order_id: payment.order_id,
                        status: payment.status,
                        amount_cents: Number(payment.amount_cents),
                        currency: payment.currency || 'USD',
                        buyer_name: payment.buyer_name || null,
                        receipt_url: payment.receipt_url || null,
                    }}
                    bank={bank}
                    chatUrl={chatUrl}
                />
            </div>
        </main>
    );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import RegisterWizard from "@/components/RegisterWizard";
import { getPaymentsByOrderId } from "@/lib/payment-orders";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Crea tu Contacto Digital - ActivaQR",
    description: "Configura tu tarjeta de contacto profesional con código QR en menos de 2 minutos. Asegura que tus clientes siempre te encuentren.",
};

export default async function RegistroPage({
    searchParams,
}: {
    searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
    const params = await searchParams;
    const rawId = params.id;
    const rawClientTx = params.clientTransactionId;
    const payphoneId = Array.isArray(rawId) ? rawId[0] : rawId;
    const clientTransactionId = Array.isArray(rawClientTx) ? rawClientTx[0] : rawClientTx;

    // PayPhone solo acepta /registro como URL de respuesta. Si el pago pertenece
    // al módulo nuevo (tabla registraya_payment_orders), redirigimos al instante
    // a la página hospedada para mostrar el modal "Pago aceptado" y continuar en el chat.
    if (payphoneId && clientTransactionId) {
        let redirectTo: string | null = null;
        try {
            const rows = await getPaymentsByOrderId(clientTransactionId, 'payphone');
            const row = rows[0];
            if (row && row.public_token) {
                if (row.status === 'verified') {
                    redirectTo = `/pagar/payphone/${row.public_token}`;
                } else {
                    redirectTo = `/pagar/payphone/${row.public_token}?id=${encodeURIComponent(payphoneId)}&clientTransactionId=${encodeURIComponent(clientTransactionId)}`;
                }
            }
        } catch (e) {
            console.error('[registro] No se pudo resolver el retorno de PayPhone:', e);
        }
        if (redirectTo) {
            redirect(redirectTo);
        }
    }

    return (
        <main className="min-h-screen bg-cream py-24 px-6 flex flex-col items-center">
            <div className="max-w-7xl mx-auto w-full">
                <div className="mb-12 text-center">
                    <div className="text-2xl font-black tracking-tighter text-white flex items-center justify-center gap-2 mb-8">
                        ActivaQR
                    </div>
                </div>

                <Suspense fallback={<div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>}>
                    <RegisterWizard />
                </Suspense>
            </div>
        </main>
    );
}

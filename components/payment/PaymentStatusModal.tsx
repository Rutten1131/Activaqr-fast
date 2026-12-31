"use client";

import { CheckCircle2, Clock3, MessageCircle } from 'lucide-react';

const WHATSAPP_NUMBER = '593963425323';
const DEFAULT_WHATSAPP_RETURN_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Hola, ya realicé mi pago. Quiero continuar con mi Contacto Digital.'
)}`;

function WhatsAppReturnButton({ whatsappUrl }: { whatsappUrl?: string }) {
    const url = whatsappUrl || DEFAULT_WHATSAPP_RETURN_URL;
    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-4 py-3.5 text-sm font-black uppercase tracking-widest text-[#052e16] transition-all hover:brightness-110"
        >
            <MessageCircle size={18} />
            Volver a WhatsApp
        </a>
    );
}

export function PaymentSuccessModal({
    title = '¡Pago aceptado!',
    message = 'Continúa en el chat de WhatsApp para recibir tu Contacto Digital.',
    whatsappUrl,
}: {
    title?: string;
    message?: string;
    whatsappUrl?: string;
}) {
    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/75 backdrop-blur-sm px-4">
            <div className="w-full max-w-sm rounded-3xl border border-green-500/30 bg-[#071226] p-7 text-center shadow-2xl shadow-green-500/10">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/15 text-green-400">
                    <CheckCircle2 size={36} />
                </div>
                <h2 className="text-2xl font-black tracking-tight text-green-400">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{message}</p>
                <WhatsAppReturnButton whatsappUrl={whatsappUrl} />
            </div>
        </div>
    );
}

export function PaymentPendingModal({
    title,
    message,
    whatsappUrl,
}: {
    title: string;
    message: string;
    whatsappUrl?: string;
}) {
    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/75 backdrop-blur-sm px-4">
            <div className="w-full max-w-sm rounded-3xl border border-amber-500/30 bg-[#071226] p-7 text-center shadow-2xl shadow-amber-500/10">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
                    <Clock3 size={36} />
                </div>
                <h2 className="text-2xl font-black tracking-tight text-amber-300">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{message}</p>
                <WhatsAppReturnButton whatsappUrl={whatsappUrl} />
            </div>
        </div>
    );
}

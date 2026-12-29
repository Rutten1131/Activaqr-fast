"use client";

import { useCallback, useEffect, useRef, useState } from 'react';

interface PayPalPaymentInfo {
    token: string;
    order_id: string;
    status: string;
    amount_cents: number;
    currency: string;
}

type UiState = 'loading' | 'verified' | 'pending' | 'cancelled' | 'error';

export default function PayPalPayClient({ payment }: { payment: PayPalPaymentInfo }) {
    const [uiState, setUiState] = useState<UiState>(payment.status === 'verified' ? 'verified' : 'loading');
    const [message, setMessage] = useState('');
    const startedRef = useRef(false);

    const money = (payment.amount_cents / 100).toFixed(2);

    const run = useCallback(async () => {
        setUiState('loading');
        setMessage('');
        const params = new URLSearchParams(window.location.search);
        if (params.get('cancel') === '1') {
            try {
                await fetch('/api/payments/paypal/cancel', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ token: payment.token }),
                });
            } catch {}
            setUiState('cancelled');
            setMessage('El pago fue cancelado. Puedes volver al chat para intentarlo de nuevo.');
            return;
        }
        try {
            const res = await fetch('/api/payments/paypal/confirm', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token: payment.token }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data?.success) {
                setUiState('verified');
                setMessage('¡Pago confirmado! Ya puedes volver al chat para recibir tu Contacto Digital.');
            } else if (data?.code === 'payment_pending') {
                setUiState('pending');
                setMessage(data?.error || 'PayPal aún no confirma el pago. Espera unos segundos y reintenta.');
            } else {
                setUiState('error');
                setMessage(data?.error || 'No se pudo verificar el pago con PayPal.');
            }
        } catch (err: any) {
            setUiState('error');
            setMessage(err?.message || 'Error de conexión al verificar el pago.');
        }
    }, [payment.token]);

    useEffect(() => {
        if (payment.status === 'verified') return;
        if (startedRef.current) return;
        startedRef.current = true;
        run();
    }, [payment.status, run]);

    return (
        <div className="bg-white/[0.04] border border-white/10 rounded-3xl p-7 shadow-2xl">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#f66739] mb-2">
                ActivaQR · Contacto Digital
            </p>
            <h1 className="text-2xl font-black tracking-tight mb-1">Pago con PayPal</h1>
            <p className="text-sm text-white/50 mb-6">
                Pedido <span className="font-mono text-white/70 text-xs">{payment.order_id}</span>
            </p>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6 text-sm">
                <div className="flex justify-between gap-4 text-base font-black text-[#f66739]">
                    <span>Total</span>
                    <span>${money} {payment.currency || 'USD'}</span>
                </div>
            </div>

            {uiState === 'loading' && (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-center">
                    <p className="text-sm font-bold text-white/80">Verificando pago con PayPal…</p>
                    <p className="text-xs text-white/40 mt-1">No cierres esta ventana.</p>
                </div>
            )}

            {uiState === 'verified' && (
                <div className="rounded-2xl border border-green-500/30 bg-green-500/10 p-5 text-center space-y-2">
                    <p className="text-lg font-black text-green-400">¡Pago confirmado!</p>
                    <p className="text-sm text-white/70">
                        {message || 'Ya puedes volver al chat de WhatsApp para recibir tu Contacto Digital.'}
                    </p>
                </div>
            )}

            {uiState === 'cancelled' && (
                <div className="rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-5 text-center space-y-2">
                    <p className="text-lg font-black text-yellow-400">Pago cancelado</p>
                    <p className="text-sm text-white/70">{message}</p>
                </div>
            )}

            {(uiState === 'error' || uiState === 'pending') && (
                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-center space-y-2">
                    <p className="text-sm font-bold text-red-400">{message}</p>
                    <button
                        type="button"
                        onClick={() => {
                            startedRef.current = true;
                            run();
                        }}
                        className="mt-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold uppercase tracking-widest"
                    >
                        Reintentar verificación
                    </button>
                </div>
            )}
        </div>
    );
}

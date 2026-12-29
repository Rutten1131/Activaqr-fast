"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';

interface PayPalPaymentInfo {
    token: string;
    order_id: string;
    status: string;
    amount_cents: number;
    currency: string;
    approve_url: string | null;
    paypal_order_id: string | null;
}

type UiState = 'loading' | 'ready' | 'verifying' | 'verified' | 'pending' | 'cancelled' | 'failed' | 'error';

export default function PayPalPayClient({
    payment,
    paypalClientId,
}: {
    payment: PayPalPaymentInfo;
    paypalClientId?: string;
}) {
    const [uiState, setUiState] = useState<UiState>(
        payment.status === 'verified'
            ? 'verified'
            : payment.status === 'cancelled'
                ? 'cancelled'
                : payment.status === 'failed'
                    ? 'failed'
                    : 'loading'
    );
    const [message, setMessage] = useState('');
    const startedRef = useRef(false);

    const money = (payment.amount_cents / 100).toFixed(2);
    const clientId = paypalClientId || process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || '';
    const canUseButtons = Boolean(clientId && payment.paypal_order_id);

    const confirmPayment = useCallback(async () => {
        setUiState('verifying');
        setMessage('');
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
                setMessage(data?.error || 'PayPal aún no confirma el pago. Espera unos segundos y presiona "Reintentar verificación".');
            } else {
                setUiState('error');
                setMessage(data?.error || 'No se pudo verificar el pago con PayPal.');
            }
        } catch (err: any) {
            setUiState('error');
            setMessage(err?.message || 'Error de conexión al verificar el pago.');
        }
    }, [payment.token]);

    const cancelPayment = useCallback(async () => {
        try {
            const res = await fetch('/api/payments/paypal/cancel', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token: payment.token }),
            });
            const data = await res.json().catch(() => ({}));
            if (data?.status === 'verified') {
                setUiState('verified');
                setMessage('¡Pago confirmado! Ya puedes volver al chat para recibir tu Contacto Digital.');
                return;
            }
        } catch {}
        setUiState('cancelled');
        setMessage('El pago fue cancelado. Puedes volver al chat para intentarlo de nuevo.');
    }, [payment.token]);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        if (startedRef.current) return;
        startedRef.current = true;

        if (payment.status === 'verified') {
            setUiState('verified');
            return;
        }
        if (payment.status === 'cancelled') {
            setUiState('cancelled');
            return;
        }
        if (payment.status === 'failed') {
            setUiState('failed');
            setMessage('El pago no pudo completarse. Vuelve al chat para generar un nuevo enlace.');
            return;
        }

        const params = new URLSearchParams(window.location.search);

        if (params.get('cancel') === '1') {
            void cancelPayment();
            return;
        }

        // Si PayPal redirige de vuelta (popup/3DS/ventana), confirmar en servidor.
        const returningFromPayPal = params.has('PayerID') || params.has('token');
        if (returningFromPayPal) {
            void confirmPayment();
            return;
        }

        setUiState('ready');
    }, [payment.status, confirmPayment, cancelPayment]);

    const goToPayPal = () => {
        if (payment.approve_url) {
            window.location.href = payment.approve_url;
        }
    };

    return (
        <div className="bg-white/[0.04] border border-white/10 rounded-3xl p-7 shadow-2xl">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#f66739] mb-2">
                ActivaQR · Contacto Digital
            </p>
            <h1 className="text-2xl font-black tracking-tight mb-1">Pago con PayPal</h1>
            <p className="text-sm text-white/50 mb-6">
                Pedido <span className="font-mono text-white/70 text-xs">{payment.order_id}</span>
            </p>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6 text-sm space-y-1.5">
                <div className="flex justify-between gap-4 text-white/60">
                    <span>Plan</span>
                    <span className="text-white font-bold">Contacto Digital</span>
                </div>
                <div className="flex justify-between gap-4 text-white/60">
                    <span>Total</span>
                    <span className="text-white font-bold">${money} {payment.currency || 'USD'}</span>
                </div>
            </div>

            {uiState === 'loading' && (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-center">
                    <p className="text-sm font-bold text-white/80">Cargando pago con PayPal…</p>
                </div>
            )}

            {uiState === 'ready' && (
                <div className="space-y-4">
                    <p className="text-sm text-white/60 text-center leading-relaxed">
                        Paga de forma segura con tu cuenta PayPal o tarjeta.
                    </p>

                    {canUseButtons ? (
                        <PayPalScriptProvider
                            options={{
                                clientId,
                                currency: 'USD',
                                intent: 'capture',
                                'disable-funding': 'paylater,venmo',
                                locale: 'es_EC',
                            }}
                        >
                            <PayPalButtons
                                style={{ layout: 'vertical', shape: 'rect' }}
                                fundingSource="card"
                                createOrder={async () => payment.paypal_order_id as string}
                                onApprove={async () => {
                                    await confirmPayment();
                                }}
                                onCancel={() => {
                                    setMessage('Pago cancelado. Puedes intentarlo de nuevo.');
                                }}
                                onError={(err: any) => {
                                    console.error('[PayPalPayClient] Error:', err);
                                    setUiState('error');
                                    setMessage('No se pudo procesar el pago con PayPal. Intenta nuevamente.');
                                }}
                            />
                        </PayPalScriptProvider>
                    ) : payment.approve_url ? (
                        <>
                            <button
                                type="button"
                                onClick={goToPayPal}
                                className="w-full py-4 rounded-2xl bg-[#f66739] hover:brightness-110 text-sm font-black uppercase tracking-widest text-white transition-all"
                            >
                                Pagar ${money} con PayPal
                            </button>
                            <p className="text-xs text-white/40 text-center">
                                Serás dirigido a la página segura de PayPal.
                            </p>
                        </>
                    ) : (
                        <p className="text-sm text-red-400 text-center">
                            No hay un enlace de PayPal disponible para este pedido. Vuelve al chat para generar uno nuevo.
                        </p>
                    )}

                    {message && (
                        <p className="text-xs text-yellow-300/80 text-center">{message}</p>
                    )}
                </div>
            )}

            {uiState === 'verifying' && (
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
                    <p className="text-sm text-white/70">
                        {message || 'Puedes volver al chat para intentarlo de nuevo.'}
                    </p>
                </div>
            )}

            {uiState === 'failed' && (
                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-center space-y-2">
                    <p className="text-sm font-bold text-red-400">
                        {message || 'El pago no pudo completarse. Vuelve al chat para generar un nuevo enlace.'}
                    </p>
                </div>
            )}

            {(uiState === 'error' || uiState === 'pending') && (
                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-center space-y-2">
                    <p className="text-sm font-bold text-red-400">{message}</p>
                    {uiState === 'pending' ? (
                        <button
                            type="button"
                            onClick={() => {
                                startedRef.current = true;
                                void confirmPayment();
                            }}
                            className="mt-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold uppercase tracking-widest"
                        >
                            Reintentar verificación
                        </button>
                    ) : null}
                </div>
            )}
        </div>
    );
}

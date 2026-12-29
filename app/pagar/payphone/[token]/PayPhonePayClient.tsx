"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import Script from 'next/script';

interface PayPhonePaymentInfo {
    token: string;
    order_id: string;
    status: string;
    amount_cents: number;
    base_amount_cents: number;
    tax_amount_cents: number;
    service_fee_cents: number;
    currency: string;
    buyer_name: string | null;
}

type UiState = 'loading' | 'ready' | 'verifying' | 'verified' | 'cancelled' | 'error';

export default function PayPhonePayClient({
    payment,
    widgetToken,
    storeId,
    responseUrl,
}: {
    payment: PayPhonePaymentInfo;
    widgetToken?: string;
    storeId?: string;
    responseUrl?: string;
}) {
    const [scriptReady, setScriptReady] = useState(false);
    const [uiState, setUiState] = useState<UiState>(
        payment.status === 'verified' ? 'verified' : payment.status === 'cancelled' ? 'cancelled' : 'loading'
    );
    const [message, setMessage] = useState<string>('');
    const startedRef = useRef(false);

    const money = (payment.amount_cents / 100).toFixed(2);

    const confirmPayment = useCallback(async (id: string, clientTransactionId: string) => {
        setUiState('verifying');
        setMessage('');
        try {
            const res = await fetch('/api/payments/payphone/confirm', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    token: payment.token,
                    id,
                    clientTransactionId: clientTransactionId || payment.order_id,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data?.success) {
                setUiState('verified');
                setMessage('¡Pago confirmado! Ya puedes volver al chat para recibir tu Contacto Digital.');
            } else if (data?.code === 'payment_pending') {
                setUiState('error');
                setMessage(data?.error || 'El pago aún se está procesando. Vuelve a intentarlo en unos segundos.');
            } else {
                setUiState('error');
                setMessage(data?.error || 'No se pudo confirmar el pago con PayPhone.');
            }
        } catch (err: any) {
            setUiState('error');
            setMessage(err?.message || 'Error de conexión al confirmar el pago.');
        }
    }, [payment.token, payment.order_id]);

    // 1) Detecta retorno de PayPhone por query params (?id=...&clientTransactionId=...)
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const params = new URLSearchParams(window.location.search);
        if (params.get('cancel') === '1') {
            setUiState('cancelled');
            setMessage('El pago fue cancelado. Puedes volver al chat para intentarlo de nuevo.');
            return;
        }
        const ppId = params.get('id');
        const clientTx = params.get('clientTransactionId');
        if (ppId && clientTx) {
            confirmPayment(ppId, clientTx);
        }
    }, [confirmPayment]);

    // 2) Inicializa la Cajita de Pagos cuando el script está listo
    useEffect(() => {
        if (!scriptReady) return;
        if (startedRef.current) return;
        if (typeof window === 'undefined') return;

        const params = new URLSearchParams(window.location.search);
        if (params.get('cancel') === '1' || (params.get('id') && params.get('clientTransactionId'))) return;
        if (payment.status === 'verified' || payment.status === 'cancelled') return;

        const PBox = (window as any).PPaymentButtonBox;
        if (!PBox) {
            setUiState('error');
            setMessage('No se pudo cargar la Cajita de Pagos de PayPhone. Recarga la página.');
            return;
        }
        const payphoneToken = widgetToken || process.env.NEXT_PUBLIC_PAYPHONE_TOKEN;
        const payphoneStoreId = storeId || process.env.NEXT_PUBLIC_PAYPHONE_STORE_ID;
        if (!payphoneToken || !payphoneStoreId) {
            setUiState('error');
            setMessage('PayPhone no está configurado en el servidor (token o storeId faltante).');
            return;
        }
        const container = document.getElementById('pp-button');
        if (!container) return;

        startedRef.current = true;
        container.innerHTML = '';

        // PayPhone solo admite la URL de respuesta configurada en el panel (/registro).
        // Al volver por /registro, esa página confirma el pago y redirige a esta página hospedada.
        const payphoneResponseUrl = responseUrl || 'https://activaqr.com/registro';
        try {
            const ppb = new PBox({
                token: payphoneToken,
                amount: payment.amount_cents,
                amountWithoutTax: 0,
                // PayPhone exige: amount = amountWithoutTax + amountWithTax + tax + service + tip
                amountWithTax: payment.base_amount_cents,
                tax: payment.tax_amount_cents,
                service: payment.service_fee_cents,
                tip: 0,
                currency: payment.currency || 'USD',
                clientTransactionId: payment.order_id,
                storeId: payphoneStoreId,
                reference: `Contacto Digital - ${payment.buyer_name || payment.order_id}`,
                lang: 'es',
                responseUrl: payphoneResponseUrl,
                cancellationUrl: payphoneResponseUrl,
                onComplete: async (model: any) => {
                    const id = model?.id ? String(model.id) : '';
                    const tx = model?.clientTransactionId ? String(model.clientTransactionId) : payment.order_id;
                    if (!id) {
                        setUiState('error');
                        setMessage('PayPhone no devolvió el id de transacción.');
                        return;
                    }
                    await confirmPayment(id, tx);
                },
                onCancel: () => {
                    setUiState('cancelled');
                    setMessage('El pago fue cancelado. Puedes volver al chat para intentarlo de nuevo.');
                },
            });
            ppb.render('pp-button');
            setUiState('ready');
        } catch (err: any) {
            console.error('[PayPhonePayClient] Error al inicializar la Cajita:', err);
            setUiState('error');
            setMessage('No se pudo iniciar la Cajita de Pagos de PayPhone.');
        }
    }, [scriptReady, payment, confirmPayment, widgetToken, storeId, responseUrl]);

    return (
        <div className="bg-white/[0.04] border border-white/10 rounded-3xl p-7 shadow-2xl">
            <Script
                src="https://cdn.payphonetodoesposible.com/box/v1.1/payphone-payment-box.js"
                type="module"
                strategy="afterInteractive"
                onLoad={() => setScriptReady(true)}
                onError={() => {
                    setUiState('error');
                    setMessage('No se pudo cargar el script de PayPhone.');
                }}
            />
            <link
                rel="stylesheet"
                href="https://cdn.payphonetodoesposible.com/box/v1.1/payphone-payment-box.css"
            />

            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#f66739] mb-2">
                ActivaQR · Contacto Digital
            </p>
            <h1 className="text-2xl font-black tracking-tight mb-1">Pago con PayPhone</h1>
            <p className="text-sm text-white/50 mb-6">
                Completa el pago de forma segura. La transacción es procesada por PayPhone.
            </p>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6 text-sm space-y-1.5">
                <div className="flex justify-between gap-4 text-white/60">
                    <span>Plan</span>
                    <span className="text-white font-bold">Contacto Digital</span>
                </div>
                <div className="flex justify-between gap-4 text-white/60">
                    <span>Pedido</span>
                    <span className="text-white/80 font-mono text-xs break-all">{payment.order_id}</span>
                </div>
                <div className="flex justify-between gap-4 text-white/60">
                    <span>Base + IVA</span>
                    <span>${((payment.base_amount_cents + payment.tax_amount_cents) / 100).toFixed(2)} USD</span>
                </div>
                {payment.service_fee_cents > 0 && (
                    <div className="flex justify-between gap-4 text-white/60">
                        <span>Comisión tarjeta (5.6%)</span>
                        <span>${(payment.service_fee_cents / 100).toFixed(2)} USD</span>
                    </div>
                )}
                <div className="flex justify-between gap-4 border-t border-white/10 pt-2 mt-1 text-base font-black text-[#f66739]">
                    <span>Total a pagar</span>
                    <span>${money} USD</span>
                </div>
            </div>

            {uiState === 'verified' && (
                <div className="rounded-2xl border border-green-500/30 bg-green-500/10 p-5 text-center space-y-2">
                    <p className="text-lg font-black text-green-400">¡Pago confirmado!</p>
                    <p className="text-sm text-white/70">
                        Ya puedes volver al chat de WhatsApp para recibir tu Contacto Digital.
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

            {uiState === 'error' && (
                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-center space-y-2">
                    <p className="text-sm font-bold text-red-400">{message || 'Ocurrió un problema con el pago.'}</p>
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="mt-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold uppercase tracking-widest"
                    >
                        Reintentar
                    </button>
                </div>
            )}

            {(uiState === 'loading' || uiState === 'ready') && (
                <div>
                    <div id="pp-button" className="min-h-[60px]" />
                    {uiState === 'loading' && (
                        <p className="text-center text-xs text-white/40 mt-3">Cargando pasarela de pago…</p>
                    )}
                </div>
            )}

            {uiState === 'verifying' && (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-center">
                    <p className="text-sm font-bold text-white/80">Verificando pago con PayPhone…</p>
                    <p className="text-xs text-white/40 mt-1">No cierres esta ventana.</p>
                </div>
            )}

            <p className="text-[10px] text-white/30 text-center mt-6 uppercase tracking-widest">
                No cierres esta ventana hasta ver la confirmación.
            </p>
        </div>
    );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    CheckCircle,
    XCircle,
    RefreshCw,
    ExternalLink,
    ImageIcon,
    Loader2,
    X,
    Clock,
} from 'lucide-react';

interface PaymentRow {
    order_id: string;
    provider: string;
    status: string;
    amount_cents: number;
    amount_usd: string;
    currency: string;
    payment_url: string | null;
    receipt_url: string | null;
    provider_transaction_id: string | null;
    verified_at: string | null;
    created_at: string | null;
    buyer_name: string | null;
    buyer_email: string | null;
    buyer_whatsapp: string | null;
    ocr_summary?: {
        auto_verified: boolean;
        referencia: string | null;
        banco_emisor: string | null;
        banco_destino: string | null;
        monto: number | null;
        fecha: string | null;
        reasons: string[];
        error: string | null;
    } | null;
}

const STATUS_LABEL: Record<string, string> = {
    created: 'Esperando pago',
    pending: 'Pendiente de confirmar',
    verified: 'Verificado',
    failed: 'Rechazado',
    cancelled: 'Cancelado',
};

const STATUS_STYLE: Record<string, string> = {
    created: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    verified: 'bg-green-500/15 text-green-300 border-green-500/30',
    failed: 'bg-red-500/15 text-red-300 border-red-500/30',
    cancelled: 'bg-white/10 text-white/50 border-white/20',
};

function formatDate(value: string | null | undefined) {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return d.toLocaleString('es-EC', { dateStyle: 'short', timeStyle: 'short' });
}

export default function ChatbotPaymentsPanel({
    adminKey,
    onClose,
}: {
    adminKey: string;
    onClose: () => void;
}) {
    const [payments, setPayments] = useState<PaymentRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState<'pending_transfer' | 'transfer' | 'all'>('pending_transfer');
    const [busyKey, setBusyKey] = useState<string | null>(null);
    const [previewReceipt, setPreviewReceipt] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/api/admin/payments?limit=300', {
                headers: { 'x-admin-key': adminKey },
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.error || 'No se pudieron cargar los pagos.');
            setPayments(Array.isArray(data.payments) ? data.payments : []);
        } catch (err: any) {
            setError(err?.message || 'Error cargando pagos.');
        } finally {
            setLoading(false);
        }
    }, [adminKey]);

    useEffect(() => {
        void load();
    }, [load]);

    const pendingTransfers = useMemo(
        () => payments.filter((p) => p.provider === 'transfer' && p.status === 'pending'),
        [payments]
    );

    const filtered = useMemo(() => {
        if (filter === 'pending_transfer') return pendingTransfers;
        if (filter === 'transfer') return payments.filter((p) => p.provider === 'transfer');
        return payments;
    }, [payments, pendingTransfers, filter]);

    const handleDecision = async (row: PaymentRow, action: 'confirm' | 'reject') => {
        const key = `${row.order_id}:${action}`;
        setBusyKey(key);
        setError('');
        try {
            const res = await fetch('/api/admin/payments/confirm', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
                body: JSON.stringify({
                    order_id: row.order_id,
                    action,
                    receipt_url: row.receipt_url || undefined,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.error || 'No se pudo actualizar el pago.');
            await load();
        } catch (err: any) {
            setError(err?.message || 'Error actualizando el pago.');
        } finally {
            setBusyKey(null);
        }
    };

    return (
        <div className="fixed inset-0 z-[150] flex items-start justify-center overflow-y-auto bg-black/80 backdrop-blur-sm p-4 md:p-8">
            <div className="w-full max-w-5xl rounded-[32px] border border-white/10 bg-navy shadow-2xl overflow-hidden">
                <div className="flex items-start justify-between gap-4 border-b border-white/10 p-6">
                    <div>
                        <h2 className="text-2xl font-black uppercase italic tracking-tighter">
                            Pagos del Chatbot
                        </h2>
                        <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mt-1">
                            Transferencias por confirmar, comprobantes y pagos verificados
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => void load()}
                            className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/60 hover:text-white transition-all"
                            title="Recargar"
                        >
                            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/60 hover:text-white transition-all"
                            title="Cerrar"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 px-6 pt-5">
                    {[
                        { id: 'pending_transfer', label: `Transferencias por confirmar (${pendingTransfers.length})` },
                        { id: 'transfer', label: 'Todas las transferencias' },
                        { id: 'all', label: 'Todos los pagos' },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setFilter(tab.id as typeof filter)}
                            className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                                filter === tab.id
                                    ? 'bg-primary text-navy border-primary'
                                    : 'bg-white/5 text-white/50 border-white/10 hover:bg-white/10 hover:text-white'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {error && (
                    <div className="mx-6 mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs font-bold text-red-300">
                        {error}
                    </div>
                )}

                <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                    {loading && (
                        <div className="py-16 text-center text-white/50">
                            <Loader2 className="animate-spin mx-auto mb-3" size={28} />
                            <p className="text-xs font-black uppercase tracking-widest">Cargando pagos…</p>
                        </div>
                    )}

                    {!loading && filtered.length === 0 && (
                        <div className="py-16 text-center text-white/40">
                            <Clock className="mx-auto mb-3" size={28} />
                            <p className="text-xs font-black uppercase tracking-widest">
                                No hay pagos en esta vista
                            </p>
                        </div>
                    )}

                    {!loading &&
                        filtered.map((row) => {
                            const statusStyle = STATUS_STYLE[row.status] || STATUS_STYLE.created;
                            const busyConfirm = busyKey === `${row.order_id}:confirm`;
                            const busyReject = busyKey === `${row.order_id}:reject`;
                            return (
                                <div
                                    key={`${row.order_id}-${row.provider}`}
                                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                                >
                                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                        <div className="min-w-0 flex-1 space-y-2">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-mono text-xs text-white/80 break-all">
                                                    {row.order_id}
                                                </span>
                                                <span className="px-2 py-1 rounded-lg bg-white/10 text-[9px] font-black uppercase tracking-widest text-white/70">
                                                    {row.provider === 'transfer'
                                                        ? 'Transferencia'
                                                        : row.provider === 'payphone'
                                                            ? 'PayPhone'
                                                            : 'PayPal'}
                                                </span>
                                                <span className={`px-2 py-1 rounded-lg border text-[9px] font-black uppercase tracking-widest ${statusStyle}`}>
                                                    {STATUS_LABEL[row.status] || row.status}
                                                </span>
                                                <span className="text-sm font-black text-primary">
                                                    ${row.amount_usd} {row.currency || 'USD'}
                                                </span>
                                            </div>

                                            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-white/60">
                                                <p><span className="text-white/35">Cliente:</span> {row.buyer_name || '—'}</p>
                                                <p><span className="text-white/35">Correo:</span> {row.buyer_email || '—'}</p>
                                                <p><span className="text-white/35">WhatsApp:</span> {row.buyer_whatsapp || '—'}</p>
                                                <p><span className="text-white/35">Creado:</span> {formatDate(row.created_at)}</p>
                                                {row.verified_at && (
                                                    <p><span className="text-white/35">Verificado:</span> {formatDate(row.verified_at)}</p>
                                                )}
                                                {row.provider_transaction_id && (
                                                    <p className="break-all"><span className="text-white/35">ID pasarela:</span> {row.provider_transaction_id}</p>
                                                )}
                                            </div>

                                            {row.ocr_summary && (
                                                <div
                                                    className={`rounded-xl border px-3 py-2 text-[11px] leading-relaxed ${
                                                        row.ocr_summary.auto_verified
                                                            ? 'border-green-500/25 bg-green-500/10 text-green-300'
                                                            : 'border-amber-500/25 bg-amber-500/10 text-amber-200'
                                                    }`}
                                                >
                                                    {row.ocr_summary.auto_verified ? (
                                                        <>
                                                            <strong>OCR:</strong> verificado automáticamente
                                                            {row.ocr_summary.referencia ? ` · Ref: ${row.ocr_summary.referencia}` : ''}
                                                        </>
                                                    ) : (
                                                        <>
                                                            <strong>OCR:</strong> requiere revisión manual
                                                            {row.ocr_summary.reasons?.length
                                                                ? ` · ${row.ocr_summary.reasons.join(' · ')}`
                                                                : row.ocr_summary.error
                                                                    ? ` · ${row.ocr_summary.error}`
                                                                    : ''}
                                                        </>
                                                    )}
                                                </div>
                                            )}

                                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                                {row.receipt_url ? (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() => setPreviewReceipt(row.receipt_url)}
                                                            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest hover:bg-primary hover:text-navy transition-all"
                                                        >
                                                            <ImageIcon size={14} /> Ver comprobante
                                                        </button>
                                                        <a
                                                            href={row.receipt_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-white/50 hover:text-white"
                                                        >
                                                            Abrir original <ExternalLink size={12} />
                                                        </a>
                                                    </>
                                                ) : (
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-white/30">
                                                        Sin comprobante adjunto
                                                    </span>
                                                )}
                                                {row.payment_url && (
                                                    <a
                                                        href={row.payment_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-white/40 hover:text-white"
                                                    >
                                                        Ver link de pago <ExternalLink size={12} />
                                                    </a>
                                                )}
                                            </div>
                                        </div>

                                        {row.provider === 'transfer' && row.status === 'pending' && (
                                            <div className="flex md:flex-col gap-2 shrink-0">
                                                <button
                                                    type="button"
                                                    disabled={busyConfirm || busyReject}
                                                    onClick={() => void handleDecision(row, 'confirm')}
                                                    className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-green-500 hover:bg-green-400 disabled:opacity-50 text-[#04120a] text-[10px] font-black uppercase tracking-widest transition-all"
                                                >
                                                    {busyConfirm ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                                                    Confirmar pago
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={busyConfirm || busyReject}
                                                    onClick={() => void handleDecision(row, 'reject')}
                                                    className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-500/20 border border-red-500/30 hover:bg-red-500/30 disabled:opacity-50 text-red-300 text-[10px] font-black uppercase tracking-widest transition-all"
                                                >
                                                    {busyReject ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />}
                                                    Rechazar
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                </div>
            </div>

            {previewReceipt && (
                <div
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-black/85 p-4"
                    onClick={() => setPreviewReceipt(null)}
                >
                    <div
                        className="relative max-w-3xl w-full rounded-2xl bg-navy border border-white/10 p-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-xs font-black uppercase tracking-widest text-white/60">
                                Comprobante de transferencia
                            </p>
                            <button
                                type="button"
                                onClick={() => setPreviewReceipt(null)}
                                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70"
                            >
                                <X size={16} />
                            </button>
                        </div>
                        {/\.pdf(\?|$)/i.test(previewReceipt) ? (
                            <iframe
                                src={previewReceipt}
                                title="Comprobante de transferencia (PDF)"
                                className="w-full h-[70vh] rounded-xl bg-black/40"
                            />
                        ) : (
                            <img
                                src={previewReceipt}
                                alt="Comprobante de transferencia"
                                className="max-h-[75vh] w-full object-contain rounded-xl bg-black/40"
                            />
                        )}
                        <a
                            href={previewReceipt}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-primary hover:text-white"
                        >
                            Abrir en nueva pestaña <ExternalLink size={14} />
                        </a>
                    </div>
                </div>
            )}
        </div>
    );
}

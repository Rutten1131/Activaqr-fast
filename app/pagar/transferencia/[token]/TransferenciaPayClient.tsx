"use client";

import { useMemo, useState } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { PaymentPendingModal, PaymentSuccessModal } from '@/components/payment/PaymentStatusModal';

interface BankDetails {
    banco: string;
    tipo_cuenta: string;
    cuenta: string;
    titular: string;
    identificacion: string;
    correo: string;
}

interface TransferPaymentInfo {
    token: string;
    order_id: string;
    status: string;
    amount_cents: number;
    currency: string;
    buyer_name: string | null;
    receipt_url: string | null;
}

const WHATSAPP_NUMBER = '593963425323';

export default function TransferenciaPayClient({
    payment,
    bank,
    chatUrl,
}: {
    payment: TransferPaymentInfo;
    bank: BankDetails;
    chatUrl?: string;
}) {
    const [copied, setCopied] = useState<string>('');
    const [reported, setReported] = useState(false);
    const [localVerified, setLocalVerified] = useState(payment.status === 'verified');
    const [receiptUrl, setReceiptUrl] = useState<string | null>(payment.receipt_url);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');
    const money = (payment.amount_cents / 100).toFixed(2);
    const verified = localVerified || payment.status === 'verified';
    const failed = payment.status === 'failed' || payment.status === 'cancelled';

    const rows = useMemo(
        () => [
            { key: 'banco', label: 'Banco', value: bank.banco },
            { key: 'tipo_cuenta', label: 'Tipo de cuenta', value: bank.tipo_cuenta },
            { key: 'cuenta', label: 'Número de cuenta', value: bank.cuenta },
            { key: 'titular', label: 'Titular', value: bank.titular },
            { key: 'identificacion', label: 'Cédula / RUC', value: bank.identificacion },
            { key: 'correo', label: 'Correo', value: bank.correo },
            { key: 'monto', label: 'Monto exacto', value: `$${money} ${payment.currency || 'USD'}` },
            { key: 'pedido', label: 'Pedido', value: payment.order_id },
        ],
        [bank, money, payment.currency, payment.order_id]
    );

    const copy = async (key: string, value: string) => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(key);
            setTimeout(() => setCopied((c) => (c === key ? '' : c)), 1800);
        } catch {
            setCopied('');
        }
    };

    const copyAll = async () => {
        const text = rows.map((r) => `${r.label}: ${r.value}`).join('\n');
        await copy('all', text);
    };

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        `Hola, ya realicé la transferencia del pedido ${payment.order_id} por $${money} ${payment.currency || 'USD'}. Te envío el comprobante.`
    )}`;

    const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadError('');

        const isImage = file.type.startsWith('image/');
        const isPdf = file.type === 'application/pdf';
        if (!isImage && !isPdf) {
            setUploadError('Sube una imagen (JPG, PNG) o un PDF del comprobante.');
            e.target.value = '';
            return;
        }
        if (file.size > 15 * 1024 * 1024) {
            setUploadError('El archivo es demasiado grande (máximo 15 MB).');
            e.target.value = '';
            return;
        }

        setUploading(true);
        try {
            const form = new FormData();
            form.append('file', file);
            form.append('slug', `comprobantes-${payment.order_id}`.slice(0, 80).toLowerCase());

            const uploadRes = await fetch('/api/upload', { method: 'POST', body: form });
            const uploadData = await uploadRes.json().catch(() => ({}));
            if (!uploadRes.ok || !uploadData?.url) {
                throw new Error(uploadData?.error || 'No se pudo subir el comprobante.');
            }

            const attachRes = await fetch('/api/payments/transfer/receipt', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token: payment.token, receipt_url: uploadData.url }),
            });
            const attachData = await attachRes.json().catch(() => ({}));
            if (!attachRes.ok || !attachData?.success) {
                throw new Error(attachData?.error || 'No se pudo guardar el comprobante.');
            }

            setReceiptUrl(uploadData.url);
            if (attachData?.status === 'verified' || attachData?.auto_verified === true) {
                setLocalVerified(true);
                setReported(false);
            } else {
                setReported(true);
            }
        } catch (err: any) {
            setUploadError(err?.message || 'No se pudo subir el comprobante. Intenta de nuevo.');
        } finally {
            setUploading(false);
            e.target.value = '';
        }
    };

    return (
        <div className="bg-white/[0.04] border border-white/10 rounded-3xl p-7 shadow-2xl">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#f66739] mb-2">
                ActivaQR · Contacto Digital
            </p>
            <h1 className="text-2xl font-black tracking-tight mb-1">Pago por transferencia</h1>
            <p className="text-sm text-white/50 mb-6">
                Transfiere el monto exacto a estos datos y envía tu comprobante.
            </p>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-5 text-sm space-y-2">
                <div className="flex justify-between gap-4 text-base font-black text-[#f66739]">
                    <span>Total a transferir</span>
                    <span>${money} {payment.currency || 'USD'}</span>
                </div>
                <div className="flex justify-between gap-4 text-white/50 text-xs">
                    <span>Pedido</span>
                    <span className="font-mono text-white/70 break-all text-right">{payment.order_id}</span>
                </div>
            </div>

            {verified && <PaymentSuccessModal chatUrl={chatUrl} />}
            {!verified && !failed && reported && (
                <PaymentPendingModal
                    title={receiptUrl ? 'Comprobante recibido, pendiente de revisión' : '¡Transferencia reportada!'}
                    message="Continúa en el chat de ActivaQR. Te avisaremos cuando nos haya llegado el pago."
                    chatUrl={chatUrl}
                />
            )}

            {failed && (
                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-center space-y-2 mb-5">
                    <p className="text-sm font-bold text-red-400">
                        Esta transferencia fue rechazada o cancelada. Vuelve al chat para generar un nuevo pago.
                    </p>
                </div>
            )}

            {!verified && !failed && (
                <>
                    <div className="bg-white/5 border border-white/10 rounded-2xl divide-y divide-white/10 mb-5 overflow-hidden">
                        {rows.map((row) => (
                            <div key={row.key} className="flex items-center justify-between gap-3 px-4 py-3">
                                <div className="min-w-0">
                                    <p className="text-[10px] uppercase tracking-widest text-white/40">{row.label}</p>
                                    <p className="text-sm text-white font-semibold break-all">{row.value}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => copy(row.key, row.value)}
                                    className="shrink-0 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-black uppercase tracking-widest text-white/80 transition-colors"
                                >
                                    {copied === row.key ? 'Copiado' : 'Copiar'}
                                </button>
                            </div>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={copyAll}
                        className="w-full mb-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-xs font-black uppercase tracking-widest transition-colors"
                    >
                        {copied === 'all' ? 'Datos copiados' : 'Copiar todos los datos'}
                    </button>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 mb-4">
                        <p className="text-[10px] uppercase tracking-widest text-white/40 mb-2">
                            Comprobante de transferencia
                        </p>
                        <label
                            className={`w-full py-4 rounded-2xl flex items-center justify-center gap-2 text-sm font-black uppercase tracking-widest text-white transition-all cursor-pointer ${
                                uploading
                                    ? 'bg-white/10 cursor-wait opacity-70'
                                    : 'bg-[#f66739] hover:brightness-110'
                            }`}
                        >
                            {uploading ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" /> Subiendo y verificando comprobante…
                                </>
                            ) : (
                                <>
                                    <Upload size={18} />
                                    {receiptUrl ? 'Cambiar comprobante' : 'Subir comprobante (imagen o PDF)'}
                                </>
                            )}
                            <input
                                type="file"
                                accept="image/*,application/pdf"
                                className="hidden"
                                onChange={handleReceiptUpload}
                                disabled={uploading}
                            />
                        </label>

                        {receiptUrl && (
                            <a
                                href={receiptUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block mt-3 text-center text-xs font-bold text-green-400 hover:text-green-300 underline underline-offset-4"
                            >
                                Ver comprobante subido
                            </a>
                        )}
                        {uploadError && (
                            <p className="mt-2 text-xs text-red-400 text-center">{uploadError}</p>
                        )}
                        <p className="text-[11px] text-white/40 text-center mt-3 leading-relaxed">
                            Sube la foto o PDF de tu transferencia. Se enviará a ActivaQR para que el equipo confirme tu pago.
                        </p>
                    </div>

                    <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setReported(true)}
                        className="block w-full text-center py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-xs font-black uppercase tracking-widest text-white/80 transition-all"
                    >
                        ¿Prefieres enviarlo por WhatsApp?
                    </a>

                    <p className="text-xs text-white/45 text-center mt-4 leading-relaxed">
                        Tu Contacto Digital se activa cuando el equipo confirme la transferencia.
                    </p>
                </>
            )}

            <p className="text-[10px] text-white/30 text-center mt-6 uppercase tracking-widest">
                No cierres esta ventana hasta completar la transferencia.
            </p>
        </div>
    );
}

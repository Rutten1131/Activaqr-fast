'use client';

import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Check, FileText, Mail, RefreshCw, Download, HelpCircle, QrCode, Store, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { buildAgreementDocument, SUPPORT_WHATSAPP_NUMBER } from '@/lib/agreements';

interface CommerceA03PanelProps {
    seller: any;
    activeSection: 'qr' | 'acuerdo';
}

export default function CommerceA03Panel({ seller, activeSection }: CommerceA03PanelProps) {
    const [copiedReferral, setCopiedReferral] = useState(false);
    const [copiedBusiness, setCopiedBusiness] = useState(false);
    const [isResending, setIsResending] = useState(false);
    const [resendStatus, setResendStatus] = useState<{ ok: boolean; msg: string } | null>(null);

    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://activaqr.com';
    const sellerCode = seller?.codigo || seller?.code || '';
    const referralUrl = `${origin}/registro?ref=${encodeURIComponent(sellerCode)}&plan=digital`;
    const businessCardUrl = seller?.business_slug ? `${origin}/card/${seller.business_slug}` : `${origin}/registro?plan=digital`;
    const supportUrl = `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hola ActivaQR, soy comercio asociado ${seller?.nombre || ''} (código ${sellerCode}) y necesito soporte.`)}`;

    const acceptedDateStr = seller?.latest_acceptance?.accepted_at || seller?.terminos_aceptados_en;
    const formattedAcceptedDate = acceptedDateStr
        ? new Date(acceptedDateStr).toLocaleString('es-EC', { dateStyle: 'medium', timeStyle: 'short' })
        : 'Pendiente';

    const doc = buildAgreementDocument({
        modalidad: 'comercio_a03',
        nombre: seller?.nombre || '',
        negocioNombre: seller?.negocio_nombre,
        acceptedAtIso: acceptedDateStr ? new Date(acceptedDateStr).toISOString() : undefined,
    });

    const handleCopy = async (text: string, which: 'ref' | 'biz') => {
        try {
            await navigator.clipboard.writeText(text);
            if (which === 'ref') {
                setCopiedReferral(true);
                setTimeout(() => setCopiedReferral(false), 2000);
            } else {
                setCopiedBusiness(true);
                setTimeout(() => setCopiedBusiness(false), 2000);
            }
        } catch {
            alert('No se pudo copiar el enlace.');
        }
    };

    const handleResendEmail = async () => {
        setIsResending(true);
        setResendStatus(null);
        try {
            const token = typeof window !== 'undefined' ? localStorage.getItem('vcard_seller_token') : null;
            const res = await fetch('/api/seller/accept-terms', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({ action: 'resend' }),
            });
            const data = await res.json();
            if (res.ok && data.email_sent) {
                setResendStatus({ ok: true, msg: `Copia enviada correctamente a ${seller?.email}.` });
            } else {
                setResendStatus({ ok: false, msg: data.email_error || data.error || 'No se pudo enviar el correo. Puedes descargar la copia aquí.' });
            }
        } catch {
            setResendStatus({ ok: false, msg: 'Error de conexión al reenviar el correo.' });
        } finally {
            setIsResending(false);
        }
    };

    const handleDownloadCopy = () => {
        const content = `${doc.plainText}\n\nAceptado por: ${seller?.nombre} (${seller?.email})\nCódigo: ${sellerCode}\nFecha: ${formattedAcceptedDate}\nVersión: ${seller?.terminos_version || doc.version}\n`;
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Acuerdo_Comercio_A03_${sellerCode || 'ActivaQR'}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    if (activeSection === 'qr') {
        return (
            <div className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Tarjeta 1: Pedir un Contacto Digital con mi código */}
                    <div className="bg-[#0A1229] border border-primary/30 rounded-[32px] p-8 flex flex-col justify-between shadow-2xl">
                        <div>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-11 h-11 rounded-2xl bg-primary/20 text-primary flex items-center justify-center">
                                    <Sparkles size={22} />
                                </div>
                                <div>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-primary">Atribuye comisión (15% sobre USD 35)</span>
                                    <h3 className="text-xl font-black uppercase italic tracking-tighter text-white">Pedir un Contacto Digital con mi código</h3>
                                </div>
                            </div>
                            <p className="text-sm text-white/70 mb-6 leading-relaxed">
                                Comparte este QR o enlace cuando un cliente quiera adquirir su propio <strong>Contacto Digital</strong>. Incluye tu código <strong className="text-primary">{sellerCode}</strong>.
                            </p>
                            <div className="bg-white p-5 rounded-3xl w-fit mx-auto mb-6 shadow-xl">
                                <QRCodeSVG value={referralUrl} size={180} level="M" />
                            </div>
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-xs text-white/80 break-all font-mono mb-4">
                                {referralUrl}
                            </div>
                        </div>
                        <button
                            onClick={() => handleCopy(referralUrl, 'ref')}
                            className="w-full py-4 rounded-2xl bg-primary text-[#050B1C] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:brightness-110 transition-all cursor-pointer"
                        >
                            {copiedReferral ? <Check size={16} /> : <Copy size={16} />}
                            {copiedReferral ? 'Enlace copiado' : 'Copiar enlace de recomendación'}
                        </button>
                    </div>

                    {/* Tarjeta 2: Guardar el contacto de mi negocio + Soporte sin atribución */}
                    <div className="space-y-6">
                        <div className="bg-[#0A1229] border border-white/10 rounded-[32px] p-8 shadow-2xl">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-11 h-11 rounded-2xl bg-white/10 text-white flex items-center justify-center">
                                    <Store size={22} />
                                </div>
                                <div>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Uso informativo (no atribuye venta)</span>
                                    <h3 className="text-xl font-black uppercase italic tracking-tighter text-white">Guardar el contacto de mi negocio</h3>
                                </div>
                            </div>
                            <p className="text-sm text-white/60 mb-5 leading-relaxed">
                                Este espacio es exclusivamente para el contacto propio de <strong>{seller?.negocio_nombre || seller?.nombre}</strong>. No lo uses para cobrar recomendaciones ni genera comisión.
                            </p>
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-4">
                                <div className="min-w-0">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Enlace de contacto</p>
                                    <p className="text-xs text-white/80 truncate">{businessCardUrl}</p>
                                </div>
                                <button
                                    onClick={() => handleCopy(businessCardUrl, 'biz')}
                                    className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[10px] font-black uppercase tracking-widest shrink-0 flex items-center gap-1.5"
                                >
                                    {copiedBusiness ? <Check size={14} /> : <QrCode size={14} />}
                                    {copiedBusiness ? 'Copiado' : 'Copiar'}
                                </button>
                            </div>
                        </div>

                        <div className="bg-[#0A1229] border border-green-500/20 rounded-[32px] p-8 shadow-2xl">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-11 h-11 rounded-2xl bg-green-500/15 text-green-400 flex items-center justify-center">
                                    <HelpCircle size={22} />
                                </div>
                                <div>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-green-400">Soporte directo (sin atribución de ventas)</span>
                                    <h3 className="text-lg font-black uppercase italic tracking-tighter text-white">Canal de Soporte ActivaQR</h3>
                                </div>
                            </div>
                            <p className="text-xs text-white/60 mb-5 leading-relaxed">
                                Si detectas una venta faltante o un importe incorrecto, escríbenos indicando la referencia del pedido. Este enlace/QR de soporte no atribuye ventas.
                            </p>
                            <a
                                href={supportUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full py-3.5 rounded-2xl bg-green-500/15 border border-green-500/30 text-green-400 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-green-500/25 transition-all"
                            >
                                <HelpCircle size={16} /> Contactar a Soporte
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Sección: Mi acuerdo
    return (
        <div className="bg-[#0A1229] border border-white/10 rounded-[32px] p-8 shadow-2xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
                <div>
                    <div className="flex items-center gap-2 text-primary text-xs font-black uppercase tracking-widest mb-1">
                        <FileText size={16} /> {doc.subtitle}
                    </div>
                    <h3 className="text-2xl font-black uppercase italic tracking-tighter text-white">{doc.title}</h3>
                    <p className="text-xs text-white/60 mt-1">
                        Aceptado el <strong className="text-white">{formattedAcceptedDate}</strong> • Versión{' '}
                        <strong className="text-primary">{seller?.terminos_version || doc.version}</strong>
                    </p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={handleResendEmail}
                        disabled={isResending}
                        className="px-5 py-3 rounded-xl bg-primary/15 border border-primary/30 text-primary font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-primary/25 transition-all disabled:opacity-50"
                    >
                        {isResending ? <RefreshCw size={14} className="animate-spin" /> : <Mail size={14} />}
                        {isResending ? 'Enviando...' : 'Reenviar copia a mi correo'}
                    </button>
                    <button
                        onClick={handleDownloadCopy}
                        className="px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-white/80 font-black text-[10px] uppercase tracking-widest flex items-center gap-2 hover:bg-white/10 transition-all"
                    >
                        <Download size={14} /> Descargar copia
                    </button>
                </div>
            </div>

            {resendStatus && (
                <div className={`p-4 rounded-2xl border text-xs font-bold ${resendStatus.ok ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}>
                    {resendStatus.msg}
                </div>
            )}

            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4 text-sm text-white/80 leading-relaxed">
                {doc.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                ))}
                <p className="text-xs text-white/60 pt-2">
                    Consulta nuestro{' '}
                    <Link href="/privacidad" target="_blank" className="text-primary underline font-bold">
                        Aviso de Privacidad
                    </Link>.
                </p>
            </div>
        </div>
    );
}

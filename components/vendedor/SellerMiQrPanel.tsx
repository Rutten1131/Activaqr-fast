'use client';

import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Check, Download, ExternalLink, QrCode, Store } from 'lucide-react';

interface SellerMiQrPanelProps {
    seller: any;
}

export default function SellerMiQrPanel({ seller }: SellerMiQrPanelProps) {
    const sellerCode = seller?.codigo || seller?.code || '';
    const [origin, setOrigin] = useState('https://activaqr.com');
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            setOrigin(window.location.origin);
        }
    }, []);

    const miQrUrl = `${origin}/mi-qr/${encodeURIComponent(sellerCode)}`;

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(miQrUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            alert('No se pudo copiar el enlace.');
        }
    };

    const handleDownloadQr = () => {
        const svg = document.querySelector('#seller-mi-qr-box svg');
        if (!svg) {
            alert('No se pudo generar la descarga del QR.');
            return;
        }
        const serializer = new XMLSerializer();
        const svgString = serializer.serializeToString(svg);
        const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `MiQR_ActivaQR_${sellerCode || 'vendedor'}.svg`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-8">
            <div className="bg-[#0A1229] border border-primary/30 rounded-[32px] p-8 md:p-10 shadow-2xl">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-primary/20 text-primary flex items-center justify-center">
                        <QrCode size={24} />
                    </div>
                    <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-primary">
                            Código bloqueado: {sellerCode || '—'}
                        </span>
                        <h3 className="text-2xl font-black uppercase italic tracking-tighter text-white">
                            Mi QR para mi negocio
                        </h3>
                    </div>
                </div>

                <p className="text-sm text-white/70 mb-8 leading-relaxed max-w-3xl">
                    Coloca este QR en tu negocio para que cualquier persona pueda crear su propio <strong className="text-white">Contacto Digital</strong>.
                    Al escanearlo, el formulario se abre con tu código <strong className="text-primary">{sellerCode}</strong> bloqueado: la venta siempre queda atribuida a ti y el cliente no puede cambiarlo.
                </p>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                    <div className="flex flex-col items-center bg-white/5 border border-white/10 rounded-3xl p-8">
                        {sellerCode ? (
                            <>
                                <div id="seller-mi-qr-box" className="bg-white p-6 rounded-3xl shadow-2xl">
                                    <QRCodeSVG value={miQrUrl} size={240} level="M" />
                                </div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mt-5 text-center">
                                    Los clientes escanean y llenan su Contacto Digital
                                </p>
                            </>
                        ) : (
                            <p className="text-sm text-red-400 font-bold">Tu cuenta no tiene código de vendedor asignado.</p>
                        )}
                    </div>

                    <div className="space-y-5">
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
                            <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-2">Enlace de tu Mi QR</p>
                            <p className="text-xs font-mono text-white/85 break-all">{miQrUrl}</p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <button
                                onClick={handleCopy}
                                className="py-4 px-5 rounded-2xl bg-primary text-[#050B1C] font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:brightness-110 transition-all"
                            >
                                {copied ? <Check size={16} /> : <Copy size={16} />}
                                {copied ? 'Enlace copiado' : 'Copiar enlace'}
                            </button>
                            <button
                                onClick={handleDownloadQr}
                                className="py-4 px-5 rounded-2xl bg-white/10 text-white font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white/20 transition-all"
                            >
                                <Download size={16} /> Descargar QR
                            </button>
                        </div>

                        <a
                            href={miQrUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-4 px-5 rounded-2xl bg-green-500/15 border border-green-500/30 text-green-400 font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-green-500/25 transition-all"
                        >
                            <ExternalLink size={16} /> Abrir mi Mi QR
                        </a>

                        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-3 text-xs text-white/60 leading-relaxed">
                            <p className="flex items-center gap-2 text-white font-black uppercase tracking-widest text-[10px]">
                                <Store size={14} className="text-primary" /> ¿Cómo funciona?
                            </p>
                            <p>1. El cliente escanea tu QR en tu negocio.</p>
                            <p>2. Completa sus datos y paga con transferencia, PayPhone o PayPal.</p>
                            <p>3. La venta queda registrada automáticamente con tu código.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

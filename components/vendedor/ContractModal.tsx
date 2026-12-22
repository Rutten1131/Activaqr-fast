'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, CheckCircle2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { resolveSellerModality } from '@/lib/plans';
import { buildAgreementDocument, type AgreementAccent, type AgreementLine } from '@/lib/agreements';

interface ContractModalProps {
    seller: any;
    onAccept: (meta?: { timestamp?: string; version?: string; modalidad?: string; email_sent?: boolean; email_error?: string | null }) => void;
    onDecline?: () => void;
}

const ACCENT_STYLES: Record<AgreementAccent, { bar: string; text: string; badge: string }> = {
    blue: {
        bar: 'bg-blue-500',
        text: 'text-blue-400',
        badge: 'bg-blue-500/20',
    },
    green: {
        bar: 'bg-green-500',
        text: 'text-green-400',
        badge: 'bg-green-500/20',
    },
    primary: {
        bar: 'bg-primary/60',
        text: 'text-primary',
        badge: 'bg-primary/20',
    },
};

export default function ContractModal({ seller, onAccept, onDecline }: ContractModalProps) {
    const [checkedAccepted, setCheckedAccepted] = useState(false);
    const [isAccepting, setIsAccepting] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const effectiveModality = resolveSellerModality(seller);
    const doc = buildAgreementDocument({
        modalidad: effectiveModality,
        nombre: seller?.nombre || '',
        negocioNombre: seller?.negocio_nombre,
    });

    const handleAccept = async () => {
        setErrorMsg(null);
        if (!checkedAccepted) {
            setErrorMsg('Debes marcar la casilla de aceptación para continuar.');
            return;
        }
        setIsAccepting(true);
        try {
            const token = typeof window !== 'undefined' ? localStorage.getItem('vcard_seller_token') : null;
            const res = await fetch('/api/seller/accept-terms', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({ action: 'accept' }),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                onAccept({
                    timestamp: data.timestamp,
                    version: data.version,
                    modalidad: data.modalidad,
                    email_sent: data.email_sent,
                    email_error: data.email_error,
                });
            } else {
                setErrorMsg(data.error || 'No se pudo registrar la aceptación.');
                setIsAccepting(false);
            }
        } catch {
            setErrorMsg('Error de conexión al firmar el acuerdo.');
            setIsAccepting(false);
        }
    };

    const renderTextWithPrivacyLink = (text: string) => {
        const marker = 'aviso de privacidad';
        const markerIndex = text.indexOf(marker);
        if (markerIndex === -1) return text;
        return (
            <>
                {text.slice(0, markerIndex)}
                <Link href="/privacidad" target="_blank" className="text-primary underline font-bold">
                    {marker}
                </Link>
                {text.slice(markerIndex + marker.length)}
            </>
        );
    };

    const renderParagraph = (line: AgreementLine, bold = false) => (
        <p key={line.text} className={bold ? 'font-bold text-white text-base' : ''}>
            {line.label && <strong className="text-white">{line.label} </strong>}
            {renderTextWithPrivacyLink(line.text)}
        </p>
    );

    return (
        <div className="fixed inset-0 z-[100] bg-[#050B1C]/90 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 50, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="bg-[#0A1229] border border-primary/30 rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden shadow-[0_0_50px_rgba(255,107,0,0.15)]"
            >
                {/* Header */}
                <div className="bg-gradient-to-r from-primary/20 to-transparent p-6 sm:p-8 border-b border-primary/20 flex gap-4 items-start">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-1">
                        <ShieldAlert className="text-primary w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-black uppercase italic tracking-tighter text-white">
                            {doc.title}
                        </h2>
                        <p className="text-primary font-bold text-xs uppercase tracking-widest mt-1">
                            {doc.subtitle}
                        </p>
                    </div>
                </div>

                {/* Content (Scrollable) */}
                <div className="p-6 sm:p-8 overflow-y-auto custom-scrollbar text-white/85 space-y-5 text-sm leading-relaxed">
                    {doc.sections.map((section) => {
                        const hasCard = Boolean(section.heading || section.badge);
                        if (!hasCard) {
                            return (
                                <div key={section.id} className="space-y-3">
                                    {section.paragraphs.map((line, index) =>
                                        renderParagraph(
                                            line,
                                            index === 0 && (section.id === 'intro' || section.id === 'comercio-asociado')
                                        )
                                    )}
                                    {section.bullets && section.bullets.length > 0 && (
                                        <ul className="list-disc pl-5 space-y-2 text-white/70">
                                            {section.bullets.map((bullet) => (
                                                <li key={bullet.text}>
                                                    {bullet.label && <strong className="text-white">{bullet.label} </strong>}
                                                    {bullet.text}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            );
                        }

                        const accent = ACCENT_STYLES[section.accent || 'primary'];
                        return (
                            <div
                                key={section.id}
                                className="bg-white/5 border border-white/10 p-5 rounded-2xl relative overflow-hidden space-y-3"
                            >
                                <div className={`absolute top-0 left-0 w-1 h-full ${accent.bar}`}></div>
                                <h3 className={`${accent.text} font-bold uppercase tracking-widest text-xs flex items-center gap-2`}>
                                    {section.badge && (
                                        <span className={`${accent.badge} px-2 py-1 rounded`}>{section.badge}</span>
                                    )}
                                    {section.heading}
                                </h3>
                                {section.paragraphs.map((line) => renderParagraph(line))}
                                {section.bullets && section.bullets.length > 0 && (
                                    <ul className="list-disc pl-5 space-y-2 text-white/70">
                                        {section.bullets.map((bullet) => (
                                            <li key={bullet.text}>
                                                {bullet.label && <strong className="text-white">{bullet.label} </strong>}
                                                {bullet.text}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        );
                    })}

                    <label className="flex items-start gap-3 p-4 rounded-2xl bg-white/5 border border-white/10 cursor-pointer hover:border-primary/40 transition-all">
                        <input
                            type="checkbox"
                            checked={checkedAccepted}
                            onChange={(e) => setCheckedAccepted(e.target.checked)}
                            className="mt-1 h-4 w-4 accent-[#FF6B00] rounded cursor-pointer"
                        />
                        <span className="text-sm font-bold text-white">
                            {doc.checkboxLabel}
                        </span>
                    </label>
                </div>

                {/* Footer Action */}
                <div className="p-6 sm:p-8 bg-[#050B1C] border-t border-white/10 flex flex-col items-center justify-center shrink-0">
                    {errorMsg && (
                        <div className="w-full mb-4 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold px-4 py-3 rounded-xl text-center">
                            {errorMsg}
                        </div>
                    )}

                    <div className="w-full flex flex-col sm:flex-row gap-3">
                        {onDecline && (
                            <button
                                type="button"
                                onClick={onDecline}
                                className="sm:w-auto px-6 py-4 rounded-xl font-bold text-xs uppercase tracking-widest bg-white/5 text-white/70 hover:bg-white/10 hover:text-white transition-all flex items-center justify-center gap-2"
                            >
                                <ArrowLeft size={16} /> Volver sin aceptar
                            </button>
                        )}
                        <button
                            disabled={!checkedAccepted || isAccepting}
                            onClick={handleAccept}
                            className={`flex-1 py-4 rounded-xl font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${checkedAccepted && !isAccepting
                                ? 'bg-primary text-[#050B1C] shadow-[0_0_20px_rgba(255,107,0,0.4)] hover:scale-[1.01] active:scale-95 cursor-pointer'
                                : 'bg-white/5 text-white/20 cursor-not-allowed'
                                }`}
                        >
                            {isAccepting ? 'Registrando aceptación...' : (
                                <>
                                    <CheckCircle2 size={20} />
                                    {doc.acceptButtonLabel}
                                </>
                            )}
                        </button>
                    </div>

                    <p className="text-[10px] text-white/40 uppercase tracking-widest mt-4 text-center max-w-md">
                        Se registrará tu cuenta autenticada, modalidad ({effectiveModality}), versión ({doc.version}) y fecha exacta de aceptación.
                        <span className="block mt-1 text-primary/70 font-bold">Te enviaremos una copia de este acuerdo a tu correo electrónico.</span>
                    </p>
                </div>
            </motion.div>
        </div>
    );
}

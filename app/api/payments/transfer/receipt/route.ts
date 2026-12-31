import { NextRequest, NextResponse } from 'next/server';
import { getPaymentByToken, updatePaymentOrder, getTransferBankDetails, PaymentOrderRow } from '@/lib/payment-orders';
import { isRateLimited, getClientIP } from '@/lib/rate-limit';
import { analyzeTransferReceiptWithGemini, validateTransferOcr, TransferOcrResult } from '@/lib/transfer-ocr';
import pool from '@/lib/db';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

function parseRawPayload(raw: string | null): Record<string, any> {
    try {
        const parsed = JSON.parse(raw || '{}');
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
        return {};
    }
}

async function hasDuplicateTransferReference(reference: string, orderId: string): Promise<boolean> {
    const safeRef = reference.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');
    const pattern = `%"ocr_referencia":"${safeRef}"%`;
    const [rows]: any = await pool.execute(
        "SELECT order_id FROM registraya_payment_orders WHERE provider = 'transfer' AND status = 'verified' AND order_id <> ? AND raw_payload LIKE ? LIMIT 1",
        [orderId, pattern]
    );
    return Array.isArray(rows) && rows.length > 0;
}

async function processOcrAndMaybeVerify(row: PaymentOrderRow, receiptUrl: string) {
    const bank = getTransferBankDetails();
    const basePayload = parseRawPayload(row.raw_payload);

    let ocr: TransferOcrResult | null = null;
    let ocrError: string | null = null;
    let validation = {
        ok: false,
        reasons: [] as string[],
        accountMatch: 'missing' as 'exact' | 'partial' | 'missing' | 'mismatch',
        holderMatch: false,
        destBankMatches: null as boolean | null,
    };

    try {
        ocr = await analyzeTransferReceiptWithGemini(receiptUrl);
        validation = validateTransferOcr(ocr, row, bank);
        if (validation.ok && ocr.referencia) {
            const dup = await hasDuplicateTransferReference(String(ocr.referencia).trim(), row.order_id);
            if (dup) {
                validation = {
                    ...validation,
                    ok: false,
                    reasons: [...validation.reasons, 'La referencia del comprobante ya fue usada en otro pago.'],
                };
            }
        }
    } catch (err: any) {
        ocrError = err?.message || 'No se pudo analizar el comprobante con OCR.';
        validation = {
            ...validation,
            ok: false,
            reasons: [ocrError || 'No se pudo analizar el comprobante con OCR.'],
        };
    }

    const nowIso = new Date().toISOString();
    const rawPayload = JSON.stringify({
        ...basePayload,
        ocr: ocr || null,
        ocr_validation: validation,
        ocr_error: ocrError,
        ocr_referencia: ocr?.referencia ? String(ocr.referencia).trim() : null,
        auto_verified: validation.ok,
        auto_verified_at: validation.ok ? nowIso : null,
        ocr_checked_at: nowIso,
    });

    if (validation.ok) {
        await updatePaymentOrder(row.id, {
            status: 'verified',
            verified_at: new Date(),
            receipt_url: receiptUrl,
            raw_payload: rawPayload,
        });
        return { autoVerified: true, status: 'verified' as const, validation };
    }

    await updatePaymentOrder(row.id, {
        receipt_url: receiptUrl,
        raw_payload: rawPayload,
    });
    return { autoVerified: false, status: 'pending' as const, validation };
}

/**
 * POST /api/payments/transfer/receipt
 * Público (token aleatorio de la página /pagar/transferencia/<token>)
 * Body: { token, receipt_url }
 *
 * Adjunta el comprobante subido por el cliente a la intención de transferencia,
 * ejecuta OCR (Gemini) para validar banco/monto/cuenta/fecha/referencia y, si todo
 * coincide con el pedido, marca el pago como 'verified' automáticamente.
 * Si el OCR no puede validarlo, queda 'pending' para revisión manual en /admin.
 */
export async function POST(req: NextRequest) {
    try {
        const ip = getClientIP(req);
        if (isRateLimited(`transfer-receipt:${ip}`, 30, 60000)) {
            return NextResponse.json({ success: false, error: 'Demasiadas solicitudes. Intenta en un momento.' }, { status: 429 });
        }

        const body = await req.json().catch(() => ({}));
        const token = String(body?.token || '').trim();
        const receiptUrl = String(body?.receipt_url ?? body?.comprobante_url ?? '').trim();

        if (!token) {
            return NextResponse.json({ success: false, error: 'Token requerido' }, { status: 400 });
        }
        if (!receiptUrl || !/^https?:\/\//i.test(receiptUrl) || receiptUrl.length > 1500) {
            return NextResponse.json({ success: false, error: 'El comprobante debe ser una URL válida.' }, { status: 400 });
        }

        const row = await getPaymentByToken(token);
        if (!row || row.provider !== 'transfer') {
            return NextResponse.json({ success: false, error: 'Pago por transferencia no encontrado' }, { status: 404 });
        }
        if (row.status === 'failed' || row.status === 'cancelled') {
            return NextResponse.json(
                { success: false, error: 'Esta transferencia ya no está activa. Vuelve al chat para generar un nuevo pago.' },
                { status: 409 }
            );
        }

        if (row.status === 'verified') {
            await updatePaymentOrder(row.id, { receipt_url: receiptUrl });
            return NextResponse.json({
                success: true,
                order_id: row.order_id,
                status: 'verified',
                receipt_url: receiptUrl,
                auto_verified: false,
                already_verified: true,
            });
        }

        // Guardar primero el comprobante para no perderlo si el OCR tarda o falla.
        await updatePaymentOrder(row.id, { receipt_url: receiptUrl });

        const result = await processOcrAndMaybeVerify(row, receiptUrl);

        return NextResponse.json({
            success: true,
            order_id: row.order_id,
            status: result.status,
            receipt_url: receiptUrl,
            auto_verified: result.autoVerified,
            ocr_validation: {
                ok: result.validation.ok,
                reasons: result.validation.reasons,
            },
        });
    } catch (err: any) {
        console.error('[payments/transfer/receipt] Error:', err);
        return NextResponse.json({ success: false, error: err?.message || 'Error guardando el comprobante' }, { status: 500 });
    }
}

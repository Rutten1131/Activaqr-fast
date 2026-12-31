import { PaymentOrderRow, getTransferBankDetails } from '@/lib/payment-orders';

export interface TransferOcrResult {
    es_comprobante_transferencia: boolean | null;
    banco_emisor: string | null;
    banco_destino: string | null;
    monto: number | null;
    moneda: string | null;
    cuenta_destino: string | null;
    cuenta_origen: string | null;
    titular_destino: string | null;
    fecha: string | null;
    referencia: string | null;
    estado: string | null;
    confianza: number | null;
    texto_relevante?: string | null;
}

export interface TransferOcrValidation {
    ok: boolean;
    reasons: string[];
    accountMatch: 'exact' | 'partial' | 'missing' | 'mismatch';
    holderMatch: boolean;
    destBankMatches: boolean | null;
}

function normalizeText(value: string | null | undefined): string {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function normalizeDigits(value: string | null | undefined): string {
    return String(value || '').replace(/\D/g, '');
}

function parseAmount(value: any): number | null {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value === 'string') {
        const cleaned = value.replace(/[^0-9,.-]/g, '').replace(/,/g, '.');
        const n = Number(cleaned);
        return Number.isFinite(n) ? n : null;
    }
    return null;
}

function parseDate(value: string | null | undefined): Date | null {
    if (!value) return null;
    const s = String(value).trim();
    let m = /^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/.exec(s);
    if (m) {
        const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] || 0), Number(m[5] || 0));
        return Number.isNaN(d.getTime()) ? null : d;
    }
    m = /^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})(?:[ T](\d{1,2}):(\d{2}))?/.exec(s);
    if (m) {
        const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] || 0), Number(m[5] || 0));
        return Number.isNaN(d.getTime()) ? null : d;
    }
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? null : d;
}

const OCR_PROMPT = `Eres un verificador OCR experto en comprobantes de transferencia bancaria de Ecuador (Banco de Loja, Banco Pichincha, Produbanco, Banco Guayaquil, Banco del Pacífico, etc.).

Analiza la imagen o PDF y devuelve SOLO un JSON válido (sin markdown, sin texto extra) con esta forma exacta:
{
  "es_comprobante_transferencia": true,
  "banco_emisor": "nombre del banco desde cuya app se generó el comprobante o null",
  "banco_destino": "nombre del banco de la cuenta que recibe o null",
  "monto": 40.25,
  "moneda": "USD",
  "cuenta_destino": "número de cuenta que RECIBE el dinero (completo o como aparezca) o null",
  "cuenta_origen": "número de cuenta de quien envía, si aparece, o null",
  "titular_destino": "nombre del titular de la cuenta destino si aparece o null",
  "fecha": "YYYY-MM-DD HH:mm o null",
  "referencia": "número de comprobante / referencia / número de operación o null",
  "estado": "estado que muestra el comprobante (Completada, Exitosa, Aprobada, etc.) o null",
  "confianza": 0.95,
  "texto_relevante": "texto corto con los datos clave visibles"
}

Reglas:
- "monto" debe ser número sin símbolos (ejemplo 40.25).
- "cuenta_destino" es la cuenta que RECIBE, no la de quien envía.
- "fecha" debe ir en formato YYYY-MM-DD HH:mm (24 horas) o null si no se ve.
- No inventes datos que no aparezcan en la imagen.
- Si la imagen no es un comprobante de transferencia, pon "es_comprobante_transferencia": false y los demás campos null.`;

function stripJsonFences(text: string): string {
    let clean = text.trim();
    clean = clean.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    if (!clean.startsWith('{')) {
        const start = clean.indexOf('{');
        const end = clean.lastIndexOf('}');
        if (start >= 0 && end > start) clean = clean.slice(start, end + 1);
    }
    return clean;
}

export async function fetchReceiptInlineData(receiptUrl: string): Promise<{ mimeType: string; data: string }> {
    const res = await fetch(receiptUrl, { cache: 'no-store' });
    if (!res.ok) throw new Error(`No se pudo descargar el comprobante (${res.status})`);
    const contentTypeRaw = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    let mimeType = contentTypeRaw;
    if (!mimeType || mimeType === 'application/octet-stream') {
        const lower = receiptUrl.toLowerCase();
        mimeType = lower.endsWith('.pdf')
            ? 'application/pdf'
            : lower.endsWith('.png')
                ? 'image/png'
                : lower.endsWith('.webp')
                    ? 'image/webp'
                    : 'image/jpeg';
    }
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length > 18 * 1024 * 1024) {
        throw new Error('El comprobante es demasiado grande para analizarlo automáticamente.');
    }
    return { mimeType, data: buffer.toString('base64') };
}

export async function analyzeTransferReceiptWithGemini(receiptUrl: string): Promise<TransferOcrResult> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error('GEMINI_API_KEY no está configurada en el servidor.');

    const inline = await fetchReceiptInlineData(receiptUrl);
    const configuredModel = process.env.GEMINI_OCR_MODEL;
    const models = configuredModel
        ? [configuredModel]
        : ['gemini-2.5-flash', 'gemini-3.1-flash-lite-preview', 'gemini-3.8-flash'];
    const maxAttempts = 2;

    let lastError = 'No se pudo analizar el comprobante con Gemini.';
    let raw: any = null;

    for (let attempt = 0; attempt < maxAttempts && !raw; attempt++) {
        for (const model of models) {
            try {
                const res = await fetch(
                    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
                    {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            contents: [
                                {
                                    parts: [
                                        { text: OCR_PROMPT },
                                        { inline_data: { mime_type: inline.mimeType, data: inline.data } },
                                    ],
                                },
                            ],
                            generationConfig: {
                                temperature: 0,
                                responseMimeType: 'application/json',
                            },
                        }),
                        cache: 'no-store',
                        signal: AbortSignal.timeout(15000),
                    }
                );

                const data: any = await res.json().catch(() => ({}));
                if (!res.ok) {
                    lastError = data?.error?.message || `Gemini respondió ${res.status}`;
                    // Credenciales o petición inválida: no tiene sentido reintentar.
                    if ([400, 401, 403].includes(res.status)) {
                        throw new Error(`OCR falló: ${lastError}`);
                    }
                    continue;
                }

                const text = (data?.candidates?.[0]?.content?.parts || [])
                    .map((p: any) => p?.text || '')
                    .filter(Boolean)
                    .join('\n')
                    .trim();
                if (!text) {
                    lastError = 'El OCR no devolvió texto.';
                    continue;
                }

                raw = JSON.parse(stripJsonFences(text));
                break;
            } catch (err: any) {
                if (String(err?.message || '').startsWith('OCR falló:')) throw err;
                lastError = err?.message || 'Error llamando a Gemini.';
            }
        }
        if (!raw && attempt < maxAttempts - 1) {
            await new Promise((resolve) => setTimeout(resolve, 700));
        }
    }

    if (!raw) {
        throw new Error(`OCR falló: ${lastError}`);
    }

    return {
        es_comprobante_transferencia: raw?.es_comprobante_transferencia === true,
        banco_emisor: raw?.banco_emisor ? String(raw.banco_emisor) : null,
        banco_destino: raw?.banco_destino ? String(raw.banco_destino) : null,
        monto: parseAmount(raw?.monto),
        moneda: raw?.moneda ? String(raw.moneda) : null,
        cuenta_destino: raw?.cuenta_destino ? String(raw.cuenta_destino) : null,
        cuenta_origen: raw?.cuenta_origen ? String(raw.cuenta_origen) : null,
        titular_destino: raw?.titular_destino ? String(raw.titular_destino) : null,
        fecha: raw?.fecha ? String(raw.fecha) : null,
        referencia: raw?.referencia ? String(raw.referencia) : null,
        estado: raw?.estado ? String(raw.estado) : null,
        confianza: typeof raw?.confianza === 'number' ? raw.confianza : null,
        texto_relevante: raw?.texto_relevante ? String(raw.texto_relevante).slice(0, 400) : null,
    };
}

export function validateTransferOcr(
    ocr: TransferOcrResult,
    row: PaymentOrderRow,
    bank = getTransferBankDetails()
): TransferOcrValidation {
    const reasons: string[] = [];

    if (ocr.es_comprobante_transferencia !== true) {
        reasons.push('La imagen no parece un comprobante de transferencia.');
    }

    const expectedCents = Number(row.amount_cents);
    const detectedCents = ocr.monto !== null ? Math.round(ocr.monto * 100) : null;
    if (detectedCents === null || detectedCents !== expectedCents) {
        reasons.push(
            `El monto detectado (${ocr.monto !== null ? `USD ${Number(ocr.monto).toFixed(2)}` : 'no detectado'}) no coincide con el total del pedido (USD ${(expectedCents / 100).toFixed(2)}).`
        );
    }

    if (ocr.moneda && !/(usd|us\$|dolar|dólar|\$)/i.test(ocr.moneda)) {
        reasons.push(`La moneda detectada (${ocr.moneda}) no es USD.`);
    }

    const expectedAccount = normalizeDigits(bank.cuenta);
    const ocrAccount = normalizeDigits(ocr.cuenta_destino);
    let accountMatch: TransferOcrValidation['accountMatch'] = 'missing';
    if (ocrAccount) {
        if (
            ocrAccount === expectedAccount ||
            (ocrAccount.length >= 8 && (expectedAccount.endsWith(ocrAccount.slice(-8)) || ocrAccount.endsWith(expectedAccount.slice(-8))))
        ) {
            accountMatch = 'exact';
        } else if (ocrAccount.length >= 4 && expectedAccount.endsWith(ocrAccount.slice(-4))) {
            accountMatch = 'partial';
        } else {
            accountMatch = 'mismatch';
        }
    }
    if (accountMatch === 'mismatch') {
        reasons.push(`La cuenta destino detectada (${ocr.cuenta_destino}) no coincide con la cuenta oficial (${bank.cuenta}).`);
    }

    const expectedBankNorm = normalizeText(bank.banco);
    const destBankNorm = normalizeText(ocr.banco_destino);
    let destBankMatches: boolean | null = null;
    if (destBankNorm) {
        const expectedTokens = expectedBankNorm.split(' ').filter((w) => w.length >= 4);
        destBankMatches = expectedTokens.some((w) => destBankNorm.includes(w)) || destBankNorm.includes(expectedBankNorm);
        if (!destBankMatches) {
            reasons.push(`El banco destino detectado (${ocr.banco_destino}) no coincide con ${bank.banco}.`);
        }
    }

    const holderWords = normalizeText(bank.titular).split(' ').filter((w) => w.length >= 4);
    const ocrText = normalizeText(`${ocr.titular_destino || ''} ${ocr.texto_relevante || ''}`);
    const holderMatch =
        holderWords.length > 0 && holderWords.filter((w) => ocrText.includes(w)).length >= Math.min(2, holderWords.length);

    const statusNorm = normalizeText(ocr.estado || '');
    if (statusNorm && /(rechaz|fallid|error|anulad|cancelad|pendient|reversad)/.test(statusNorm)) {
        reasons.push(`El comprobante muestra un estado no exitoso: ${ocr.estado}.`);
    }

    const date = parseDate(ocr.fecha);
    if (!date) {
        reasons.push('No se pudo detectar la fecha del comprobante.');
    } else {
        const hoursDiff = (Date.now() - date.getTime()) / (1000 * 60 * 60);
        if (hoursDiff > 24 * 15) reasons.push('La fecha del comprobante es mayor a 15 días.');
        if (hoursDiff < -24) reasons.push('La fecha del comprobante es futura.');
    }

    if (!ocr.referencia || !String(ocr.referencia).trim()) {
        reasons.push('No se pudo detectar el número de referencia del comprobante.');
    }

    const identityOk = accountMatch === 'exact' || accountMatch === 'partial' || holderMatch || destBankMatches === true;
    if (!identityOk) {
        reasons.push('No se pudo confirmar que la cuenta destino sea la de ActivaQR.');
    }

    if (typeof ocr.confianza === 'number' && ocr.confianza < 0.55) {
        reasons.push('La confianza del OCR es baja.');
    }

    return {
        ok: reasons.length === 0,
        reasons,
        accountMatch,
        holderMatch,
        destBankMatches,
    };
}

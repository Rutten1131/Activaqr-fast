import { NextRequest } from 'next/server';
import { validateBibliotecarioKey } from '@/lib/bibliotecario';
import { readCardEmailChoices, saveCardEmailChoice } from '@/lib/bibliotecario-contacto';
import {
    auditFromRequest,
    bibErrorMeta,
    bibErrorResponse,
    bibJson,
    extractScopeStrings,
    newTraceId,
} from '@/lib/bibliotecario-http';

export const dynamic = 'force-dynamic';

/**
 * GET /api/bibliotecario/v1/card-email-choices?company_id=...&product_id=...&card_reference=...&contact_id=...
 * Header: x-api-key
 */
export async function GET(req: NextRequest) {
    const traceId = newTraceId();
    const operation = 'card_email_choices.read';
    if (!validateBibliotecarioKey(req)) {
        await auditFromRequest({ traceId, operation, status: 'DENIED', code: 'unauthorized', httpStatus: 401 });
        return bibJson({ status: 'DENIED', code: 'unauthorized', traceId, message: 'No autorizado', httpStatus: 401 });
    }

    const { searchParams } = new URL(req.url);
    const query = Object.fromEntries(searchParams.entries());
    const scope = extractScopeStrings(query);
    try {
        const result = await readCardEmailChoices(query);
        const status = result.choices.length > 0 ? 'OK' : 'EMPTY';
        await auditFromRequest({
            traceId,
            operation,
            companyId: scope.companyId,
            productId: scope.productId,
            status,
            code: status === 'OK' ? 'ok' : 'no_choice',
            httpStatus: 200,
        });
        return bibJson({
            status,
            code: status === 'OK' ? 'ok' : 'no_choice',
            traceId,
            data: result,
        });
    } catch (err: any) {
        const meta = bibErrorMeta(err);
        await auditFromRequest({
            traceId,
            operation,
            companyId: scope.companyId,
            productId: scope.productId,
            status: meta.status,
            code: meta.code,
            httpStatus: meta.httpStatus,
            detail: meta.message,
        });
        return bibErrorResponse(err, traceId);
    }
}

/**
 * POST /api/bibliotecario/v1/card-email-choices
 * Header: x-api-key
 * Body: { company_id, product_id, card_reference, publish: boolean, chosen_at?, email?, contact_id?, decision_key? }
 * Una decisión por (company_id, product_id, card_reference). Idempotente por decision_key.
 */
export async function POST(req: NextRequest) {
    const traceId = newTraceId();
    const operation = 'card_email_choices.save';
    if (!validateBibliotecarioKey(req)) {
        await auditFromRequest({ traceId, operation, status: 'DENIED', code: 'unauthorized', httpStatus: 401 });
        return bibJson({ status: 'DENIED', code: 'unauthorized', traceId, message: 'No autorizado', httpStatus: 401 });
    }

    let scope = { companyId: null as string | null, productId: null as string | null };
    try {
        const body = await req.json().catch(() => null);
        if (!body || typeof body !== 'object') {
            await auditFromRequest({ traceId, operation, status: 'FAIL', code: 'invalid_body', httpStatus: 400 });
            return bibJson({ status: 'FAIL', code: 'invalid_body', traceId, message: 'Body JSON inválido.', httpStatus: 400 });
        }
        scope = extractScopeStrings(body);
        const result = await saveCardEmailChoice(body);
        const code = result.repeated ? 'repeated' : 'saved';
        await auditFromRequest({
            traceId,
            operation,
            companyId: scope.companyId,
            productId: scope.productId,
            status: 'OK',
            code,
            httpStatus: 200,
        });
        return bibJson({
            status: 'OK',
            code,
            traceId,
            data: { action: code, choice: result.choice },
        });
    } catch (err: any) {
        const meta = bibErrorMeta(err);
        await auditFromRequest({
            traceId,
            operation,
            companyId: scope.companyId,
            productId: scope.productId,
            status: meta.status,
            code: meta.code,
            httpStatus: meta.httpStatus,
            detail: meta.message,
        });
        return bibErrorResponse(err, traceId);
    }
}

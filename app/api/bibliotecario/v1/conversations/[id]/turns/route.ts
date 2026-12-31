import { NextRequest } from 'next/server';
import { validateBibliotecarioKey } from '@/lib/bibliotecario';
import { saveTurn } from '@/lib/bibliotecario-contacto';
import {
    auditFromRequest,
    bibErrorMeta,
    bibErrorResponse,
    bibJson,
    extractScopeStrings,
    newTraceId,
} from '@/lib/bibliotecario-http';

export const dynamic = 'force-dynamic';

const OPERATION = 'conversations.save_turn';

/**
 * POST /api/bibliotecario/v1/conversations/[id]/turns
 * Header: x-api-key
 * Body: { company_id, product_id, turn_key?, input_event_id?, trace_id?, state?, turn_at?, metadata? }
 * Idempotente por (conversation_id, turn_key) cuando se envía turn_key.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const traceId = newTraceId();
    if (!validateBibliotecarioKey(req)) {
        await auditFromRequest({ traceId, operation: OPERATION, status: 'DENIED', code: 'unauthorized', httpStatus: 401 });
        return bibJson({ status: 'DENIED', code: 'unauthorized', traceId, message: 'No autorizado', httpStatus: 401 });
    }

    let scope = { companyId: null as string | null, productId: null as string | null };
    try {
        const body = await req.json().catch(() => null);
        if (!body || typeof body !== 'object') {
            await auditFromRequest({ traceId, operation: OPERATION, status: 'FAIL', code: 'invalid_body', httpStatus: 400 });
            return bibJson({ status: 'FAIL', code: 'invalid_body', traceId, message: 'Body JSON inválido.', httpStatus: 400 });
        }
        scope = extractScopeStrings(body);
        const { id } = await params;
        const result = await saveTurn(id, body);
        const code = result.repeated ? 'repeated' : 'created';
        const httpStatus = result.repeated ? 200 : 201;
        await auditFromRequest({
            traceId,
            operation: OPERATION,
            companyId: scope.companyId,
            productId: scope.productId,
            status: 'OK',
            code,
            httpStatus,
        });
        return bibJson({
            status: 'OK',
            code,
            traceId,
            data: { action: code, turn: result.turn },
            httpStatus,
        });
    } catch (err: any) {
        const meta = bibErrorMeta(err);
        await auditFromRequest({
            traceId,
            operation: OPERATION,
            companyId: scope.companyId,
            productId: scope.productId,
            status: meta.status,
            code: meta.code,
            httpStatus: meta.httpStatus,
            detail: meta.message,
        });
        if (meta.code === 'conversation_not_found') {
            return bibJson({ status: 'EMPTY', code: meta.code, traceId, message: meta.message, httpStatus: 200 });
        }
        return bibErrorResponse(err, traceId);
    }
}

import { NextRequest } from 'next/server';
import { validateBibliotecarioKey } from '@/lib/bibliotecario';
import { updateTurnState } from '@/lib/bibliotecario-contacto';
import {
    auditFromRequest,
    bibErrorMeta,
    bibErrorResponse,
    bibJson,
    extractScopeStrings,
    newTraceId,
} from '@/lib/bibliotecario-http';

export const dynamic = 'force-dynamic';

const OPERATION = 'conversations.update_turn_state';

/**
 * PATCH /api/bibliotecario/v1/conversations/[id]/turns/[turnId]
 * Header: x-api-key
 * Body: { company_id, product_id, state }
 */
export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string; turnId: string }> }
) {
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
        const { id, turnId } = await params;
        const result = await updateTurnState(id, turnId, body);
        const code = result.repeated ? 'repeated' : 'updated';
        await auditFromRequest({
            traceId,
            operation: OPERATION,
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
            data: { action: code, turn: result.turn },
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
        if (meta.code === 'conversation_not_found' || meta.code === 'turn_not_found') {
            return bibJson({ status: 'EMPTY', code: meta.code, traceId, message: meta.message, httpStatus: 200 });
        }
        return bibErrorResponse(err, traceId);
    }
}

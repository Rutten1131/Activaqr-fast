import { NextRequest } from 'next/server';
import { validateBibliotecarioKey } from '@/lib/bibliotecario';
import { readConversation } from '@/lib/bibliotecario-contacto';
import {
    auditFromRequest,
    bibErrorMeta,
    bibErrorResponse,
    bibJson,
    extractScopeStrings,
    newTraceId,
} from '@/lib/bibliotecario-http';

export const dynamic = 'force-dynamic';

const OPERATION = 'conversations.read';

/**
 * GET /api/bibliotecario/v1/conversations/[id]?company_id=...&product_id=...&include_turns=true
 * Header: x-api-key
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const traceId = newTraceId();
    if (!validateBibliotecarioKey(req)) {
        await auditFromRequest({ traceId, operation: OPERATION, status: 'DENIED', code: 'unauthorized', httpStatus: 401 });
        return bibJson({ status: 'DENIED', code: 'unauthorized', traceId, message: 'No autorizado', httpStatus: 401 });
    }

    const { searchParams } = new URL(req.url);
    const query = Object.fromEntries(searchParams.entries());
    const scope = extractScopeStrings(query);
    try {
        const { id } = await params;
        const result = await readConversation(id, query);
        if (!result.found) {
            await auditFromRequest({
                traceId,
                operation: OPERATION,
                companyId: scope.companyId,
                productId: scope.productId,
                status: 'EMPTY',
                code: 'conversation_not_found',
                httpStatus: 200,
            });
            return bibJson({
                status: 'EMPTY',
                code: 'conversation_not_found',
                traceId,
                data: null,
                message: 'Conversación no encontrada en este ámbito.',
            });
        }
        await auditFromRequest({
            traceId,
            operation: OPERATION,
            companyId: scope.companyId,
            productId: scope.productId,
            status: 'OK',
            code: 'ok',
            httpStatus: 200,
        });
        return bibJson({
            status: 'OK',
            code: 'ok',
            traceId,
            data: {
                conversation: result.conversation,
                contact: result.contact,
                turns: result.turns,
            },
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
        return bibErrorResponse(err, traceId);
    }
}

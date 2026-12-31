import { NextRequest } from 'next/server';
import { validateBibliotecarioKey } from '@/lib/bibliotecario';
import { openConversation } from '@/lib/bibliotecario-contacto';
import {
    auditFromRequest,
    bibErrorMeta,
    bibErrorResponse,
    bibJson,
    extractScopeStrings,
    newTraceId,
} from '@/lib/bibliotecario-http';

export const dynamic = 'force-dynamic';

const OPERATION = 'conversations.open';

/**
 * POST /api/bibliotecario/v1/conversations
 * Header: x-api-key
 * Body: {
 *   company_id, product_id,
 *   connection_id, provider,
 *   external_conversation_id?,
 *   contact_id? | contact?: { external_ref?, display_name?, metadata?, identity?: { channel, value } },
 *   status?, opened_at?, metadata?
 * }
 * Idempotente por (connection_id, provider, external_conversation_id) cuando se envía external_conversation_id.
 */
export async function POST(req: NextRequest) {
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
        const result = await openConversation(body);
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
            data: {
                action: code,
                conversation: result.conversation,
                contact: result.contact || null,
            },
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
        return bibErrorResponse(err, traceId);
    }
}

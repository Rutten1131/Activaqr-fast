import { NextRequest } from 'next/server';
import { validateBibliotecarioKey } from '@/lib/bibliotecario';
import { listMessages, saveMessage } from '@/lib/bibliotecario-contacto';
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
 * POST /api/bibliotecario/v1/conversations/[id]/messages
 * Header: x-api-key
 * Body: { company_id, product_id, role: "user"|"assistant", raw_text, turn_id?, message_key?, shown?, shown_at?, display_key?, metadata? }
 * Si shown=true registra el mensaje en registraya_cd_message_display.
 * Idempotente por (conversation_id, message_key) cuando se envía message_key.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const traceId = newTraceId();
    const operation = 'conversations.save_message';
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
        const { id } = await params;
        const result = await saveMessage(id, body);
        const code = result.repeated ? 'repeated' : 'created';
        const httpStatus = result.repeated ? 200 : 201;
        await auditFromRequest({
            traceId,
            operation,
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
            data: { action: code, message: result.message },
            httpStatus,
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
        if (meta.code === 'conversation_not_found') {
            return bibJson({ status: 'EMPTY', code: meta.code, traceId, message: meta.message, httpStatus: 200 });
        }
        return bibErrorResponse(err, traceId);
    }
}

/**
 * GET /api/bibliotecario/v1/conversations/[id]/messages?company_id=...&product_id=...&only_displayed=true&page=1&limit=50
 * Header: x-api-key
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const traceId = newTraceId();
    const operation = 'conversations.list_messages';
    if (!validateBibliotecarioKey(req)) {
        await auditFromRequest({ traceId, operation, status: 'DENIED', code: 'unauthorized', httpStatus: 401 });
        return bibJson({ status: 'DENIED', code: 'unauthorized', traceId, message: 'No autorizado', httpStatus: 401 });
    }

    const { searchParams } = new URL(req.url);
    const query = Object.fromEntries(searchParams.entries());
    const scope = extractScopeStrings(query);
    try {
        const { id } = await params;
        const result = await listMessages(id, query);
        const status = result.messages.length > 0 ? 'OK' : 'EMPTY';
        await auditFromRequest({
            traceId,
            operation,
            companyId: scope.companyId,
            productId: scope.productId,
            status,
            code: status === 'OK' ? 'ok' : 'no_messages',
            httpStatus: 200,
        });
        return bibJson({
            status,
            code: status === 'OK' ? 'ok' : 'no_messages',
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
        if (meta.code === 'conversation_not_found') {
            return bibJson({ status: 'EMPTY', code: meta.code, traceId, message: meta.message, httpStatus: 200 });
        }
        return bibErrorResponse(err, traceId);
    }
}

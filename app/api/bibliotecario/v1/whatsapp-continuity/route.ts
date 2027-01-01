import { NextRequest, NextResponse } from 'next/server';
import { validateBibliotecarioKey } from '@/lib/bibliotecario';
import {
    registerWhatsappContinuity,
    resolveWhatsappContinuity,
    isContinuityError,
    isBibError,
} from '@/lib/bibliotecario-continuity';
import { newTraceId, auditFromRequest } from '@/lib/bibliotecario-http';

export const dynamic = 'force-dynamic';

function okResponse(code: string, data: any, traceId: string, httpStatus: number) {
    return NextResponse.json(
        {
            ok: true,
            status: 'OK',
            code,
            version: 'v1',
            trace_id: traceId,
            data,
        },
        { status: httpStatus }
    );
}

function errorResponse(params: {
    traceId: string;
    httpStatus: number;
    code: string;
    error: string;
    data?: any;
    denied?: boolean;
}) {
    return NextResponse.json(
        {
            ok: false,
            status: params.denied ? 'DENIED' : 'FAIL',
            code: params.code,
            version: 'v1',
            trace_id: params.traceId,
            data: params.data ?? null,
            error: params.error,
            message: params.error,
        },
        { status: params.httpStatus }
    );
}

function extractScopeStrings(input: any): { companyId: string | null; productId: string | null } {
    const companyId = typeof input?.company_id === 'string' ? input.company_id.trim() : null;
    const productId = typeof input?.product_id === 'string' ? input.product_id.trim() : null;
    return { companyId: companyId || null, productId: productId || null };
}

/**
 * GET /api/bibliotecario/v1/whatsapp-continuity?company_id=&product_id=&contact_external_ref=
 * Header: x-api-key
 * Resuelve la conversación canónica de continuidad para un contacto/producto. Solo lectura.
 */
export async function GET(req: NextRequest) {
    const traceId = newTraceId();
    const operation = 'whatsapp_continuity.resolve';
    if (!validateBibliotecarioKey(req)) {
        await auditFromRequest({ traceId, operation, status: 'DENIED', code: 'unauthorized', httpStatus: 401 });
        return errorResponse({ traceId, httpStatus: 401, code: 'unauthorized', error: 'No autorizado', denied: true });
    }

    const { searchParams } = new URL(req.url);
    const query = Object.fromEntries(searchParams.entries());
    const scope = extractScopeStrings(query);
    try {
        const result = await resolveWhatsappContinuity(query);
        const code = result.found ? 'found' : 'not_found';
        await auditFromRequest({
            traceId,
            operation,
            companyId: scope.companyId,
            productId: scope.productId,
            status: 'OK',
            code,
            httpStatus: 200,
        });
        return okResponse(code, result.data, traceId, 200);
    } catch (err: any) {
        if (isBibError(err)) {
            const denied = err.status === 401 || err.status === 403 || err.bibStatus === 'DENIED';
            await auditFromRequest({
                traceId,
                operation,
                companyId: scope.companyId,
                productId: scope.productId,
                status: err.bibStatus,
                code: err.code,
                httpStatus: err.status,
                detail: err.message,
            });
            return errorResponse({
                traceId,
                httpStatus: err.status,
                code: err.code,
                error: err.message,
                denied,
            });
        }
        if (isContinuityError(err)) {
            await auditFromRequest({
                traceId,
                operation,
                companyId: scope.companyId,
                productId: scope.productId,
                status: 'FAIL',
                code: err.code,
                httpStatus: err.status,
                detail: err.message,
            });
            return errorResponse({
                traceId,
                httpStatus: err.status,
                code: err.code,
                error: err.message,
                data: err.data,
            });
        }
        console.error('[bibliotecario/v1/whatsapp-continuity GET] Error:', err);
        await auditFromRequest({
            traceId,
            operation,
            companyId: scope.companyId,
            productId: scope.productId,
            status: 'FAIL',
            code: 'internal_error',
            httpStatus: 500,
        });
        return errorResponse({ traceId, httpStatus: 500, code: 'internal_error', error: 'Error interno del Bibliotecario.' });
    }
}

/**
 * POST /api/bibliotecario/v1/whatsapp-continuity
 * Header: x-api-key
 * Body: { company_id, product_id, contact_external_ref, external_conversation_id }
 * Registra la correspondencia de forma idempotente.
 */
export async function POST(req: NextRequest) {
    const traceId = newTraceId();
    const operation = 'whatsapp_continuity.register';
    if (!validateBibliotecarioKey(req)) {
        await auditFromRequest({ traceId, operation, status: 'DENIED', code: 'unauthorized', httpStatus: 401 });
        return errorResponse({ traceId, httpStatus: 401, code: 'unauthorized', error: 'No autorizado', denied: true });
    }

    let scope = { companyId: null as string | null, productId: null as string | null };
    try {
        const body = await req.json().catch(() => null);
        if (!body || typeof body !== 'object' || Array.isArray(body)) {
            await auditFromRequest({ traceId, operation, status: 'FAIL', code: 'invalid_body', httpStatus: 400 });
            return errorResponse({ traceId, httpStatus: 400, code: 'invalid_body', error: 'Body JSON inválido.' });
        }
        scope = extractScopeStrings(body);
        const result = await registerWhatsappContinuity(body);
        const httpStatus = result.outcome === 'created' ? 201 : 200;
        await auditFromRequest({
            traceId,
            operation,
            companyId: scope.companyId,
            productId: scope.productId,
            status: 'OK',
            code: result.outcome,
            httpStatus,
        });
        return okResponse(result.outcome, result.data, traceId, httpStatus);
    } catch (err: any) {
        if (isBibError(err)) {
            const denied = err.status === 401 || err.status === 403 || err.bibStatus === 'DENIED';
            await auditFromRequest({
                traceId,
                operation,
                companyId: scope.companyId,
                productId: scope.productId,
                status: err.bibStatus,
                code: err.code,
                httpStatus: err.status,
                detail: err.message,
            });
            return errorResponse({
                traceId,
                httpStatus: err.status,
                code: err.code,
                error: err.message,
                denied,
            });
        }
        if (isContinuityError(err)) {
            await auditFromRequest({
                traceId,
                operation,
                companyId: scope.companyId,
                productId: scope.productId,
                status: 'FAIL',
                code: err.code,
                httpStatus: err.status,
                detail: err.message,
            });
            return errorResponse({
                traceId,
                httpStatus: err.status,
                code: err.code,
                error: err.message,
                data: err.data,
            });
        }
        console.error('[bibliotecario/v1/whatsapp-continuity POST] Error:', err);
        await auditFromRequest({
            traceId,
            operation,
            companyId: scope.companyId,
            productId: scope.productId,
            status: 'FAIL',
            code: 'internal_error',
            httpStatus: 500,
        });
        return errorResponse({ traceId, httpStatus: 500, code: 'internal_error', error: 'Error interno del Bibliotecario.' });
    }
}

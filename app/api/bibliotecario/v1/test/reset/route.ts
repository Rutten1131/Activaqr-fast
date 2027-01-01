import { NextRequest, NextResponse } from 'next/server';
import { validateBibliotecarioKey } from '@/lib/bibliotecario';
import { BibError } from '@/lib/bibliotecario-contacto';
import { resetTestConversations, TestResetError } from '@/lib/bibliotecario-test-reset';
import { auditFromRequest, newTraceId } from '@/lib/bibliotecario-http';

export const dynamic = 'force-dynamic';

function errorResponse(params: {
    traceId: string;
    httpStatus: number;
    code: string;
    error: string;
    denied?: boolean;
}) {
    return NextResponse.json(
        {
            ok: false,
            status: params.denied ? 'DENIED' : 'FAIL',
            code: params.code,
            version: 'v1',
            trace_id: params.traceId,
            data: null,
            error: params.error,
            message: params.error,
        },
        { status: params.httpStatus }
    );
}

/**
 * POST /api/bibliotecario/v1/test/reset
 * Header: x-api-key (BIBLIOTECARIO_API_KEY)
 * Body: { company_id, product_id, contact_external_ref, dry_run? }
 *
 * Reset EXCLUSIVO de pruebas y SOLO de conversaciones/historial (continuidad,
 * conversaciones, turnos, mensajes y message_display) para un contacto autorizado
 * por TEST_RESET_ALLOWED_CONTACTS + TEST_RESET_ALLOWED_WHATSAPP y con
 * TEST_RESET_ENABLED=1. No toca perfil, identidades, pagos, tarjetas ni solicitudes.
 */
export async function POST(req: NextRequest) {
    const traceId = newTraceId();
    const operation = 'test.reset_conversations';
    if (!validateBibliotecarioKey(req)) {
        await auditFromRequest({ traceId, operation, status: 'DENIED', code: 'unauthorized', httpStatus: 401 });
        return errorResponse({ traceId, httpStatus: 401, code: 'unauthorized', error: 'No autorizado', denied: true });
    }

    let companyId: string | null = null;
    let productId: string | null = null;
    try {
        const body = await req.json().catch(() => null);
        if (!body || typeof body !== 'object' || Array.isArray(body)) {
            await auditFromRequest({ traceId, operation, status: 'FAIL', code: 'invalid_body', httpStatus: 400 });
            return errorResponse({ traceId, httpStatus: 400, code: 'invalid_body', error: 'Body JSON inválido.' });
        }
        companyId = typeof body?.company_id === 'string' ? body.company_id.trim() : null;
        productId = typeof body?.product_id === 'string' ? body.product_id.trim() : null;

        const result = await resetTestConversations(body);
        await auditFromRequest({
            traceId,
            operation,
            companyId: result.company_id,
            productId: result.product_id,
            status: 'OK',
            code: result.dry_run ? 'dry_run' : result.already_clean ? 'already_clean' : 'reset',
            httpStatus: 200,
            detail: JSON.stringify({ removed: result.removed, dry_run: result.dry_run }),
        });
        return NextResponse.json(
            {
                ok: true,
                status: 'OK',
                code: result.dry_run ? 'dry_run' : result.already_clean ? 'already_clean' : 'reset',
                version: 'v1',
                trace_id: traceId,
                data: result,
            },
            { status: 200 }
        );
    } catch (err: any) {
        if (err instanceof TestResetError) {
            const denied = err.code === 'test_reset_not_allowed' || err.status === 403;
            await auditFromRequest({
                traceId,
                operation,
                companyId,
                productId,
                status: denied ? 'DENIED' : 'FAIL',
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
        if (err instanceof BibError) {
            const denied = err.status === 401 || err.status === 403 || err.bibStatus === 'DENIED';
            await auditFromRequest({
                traceId,
                operation,
                companyId,
                productId,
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
        console.error('[bibliotecario/v1/test/reset] Error:', err);
        await auditFromRequest({
            traceId,
            operation,
            companyId,
            productId,
            status: 'FAIL',
            code: 'internal_error',
            httpStatus: 500,
        });
        return errorResponse({ traceId, httpStatus: 500, code: 'internal_error', error: 'Error interno del Bibliotecario.' });
    }
}

import { NextRequest } from 'next/server';
import { validateBibliotecarioKey } from '@/lib/bibliotecario';
import { patchContact } from '@/lib/bibliotecario-contacto';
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
 * PATCH /api/bibliotecario/v1/contacts/{id}
 * Header: x-api-key
 * Body: { company_id, product_id, source_message_id?, ...campos a cambiar }
 *
 * Actualización parcial H1: solo cambia los campos enviados; lo omitido permanece igual;
 * un null explícito limpia el campo. No exige ficha, correction_witness ni evidence_chain.
 * Devuelve el contacto completo actualizado.
 */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const traceId = newTraceId();
    const operation = 'contacts.patch';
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
        const result = await patchContact(id, body);
        const code = result.changed ? 'updated' : 'unchanged';
        await auditFromRequest({
            traceId,
            operation,
            companyId: scope.companyId,
            productId: scope.productId,
            status: 'OK',
            code,
            httpStatus: 200,
            detail: body?.source_message_id ? `source_message_id=${String(body.source_message_id)}` : null,
        });
        return bibJson({
            status: 'OK',
            code,
            traceId,
            data: { action: code, contact: result.contact },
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
        if (meta.code === 'contact_not_found') {
            return bibJson({ status: 'EMPTY', code: meta.code, traceId, message: meta.message, httpStatus: 200 });
        }
        return bibErrorResponse(err, traceId);
    }
}

import { NextRequest } from 'next/server';
import { validateBibliotecarioKey } from '@/lib/bibliotecario';
import { readDossiers, saveDossier } from '@/lib/bibliotecario-contacto';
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
 * GET /api/bibliotecario/v1/dossiers?company_id=...&product_id=...&card_reference=...&contact_id=...
 * Header: x-api-key
 * Lee la ficha vigente desde registraya_cd_v_crm_product_dossier.
 */
export async function GET(req: NextRequest) {
    const traceId = newTraceId();
    const operation = 'dossiers.read';
    if (!validateBibliotecarioKey(req)) {
        await auditFromRequest({ traceId, operation, status: 'DENIED', code: 'unauthorized', httpStatus: 401 });
        return bibJson({ status: 'DENIED', code: 'unauthorized', traceId, message: 'No autorizado', httpStatus: 401 });
    }

    const { searchParams } = new URL(req.url);
    const query = Object.fromEntries(searchParams.entries());
    const scope = extractScopeStrings(query);
    try {
        const result = await readDossiers(query);
        const status = result.dossiers.length > 0 ? 'OK' : 'EMPTY';
        await auditFromRequest({
            traceId,
            operation,
            companyId: scope.companyId,
            productId: scope.productId,
            status,
            code: status === 'OK' ? 'ok' : 'no_dossier',
            httpStatus: 200,
        });
        return bibJson({
            status,
            code: status === 'OK' ? 'ok' : 'no_dossier',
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
 * PUT /api/bibliotecario/v1/dossiers
 * Header: x-api-key
 * Body: {
 *   company_id, product_id, card_reference, contact_id?,
 *   finalidad?, titular?, origen_resolucion?, doubt_id?, evidence_chain,
 *   correction_witness: { reason, actor, evidence_ref?, changed_fields?, previous_values?, new_values?, witnessed_at? }
 * }
 * Sin correction_witness se rechaza. Guarda nueva versión + testigo en una transacción.
 */
export async function PUT(req: NextRequest) {
    const traceId = newTraceId();
    const operation = 'dossiers.save';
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
        const result = await saveDossier(body);
        await auditFromRequest({
            traceId,
            operation,
            companyId: scope.companyId,
            productId: scope.productId,
            status: 'OK',
            code: 'saved',
            httpStatus: 200,
        });
        return bibJson({
            status: 'OK',
            code: 'saved',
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

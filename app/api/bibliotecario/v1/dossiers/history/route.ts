import { NextRequest } from 'next/server';
import { validateBibliotecarioKey } from '@/lib/bibliotecario';
import { readDossierHistory } from '@/lib/bibliotecario-contacto';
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
 * GET /api/bibliotecario/v1/dossiers/history?company_id=...&product_id=...&card_reference=...&page=1&limit=50
 * Header: x-api-key
 * Devuelve todas las versiones de la ficha (vigente + anteriores) con su correction_witness.
 */
export async function GET(req: NextRequest) {
    const traceId = newTraceId();
    const operation = 'dossiers.history';
    if (!validateBibliotecarioKey(req)) {
        await auditFromRequest({ traceId, operation, status: 'DENIED', code: 'unauthorized', httpStatus: 401 });
        return bibJson({ status: 'DENIED', code: 'unauthorized', traceId, message: 'No autorizado', httpStatus: 401 });
    }

    const { searchParams } = new URL(req.url);
    const query = Object.fromEntries(searchParams.entries());
    const scope = extractScopeStrings(query);
    try {
        const result = await readDossierHistory(query);
        const status = result.versions.length > 0 ? 'OK' : 'EMPTY';
        await auditFromRequest({
            traceId,
            operation,
            companyId: scope.companyId,
            productId: scope.productId,
            status,
            code: status === 'OK' ? 'ok' : 'no_history',
            httpStatus: 200,
        });
        return bibJson({
            status,
            code: status === 'OK' ? 'ok' : 'no_history',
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

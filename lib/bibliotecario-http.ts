import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { BibError, logBibliotecarioAccess, type BibStatus } from '@/lib/bibliotecario-contacto';

export function newTraceId(): string {
    return crypto.randomUUID();
}

export interface BibEnvelopeParams {
    status: BibStatus;
    code?: string | null;
    traceId: string;
    data?: any;
    message?: string | null;
    httpStatus?: number;
}

export function bibJson(params: BibEnvelopeParams) {
    const { status, code = null, traceId, data = null, message = null } = params;
    const httpStatus = params.httpStatus ?? (status === 'DENIED' ? 403 : status === 'FAIL' ? 400 : 200);
    return NextResponse.json(
        {
            ok: status === 'OK' || status === 'EMPTY',
            status,
            code,
            version: 'v1',
            trace_id: traceId,
            data,
            message,
        },
        { status: httpStatus }
    );
}

export function bibErrorMeta(err: any): { status: BibStatus; code: string; httpStatus: number; message: string } {
    if (err instanceof BibError) {
        return { status: err.bibStatus, code: err.code, httpStatus: err.status, message: err.message };
    }
    console.error('[bibliotecario/v1] Error inesperado:', err);
    return {
        status: 'FAIL',
        code: 'internal_error',
        httpStatus: 500,
        message: 'Error interno del Bibliotecario.',
    };
}

export function bibErrorResponse(err: any, traceId: string) {
    const meta = bibErrorMeta(err);
    return bibJson({
        status: meta.status,
        code: meta.code,
        traceId,
        message: meta.message,
        httpStatus: meta.httpStatus,
    });
}

export async function auditFromRequest(params: {
    traceId: string;
    operation: string;
    companyId?: string | null;
    productId?: string | null;
    status: BibStatus;
    code?: string | null;
    httpStatus: number;
    detail?: string | null;
}) {
    await logBibliotecarioAccess({
        trace_id: params.traceId,
        operation: params.operation,
        company_id: params.companyId || null,
        product_id: params.productId || null,
        result_status: params.status,
        code: params.code || null,
        http_status: params.httpStatus,
        detail: params.detail || null,
    });
}

export function extractScopeStrings(input: any): { companyId: string | null; productId: string | null } {
    const companyId = typeof input?.company_id === 'string' ? input.company_id.trim() : null;
    const productId = typeof input?.product_id === 'string' ? input.product_id.trim() : null;
    return { companyId: companyId || null, productId: productId || null };
}

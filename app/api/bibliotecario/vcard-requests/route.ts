import { NextRequest, NextResponse } from 'next/server';
import {
    registerVcardRequest,
    listVcardRequests,
    validateBibliotecarioKey,
} from '@/lib/bibliotecario';

export const dynamic = 'force-dynamic';

/**
 * POST /api/bibliotecario/vcard-requests
 * Header: x-api-key (BIBLIOTECARIO_API_KEY o EXTERNAL_API_KEY)
 * Body: { connection_id, provider, message_id, card_reference, sender_ref, requested_at?, metadata? }
 *
 * Operación "registrar solicitud" del Bibliotecario.
 * Idempotente por (connection_id, provider, message_id, card_reference):
 *  - mismo contenido -> 200 action "repeated"
 *  - contenido incompatible -> 409 conflict
 *  - nueva -> 201 action "created"
 */
export async function POST(req: NextRequest) {
    if (!validateBibliotecarioKey(req)) {
        return NextResponse.json({ success: false, error: 'No autorizado' }, { status: 401 });
    }
    try {
        const body = await req.json().catch(() => null);
        if (!body || typeof body !== 'object') {
            return NextResponse.json({ success: false, code: 'invalid_body', error: 'Body JSON inválido.' }, { status: 400 });
        }
        const result = await registerVcardRequest(body);
        return NextResponse.json(
            {
                success: true,
                action: result.repeated ? 'repeated' : 'created',
                request: result.request,
            },
            { status: result.repeated ? 200 : 201 }
        );
    } catch (err: any) {
        console.error('[bibliotecario/vcard-requests POST] Error:', err);
        return NextResponse.json(
            { success: false, code: err?.code || 'internal_error', error: err?.message || 'Error registrando solicitud.' },
            { status: Number(err?.status) || 500 }
        );
    }
}

/**
 * GET /api/bibliotecario/vcard-requests
 * Header: x-api-key
 * Query: connection_id?, provider?, message_id?, card_reference?, sender_ref?, status?, from?, to?, page=1, limit=50, include_attempts=true
 *
 * Operación "consultar historial" del Bibliotecario.
 */
export async function GET(req: NextRequest) {
    if (!validateBibliotecarioKey(req)) {
        return NextResponse.json({ success: false, error: 'No autorizado' }, { status: 401 });
    }
    try {
        const { searchParams } = new URL(req.url);
        const result = await listVcardRequests({
            connection_id: searchParams.get('connection_id') || undefined,
            provider: searchParams.get('provider') || undefined,
            message_id: searchParams.get('message_id') || undefined,
            card_reference: searchParams.get('card_reference') || undefined,
            sender_ref: searchParams.get('sender_ref') || undefined,
            status: searchParams.get('status') || undefined,
            from: searchParams.get('from') || undefined,
            to: searchParams.get('to') || undefined,
            page: parseInt(searchParams.get('page') || '1', 10),
            limit: parseInt(searchParams.get('limit') || '50', 10),
            include_attempts: searchParams.get('include_attempts') !== 'false',
        });
        return NextResponse.json({ success: true, ...result });
    } catch (err: any) {
        console.error('[bibliotecario/vcard-requests GET] Error:', err);
        return NextResponse.json(
            { success: false, code: err?.code || 'internal_error', error: err?.message || 'Error consultando historial.' },
            { status: Number(err?.status) || 500 }
        );
    }
}

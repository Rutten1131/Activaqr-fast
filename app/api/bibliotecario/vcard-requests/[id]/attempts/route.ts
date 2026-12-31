import { NextRequest, NextResponse } from 'next/server';
import { registerVcardRequestAttempt, validateBibliotecarioKey } from '@/lib/bibliotecario';

export const dynamic = 'force-dynamic';

/**
 * POST /api/bibliotecario/vcard-requests/[id]/attempts
 * Header: x-api-key
 * Body: { attempt_id, status: "accepted"|"sent"|"delivered"|"failed"|"rejected"|"pending", occurred_at?, evidence? }
 *
 * Operación "registrar resultado" del Bibliotecario: agrega un intento a la solicitud
 * sin crear otra solicitud. Idempotente por (request_id, attempt_id).
 */
export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    if (!validateBibliotecarioKey(req)) {
        return NextResponse.json({ success: false, error: 'No autorizado' }, { status: 401 });
    }
    try {
        const { id } = await params;
        const body = await req.json().catch(() => null);
        if (!body || typeof body !== 'object') {
            return NextResponse.json({ success: false, code: 'invalid_body', error: 'Body JSON inválido.' }, { status: 400 });
        }
        const result = await registerVcardRequestAttempt(id, body);
        return NextResponse.json(
            {
                success: true,
                action: result.repeated ? 'repeated' : 'created',
                attempt: result.attempt,
                request_status: result.request_status,
            },
            { status: result.repeated ? 200 : 201 }
        );
    } catch (err: any) {
        console.error('[bibliotecario/vcard-request-attempts POST] Error:', err);
        return NextResponse.json(
            { success: false, code: err?.code || 'internal_error', error: err?.message || 'Error registrando resultado.' },
            { status: Number(err?.status) || 500 }
        );
    }
}

import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { sendVcardToClientNow } from '@/lib/vcard-delivery';

export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/registros/resend-email
 * Header: x-admin-key
 * Body: { id?: uuid, slug?: string }
 *
 * Reintenta únicamente el envío del correo de una vCard ya creada, sin duplicar
 * la orden ni la vCard. Si el envío es exitoso marca auto_email_sent=1 y status='entregado'.
 */
export async function POST(req: NextRequest) {
    const auth = requireAdmin(req);
    if (auth) return auth;

    try {
        const body = await req.json().catch(() => ({}));
        const id = body?.id ? String(body.id).trim() : '';
        const slug = body?.slug ? String(body.slug).trim() : '';
        if (!id && !slug) {
            return NextResponse.json({ error: 'Debes enviar "id" o "slug".' }, { status: 400 });
        }

        const [rows]: any = id
            ? await pool.execute('SELECT * FROM registraya_vcard_registros WHERE id = ? LIMIT 1', [id])
            : await pool.execute('SELECT * FROM registraya_vcard_registros WHERE slug = ? LIMIT 1', [slug]);
        const registro = rows[0];
        if (!registro) {
            return NextResponse.json({ error: 'Registro de vCard no encontrado.' }, { status: 404 });
        }
        if (!registro.email) {
            return NextResponse.json({ error: 'El registro no tiene email para enviar.' }, { status: 400 });
        }

        const origin = (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || 'https://activaqr.com').replace(/\/$/, '');
        const delivery = await sendVcardToClientNow({ origin, registro });

        if (!delivery.success) {
            return NextResponse.json(
                {
                    success: false,
                    id: registro.id,
                    slug: registro.slug,
                    email_delivery: { attempted: true, success: false, error: delivery.error || 'Error enviando correo' },
                },
                { status: 502 }
            );
        }

        const [after]: any = await pool.execute(
            'SELECT auto_email_sent, status FROM registraya_vcard_registros WHERE id = ? LIMIT 1',
            [registro.id]
        );
        return NextResponse.json({
            success: true,
            id: registro.id,
            slug: registro.slug,
            order_id: registro.client_transaction_id || registro.payment_reference || null,
            email_delivery: { attempted: true, success: true },
            auto_email_sent: Number(after[0]?.auto_email_sent || 0),
            status: after[0]?.status || registro.status,
        });
    } catch (err: any) {
        console.error('[admin/registros/resend-email] Error:', err);
        return NextResponse.json(
            { success: false, error: err?.message || 'Error reenviando correo.' },
            { status: 500 }
        );
    }
}

import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireSellerAuth } from '@/lib/auth';
import { resolveSellerModality } from '@/lib/plans';
import { buildAgreementDocument } from '@/lib/agreements';

export const dynamic = 'force-dynamic';

/**
 * GET /api/seller/accept-terms
 * Devuelve el historial de aceptaciones de la cuenta autenticada.
 */
export async function GET(req: NextRequest) {
    const sellerAuth = requireSellerAuth(req);
    if (!sellerAuth) {
        return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    try {
        const [rows]: any = await pool.execute(
            `SELECT id, modalidad, version, texto_aceptado, accepted_at, email_sent, email_sent_at, email_error
             FROM registraya_seller_terms_acceptances
             WHERE seller_id = ?
             ORDER BY accepted_at DESC, id DESC`,
            [sellerAuth.id]
        );
        return NextResponse.json({ success: true, acceptances: rows });
    } catch (err: any) {
        console.error('Error fetching terms history:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

/**
 * POST /api/seller/accept-terms
 * Registra la aceptación vinculada a la cuenta autenticada en servidor,
 * conserva aceptaciones anteriores y envía copia por correo (con reintento/recuperación).
 */
export async function POST(req: NextRequest) {
    const sellerAuth = requireSellerAuth(req);
    if (!sellerAuth) {
        return NextResponse.json({ error: 'No autorizado. Inicia sesión nuevamente.' }, { status: 401 });
    }

    try {
        const body = await req.json().catch(() => ({}));
        const action = body?.action || 'accept';

        const [sellerRows]: any = await pool.execute(
            `SELECT id, nombre, email, role, modalidad, negocio_nombre, parent_id
             FROM registraya_vcard_sellers
             WHERE id = ? AND activo = 1`,
            [sellerAuth.id]
        );

        if (sellerRows.length === 0) {
            return NextResponse.json({ error: 'Cuenta no encontrada o inactiva' }, { status: 404 });
        }

        const seller = sellerRows[0];
        const effectiveModality = resolveSellerModality(seller);
        const now = new Date();
        const acceptedAtIso = now.toISOString();

        // Reenvío de copia si falló el correo anteriormente
        if (action === 'resend') {
            const [accRows]: any = await pool.execute(
                `SELECT id, modalidad, version, accepted_at
                 FROM registraya_seller_terms_acceptances
                 WHERE seller_id = ?
                 ORDER BY accepted_at DESC, id DESC
                 LIMIT 1`,
                [seller.id]
            );

            const targetModality = accRows[0]?.modalidad || effectiveModality;
            const doc = buildAgreementDocument({
                modalidad: targetModality,
                nombre: seller.nombre,
                negocioNombre: seller.negocio_nombre,
                acceptedAtIso: accRows[0]?.accepted_at
                    ? new Date(accRows[0].accepted_at).toISOString()
                    : acceptedAtIso,
            });

            let emailSent = false;
            let emailError: string | null = null;
            try {
                const { sendMail } = await import('@/lib/mailer');
                await sendMail({
                    to: seller.email,
                    subject: `Copia de tu ${doc.title} (${doc.version}) - ActivaQR`,
                    html: doc.htmlBody,
                });
                emailSent = true;
            } catch (mailErr: any) {
                emailError = mailErr?.message || 'Error enviando correo';
            }

            if (accRows[0]?.id) {
                await pool.execute(
                    `UPDATE registraya_seller_terms_acceptances
                     SET email_sent = ?, email_sent_at = IF(?, NOW(), email_sent_at), email_error = ?
                     WHERE id = ?`,
                    [emailSent ? 1 : 0, emailSent ? 1 : 0, emailError, accRows[0].id]
                );
            }

            return NextResponse.json({
                success: emailSent,
                email_sent: emailSent,
                email_error: emailError,
                document: { title: doc.title, version: doc.version, plainText: doc.plainText },
            }, { status: emailSent ? 200 : 502 });
        }

        // Flujo normal de aceptación
        const doc = buildAgreementDocument({
            modalidad: effectiveModality,
            nombre: seller.nombre,
            negocioNombre: seller.negocio_nombre,
            acceptedAtIso,
        });

        // 1. Insertar registro inmutable en historial (conserva aceptaciones previas)
        const [insertRes]: any = await pool.execute(
            `INSERT INTO registraya_seller_terms_acceptances
             (seller_id, modalidad, version, texto_aceptado, accepted_at, email_sent)
             VALUES (?, ?, ?, ?, NOW(), 0)`,
            [seller.id, effectiveModality, doc.version, doc.plainText]
        );
        const acceptanceId = insertRes.insertId;

        // 2. Actualizar estado vigente en tabla de vendedores
        await pool.execute(
            `UPDATE registraya_vcard_sellers
             SET terminos_aceptados_en = NOW(),
                 terminos_version = ?,
                 terminos_modalidad = ?
             WHERE id = ?`,
            [doc.version, effectiveModality, seller.id]
        );

        // 3. Enviar copia por correo usando exactamente el mismo texto y versión
        let emailSent = false;
        let emailError: string | null = null;
        try {
            const { sendMail } = await import('@/lib/mailer');
            await sendMail({
                to: seller.email,
                subject: `Copia de tu ${doc.title} (${doc.version}) - ActivaQR`,
                html: doc.htmlBody,
            });
            emailSent = true;
        } catch (mailErr: any) {
            emailError = mailErr?.message || 'Error enviando correo';
            console.error('Error enviando email de contrato:', mailErr);
        }

        await pool.execute(
            `UPDATE registraya_seller_terms_acceptances
             SET email_sent = ?, email_sent_at = IF(?, NOW(), NULL), email_error = ?
             WHERE id = ?`,
            [emailSent ? 1 : 0, emailSent ? 1 : 0, emailError, acceptanceId]
        );

        return NextResponse.json({
            success: true,
            timestamp: acceptedAtIso,
            modalidad: effectiveModality,
            version: doc.version,
            email_sent: emailSent,
            email_error: emailError,
        });
    } catch (err: any) {
        console.error('Error accepting terms:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

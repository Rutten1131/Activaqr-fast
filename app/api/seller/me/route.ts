import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireSellerAuth } from '@/lib/auth';
import { resolveSellerModality } from '@/lib/plans';
import { AGREEMENT_VERSIONS } from '@/lib/agreements';

/**
 * GET /api/seller/me
 * Verifica el token de vendedor (Authorization: Bearer <token>)
 * y retorna sus datos frescos desde la BD, incluyendo modalidad y estado del acuerdo vigente.
 */
export async function GET(request: NextRequest) {
    const sellerAuth = requireSellerAuth(request);
    if (!sellerAuth) {
        return NextResponse.json(
            { error: 'Token inválido o expirado' },
            { status: 401 }
        );
    }

    try {
        const [rows]: any = await pool.execute(
            `SELECT id, nombre, email, role, modalidad, negocio_nombre, comision_porcentaje,
                    parent_id, COALESCE(code, codigo) as codigo, code,
                    terminos_aceptados_en, terminos_version, terminos_modalidad,
                    banco_nombre, banco_beneficiario,
                    banco_numero_cuenta, banco_cedula, banco_correo,
                    datos_bancarios_completados
             FROM registraya_vcard_sellers
             WHERE id = ? AND activo = 1`,
            [sellerAuth.id]
        );

        if (rows.length === 0) {
            return NextResponse.json(
                { error: 'Vendedor no encontrado' },
                { status: 404 }
            );
        }

        const seller = rows[0];
        const effectiveModality = resolveSellerModality(seller);
        const requiredVersion = AGREEMENT_VERSIONS[effectiveModality];

        let acceptances: any[] = [];
        try {
            const [accRows]: any = await pool.execute(
                `SELECT id, modalidad, version, texto_aceptado, accepted_at, email_sent, email_sent_at, email_error
                 FROM registraya_seller_terms_acceptances
                 WHERE seller_id = ?
                 ORDER BY accepted_at DESC, id DESC
                 LIMIT 10`,
                [seller.id]
            );
            acceptances = accRows;
        } catch {
            // Tabla puede no existir aún en entornos sin migrar
        }

        // La aceptación debe corresponder a la modalidad y versión vigente del documento.
        // Así, líderes, vendedores y asesores (equipo) también reciben el acuerdo actualizado.
        const hasCurrentAcceptance =
            acceptances.some(a => a.modalidad === effectiveModality && a.version === requiredVersion) ||
            (!!seller.terminos_aceptados_en &&
                seller.terminos_version === requiredVersion &&
                (!seller.terminos_modalidad || seller.terminos_modalidad === effectiveModality));

        const needsTermsAcceptance = !hasCurrentAcceptance;

        return NextResponse.json({
            success: true,
            seller: {
                ...seller,
                effective_modalidad: effectiveModality,
                required_terms_version: requiredVersion,
                needs_terms_acceptance: needsTermsAcceptance,
                latest_acceptance: acceptances[0] || null,
                acceptances,
            }
        });

    } catch (err: any) {
        console.error('[Seller Me] Error:', err.message);
        return NextResponse.json(
            { error: 'Error del servidor' },
            { status: 500 }
        );
    }
}

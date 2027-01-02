import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { formatPhoneEcuador } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth';
import { resolvePlan, calculateOrderAmounts } from '@/lib/plans';
import { sendVcardToClientNow } from '@/lib/vcard-delivery';
import { checkPaymentVerificationForOrder, linkVerifiedPaymentToVcard } from '@/lib/payment-orders';
import {
    BibError,
    checkCardReferenceAvailable,
    getContactForEmission,
    normalizeCardReference,
    saveContactEmission,
} from '@/lib/bibliotecario-contacto';

export const dynamic = 'force-dynamic';

const EDIT_URL = 'https://www.activaqr.com/#editar';

function buildWhatsappQrUrl(slug: string): string {
    return `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(`https://wa.me/593963425323?text=${encodeURIComponent(`Contacto:${slug}`)}`)}`;
}

function isGenericAllReference(value: any): boolean {
    const s = String(value ?? '').trim().toLowerCase();
    if (!s) return false;
    // Referencias internas de ALL (p. ej. ALL-066824ba-948a-484b-a6de-de58921a93eb):
    // sirven como identificador del contacto, pero no como slug público de la tarjeta.
    return /^(test-)?all-[0-9a-f-]{8,}$/.test(s);
}

function buildSlug(baseName: string, providedSlug?: string | null): string {
    if (providedSlug && providedSlug.trim()) {
        return providedSlug
            .trim()
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9-]/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '');
    }

    const cleanName = baseName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');

    return `${cleanName || 'contacto'}-${Math.random().toString(36).substring(2, 6)}`;
}

async function resolveSellerId(sellerId?: number | string | null, sellerCode?: string | null): Promise<number | null> {
    if (sellerId && !isNaN(Number(sellerId))) {
        const [rows]: any = await pool.execute(
            `SELECT id FROM registraya_vcard_sellers WHERE id = ? AND (activo = 1 OR activo IS NULL) LIMIT 1`,
            [Number(sellerId)]
        );
        if (rows.length > 0) return rows[0].id;
    }

    if (sellerCode && String(sellerCode).trim()) {
        const codeStr = String(sellerCode).trim();
        const cleanCode = codeStr.replace(/[^a-zA-Z0-9]/g, '');
        const withHash = `#${cleanCode}`;
        const [rows]: any = await pool.execute(
            `SELECT id FROM registraya_vcard_sellers
             WHERE (
                 LOWER(code) = LOWER(?) OR LOWER(code) = LOWER(?) OR LOWER(REPLACE(code, "#", "")) = LOWER(?) OR
                 LOWER(codigo) = LOWER(?) OR LOWER(codigo) = LOWER(?) OR LOWER(REPLACE(codigo, "#", "")) = LOWER(?)
             ) AND (activo = 1 OR activo IS NULL)
             LIMIT 1`,
            [codeStr, withHash, cleanCode, codeStr, withHash, cleanCode]
        );
        if (rows.length > 0) return rows[0].id;
    }

    return null;
}

/**
 * POST /api/orders/bot-create
 * Receptor oficial e idempotente para pedidos creados desde el bot de CRM V2 (Alejandra).
 * - Soporta todos los campos de /mi-qr (Contacto Digital) + Business y Catálogo.
 * - No sobrescribe perfiles que comparten correo electrónico.
 * - Idempotente por order_id (client_transaction_id / payment_reference).
 * - Valida importe esperado en centavos contra lib/plans.ts antes de crear.
 */
export async function POST(req: NextRequest) {
    const authError = requireAdmin(req);
    if (authError) return authError;

    try {
        const body = await req.json();

        let {
            order_id,
            contact_id,
            card_reference,
            confirmado,
            payment_verified,
            payment_method,
            expected_amount_cents,
            dry_run,
            send_email,
            plan: rawPlan,
            email,
            whatsapp,
            tipo_perfil,
            nombres,
            apellidos,
            nombre_negocio,
            contacto_nombre,
            contacto_apellido,
            nombre,
            profesion,
            empresa,
            bio,
            direccion,
            productos_servicios,
            etiquetas,
            web,
            google_business,
            instagram,
            linkedin,
            facebook,
            tiktok,
            youtube,
            x,
            foto_url,
            portada_movil,
            portada_desktop,
            catalogo_json,
            menu_digital,
            hero_action,
            hero_button_text,
            hero_external_link,
            hero_section_title,
            hero_slides_json,
            slug: rawSlug,
            template_id,
            seller_id,
            seller_code,
            origen,
            atribucion_referente,
        } = body;

        // 0. H1: si viene contact_id, leer los datos vigentes del contacto (cliente único).
        let contactRow: any = null;
        if (contact_id !== undefined && contact_id !== null && String(contact_id).trim()) {
            contactRow = await getContactForEmission(String(contact_id).trim());
            if (!contactRow) {
                return NextResponse.json(
                    { error: 'Contacto no encontrado para "contact_id".', code: 'contact_not_found' },
                    { status: 404 }
                );
            }
            email = contactRow.email ?? email;
            whatsapp = contactRow.whatsapp ?? whatsapp;
            tipo_perfil = contactRow.tipo_perfil ?? tipo_perfil;
            nombres = contactRow.nombres ?? nombres;
            apellidos = contactRow.apellidos ?? apellidos;
            nombre_negocio = contactRow.nombre_negocio ?? nombre_negocio;
            nombre = contactRow.nombre ?? nombre;
            profesion = contactRow.ocupacion ?? profesion;
            empresa = contactRow.empresa ?? empresa;
            bio = contactRow.bio ?? bio;
            direccion = contactRow.direccion ?? direccion;
            web = contactRow.web ?? web;
            google_business = contactRow.google_business ?? google_business;
            instagram = contactRow.instagram ?? instagram;
            linkedin = contactRow.linkedin ?? linkedin;
            facebook = contactRow.facebook ?? facebook;
            tiktok = contactRow.tiktok ?? tiktok;
            youtube = contactRow.youtube ?? youtube;
            x = contactRow.x ?? x;
            productos_servicios = contactRow.productos_servicios ?? productos_servicios;
            etiquetas = contactRow.etiquetas ?? etiquetas;
            menu_digital = contactRow.menu_digital ?? menu_digital;
            foto_url = contactRow.foto_url ?? foto_url;
        }

        // 0b. H1: card_reference del contacto (reserva y misma referencia como slug)
        let contactCardReference: string | null = null;
        if (contactRow) {
            const bodyCardRaw = card_reference !== undefined && card_reference !== null ? String(card_reference).trim() : '';
            const bodySlugRaw = rawSlug !== undefined && rawSlug !== null ? String(rawSlug).trim() : '';
            const bodyCard = bodyCardRaw ? normalizeCardReference(bodyCardRaw) : '';
            const bodySlugNorm = bodySlugRaw ? normalizeCardReference(bodySlugRaw) : '';
            if (bodyCardRaw && !bodyCard) {
                return NextResponse.json({ error: 'La "card_reference" no es válida.', code: 'invalid_card_reference' }, { status: 400 });
            }
            if (bodySlugRaw && !bodySlugNorm) {
                return NextResponse.json({ error: 'El "slug" no es válido.', code: 'invalid_card_reference' }, { status: 400 });
            }
            if (
                bodyCard && bodySlugNorm && bodyCard !== bodySlugNorm &&
                !isGenericAllReference(bodyCard) && !isGenericAllReference(bodySlugNorm)
            ) {
                return NextResponse.json(
                    { error: 'La "card_reference" y el "slug" no coinciden.', code: 'card_reference_conflict' },
                    { status: 409 }
                );
            }
            const existingRef = contactRow.card_reference ? normalizeCardReference(contactRow.card_reference) : '';
            if (
                bodyCard && existingRef && bodyCard !== existingRef &&
                !isGenericAllReference(bodyCard) && !isGenericAllReference(existingRef)
            ) {
                return NextResponse.json(
                    { error: 'El contacto ya tiene otra "card_reference" reservada.', code: 'card_reference_conflict' },
                    { status: 409 }
                );
            }
            const refCandidates = [bodyCard, bodySlugNorm, existingRef].filter(Boolean);
            // Si ALL envía una referencia genérica ALL-<uuid>, priorizamos una referencia humana si existe.
            contactCardReference =
                refCandidates.find((ref) => !isGenericAllReference(ref)) ||
                refCandidates[0] ||
                null;
            if (contactCardReference) {
                try {
                    await checkCardReferenceAvailable(contactCardReference, contactRow.id);
                } catch (err: any) {
                    if (err instanceof BibError) {
                        return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
                    }
                    throw err;
                }
            }
        }

        // 1. Validaciones estructurales del pedido
        if (!order_id || !String(order_id).trim()) {
            return NextResponse.json({ error: 'El campo "order_id" es requerido para garantizar idempotencia.' }, { status: 400 });
        }

        if (confirmado !== true) {
            return NextResponse.json(
                { error: 'La ficha debe tener "confirmado: true" tras aprobación del comprador antes de enviarla al receptor.' },
                { status: 400 }
            );
        }

        const resolvedPlan = resolvePlan(rawPlan || 'digital');
        if (!resolvedPlan) {
            return NextResponse.json(
                { error: `Plan inválido ("${rawPlan}"). Usa digital, business o catalogo.` },
                { status: 400 }
            );
        }

        if (!email || !String(email).trim()) {
            return NextResponse.json({ error: 'El campo "email" es requerido.' }, { status: 400 });
        }
        if (!whatsapp || !String(whatsapp).trim()) {
            return NextResponse.json({ error: 'El campo "whatsapp" es requerido.' }, { status: 400 });
        }
        if (!tipo_perfil || !['persona', 'negocio'].includes(tipo_perfil)) {
            return NextResponse.json({ error: 'El campo "tipo_perfil" debe ser "persona" o "negocio".' }, { status: 400 });
        }

        const personFullName = `${nombres || ''} ${apellidos || ''}`.trim();
        const contactFullName = `${contacto_nombre || ''} ${contacto_apellido || ''}`.trim();
        const displayName = contactRow?.display_name ? String(contactRow.display_name).trim() : '';
        const nameCandidates = [
            nombre,
            tipo_perfil === 'negocio' ? nombre_negocio : personFullName,
            tipo_perfil === 'negocio' ? contactFullName : '',
            personFullName,
            nombre_negocio,
            contactFullName,
            displayName,
        ]
            .map((value) => String(value ?? '').trim())
            .filter(Boolean);
        const finalNombre =
            nameCandidates.find((candidate) => !isGenericAllReference(candidate)) ||
            nameCandidates[0] ||
            '';

        if (!finalNombre) {
            return NextResponse.json({ error: 'No se pudo determinar el nombre público del perfil.' }, { status: 400 });
        }

        // 2. Validar importes oficiales contra lib/plans.ts
        const amounts = calculateOrderAmounts(resolvedPlan, payment_method || null);
        const serverExpectedCents = Math.round(amounts.totalAmount * 100);

        if (expected_amount_cents !== undefined && expected_amount_cents !== null) {
            const clientCents = Number(expected_amount_cents);
            if (!Number.isFinite(clientCents) || clientCents !== serverExpectedCents) {
                return NextResponse.json(
                    {
                        error: 'Discrepancia entre el importe esperado por el bot y el catálogo oficial.',
                        code: 'amount_mismatch',
                        expected_server_cents: serverExpectedCents,
                        received_cents: clientCents,
                        order_breakdown: amounts,
                    },
                    { status: 409 }
                );
            }
        }

        const cleanOrderId = String(order_id).trim();
        const formattedWhatsapp = formatPhoneEcuador(String(whatsapp));
        const forwardedHost = req.headers.get('x-forwarded-host') || req.headers.get('host');
        const forwardedProto = req.headers.get('x-forwarded-proto') || 'https';
        const baseUrl =
            process.env.SITE_URL ||
            process.env.APP_URL ||
            process.env.NEXT_PUBLIC_SITE_URL ||
            (forwardedHost && !forwardedHost.startsWith('0.0.0.0') && !forwardedHost.startsWith('127.0.0.1')
                ? `${forwardedProto}://${forwardedHost}`
                : 'https://www.activaqr.com');

        // 3. Idempotencia: si este order_id ya fue procesado, devolver el registro existente sin duplicar
        const [existingOrderRows]: any = await pool.execute(
            `SELECT id, slug, edit_code, status, plan, total_amount, currency, payment_reference, client_transaction_id
             FROM registraya_vcard_registros
             WHERE client_transaction_id = ? OR payment_reference = ?
             LIMIT 1`,
            [cleanOrderId, cleanOrderId]
        );

        if (existingOrderRows.length > 0) {
            const existing = existingOrderRows[0];
            const vcfUrl = `${baseUrl}/api/vcard/${existing.slug}`;
            const cardUrl = `${baseUrl}/card/${existing.slug}`;
            const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(vcfUrl)}`;

            return NextResponse.json({
                success: true,
                action: 'existing',
                id: existing.id,
                order_id: cleanOrderId,
                slug: existing.slug,
                edit_code: existing.edit_code || null,
                status: existing.status,
                plan: existing.plan,
                vcf_url: vcfUrl,
                card_url: cardUrl,
                qr_url: qrUrl,
                qr_whatsapp_url: buildWhatsappQrUrl(existing.slug),
                edit_url: EDIT_URL,
            });
        }

        // 3b. Si existe una intención de pago registrada en ActivaQR para este order_id,
        //     exigir que esté verificada (mismo proveedor/método y monto oficial).
        let verifiedPaymentProvider: 'paypal' | 'payphone' | 'transfer' | null = null;
        if (payment_verified === true) {
            const paymentCheck = await checkPaymentVerificationForOrder({
                orderId: cleanOrderId,
                paymentMethod: payment_method || null,
                expectedCents: serverExpectedCents,
            });
            if (!paymentCheck.ok) {
                return NextResponse.json(
                    {
                        error: 'El pago no está verificado en ActivaQR para este order_id, método o importe.',
                        code: 'payment_not_verified',
                        detail: paymentCheck.reason,
                    },
                    { status: 402 }
                );
            }
            if (paymentCheck.required && paymentCheck.provider) {
                verifiedPaymentProvider = paymentCheck.provider;
            }
        }

        // 4. Modo simulación (piloto aislado sin escritura en BD)
        // El slug público se genera con el nombre de la persona/empresa.
        // Solo se usa una referencia/slug explícito si no es una referencia genérica de ALL.
        const rawSlugText = rawSlug !== undefined && rawSlug !== null ? String(rawSlug).trim() : '';
        const rawSlugNorm = rawSlugText ? normalizeCardReference(rawSlugText) : '';
        const explicitSlug = rawSlugNorm && !isGenericAllReference(rawSlugNorm) ? rawSlugNorm : '';
        const humanCardRef = contactCardReference && !isGenericAllReference(contactCardReference) ? contactCardReference : '';
        const finalSlug = buildSlug(finalNombre, explicitSlug || humanCardRef || null);
        const finalStatus = payment_verified === true ? 'pagado' : 'pendiente';
        const resolvedSellerId = await resolveSellerId(seller_id, seller_code);

        if (dry_run === true) {
            const vcfUrl = `${baseUrl}/api/vcard/${finalSlug}`;
            const cardUrl = `${baseUrl}/card/${finalSlug}`;
            return NextResponse.json({
                success: true,
                action: 'dry_run',
                order_id: cleanOrderId,
                slug: finalSlug,
                status: finalStatus,
                seller_id: resolvedSellerId,
                order_breakdown: {
                    planId: resolvedPlan.id,
                    planName: resolvedPlan.name,
                    planVersion: resolvedPlan.planVersion,
                    ...amounts,
                    amountInCents: serverExpectedCents,
                    currency: resolvedPlan.currency,
                },
                preview_urls: {
                    vcf_url: vcfUrl,
                    card_url: cardUrl,
                    qr_whatsapp_url: buildWhatsappQrUrl(finalSlug),
                    edit_url: EDIT_URL,
                },
            });
        }

        // 5. Inserción nueva (sin sobrescribir perfiles previos que compartan el mismo email)
        const recordId = uuidv4();
        const editCode = 'RYA-2026-BOT-' + Math.random().toString(36).substring(2, 8).toUpperCase();

        // 5a. H1: reservar card_reference y enlazar vcard_registro_id en el contacto (solo tras pago verificado).
        // Se conserva la card_reference del contacto (p. ej. ALL-<uuid>) aunque el slug público sea el nombre.
        if (contactRow) {
            try {
                await saveContactEmission(contactRow.id, contactCardReference || finalSlug, recordId);
            } catch (err: any) {
                if (err instanceof BibError) {
                    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
                }
                throw err;
            }
        }
        const paidAtValue = finalStatus === 'pagado' ? new Date() : null;

        const catalogoJsonStr = catalogo_json
            ? (typeof catalogo_json === 'string' ? catalogo_json : JSON.stringify(catalogo_json))
            : null;
        const heroSlidesJsonStr = hero_slides_json
            ? (typeof hero_slides_json === 'string' ? hero_slides_json : JSON.stringify(hero_slides_json))
            : null;

        const traceNote = (origen || atribucion_referente)
            ? JSON.stringify({
                origen: origen || null,
                atribucion_referente: atribucion_referente || null,
                via: 'crm_v2_alejandra',
            })
            : null;

        const insertQuery = `
            INSERT INTO registraya_vcard_registros (
                id, created_at, nombre, email, whatsapp, profesion, empresa, bio, direccion,
                web, google_business, instagram, linkedin, facebook, tiktok, youtube, x, productos_servicios,
                plan, plan_version, base_amount, tax_rate, tax_amount, total_amount, currency,
                payment_method, payment_reference, client_transaction_id,
                foto_url, portada_movil, portada_desktop, catalogo_json, menu_digital,
                hero_action, hero_button_text, hero_external_link, hero_section_title, hero_slides_json,
                status, paid_at, slug, etiquetas, seller_id, edit_code, edit_uses_remaining,
                tipo_perfil, nombres, apellidos, nombre_negocio, contacto_nombre, contacto_apellido,
                template_id, mensaje
            ) VALUES (
                ?, NOW(), ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?, ?,
                ?, ?, ?,
                ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?, 2,
                ?, ?, ?, ?, ?, ?,
                ?, ?
            )
        `;

        await pool.execute(insertQuery, [
            recordId,
            finalNombre,
            String(email).trim(),
            formattedWhatsapp,
            profesion || null,
            empresa || null,
            bio || null,
            direccion || null,
            web || null,
            google_business || null,
            instagram || null,
            linkedin || null,
            facebook || null,
            tiktok || null,
            youtube || null,
            x || null,
            productos_servicios || null,
            resolvedPlan.id,
            resolvedPlan.planVersion,
            amounts.baseAmount,
            amounts.taxRate,
            amounts.taxAmount,
            amounts.totalAmount,
            resolvedPlan.currency,
            payment_method || null,
            cleanOrderId,
            cleanOrderId,
            foto_url || null,
            portada_movil || null,
            portada_desktop || null,
            catalogoJsonStr,
            menu_digital || null,
            hero_action || null,
            hero_button_text || null,
            hero_external_link || null,
            hero_section_title || null,
            heroSlidesJsonStr,
            finalStatus,
            paidAtValue,
            finalSlug,
            etiquetas || null,
            resolvedSellerId,
            editCode,
            tipo_perfil,
            nombres || null,
            apellidos || null,
            nombre_negocio || null,
            contacto_nombre || null,
            contacto_apellido || null,
            template_id || 'classic',
            traceNote,
        ]);

        if (verifiedPaymentProvider) {
            await linkVerifiedPaymentToVcard(cleanOrderId, verifiedPaymentProvider, recordId);
        }

        let emailDelivery: { attempted: boolean; success: boolean; error?: string } = {
            attempted: false,
            success: false,
        };

        if (finalStatus === 'pagado' && send_email === true) {
            emailDelivery.attempted = true;
            const deliveryRes = await sendVcardToClientNow({
                reqUrl: req.url,
                origin: baseUrl,
                registro: {
                    id: recordId,
                    nombre: finalNombre,
                    email: String(email).trim(),
                    slug: finalSlug,
                    plan: resolvedPlan.id,
                    edit_code: editCode,
                    portada_movil: portada_movil || null,
                    portada_desktop: portada_desktop || null,
                    catalogo_json: catalogoJsonStr,
                },
            });
            emailDelivery.success = deliveryRes.success;
            emailDelivery.error = deliveryRes.error;
        }

        const vcfUrl = `${baseUrl}/api/vcard/${finalSlug}`;
        const cardUrl = `${baseUrl}/card/${finalSlug}`;
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(vcfUrl)}`;

        return NextResponse.json(
            {
                success: true,
                action: 'created',
                id: recordId,
                order_id: cleanOrderId,
                slug: finalSlug,
                edit_code: editCode,
                status: finalStatus,
                plan: resolvedPlan.id,
                seller_id: resolvedSellerId,
                order_breakdown: {
                    planId: resolvedPlan.id,
                    planName: resolvedPlan.name,
                    planVersion: resolvedPlan.planVersion,
                    ...amounts,
                    amountInCents: serverExpectedCents,
                    currency: resolvedPlan.currency,
                },
                vcf_url: vcfUrl,
                card_url: cardUrl,
                qr_url: qrUrl,
                qr_whatsapp_url: buildWhatsappQrUrl(finalSlug),
                edit_url: EDIT_URL,
                email_delivery: emailDelivery,
            },
            { status: 201 }
        );
    } catch (err: any) {
        console.error('[orders/bot-create] Error:', err);
        return NextResponse.json({ error: err?.message || 'Error interno creando el pedido' }, { status: 500 });
    }
}

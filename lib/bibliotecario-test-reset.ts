import pool from '@/lib/db';
import { assertScope, type Scope } from '@/lib/bibliotecario-contacto';

export class TestResetError extends Error {
    status: number;
    code: string;
    constructor(status: number, code: string, message: string) {
        super(message);
        this.name = 'TestResetError';
        this.status = status;
        this.code = code;
    }
}

function normalizeString(value: any): string {
    return String(value ?? '').trim();
}

function isFlagEnabled(): boolean {
    const v = (process.env.TEST_RESET_ENABLED || '').trim().toLowerCase();
    return v === '1' || v === 'true' || v === 'yes';
}

function isContactAllowed(scope: Scope, contactExternalRef: string): boolean {
    const raw = (process.env.TEST_RESET_ALLOWED_CONTACTS || '').trim();
    if (!raw) return false;
    const target = `${scope.company_id}:${scope.product_id}:${contactExternalRef}`.toLowerCase();
    return raw
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
        .includes(target);
}

function placeholders(count: number): string {
    return Array.from({ length: count }, () => '?').join(',');
}

const CONTACT_CLEAR_FIELDS = [
    'display_name',
    'metadata',
    'tipo_perfil',
    'nombre',
    'nombres',
    'apellidos',
    'nombre_negocio',
    'empresa',
    'ocupacion',
    'cargo',
    'ciudad',
    'whatsapp',
    'email',
    'direccion',
    'web',
    'bio',
    'productos_servicios',
    'etiquetas',
    'google_business',
    'instagram',
    'facebook',
    'linkedin',
    'tiktok',
    'youtube',
    'x',
    'menu_digital',
    'foto_url',
    'card_reference',
    'vcard_registro_id',
];

const LOCK_TABLES = [
    'registraya_cd_contacts',
    'registraya_cd_contact_identities',
    'registraya_cd_conversations',
    'registraya_cd_conversation_turns',
    'registraya_cd_conversation_messages',
    'registraya_cd_message_display',
    'whatsapp_continuity',
    'registraya_payment_orders',
    'registraya_vcard_requests',
    'registraya_vcard_request_attempts',
    'registraya_vcard_registros',
    'vcard_downloads_log',
    'registraya_cd_product_dossiers',
    'registraya_cd_correction_witnesses',
    'registraya_cd_card_email_choices',
];

export interface TestResetResult {
    reset: true;
    company_id: string;
    product_id: string;
    contact_external_ref: string;
    reset_at: string;
    already_clean: boolean;
    removed: {
        continuity: number;
        conversations: number;
        turns: number;
        messages: number;
        payments: number;
        vcard_requests: number;
        cards: number;
        contact_reset: true;
        dossiers: number;
        card_email_choices: number;
    };
}

export async function resetTestContact(body: any): Promise<TestResetResult> {
    // 1) Flag apagado: error uniforme sin consultar ni revelar si el contacto existe.
    if (!isFlagEnabled()) {
        throw new TestResetError(403, 'test_reset_not_allowed', 'El reset de pruebas no está habilitado.');
    }

    const scope = assertScope(body);
    const contact_external_ref = normalizeString(body?.contact_external_ref);
    if (!contact_external_ref) {
        throw new TestResetError(400, 'missing_contact_external_ref', 'El campo "contact_external_ref" es requerido.');
    }
    if (contact_external_ref.length > 191) {
        throw new TestResetError(400, 'invalid_length', 'El campo "contact_external_ref" excede el largo permitido (191).');
    }

    // 2) Lista permitida ANTES de cualquier lectura/escritura del contacto.
    if (!isContactAllowed(scope, contact_external_ref)) {
        throw new TestResetError(403, 'test_reset_not_allowed', 'El reset de pruebas no está permitido para este contacto.');
    }

    const conn = await pool.getConnection();
    let locked = false;
    try {
        await conn.query('SET autocommit = 0');
        await conn.query('LOCK TABLES ' + LOCK_TABLES.map((t) => `\`${t}\` WRITE`).join(', '));
        locked = true;

        const [contactRows]: any = await conn.execute(
            `SELECT * FROM registraya_cd_contacts
             WHERE company_id = ? AND product_id = ? AND external_ref = ?
             LIMIT 1 FOR UPDATE`,
            [scope.company_id, scope.product_id, contact_external_ref]
        );
        const contact = contactRows[0];
        if (!contact) {
            throw new TestResetError(404, 'contact_not_found', 'Contacto no encontrado.');
        }

        const removed = {
            continuity: 0,
            conversations: 0,
            turns: 0,
            messages: 0,
            payments: 0,
            vcard_requests: 0,
            cards: 0,
            contact_reset: true as const,
            dossiers: 0,
            card_email_choices: 0,
        };

        // 3) Continuidad del contacto/producto (antes de borrar conversaciones:
        //    whatsapp_continuity tiene FK ON DELETE CASCADE a conversations).
        const [contRes]: any = await conn.execute(
            `DELETE FROM whatsapp_continuity WHERE company_id = ? AND product_id = ? AND contact_id = ?`,
            [scope.company_id, scope.product_id, contact.id]
        );
        removed.continuity = Number(contRes?.affectedRows || 0);

        // 4) Conversaciones, turnos, mensajes y display del contacto en este producto.
        const [convRows]: any = await conn.execute(
            `SELECT id FROM registraya_cd_conversations
             WHERE company_id = ? AND product_id = ? AND contact_id = ?`,
            [scope.company_id, scope.product_id, contact.id]
        );
        const conversationIds: string[] = (convRows || []).map((r: any) => String(r.id));

        if (conversationIds.length > 0) {
            const ph = placeholders(conversationIds.length);
            await conn.execute(
                `DELETE FROM registraya_cd_message_display WHERE conversation_id IN (${ph})`,
                conversationIds
            );
            const [msgRes]: any = await conn.execute(
                `DELETE FROM registraya_cd_conversation_messages WHERE conversation_id IN (${ph})`,
                conversationIds
            );
            removed.messages = Number(msgRes?.affectedRows || 0);
            const [turnRes]: any = await conn.execute(
                `DELETE FROM registraya_cd_conversation_turns WHERE conversation_id IN (${ph})`,
                conversationIds
            );
            removed.turns = Number(turnRes?.affectedRows || 0);
            const [convRes]: any = await conn.execute(
                `DELETE FROM registraya_cd_conversations WHERE company_id = ? AND product_id = ? AND contact_id = ?`,
                [scope.company_id, scope.product_id, contact.id]
            );
            removed.conversations = Number(convRes?.affectedRows || 0);
        }

        // 5) Tarjetas vinculadas al contacto (vcard_registro_id y/o slug=card_reference).
        const cardIds = new Set<string>();
        const cardSlugs = new Set<string>();
        if (contact.vcard_registro_id) cardIds.add(String(contact.vcard_registro_id));
        if (contact.card_reference) cardSlugs.add(String(contact.card_reference));

        if (cardSlugs.size > 0) {
            const ph = placeholders(cardSlugs.size);
            const [bySlug]: any = await conn.execute(
                `SELECT id, slug FROM registraya_vcard_registros WHERE slug IN (${ph})`,
                [...cardSlugs]
            );
            for (const r of bySlug || []) {
                cardIds.add(String(r.id));
                if (r.slug) cardSlugs.add(String(r.slug));
            }
        }
        if (cardIds.size > 0) {
            const ph = placeholders(cardIds.size);
            const [byId]: any = await conn.execute(
                `SELECT id, slug FROM registraya_vcard_registros WHERE id IN (${ph})`,
                [...cardIds]
            );
            for (const r of byId || []) {
                cardIds.add(String(r.id));
                if (r.slug) cardSlugs.add(String(r.slug));
            }
        }

        // 6) Pagos/pedidos: (a) ligados por vcard_registro_id a tarjetas del contacto;
        //    (b) NO verificados cuyo comprador coincida con el email/teléfono del contacto.
        //    Los pagos verificados sin relación con las tarjetas del contacto NO se tocan.
        const paymentConds: string[] = [];
        const paymentParams: any[] = [];
        if (cardIds.size > 0) {
            paymentConds.push(`vcard_registro_id IN (${placeholders(cardIds.size)})`);
            paymentParams.push(...cardIds);
        }
        const buyerConds: string[] = [];
        const buyerParams: any[] = [];
        const contactEmail = normalizeString(contact.email).toLowerCase();
        const waDigits = normalizeString(contact.whatsapp).replace(/\D/g, '');
        if (contactEmail) {
            buyerConds.push('LOWER(buyer_email) = ?');
            buyerParams.push(contactEmail);
        }
        if (waDigits.length >= 9) {
            buyerConds.push(
                "RIGHT(REGEXP_REPLACE(COALESCE(buyer_whatsapp, ''), '[^0-9]', ''), 9) = ?"
            );
            buyerParams.push(waDigits.slice(-9));
        }
        if (buyerConds.length > 0) {
            paymentConds.push(`(status <> 'verified' AND (${buyerConds.join(' OR ')}))`);
            paymentParams.push(...buyerParams);
        }
        if (paymentConds.length > 0) {
            const [payRows]: any = await conn.execute(
                `SELECT id FROM registraya_payment_orders WHERE ${paymentConds.join(' OR ')}`,
                paymentParams
            );
            const paymentIds: string[] = (payRows || []).map((r: any) => String(r.id));
            if (paymentIds.length > 0) {
                const [payRes]: any = await conn.execute(
                    `DELETE FROM registraya_payment_orders WHERE id IN (${placeholders(paymentIds.length)})`,
                    paymentIds
                );
                removed.payments = Number(payRes?.affectedRows || 0);
            }
        }

        // 7) Solicitudes de vCard e intentos ligados a las tarjetas/slug del contacto.
        const vreqConds: string[] = [];
        const vreqParams: any[] = [];
        if (cardIds.size > 0) {
            vreqConds.push(`vcard_registro_id IN (${placeholders(cardIds.size)})`);
            vreqParams.push(...cardIds);
        }
        if (cardSlugs.size > 0) {
            vreqConds.push(`card_reference IN (${placeholders(cardSlugs.size)})`);
            vreqParams.push(...cardSlugs);
        }
        if (vreqConds.length > 0) {
            const [vreqRows]: any = await conn.execute(
                `SELECT id FROM registraya_vcard_requests WHERE ${vreqConds.join(' OR ')}`,
                vreqParams
            );
            const requestIds: string[] = (vreqRows || []).map((r: any) => String(r.id));
            if (requestIds.length > 0) {
                await conn.execute(
                    `DELETE FROM registraya_vcard_request_attempts WHERE request_id IN (${placeholders(requestIds.length)})`,
                    requestIds
                );
                const [vreqRes]: any = await conn.execute(
                    `DELETE FROM registraya_vcard_requests WHERE id IN (${placeholders(requestIds.length)})`,
                    requestIds
                );
                removed.vcard_requests = Number(vreqRes?.affectedRows || 0);
            }
        }

        // 8) Tarjetas y descargas asociadas (solo tarjetas vinculadas al contacto).
        if (cardIds.size > 0) {
            if (cardSlugs.size > 0) {
                await conn.execute(
                    `DELETE FROM vcard_downloads_log WHERE slug IN (${placeholders(cardSlugs.size)})`,
                    [...cardSlugs]
                );
            }
            const [cardRes]: any = await conn.execute(
                `DELETE FROM registraya_vcard_registros WHERE id IN (${placeholders(cardIds.size)})`,
                [...cardIds]
            );
            removed.cards = Number(cardRes?.affectedRows || 0);
        }

        // 9) Ficha legacy (dossier/testigo/decisión de correo) del contacto/producto.
        const [dossRows]: any = await conn.execute(
            `SELECT id FROM registraya_cd_product_dossiers
             WHERE company_id = ? AND product_id = ? AND contact_id = ?`,
            [scope.company_id, scope.product_id, contact.id]
        );
        const dossierIds: string[] = (dossRows || []).map((r: any) => String(r.id));
        if (dossierIds.length > 0) {
            await conn.execute(
                `DELETE FROM registraya_cd_correction_witnesses WHERE dossier_id IN (${placeholders(dossierIds.length)})`,
                dossierIds
            );
            const [dosRes]: any = await conn.execute(
                `DELETE FROM registraya_cd_product_dossiers WHERE id IN (${placeholders(dossierIds.length)})`,
                dossierIds
            );
            removed.dossiers = Number(dosRes?.affectedRows || 0);
        }
        const [choiceRes]: any = await conn.execute(
            `DELETE FROM registraya_cd_card_email_choices
             WHERE company_id = ? AND product_id = ? AND contact_id = ?`,
            [scope.company_id, scope.product_id, contact.id]
        );
        removed.card_email_choices = Number(choiceRes?.affectedRows || 0);

        // 10) Identidades y reset de campos del contacto (se conserva la fila y external_ref).
        const [idRes]: any = await conn.execute(
            `DELETE FROM registraya_cd_contact_identities
             WHERE company_id = ? AND product_id = ? AND contact_id = ?`,
            [scope.company_id, scope.product_id, contact.id]
        );
        const deletedIdentities = Number(idRes?.affectedRows || 0);

        const hadContactData =
            deletedIdentities > 0 ||
            CONTACT_CLEAR_FIELDS.some((f) => {
                const v = contact[f];
                return v !== null && v !== undefined && v !== '';
            });

        const setSql = CONTACT_CLEAR_FIELDS.map((f) => `\`${f}\` = NULL`).join(', ');
        await conn.execute(
            `UPDATE registraya_cd_contacts SET ${setSql}
             WHERE company_id = ? AND product_id = ? AND id = ?`,
            [scope.company_id, scope.product_id, contact.id]
        );

        await conn.query('COMMIT');

        const totalRemoved =
            removed.continuity +
            removed.conversations +
            removed.turns +
            removed.messages +
            removed.payments +
            removed.vcard_requests +
            removed.cards +
            removed.dossiers +
            removed.card_email_choices;

        return {
            reset: true,
            company_id: scope.company_id,
            product_id: scope.product_id,
            contact_external_ref,
            reset_at: new Date().toISOString(),
            already_clean: totalRemoved === 0 && !hadContactData,
            removed,
        };
    } catch (err) {
        try { await conn.query('ROLLBACK'); } catch {}
        throw err;
    } finally {
        if (locked) {
            try { await conn.query('UNLOCK TABLES'); } catch {}
        }
        try { await conn.query('SET autocommit = 1'); } catch {}
        conn.release();
    }
}

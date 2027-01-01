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

function last9Digits(value: string): string {
    const digits = value.replace(/\D/g, '');
    return digits.length >= 9 ? digits.slice(-9) : digits;
}

function isContactAllowed(scope: Scope, contactExternalRef: string): boolean {
    const raw = (process.env.TEST_RESET_ALLOWED_CONTACTS || '').trim();
    if (!raw) return false;
    const allowedPhone = last9Digits(process.env.TEST_RESET_ALLOWED_WHATSAPP || '');
    if (!allowedPhone) return false;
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

const LOCK_TABLES = [
    'registraya_cd_contacts',
    'registraya_cd_conversations',
    'registraya_cd_conversation_turns',
    'registraya_cd_conversation_messages',
    'registraya_cd_message_display',
    'whatsapp_continuity',
];

export interface ConversationResetResult {
    reset: boolean;
    dry_run: boolean;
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
        message_display: number;
    };
}

/**
 * Reset de pruebas SOLO para conversaciones/historial de un contacto autorizado.
 * No modifica perfil/identidades del contacto, pagos, tarjetas ni solicitudes.
 */
export async function resetTestConversations(body: any): Promise<ConversationResetResult> {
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
    const dry_run = body?.dry_run === true || body?.dry_run === 'true' || body?.dry_run === 1;

    if (!isContactAllowed(scope, contact_external_ref)) {
        throw new TestResetError(403, 'test_reset_not_allowed', 'El reset de pruebas no está permitido para este contacto.');
    }
    const allowedPhone = last9Digits(process.env.TEST_RESET_ALLOWED_WHATSAPP || '');

    const conn = await pool.getConnection();
    let locked = false;
    try {
        await conn.query('SET autocommit = 0');
        await conn.query('LOCK TABLES ' + LOCK_TABLES.map((t) => `\`${t}\` WRITE`).join(', '));
        locked = true;

        const [contactRows]: any = await conn.execute(
            `SELECT id, company_id, product_id, external_ref, whatsapp
             FROM registraya_cd_contacts
             WHERE company_id = ? AND product_id = ? AND external_ref = ?
             LIMIT 1 FOR UPDATE`,
            [scope.company_id, scope.product_id, contact_external_ref]
        );
        const contact = contactRows[0];
        if (!contact) {
            throw new TestResetError(404, 'contact_not_found', 'Contacto no encontrado.');
        }

        // Doble candado: el contacto debe corresponder al número autorizado.
        const contactPhone = last9Digits(normalizeString(contact.whatsapp));
        if (!contactPhone || contactPhone !== allowedPhone) {
            throw new TestResetError(403, 'test_reset_not_allowed', 'El reset de pruebas no está permitido para este contacto.');
        }

        const removed = {
            continuity: 0,
            conversations: 0,
            turns: 0,
            messages: 0,
            message_display: 0,
        };

        // 1) Continuidad primero (FK ON DELETE CASCADE a conversations).
        const [contRes]: any = await conn.execute(
            `DELETE FROM whatsapp_continuity WHERE company_id = ? AND product_id = ? AND contact_id = ?`,
            [scope.company_id, scope.product_id, contact.id]
        );
        removed.continuity = Number(contRes?.affectedRows || 0);

        // 2) Conversaciones del contacto/producto y todo su historial dependiente.
        const [convRows]: any = await conn.execute(
            `SELECT id FROM registraya_cd_conversations
             WHERE company_id = ? AND product_id = ? AND contact_id = ?`,
            [scope.company_id, scope.product_id, contact.id]
        );
        const conversationIds: string[] = (convRows || []).map((r: any) => String(r.id));

        if (conversationIds.length > 0) {
            const ph = placeholders(conversationIds.length);
            const [dispRes]: any = await conn.execute(
                `DELETE FROM registraya_cd_message_display WHERE conversation_id IN (${ph})`,
                conversationIds
            );
            removed.message_display = Number(dispRes?.affectedRows || 0);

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
                `DELETE FROM registraya_cd_conversations
                 WHERE company_id = ? AND product_id = ? AND contact_id = ?`,
                [scope.company_id, scope.product_id, contact.id]
            );
            removed.conversations = Number(convRes?.affectedRows || 0);
        }

        if (dry_run) {
            await conn.query('ROLLBACK');
        } else {
            await conn.query('COMMIT');
        }

        const totalRemoved =
            removed.continuity +
            removed.conversations +
            removed.turns +
            removed.messages +
            removed.message_display;

        return {
            reset: !dry_run,
            dry_run,
            company_id: scope.company_id,
            product_id: scope.product_id,
            contact_external_ref,
            reset_at: new Date().toISOString(),
            already_clean: totalRemoved === 0,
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

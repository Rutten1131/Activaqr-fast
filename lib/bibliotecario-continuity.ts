import pool from '@/lib/db';
import { assertScope, BibError, type Scope } from '@/lib/bibliotecario-contacto';

export class ContinuityError extends Error {
    status: number;
    code: string;
    data: any;

    constructor(status: number, code: string, message: string, data: any = null) {
        super(message);
        this.name = 'ContinuityError';
        this.status = status;
        this.code = code;
        this.data = data;
    }
}

function normalizeString(value: any): string {
    return String(value ?? '').trim();
}

function checkLength(value: string, max: number, field: string) {
    if (value.length > max) {
        throw new ContinuityError(400, 'invalid_length', `El campo "${field}" excede el largo permitido (${max}).`);
    }
}

function toIso(value: any): string | null {
    if (!value) return null;
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return typeof value === 'string' ? value : null;
    return d.toISOString();
}

export interface ContinuityRecord {
    found: boolean;
    company_id: string;
    product_id: string;
    contact_id: string | null;
    conversation_id: string | null;
    contact_external_ref: string;
    external_conversation_id: string | null;
    created_at: string | null;
    updated_at: string | null;
}

function serializeRecord(row: any): ContinuityRecord {
    return {
        found: true,
        company_id: row.company_id,
        product_id: row.product_id,
        contact_id: row.contact_id,
        conversation_id: row.conversation_id,
        contact_external_ref: row.contact_external_ref,
        external_conversation_id: row.external_conversation_id,
        created_at: toIso(row.created_at),
        updated_at: toIso(row.updated_at),
    };
}

async function findContact(scope: Scope, externalRef: string, executor: any): Promise<any | null> {
    const [rows]: any = await executor.execute(
        `SELECT id, external_ref FROM registraya_cd_contacts
         WHERE company_id = ? AND product_id = ? AND external_ref = ?
         LIMIT 1`,
        [scope.company_id, scope.product_id, externalRef]
    );
    return rows[0] || null;
}

async function findConversation(scope: Scope, externalConversationId: string, executor: any): Promise<any | null> {
    const [rows]: any = await executor.execute(
        `SELECT id, company_id, product_id, contact_id, external_conversation_id
         FROM registraya_cd_conversations
         WHERE company_id = ? AND product_id = ? AND external_conversation_id = ?
         LIMIT 1`,
        [scope.company_id, scope.product_id, externalConversationId]
    );
    return rows[0] || null;
}

async function findContinuityByContact(scope: Scope, contactId: string, executor: any, forUpdate = false): Promise<any | null> {
    const [rows]: any = await executor.execute(
        `SELECT wc.company_id, wc.product_id, wc.contact_id, wc.conversation_id,
                wc.created_at, wc.updated_at,
                c.external_ref AS contact_external_ref,
                conv.external_conversation_id AS external_conversation_id
         FROM whatsapp_continuity wc
         JOIN registraya_cd_contacts c ON c.id = wc.contact_id
         JOIN registraya_cd_conversations conv ON conv.id = wc.conversation_id
         WHERE wc.company_id = ? AND wc.product_id = ? AND wc.contact_id = ?
         LIMIT 1 ${forUpdate ? 'FOR UPDATE' : ''}`,
        [scope.company_id, scope.product_id, contactId]
    );
    return rows[0] || null;
}

async function findContinuityByConversation(scope: Scope, conversationId: string, executor: any): Promise<any | null> {
    const [rows]: any = await executor.execute(
        `SELECT wc.company_id, wc.product_id, wc.contact_id, wc.conversation_id,
                wc.created_at, wc.updated_at,
                c.external_ref AS contact_external_ref,
                conv.external_conversation_id AS external_conversation_id
         FROM whatsapp_continuity wc
         JOIN registraya_cd_contacts c ON c.id = wc.contact_id
         JOIN registraya_cd_conversations conv ON conv.id = wc.conversation_id
         WHERE wc.company_id = ? AND wc.product_id = ? AND wc.conversation_id = ?
         LIMIT 1`,
        [scope.company_id, scope.product_id, conversationId]
    );
    return rows[0] || null;
}

export async function resolveWhatsappContinuity(query: any): Promise<{ found: boolean; data: ContinuityRecord }> {
    const scope = assertScope(query);
    const contact_external_ref = normalizeString(query?.contact_external_ref);
    if (!contact_external_ref) {
        throw new ContinuityError(400, 'missing_contact_external_ref', 'El campo "contact_external_ref" es requerido.');
    }
    checkLength(contact_external_ref, 191, 'contact_external_ref');

    const contact = await findContact(scope, contact_external_ref, pool);
    if (!contact) {
        return {
            found: false,
            data: {
                found: false,
                company_id: scope.company_id,
                product_id: scope.product_id,
                contact_id: null,
                conversation_id: null,
                contact_external_ref,
                external_conversation_id: null,
                created_at: null,
                updated_at: null,
            },
        };
    }

    const row = await findContinuityByContact(scope, contact.id, pool);
    if (!row) {
        return {
            found: false,
            data: {
                found: false,
                company_id: scope.company_id,
                product_id: scope.product_id,
                contact_id: contact.id,
                conversation_id: null,
                contact_external_ref: contact.external_ref,
                external_conversation_id: null,
                created_at: null,
                updated_at: null,
            },
        };
    }

    return { found: true, data: serializeRecord(row) };
}

export async function registerWhatsappContinuity(body: any): Promise<{ outcome: 'created' | 'repeated'; data: ContinuityRecord }> {
    const scope = assertScope(body);
    const contact_external_ref = normalizeString(body?.contact_external_ref);
    const external_conversation_id = normalizeString(body?.external_conversation_id);
    if (!contact_external_ref) {
        throw new ContinuityError(400, 'missing_contact_external_ref', 'El campo "contact_external_ref" es requerido.');
    }
    if (!external_conversation_id) {
        throw new ContinuityError(400, 'missing_external_conversation_id', 'El campo "external_conversation_id" es requerido.');
    }
    checkLength(contact_external_ref, 191, 'contact_external_ref');
    checkLength(external_conversation_id, 191, 'external_conversation_id');

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const contact = await findContact(scope, contact_external_ref, conn);
        if (!contact) {
            await conn.rollback();
            throw new ContinuityError(404, 'contact_not_found', 'Contacto no encontrado para "contact_external_ref".');
        }

        const conversation = await findConversation(scope, external_conversation_id, conn);
        if (!conversation) {
            await conn.rollback();
            throw new ContinuityError(404, 'conversation_not_found', 'Conversación no encontrada para "external_conversation_id".');
        }

        if (String(conversation.contact_id || '') !== String(contact.id)) {
            await conn.rollback();
            throw new ContinuityError(
                409,
                'conversation_contact_mismatch',
                'La conversación no pertenece a ese contacto dentro de este ámbito.'
            );
        }

        const existing = await findContinuityByContact(scope, contact.id, conn, true);
        if (existing) {
            if (String(existing.conversation_id) === String(conversation.id)) {
                await conn.commit();
                return { outcome: 'repeated', data: serializeRecord(existing) };
            }
            await conn.rollback();
            throw new ContinuityError(
                409,
                'continuity_conflict',
                'El contacto ya tiene otra conversación registrada para este producto.',
                { existing: serializeRecord(existing) }
            );
        }

        const bound = await findContinuityByConversation(scope, conversation.id, conn);
        if (bound) {
            await conn.rollback();
            if (String(bound.contact_id) === String(contact.id)) {
                return { outcome: 'repeated', data: serializeRecord(bound) };
            }
            throw new ContinuityError(
                409,
                'conversation_already_bound',
                'La conversación ya está asignada a otro contacto en whatsapp_continuity.'
            );
        }

        try {
            await conn.execute(
                `INSERT INTO whatsapp_continuity (company_id, product_id, contact_id, conversation_id)
                 VALUES (?, ?, ?, ?)`,
                [scope.company_id, scope.product_id, contact.id, conversation.id]
            );
        } catch (err: any) {
            if (err?.code === 'ER_DUP_ENTRY') {
                await conn.rollback();
                // Resolver la carrera según lo que quedó en las claves únicas.
                const afterByContact = await findContinuityByContact(scope, contact.id, pool);
                if (afterByContact) {
                    if (String(afterByContact.conversation_id) === String(conversation.id)) {
                        return { outcome: 'repeated', data: serializeRecord(afterByContact) };
                    }
                    throw new ContinuityError(
                        409,
                        'continuity_conflict',
                        'El contacto ya tiene otra conversación registrada para este producto.',
                        { existing: serializeRecord(afterByContact) }
                    );
                }
                const afterByConversation = await findContinuityByConversation(scope, conversation.id, pool);
                if (afterByConversation && String(afterByConversation.contact_id) !== String(contact.id)) {
                    throw new ContinuityError(
                        409,
                        'conversation_already_bound',
                        'La conversación ya está asignada a otro contacto en whatsapp_continuity.'
                    );
                }
            }
            throw err;
        }

        const inserted = await findContinuityByContact(scope, contact.id, conn);
        await conn.commit();
        return { outcome: 'created', data: serializeRecord(inserted) };
    } catch (err) {
        try { await conn.rollback(); } catch {}
        throw err;
    } finally {
        conn.release();
    }
}

export function isContinuityError(err: any): err is ContinuityError {
    return err instanceof ContinuityError;
}

export function isBibError(err: any): err is BibError {
    return err instanceof BibError;
}

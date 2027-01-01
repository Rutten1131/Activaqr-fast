import crypto from 'crypto';
import pool from '@/lib/db';

export type BibStatus = 'OK' | 'EMPTY' | 'DENIED' | 'FAIL';

export class BibError extends Error {
    status: number;
    code: string;
    bibStatus: BibStatus;

    constructor(message: string, httpStatus: number, code: string, bibStatus: BibStatus = 'FAIL') {
        super(message);
        this.name = 'BibError';
        this.status = httpStatus;
        this.code = code;
        this.bibStatus = bibStatus;
    }
}

export function bibFail(httpStatus: number, code: string, message: string, bibStatus: BibStatus = 'FAIL'): BibError {
    return new BibError(message, httpStatus, code, bibStatus);
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

let ensuringTables: Promise<void> | null = null;

const SCHEMA_STATEMENTS: string[] = [
    `CREATE TABLE IF NOT EXISTS registraya_cd_contacts (
        id CHAR(36) NOT NULL PRIMARY KEY,
        company_id CHAR(36) NOT NULL,
        product_id CHAR(36) NOT NULL,
        external_ref VARCHAR(191) NULL,
        display_name VARCHAR(255) NULL,
        metadata LONGTEXT NULL,
        tipo_perfil VARCHAR(20) NULL,
        nombre VARCHAR(255) NULL,
        nombres VARCHAR(255) NULL,
        apellidos VARCHAR(255) NULL,
        nombre_negocio VARCHAR(255) NULL,
        empresa VARCHAR(255) NULL,
        ocupacion VARCHAR(255) NULL,
        cargo VARCHAR(255) NULL,
        ciudad VARCHAR(120) NULL,
        whatsapp VARCHAR(50) NULL,
        email VARCHAR(255) NULL,
        direccion VARCHAR(255) NULL,
        web VARCHAR(500) NULL,
        bio LONGTEXT NULL,
        productos_servicios LONGTEXT NULL,
        etiquetas LONGTEXT NULL,
        google_business VARCHAR(500) NULL,
        instagram VARCHAR(500) NULL,
        facebook VARCHAR(500) NULL,
        linkedin VARCHAR(500) NULL,
        tiktok VARCHAR(500) NULL,
        youtube VARCHAR(500) NULL,
        x VARCHAR(500) NULL,
        menu_digital LONGTEXT NULL,
        foto_url TEXT NULL,
        card_reference VARCHAR(255) NULL,
        vcard_registro_id CHAR(36) NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_cd_contact_external (company_id, product_id, external_ref),
        UNIQUE KEY uniq_cd_contact_card_reference (card_reference),
        KEY idx_cd_contact_scope (company_id, product_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS registraya_cd_contact_identities (
        id CHAR(36) NOT NULL PRIMARY KEY,
        contact_id CHAR(36) NOT NULL,
        company_id CHAR(36) NOT NULL,
        product_id CHAR(36) NOT NULL,
        channel VARCHAR(40) NOT NULL,
        identity_value VARCHAR(191) NOT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_cd_identity (company_id, product_id, channel, identity_value),
        KEY idx_cd_identity_contact (contact_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS registraya_cd_conversations (
        id CHAR(36) NOT NULL PRIMARY KEY,
        company_id CHAR(36) NOT NULL,
        product_id CHAR(36) NOT NULL,
        contact_id CHAR(36) NULL,
        connection_id VARCHAR(120) NOT NULL,
        provider VARCHAR(40) NOT NULL,
        external_conversation_id VARCHAR(191) NULL,
        status VARCHAR(30) NOT NULL DEFAULT 'open',
        opened_at DATETIME NULL,
        closed_at DATETIME NULL,
        metadata LONGTEXT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_cd_conversation_external (connection_id, provider, external_conversation_id),
        KEY idx_cd_conversation_scope (company_id, product_id),
        KEY idx_cd_conversation_contact (contact_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS registraya_cd_conversation_turns (
        id CHAR(36) NOT NULL PRIMARY KEY,
        conversation_id CHAR(36) NOT NULL,
        company_id CHAR(36) NOT NULL,
        product_id CHAR(36) NOT NULL,
        turn_key VARCHAR(191) NULL,
        input_event_id CHAR(36) NULL,
        trace_id CHAR(36) NULL,
        state VARCHAR(40) NOT NULL DEFAULT 'received',
        turn_at DATETIME NULL,
        metadata LONGTEXT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_cd_turn_key (conversation_id, turn_key),
        KEY idx_cd_turn_conversation (conversation_id, created_at),
        KEY idx_cd_turn_scope (company_id, product_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS registraya_cd_conversation_messages (
        id CHAR(36) NOT NULL PRIMARY KEY,
        conversation_id CHAR(36) NOT NULL,
        turn_id CHAR(36) NULL,
        company_id CHAR(36) NOT NULL,
        product_id CHAR(36) NOT NULL,
        role VARCHAR(20) NOT NULL,
        raw_text LONGTEXT NOT NULL,
        message_key VARCHAR(191) NULL,
        metadata LONGTEXT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_cd_message_key (conversation_id, message_key),
        KEY idx_cd_message_conversation (conversation_id, created_at),
        KEY idx_cd_message_scope (company_id, product_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS registraya_cd_message_display (
        id CHAR(36) NOT NULL PRIMARY KEY,
        message_id CHAR(36) NOT NULL,
        conversation_id CHAR(36) NOT NULL,
        company_id CHAR(36) NOT NULL,
        product_id CHAR(36) NOT NULL,
        display_key VARCHAR(191) NULL,
        shown_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_cd_display_message (message_id),
        KEY idx_cd_display_conversation (conversation_id),
        KEY idx_cd_display_scope (company_id, product_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS registraya_cd_product_dossiers (
        id CHAR(36) NOT NULL PRIMARY KEY,
        company_id CHAR(36) NOT NULL,
        product_id CHAR(36) NOT NULL,
        contact_id CHAR(36) NULL,
        card_reference VARCHAR(255) NOT NULL,
        finalidad TEXT NULL,
        titular VARCHAR(255) NULL,
        origen_resolucion VARCHAR(120) NULL,
        doubt_id VARCHAR(120) NULL,
        evidence_chain LONGTEXT NOT NULL,
        version INT NOT NULL DEFAULT 1,
        is_current TINYINT(1) NOT NULL DEFAULT 1,
        witness_id CHAR(36) NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY idx_cd_dossier_scope (company_id, product_id, card_reference, is_current),
        KEY idx_cd_dossier_contact (contact_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS registraya_cd_correction_witnesses (
        id CHAR(36) NOT NULL PRIMARY KEY,
        dossier_id CHAR(36) NOT NULL,
        company_id CHAR(36) NOT NULL,
        product_id CHAR(36) NOT NULL,
        previous_version INT NULL,
        new_version INT NOT NULL,
        changed_fields LONGTEXT NULL,
        previous_values LONGTEXT NULL,
        new_values LONGTEXT NULL,
        reason VARCHAR(500) NULL,
        evidence_ref VARCHAR(255) NULL,
        actor VARCHAR(191) NULL,
        witnessed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        KEY idx_cd_witness_dossier (dossier_id),
        KEY idx_cd_witness_scope (company_id, product_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS registraya_cd_card_email_choices (
        id CHAR(36) NOT NULL PRIMARY KEY,
        company_id CHAR(36) NOT NULL,
        product_id CHAR(36) NOT NULL,
        contact_id CHAR(36) NULL,
        card_reference VARCHAR(255) NOT NULL,
        email VARCHAR(255) NULL,
        publish TINYINT(1) NOT NULL DEFAULT 0,
        chosen_at DATETIME NULL,
        decision_key VARCHAR(191) NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_cd_email_choice (company_id, product_id, card_reference),
        KEY idx_cd_email_choice_contact (contact_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE OR REPLACE VIEW registraya_cd_v_crm_product_dossier AS
     SELECT id, company_id, product_id, contact_id, card_reference, finalidad, titular,
            origen_resolucion, doubt_id, evidence_chain, version, witness_id, created_at, updated_at
     FROM registraya_cd_product_dossiers
     WHERE is_current = 1`,
    `CREATE TABLE IF NOT EXISTS bibliotecario_access_log (
        id CHAR(36) NOT NULL PRIMARY KEY,
        trace_id CHAR(36) NOT NULL,
        operation VARCHAR(80) NOT NULL,
        company_id CHAR(36) NULL,
        product_id CHAR(36) NULL,
        result_status VARCHAR(20) NOT NULL,
        code VARCHAR(80) NULL,
        http_status INT NULL,
        detail TEXT NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        KEY idx_bal_trace (trace_id),
        KEY idx_bal_operation (operation, created_at),
        KEY idx_bal_scope (company_id, product_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

/** Columnas H1 agregadas de forma aditiva a registraya_cd_contacts (todas nullable). */
const CONTACT_H1_COLUMNS: Array<[string, string]> = [
    ['tipo_perfil', 'VARCHAR(20) NULL'],
    ['nombre', 'VARCHAR(255) NULL'],
    ['nombres', 'VARCHAR(255) NULL'],
    ['apellidos', 'VARCHAR(255) NULL'],
    ['nombre_negocio', 'VARCHAR(255) NULL'],
    ['empresa', 'VARCHAR(255) NULL'],
    ['ocupacion', 'VARCHAR(255) NULL'],
    ['cargo', 'VARCHAR(255) NULL'],
    ['ciudad', 'VARCHAR(120) NULL'],
    ['whatsapp', 'VARCHAR(50) NULL'],
    ['email', 'VARCHAR(255) NULL'],
    ['direccion', 'VARCHAR(255) NULL'],
    ['web', 'VARCHAR(500) NULL'],
    ['bio', 'LONGTEXT NULL'],
    ['productos_servicios', 'LONGTEXT NULL'],
    ['etiquetas', 'LONGTEXT NULL'],
    ['google_business', 'VARCHAR(500) NULL'],
    ['instagram', 'VARCHAR(500) NULL'],
    ['facebook', 'VARCHAR(500) NULL'],
    ['linkedin', 'VARCHAR(500) NULL'],
    ['tiktok', 'VARCHAR(500) NULL'],
    ['youtube', 'VARCHAR(500) NULL'],
    ['x', 'VARCHAR(500) NULL'],
    ['menu_digital', 'LONGTEXT NULL'],
    ['foto_url', 'TEXT NULL'],
    ['card_reference', 'VARCHAR(255) NULL'],
    ['vcard_registro_id', 'CHAR(36) NULL'],
];

/** Columnas editables por PATCH /contacts/{id} (vcard_registro_id es solo del sistema). */
export const CONTACT_PATCHABLE_FIELDS = [
    'external_ref',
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
] as const;

async function ensureH1ContactColumns(): Promise<void> {
    const [colRows]: any = await pool.query(
        `SELECT COLUMN_NAME FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'registraya_cd_contacts'`
    );
    const existing = new Set((colRows || []).map((r: any) => String(r.COLUMN_NAME).toLowerCase()));
    for (const [name, definition] of CONTACT_H1_COLUMNS) {
        if (!existing.has(name)) {
            await pool.query(`ALTER TABLE registraya_cd_contacts ADD COLUMN \`${name}\` ${definition}`);
        }
    }
    const [idxRows]: any = await pool.query(
        `SELECT INDEX_NAME FROM information_schema.STATISTICS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'registraya_cd_contacts'
           AND INDEX_NAME = 'uniq_cd_contact_card_reference' LIMIT 1`
    );
    if (!idxRows || idxRows.length === 0) {
        await pool.query(
            'ALTER TABLE registraya_cd_contacts ADD UNIQUE KEY uniq_cd_contact_card_reference (card_reference)'
        );
    }
}

export async function ensureContactTables(): Promise<void> {
    if (!ensuringTables) {
        ensuringTables = (async () => {
            for (const stmt of SCHEMA_STATEMENTS) {
                await pool.query(stmt);
            }
            await ensureH1ContactColumns();
        })().catch((err) => {
            ensuringTables = null;
            throw err;
        });
    }
    return ensuringTables;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function normalizeString(value: any): string {
    return String(value ?? '').trim();
}

function isUuid(value: string): boolean {
    return UUID_RE.test(value);
}

function serializeJson(value: any): string | null {
    if (value === undefined || value === null) return null;
    if (typeof value === 'string') return value;
    return JSON.stringify(value);
}

function parseOptionalDate(value: any, fieldName: string): Date | null {
    if (value === undefined || value === null || value === '') return null;
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) {
        throw bibFail(400, 'invalid_date', `El campo "${fieldName}" no es una fecha/hora válida.`);
    }
    return d;
}

function truncateSeconds(date: Date): Date {
    const copy = new Date(date);
    copy.setMilliseconds(0);
    return copy;
}

function toIso(value: any): string | null {
    if (!value) return null;
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return typeof value === 'string' ? value : null;
    return d.toISOString();
}

function parseBoolean(value: any): boolean | null {
    if (typeof value === 'boolean') return value;
    if (value === 1 || value === '1' || value === 'true') return true;
    if (value === 0 || value === '0' || value === 'false') return false;
    return null;
}

function checkLength(value: string, max: number, fieldName: string) {
    if (value.length > max) {
        throw bibFail(400, 'invalid_length', `El campo "${fieldName}" excede el largo permitido (${max}).`);
    }
}

export interface Scope {
    company_id: string;
    product_id: string;
}

export function assertScope(input: any): Scope {
    const company_id = normalizeString(input?.company_id);
    const product_id = normalizeString(input?.product_id);
    if (!company_id || !product_id) {
        throw bibFail(403, 'missing_scope', 'Los campos "company_id" y "product_id" son obligatorios.', 'DENIED');
    }
    if (!isUuid(company_id) || !isUuid(product_id)) {
        throw bibFail(400, 'invalid_scope', '"company_id" y "product_id" deben ser UUID válidos.');
    }
    const allowed = (process.env.BIBLIOTECARIO_ALLOWED_SCOPES || '').trim();
    if (allowed) {
        const pairs = allowed
            .split(',')
            .map((s) => s.trim().toLowerCase())
            .filter(Boolean);
        if (!pairs.includes(`${company_id.toLowerCase()}:${product_id.toLowerCase()}`)) {
            throw bibFail(403, 'scope_not_allowed', 'El ámbito company_id/product_id no está autorizado.', 'DENIED');
        }
    }
    return { company_id, product_id };
}

/* ------------------------------------------------------------------ */
/* Serializers                                                         */
/* ------------------------------------------------------------------ */

export function serializeContact(row: any) {
    if (!row) return null;
    const out: Record<string, any> = {
        id: row.id,
        company_id: row.company_id,
        product_id: row.product_id,
        external_ref: row.external_ref || null,
        display_name: row.display_name || null,
        metadata: row.metadata || null,
        created_at: toIso(row.created_at),
        updated_at: toIso(row.updated_at),
    };
    for (const [name] of CONTACT_H1_COLUMNS) {
        if (name === 'card_reference' || name === 'vcard_registro_id') continue;
        out[name] = row[name] ?? null;
    }
    out.card_reference = row.card_reference || null;
    out.vcard_registro_id = row.vcard_registro_id || null;
    return out;
}

function serializeConversation(row: any) {
    return {
        id: row.id,
        company_id: row.company_id,
        product_id: row.product_id,
        contact_id: row.contact_id || null,
        connection_id: row.connection_id,
        provider: row.provider,
        external_conversation_id: row.external_conversation_id || null,
        status: row.status,
        opened_at: toIso(row.opened_at),
        closed_at: toIso(row.closed_at),
        metadata: row.metadata || null,
        created_at: toIso(row.created_at),
        updated_at: toIso(row.updated_at),
    };
}

function serializeTurn(row: any) {
    return {
        id: row.id,
        conversation_id: row.conversation_id,
        company_id: row.company_id,
        product_id: row.product_id,
        turn_key: row.turn_key || null,
        input_event_id: row.input_event_id || null,
        trace_id: row.trace_id || null,
        state: row.state,
        turn_at: toIso(row.turn_at),
        metadata: row.metadata || null,
        created_at: toIso(row.created_at),
        updated_at: toIso(row.updated_at),
    };
}

function serializeMessage(row: any) {
    return {
        id: row.id,
        conversation_id: row.conversation_id,
        turn_id: row.turn_id || null,
        company_id: row.company_id,
        product_id: row.product_id,
        role: row.role,
        raw_text: row.raw_text,
        message_key: row.message_key || null,
        shown: row.display_id ? true : false,
        shown_at: toIso(row.shown_at),
        metadata: row.metadata || null,
        created_at: toIso(row.created_at),
        updated_at: toIso(row.updated_at),
    };
}

function serializeDossier(row: any) {
    return {
        id: row.id,
        company_id: row.company_id,
        product_id: row.product_id,
        contact_id: row.contact_id || null,
        card_reference: row.card_reference,
        finalidad: row.finalidad || null,
        titular: row.titular || null,
        origen_resolucion: row.origen_resolucion || null,
        doubt_id: row.doubt_id || null,
        evidence_chain: row.evidence_chain || null,
        version: Number(row.version),
        witness_id: row.witness_id || null,
        created_at: toIso(row.created_at),
        updated_at: toIso(row.updated_at),
    };
}

function serializeWitness(row: any) {
    if (!row) return null;
    return {
        id: row.id,
        dossier_id: row.dossier_id,
        company_id: row.company_id,
        product_id: row.product_id,
        previous_version: row.previous_version !== null && row.previous_version !== undefined ? Number(row.previous_version) : null,
        new_version: Number(row.new_version),
        changed_fields: row.changed_fields || null,
        previous_values: row.previous_values || null,
        new_values: row.new_values || null,
        reason: row.reason || null,
        evidence_ref: row.evidence_ref || null,
        actor: row.actor || null,
        witnessed_at: toIso(row.witnessed_at),
    };
}

function serializeEmailChoice(row: any) {
    return {
        id: row.id,
        company_id: row.company_id,
        product_id: row.product_id,
        contact_id: row.contact_id || null,
        card_reference: row.card_reference,
        email: row.email || null,
        publish: Number(row.publish) === 1,
        chosen_at: toIso(row.chosen_at),
        decision_key: row.decision_key || null,
        created_at: toIso(row.created_at),
        updated_at: toIso(row.updated_at),
    };
}

/* ------------------------------------------------------------------ */
/* Contacts                                                            */
/* ------------------------------------------------------------------ */

async function getContactInScope(scope: Scope, contactId: string): Promise<any | null> {
    if (!contactId || !isUuid(contactId)) return null;
    const [rows]: any = await pool.execute(
        'SELECT * FROM registraya_cd_contacts WHERE id = ? AND company_id = ? AND product_id = ? LIMIT 1',
        [contactId, scope.company_id, scope.product_id]
    );
    return rows[0] || null;
}

async function attachContactIdentity(
    scope: Scope,
    contactId: string,
    identityInput: any
): Promise<boolean> {
    if (!identityInput || typeof identityInput !== 'object') return false;
    const channel = normalizeString(identityInput.channel ?? identityInput.type).toLowerCase();
    const value = normalizeString(identityInput.value ?? identityInput.identity_value);
    if (!channel && !value) return false;
    if (!channel || !value) {
        throw bibFail(400, 'invalid_identity', 'La identidad requiere "channel" y "value".');
    }
    checkLength(channel, 40, 'identity.channel');
    checkLength(value, 191, 'identity.value');

    const [rows]: any = await pool.execute(
        `SELECT * FROM registraya_cd_contact_identities
         WHERE company_id = ? AND product_id = ? AND channel = ? AND identity_value = ?
         LIMIT 1`,
        [scope.company_id, scope.product_id, channel, value]
    );
    if (rows[0]) {
        if (rows[0].contact_id === contactId) return false;
        throw bibFail(409, 'identity_conflict', 'La identidad ya está asociada a otro contacto.');
    }
    try {
        await pool.execute(
            `INSERT INTO registraya_cd_contact_identities (id, contact_id, company_id, product_id, channel, identity_value)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [crypto.randomUUID(), contactId, scope.company_id, scope.product_id, channel, value]
        );
        return true;
    } catch (err: any) {
        if (err?.code === 'ER_DUP_ENTRY') {
            const [raced]: any = await pool.execute(
                `SELECT * FROM registraya_cd_contact_identities
                 WHERE company_id = ? AND product_id = ? AND channel = ? AND identity_value = ?
                 LIMIT 1`,
                [scope.company_id, scope.product_id, channel, value]
            );
            if (raced[0]?.contact_id === contactId) return false;
            throw bibFail(409, 'identity_conflict', 'La identidad ya está asociada a otro contacto.');
        }
        throw err;
    }
}

async function resolveOrCreateContact(scope: Scope, input: any): Promise<any | null> {
    const contactInput = input && typeof input === 'object' ? input : null;
    if (!contactInput) return null;

    const external_ref = normalizeString(contactInput.external_ref ?? contactInput.contact?.external_ref);
    const display_name = normalizeString(contactInput.display_name ?? contactInput.contact?.display_name);
    const metadata = contactInput.metadata ?? contactInput.contact?.metadata ?? null;
    const identity = contactInput.identity || contactInput.contact?.identity || null;
    const channel = normalizeString(identity?.channel ?? contactInput.channel).toLowerCase();
    const identity_value = normalizeString(identity?.value ?? identity?.identity_value ?? contactInput.identity_value);

    if (contactInput.contact_id) {
        const existing = await getContactInScope(scope, normalizeString(contactInput.contact_id));
        if (existing) {
            if (channel && identity_value) {
                await attachContactIdentity(scope, existing.id, { channel, value: identity_value });
            }
            return existing;
        }
    }

    if (external_ref) {
        const [rows]: any = await pool.execute(
            'SELECT * FROM registraya_cd_contacts WHERE company_id = ? AND product_id = ? AND external_ref = ? LIMIT 1',
            [scope.company_id, scope.product_id, external_ref]
        );
        if (rows[0]) return rows[0];
    }

    if (channel && identity_value) {
        const [rows]: any = await pool.execute(
            `SELECT c.* FROM registraya_cd_contact_identities i
             JOIN registraya_cd_contacts c ON c.id = i.contact_id
             WHERE i.company_id = ? AND i.product_id = ? AND i.channel = ? AND i.identity_value = ?
             LIMIT 1`,
            [scope.company_id, scope.product_id, channel, identity_value]
        );
        if (rows[0]) return rows[0];
    }

    if (!external_ref && !display_name && !(channel && identity_value)) {
        return null;
    }

    const id = crypto.randomUUID();
    try {
        await pool.execute(
            `INSERT INTO registraya_cd_contacts (id, company_id, product_id, external_ref, display_name, metadata)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [id, scope.company_id, scope.product_id, external_ref || null, display_name || null, serializeJson(metadata)]
        );
    } catch (err: any) {
        if (err?.code === 'ER_DUP_ENTRY' && external_ref) {
            const [rows]: any = await pool.execute(
                'SELECT * FROM registraya_cd_contacts WHERE company_id = ? AND product_id = ? AND external_ref = ? LIMIT 1',
                [scope.company_id, scope.product_id, external_ref]
            );
            if (rows[0]) return rows[0];
        }
        throw err;
    }

    if (channel && identity_value) {
        try {
            await pool.execute(
                `INSERT INTO registraya_cd_contact_identities (id, contact_id, company_id, product_id, channel, identity_value)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [crypto.randomUUID(), id, scope.company_id, scope.product_id, channel, identity_value]
            );
        } catch (err: any) {
            if (err?.code !== 'ER_DUP_ENTRY') throw err;
            // Si la identidad ya existe (carrera), devolver el contacto dueño de esa identidad.
            const [rows]: any = await pool.execute(
                `SELECT c.* FROM registraya_cd_contact_identities i
                 JOIN registraya_cd_contacts c ON c.id = i.contact_id
                 WHERE i.company_id = ? AND i.product_id = ? AND i.channel = ? AND i.identity_value = ?
                 LIMIT 1`,
                [scope.company_id, scope.product_id, channel, identity_value]
            );
            if (rows[0]) return rows[0];
        }
    }

    const [rows]: any = await pool.execute('SELECT * FROM registraya_cd_contacts WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
}

/* ------------------------------------------------------------------ */
/* H1 · contacto como cliente único (columnas aditivas)                */
/* ------------------------------------------------------------------ */

const CONTACT_MAX_LENGTHS: Record<string, number> = {
    external_ref: 191,
    display_name: 255,
    metadata: 60000,
    tipo_perfil: 20,
    nombre: 255,
    nombres: 255,
    apellidos: 255,
    nombre_negocio: 255,
    empresa: 255,
    ocupacion: 255,
    cargo: 255,
    ciudad: 120,
    whatsapp: 50,
    email: 255,
    direccion: 255,
    web: 500,
    bio: 500000,
    productos_servicios: 500000,
    etiquetas: 500000,
    google_business: 500,
    instagram: 500,
    facebook: 500,
    linkedin: 500,
    tiktok: 500,
    youtube: 500,
    x: 500,
    menu_digital: 500000,
    foto_url: 65535,
    card_reference: 255,
};

export function normalizeCardReference(value: any): string {
    return String(value ?? '')
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
}

/**
 * PATCH parcial de contacto: solo cambia los campos presentes en el body.
 * Un null explícito limpia el campo. No exige ficha/testigo/evidence_chain.
 */
export async function patchContact(contactId: string, body: any) {
    await ensureContactTables();
    const scope = assertScope(body);

    const id = normalizeString(contactId);
    if (!id || !isUuid(id)) throw bibFail(404, 'contact_not_found', 'Contacto no encontrado.');
    const existing = await getContactInScope(scope, id);
    if (!existing) throw bibFail(404, 'contact_not_found', 'Contacto no encontrado.');

    if (body?.source_message_id !== undefined && body?.source_message_id !== null) {
        const smid = normalizeString(body.source_message_id);
        checkLength(smid, 191, 'source_message_id');
    }

    const sets: string[] = [];
    const params: any[] = [];
    for (const field of CONTACT_PATCHABLE_FIELDS) {
        if (!Object.prototype.hasOwnProperty.call(body, field)) continue;
        let value: any = body[field];
        if (field === 'metadata') {
            value = serializeJson(value);
        } else if (value === null) {
            value = null;
        } else if (field === 'card_reference') {
            value = normalizeCardReference(value);
            if (!value) throw bibFail(400, 'invalid_card_reference', 'La card_reference no es válida.');
        } else if (field === 'external_ref' || field === 'display_name') {
            value = normalizeString(value);
        } else {
            value = typeof value === 'string' ? value : String(value);
        }
        if (value !== null) {
            const max = CONTACT_MAX_LENGTHS[field] || 255;
            checkLength(String(value), max, field);
        }
        sets.push(`\`${field}\` = ?`);
        params.push(value);
    }

    if (sets.length > 0) {
        if (Object.prototype.hasOwnProperty.call(body, 'card_reference') && body.card_reference !== null) {
            const candidate = normalizeCardReference(body.card_reference);
            const [conflict]: any = await pool.execute(
                'SELECT id FROM registraya_cd_contacts WHERE card_reference = ? AND id <> ? LIMIT 1',
                [candidate, id]
            );
            if (conflict[0]) {
                throw bibFail(409, 'card_reference_taken', 'La card_reference ya está reservada por otro contacto.');
            }
        }

        try {
            await pool.execute(
                `UPDATE registraya_cd_contacts SET ${sets.join(', ')} WHERE id = ? AND company_id = ? AND product_id = ?`,
                [...params, id, scope.company_id, scope.product_id]
            );
        } catch (err: any) {
            if (err?.code === 'ER_DUP_ENTRY') {
                throw bibFail(409, 'card_reference_taken', 'La card_reference ya está reservada por otro contacto.');
            }
            throw err;
        }
    }

    let identityChanged = false;
    if (body?.identity) {
        if (await attachContactIdentity(scope, id, body.identity)) identityChanged = true;
    }
    if (Array.isArray(body?.identities)) {
        for (const ident of body.identities) {
            if (await attachContactIdentity(scope, id, ident)) identityChanged = true;
        }
    }

    const changed = sets.length > 0 || identityChanged;
    const [rows]: any = await pool.execute('SELECT * FROM registraya_cd_contacts WHERE id = ? LIMIT 1', [id]);
    return { changed, contact: serializeContact(rows[0]) };
}

export async function getContactForEmission(contactId: string): Promise<any | null> {
    await ensureContactTables();
    const id = normalizeString(contactId);
    if (!id || !isUuid(id)) return null;
    const [rows]: any = await pool.execute('SELECT * FROM registraya_cd_contacts WHERE id = ? LIMIT 1', [id]);
    return rows[0] || null;
}

export async function checkCardReferenceAvailable(cardReference: string, contactId: string) {
    const [rows]: any = await pool.execute(
        'SELECT id FROM registraya_cd_contacts WHERE card_reference = ? AND id <> ? LIMIT 1',
        [cardReference, contactId || '']
    );
    if (rows[0]) {
        throw bibFail(409, 'card_reference_taken', 'La card_reference ya está reservada por otro contacto.');
    }
}

export async function saveContactEmission(contactId: string, cardReference: string, vcardRegistroId?: string | null) {
    try {
        if (vcardRegistroId) {
            await pool.execute(
                'UPDATE registraya_cd_contacts SET card_reference = ?, vcard_registro_id = ? WHERE id = ?',
                [cardReference, vcardRegistroId, contactId]
            );
        } else {
            await pool.execute('UPDATE registraya_cd_contacts SET card_reference = ? WHERE id = ?', [cardReference, contactId]);
        }
    } catch (err: any) {
        if (err?.code === 'ER_DUP_ENTRY') {
            throw bibFail(409, 'card_reference_taken', 'La card_reference ya está reservada por otro contacto.');
        }
        throw err;
    }
}

/* ------------------------------------------------------------------ */
/* Conversations                                                       */
/* ------------------------------------------------------------------ */

async function getConversationRow(scope: Scope, conversationId: string): Promise<any | null> {
    const id = normalizeString(conversationId);
    if (!id || !isUuid(id)) return null;
    const [rows]: any = await pool.execute(
        'SELECT * FROM registraya_cd_conversations WHERE id = ? AND company_id = ? AND product_id = ? LIMIT 1',
        [id, scope.company_id, scope.product_id]
    );
    return rows[0] || null;
}

export async function openConversation(body: any) {
    await ensureContactTables();
    const scope = assertScope(body);

    const connection_id = normalizeString(body?.connection_id ?? body?.connection);
    const provider = normalizeString(body?.provider).toLowerCase();
    const external_conversation_id = normalizeString(body?.external_conversation_id);
    const status = normalizeString(body?.status) || 'open';
    const opened_at = parseOptionalDate(body?.opened_at, 'opened_at') || new Date();
    const metadata = body?.metadata ?? null;

    if (!connection_id) throw bibFail(400, 'missing_connection_id', 'El campo "connection_id" es requerido.');
    if (!provider) throw bibFail(400, 'missing_provider', 'El campo "provider" es requerido.');
    checkLength(connection_id, 120, 'connection_id');
    checkLength(provider, 40, 'provider');
    checkLength(external_conversation_id, 191, 'external_conversation_id');
    checkLength(status, 30, 'status');

    if (external_conversation_id) {
        const [rows]: any = await pool.execute(
            `SELECT * FROM registraya_cd_conversations
             WHERE connection_id = ? AND provider = ? AND external_conversation_id = ?
             LIMIT 1`,
            [connection_id, provider, external_conversation_id]
        );
        const existing = rows[0];
        if (existing) {
            if (existing.company_id !== scope.company_id || existing.product_id !== scope.product_id) {
                throw bibFail(403, 'scope_mismatch', 'La conversación existe pero pertenece a otro ámbito.', 'DENIED');
            }
            return { repeated: true, conversation: serializeConversation(existing) };
        }
    }

    const contact = await resolveOrCreateContact(scope, body);
    const id = crypto.randomUUID();

    try {
        await pool.execute(
            `INSERT INTO registraya_cd_conversations
             (id, company_id, product_id, contact_id, connection_id, provider, external_conversation_id, status, opened_at, metadata)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                scope.company_id,
                scope.product_id,
                contact?.id || null,
                connection_id,
                provider,
                external_conversation_id || null,
                status,
                opened_at,
                serializeJson(metadata),
            ]
        );
    } catch (err: any) {
        if (err?.code === 'ER_DUP_ENTRY' && external_conversation_id) {
            const [rows]: any = await pool.execute(
                `SELECT * FROM registraya_cd_conversations
                 WHERE connection_id = ? AND provider = ? AND external_conversation_id = ?
                 LIMIT 1`,
                [connection_id, provider, external_conversation_id]
            );
            const raced = rows[0];
            if (raced && raced.company_id === scope.company_id && raced.product_id === scope.product_id) {
                return { repeated: true, conversation: serializeConversation(raced) };
            }
            throw bibFail(403, 'scope_mismatch', 'La conversación existe pero pertenece a otro ámbito.', 'DENIED');
        }
        throw err;
    }

    const [rows]: any = await pool.execute('SELECT * FROM registraya_cd_conversations WHERE id = ? LIMIT 1', [id]);
    return { repeated: false, conversation: serializeConversation(rows[0]), contact: serializeContact(contact) };
}

export async function readConversation(conversationId: string, query: any) {
    await ensureContactTables();
    const scope = assertScope(query);
    const conversation = await getConversationRow(scope, conversationId);
    if (!conversation) return { found: false, conversation: null, turns: [] };

    const includeTurns = query?.include_turns !== 'false' && query?.include_turns !== false;
    let turns: any[] = [];
    if (includeTurns) {
        const [turnRows]: any = await pool.execute(
            `SELECT * FROM registraya_cd_conversation_turns
             WHERE conversation_id = ? AND company_id = ? AND product_id = ?
             ORDER BY COALESCE(turn_at, created_at) ASC, id ASC LIMIT 500`,
            [conversation.id, scope.company_id, scope.product_id]
        );
        turns = turnRows.map(serializeTurn);
    }

    let contact: any = null;
    if (conversation.contact_id) {
        const contactRow = await getContactInScope(scope, conversation.contact_id);
        contact = serializeContact(contactRow);
    }

    return {
        found: true,
        conversation: serializeConversation(conversation),
        contact,
        turns,
    };
}

/* ------------------------------------------------------------------ */
/* Turns                                                               */
/* ------------------------------------------------------------------ */

export async function saveTurn(conversationId: string, body: any) {
    await ensureContactTables();
    const scope = assertScope(body);
    const conversation = await getConversationRow(scope, conversationId);
    if (!conversation) throw bibFail(404, 'conversation_not_found', 'Conversación no encontrada.');

    const turn_key = normalizeString(body?.turn_key);
    const input_event_id = normalizeString(body?.input_event_id);
    const trace_id = normalizeString(body?.trace_id);
    const state = normalizeString(body?.state) || 'received';
    const turn_at = truncateSeconds(parseOptionalDate(body?.turn_at, 'turn_at') || new Date());
    const metadata = body?.metadata ?? null;
    const metadataJson = serializeJson(metadata);

    checkLength(turn_key, 191, 'turn_key');
    checkLength(input_event_id, 36, 'input_event_id');
    checkLength(trace_id, 36, 'trace_id');
    checkLength(state, 40, 'state');

    if (turn_key) {
        const [rows]: any = await pool.execute(
            'SELECT * FROM registraya_cd_conversation_turns WHERE conversation_id = ? AND turn_key = ? LIMIT 1',
            [conversation.id, turn_key]
        );
        const existing = rows[0];
        if (existing) {
            const same =
                (existing.input_event_id || '') === input_event_id &&
                (existing.trace_id || '') === trace_id &&
                (existing.metadata || null) === metadataJson;
            if (!same) {
                throw bibFail(409, 'conflict', 'Ya existe un turno con ese turn_key pero con contenido incompatible.');
            }
            return { repeated: true, turn: serializeTurn(existing) };
        }
    }

    const id = crypto.randomUUID();
    try {
        await pool.execute(
            `INSERT INTO registraya_cd_conversation_turns
             (id, conversation_id, company_id, product_id, turn_key, input_event_id, trace_id, state, turn_at, metadata)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                id,
                conversation.id,
                scope.company_id,
                scope.product_id,
                turn_key || null,
                input_event_id || null,
                trace_id || null,
                state,
                turn_at,
                metadataJson,
            ]
        );
    } catch (err: any) {
        if (err?.code === 'ER_DUP_ENTRY' && turn_key) {
            const [rows]: any = await pool.execute(
                'SELECT * FROM registraya_cd_conversation_turns WHERE conversation_id = ? AND turn_key = ? LIMIT 1',
                [conversation.id, turn_key]
            );
            const raced = rows[0];
            if (raced) {
                const same =
                    (raced.input_event_id || '') === input_event_id &&
                    (raced.trace_id || '') === trace_id &&
                    (raced.metadata || null) === metadataJson;
                if (same) return { repeated: true, turn: serializeTurn(raced) };
            }
            throw bibFail(409, 'conflict', 'Ya existe un turno con ese turn_key pero con contenido incompatible.');
        }
        throw err;
    }

    const [rows]: any = await pool.execute('SELECT * FROM registraya_cd_conversation_turns WHERE id = ? LIMIT 1', [id]);
    return { repeated: false, turn: serializeTurn(rows[0]) };
}

export async function updateTurnState(conversationId: string, turnId: string, body: any) {
    await ensureContactTables();
    const scope = assertScope(body);
    const conversation = await getConversationRow(scope, conversationId);
    if (!conversation) throw bibFail(404, 'conversation_not_found', 'Conversación no encontrada.');

    const id = normalizeString(turnId);
    if (!id || !isUuid(id)) throw bibFail(404, 'turn_not_found', 'Turno no encontrado.');
    const state = normalizeString(body?.state);
    if (!state) throw bibFail(400, 'missing_state', 'El campo "state" es requerido.');
    checkLength(state, 40, 'state');

    const [existingRows]: any = await pool.execute(
        `SELECT * FROM registraya_cd_conversation_turns
         WHERE id = ? AND conversation_id = ? AND company_id = ? AND product_id = ? LIMIT 1`,
        [id, conversation.id, scope.company_id, scope.product_id]
    );
    const existing = existingRows[0];
    if (!existing) throw bibFail(404, 'turn_not_found', 'Turno no encontrado.');

    if (existing.state === state) {
        return { repeated: true, turn: serializeTurn(existing) };
    }

    await pool.execute(
        'UPDATE registraya_cd_conversation_turns SET state = ? WHERE id = ? AND conversation_id = ? AND company_id = ? AND product_id = ?',
        [state, id, conversation.id, scope.company_id, scope.product_id]
    );
    const [rows]: any = await pool.execute('SELECT * FROM registraya_cd_conversation_turns WHERE id = ? LIMIT 1', [id]);
    return { repeated: false, turn: serializeTurn(rows[0]) };
}

/* ------------------------------------------------------------------ */
/* Messages + display                                                  */
/* ------------------------------------------------------------------ */

async function ensureDisplayRow(conn: any, message: any, shownAt: Date, displayKey: string | null) {
    const [rows]: any = await conn.execute('SELECT * FROM registraya_cd_message_display WHERE message_id = ? LIMIT 1', [message.id]);
    if (rows[0]) return rows[0];
    try {
        await conn.execute(
            `INSERT INTO registraya_cd_message_display
             (id, message_id, conversation_id, company_id, product_id, display_key, shown_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                crypto.randomUUID(),
                message.id,
                message.conversation_id,
                message.company_id,
                message.product_id,
                displayKey,
                shownAt,
            ]
        );
    } catch (err: any) {
        if (err?.code !== 'ER_DUP_ENTRY') throw err;
    }
    const [after]: any = await conn.execute('SELECT * FROM registraya_cd_message_display WHERE message_id = ? LIMIT 1', [message.id]);
    return after[0];
}

export async function saveMessage(conversationId: string, body: any) {
    await ensureContactTables();
    const scope = assertScope(body);
    const conversation = await getConversationRow(scope, conversationId);
    if (!conversation) throw bibFail(404, 'conversation_not_found', 'Conversación no encontrada.');

    const role = normalizeString(body?.role).toLowerCase();
    const raw_text = typeof body?.raw_text === 'string' ? body.raw_text : normalizeString(body?.raw_text);
    const turn_id = normalizeString(body?.turn_id);
    const message_key = normalizeString(body?.message_key);
    const displayed = parseBoolean(body?.shown) === true;
    const shown_at = parseOptionalDate(body?.shown_at, 'shown_at') || new Date();
    const display_key = normalizeString(body?.display_key) || message_key || null;
    const metadataJson = serializeJson(body?.metadata ?? null);

    if (role !== 'user' && role !== 'assistant') {
        throw bibFail(400, 'invalid_role', 'El campo "role" debe ser "user" o "assistant".');
    }
    if (!raw_text) throw bibFail(400, 'missing_raw_text', 'El campo "raw_text" es requerido.');
    if (raw_text.length > 500000) throw bibFail(400, 'invalid_length', 'El campo "raw_text" es demasiado largo.');
    checkLength(message_key, 191, 'message_key');
    if (display_key) checkLength(display_key, 191, 'display_key');

    if (turn_id) {
        if (!isUuid(turn_id)) throw bibFail(400, 'invalid_turn_id', '"turn_id" debe ser un UUID válido.');
        const [turnRows]: any = await pool.execute(
            `SELECT id FROM registraya_cd_conversation_turns
             WHERE id = ? AND conversation_id = ? AND company_id = ? AND product_id = ? LIMIT 1`,
            [turn_id, conversation.id, scope.company_id, scope.product_id]
        );
        if (!turnRows[0]) throw bibFail(400, 'turn_not_found', 'El turno indicado no existe en esta conversación.');
    }

    if (message_key) {
        const [rows]: any = await pool.execute(
            'SELECT * FROM registraya_cd_conversation_messages WHERE conversation_id = ? AND message_key = ? LIMIT 1',
            [conversation.id, message_key]
        );
        const existing = rows[0];
        if (existing) {
            const same =
                existing.role === role &&
                existing.raw_text === raw_text &&
                (existing.turn_id || null) === (turn_id || null);
            if (!same) {
                throw bibFail(409, 'conflict', 'Ya existe un mensaje con ese message_key pero con contenido incompatible.');
            }
            const conn = await pool.getConnection();
            try {
                const display = displayed ? await ensureDisplayRow(conn, existing, shown_at, display_key) : null;
                const [displayRows]: any = await conn.execute(
                    'SELECT * FROM registraya_cd_message_display WHERE message_id = ? LIMIT 1',
                    [existing.id]
                );
                const resultRow = { ...existing, display_id: display?.id || displayRows[0]?.id || null, shown_at: display?.shown_at || displayRows[0]?.shown_at || null };
                return { repeated: true, message: serializeMessage(resultRow) };
            } finally {
                conn.release();
            }
        }
    }

    const id = crypto.randomUUID();
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        try {
            await conn.execute(
                `INSERT INTO registraya_cd_conversation_messages
                 (id, conversation_id, turn_id, company_id, product_id, role, raw_text, message_key, metadata)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    id,
                    conversation.id,
                    turn_id || null,
                    scope.company_id,
                    scope.product_id,
                    role,
                    raw_text,
                    message_key || null,
                    metadataJson,
                ]
            );
        } catch (err: any) {
            await conn.rollback();
            if (err?.code === 'ER_DUP_ENTRY' && message_key) {
                const [rows]: any = await pool.execute(
                    'SELECT * FROM registraya_cd_conversation_messages WHERE conversation_id = ? AND message_key = ? LIMIT 1',
                    [conversation.id, message_key]
                );
                const raced = rows[0];
                if (raced && raced.role === role && raced.raw_text === raw_text && (raced.turn_id || null) === (turn_id || null)) {
                    return { repeated: true, message: serializeMessage(raced) };
                }
                throw bibFail(409, 'conflict', 'Ya existe un mensaje con ese message_key pero con contenido incompatible.');
            }
            throw err;
        }

        let display: any = null;
        if (displayed) {
            const [msgRows]: any = await conn.execute('SELECT * FROM registraya_cd_conversation_messages WHERE id = ? LIMIT 1', [id]);
            display = await ensureDisplayRow(conn, msgRows[0], shown_at, display_key);
        }
        await conn.commit();

        const [msgRows]: any = await pool.execute('SELECT * FROM registraya_cd_conversation_messages WHERE id = ? LIMIT 1', [id]);
        return {
            repeated: false,
            message: serializeMessage({ ...msgRows[0], display_id: display?.id || null, shown_at: display?.shown_at || null }),
        };
    } catch (err) {
        try { await conn.rollback(); } catch {}
        throw err;
    } finally {
        conn.release();
    }
}

export async function listMessages(conversationId: string, query: any) {
    await ensureContactTables();
    const scope = assertScope(query);
    const conversation = await getConversationRow(scope, conversationId);
    if (!conversation) throw bibFail(404, 'conversation_not_found', 'Conversación no encontrada.');

    const onlyDisplayed = query?.only_displayed === 'true' || query?.only_displayed === true || query?.displayed_only === 'true';
    const page = Math.max(1, Math.floor(Number(query?.page) || 1));
    const limit = Math.min(Math.max(Math.floor(Number(query?.limit) || 50), 1), 200);
    const offset = (page - 1) * limit;

    const where = ['m.conversation_id = ?', 'm.company_id = ?', 'm.product_id = ?'];
    const params: any[] = [conversation.id, scope.company_id, scope.product_id];
    if (onlyDisplayed) where.push('d.id IS NOT NULL');
    const whereSql = where.join(' AND ');

    const [countRows]: any = await pool.execute(
        `SELECT COUNT(*) AS total
         FROM registraya_cd_conversation_messages m
         LEFT JOIN registraya_cd_message_display d ON d.message_id = m.id
         WHERE ${whereSql}`,
        params
    );
    const total = Number(countRows[0]?.total || 0);

    const [rows]: any = await pool.execute(
        `SELECT m.*, d.id AS display_id, d.shown_at AS shown_at
         FROM registraya_cd_conversation_messages m
         LEFT JOIN registraya_cd_message_display d ON d.message_id = m.id
         WHERE ${whereSql}
         ORDER BY m.created_at ASC, m.id ASC
         LIMIT ${limit} OFFSET ${offset}`,
        params
    );

    return {
        messages: rows.map(serializeMessage),
        pagination: { page, limit, total, has_more: offset + rows.length < total },
    };
}

/* ------------------------------------------------------------------ */
/* Product dossier + correction witness                                */
/* ------------------------------------------------------------------ */

export async function saveDossier(body: any) {
    await ensureContactTables();
    const scope = assertScope(body);

    const card_reference = normalizeString(body?.card_reference);
    if (!card_reference) throw bibFail(400, 'missing_card_reference', 'El campo "card_reference" es requerido.');
    checkLength(card_reference, 255, 'card_reference');

    const evidence_chain = serializeJson(body?.evidence_chain);
    if (!evidence_chain) {
        throw bibFail(400, 'missing_evidence_chain', 'El campo "evidence_chain" (evidencia H5) es obligatorio.');
    }

    const witnessInput = body?.correction_witness;
    if (!witnessInput || typeof witnessInput !== 'object') {
        throw bibFail(400, 'missing_correction_witness', 'El campo "correction_witness" es obligatorio para guardar la ficha.');
    }
    const reason = normalizeString(witnessInput.reason);
    const actor = normalizeString(witnessInput.actor);
    if (!reason || !actor) {
        throw bibFail(400, 'invalid_correction_witness', 'El testigo requiere "reason" y "actor".');
    }
    checkLength(reason, 500, 'correction_witness.reason');
    checkLength(actor, 191, 'correction_witness.actor');
    const evidence_ref = normalizeString(witnessInput.evidence_ref) || null;
    if (evidence_ref) checkLength(evidence_ref, 255, 'correction_witness.evidence_ref');

    const contact_id = normalizeString(body?.contact_id) || null;
    if (contact_id) {
        const contact = await getContactInScope(scope, contact_id);
        if (!contact) throw bibFail(400, 'contact_not_found', 'El contacto indicado no existe en este ámbito.');
    }

    const finalidad = body?.finalidad ?? null;
    const titular = body?.titular ?? null;
    const origen_resolucion = body?.origen_resolucion ?? null;
    const doubt_id = body?.doubt_id ?? null;

    const newValues = {
        finalidad,
        titular,
        origen_resolucion,
        doubt_id,
        evidence_chain: body?.evidence_chain ?? null,
    };

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [currentRows]: any = await conn.execute(
            `SELECT * FROM registraya_cd_product_dossiers
             WHERE company_id = ? AND product_id = ? AND card_reference = ? AND is_current = 1
             ORDER BY version DESC LIMIT 1 FOR UPDATE`,
            [scope.company_id, scope.product_id, card_reference]
        );
        const current = currentRows[0] || null;

        const previousValues = current
            ? {
                  finalidad: current.finalidad ?? null,
                  titular: current.titular ?? null,
                  origen_resolucion: current.origen_resolucion ?? null,
                  doubt_id: current.doubt_id ?? null,
                  evidence_chain: current.evidence_chain ?? null,
              }
            : null;

        let changedFields: string[] = Array.isArray(witnessInput.changed_fields)
            ? witnessInput.changed_fields.map((f: any) => String(f))
            : [];
        if (changedFields.length === 0) {
            changedFields = Object.keys(newValues).filter((key) => {
                const before = previousValues ? JSON.stringify((previousValues as any)[key]) : null;
                const after = JSON.stringify((newValues as any)[key]);
                return before !== after;
            });
        }

        const newVersion = current ? Number(current.version) + 1 : 1;
        const previousVersion = current ? Number(current.version) : null;
        const dossierId = crypto.randomUUID();
        const witnessId = crypto.randomUUID();
        const witnessed_at = parseOptionalDate(witnessInput.witnessed_at, 'correction_witness.witnessed_at') || new Date();

        if (current) {
            await conn.execute(
                `UPDATE registraya_cd_product_dossiers SET is_current = 0
                 WHERE company_id = ? AND product_id = ? AND card_reference = ? AND is_current = 1`,
                [scope.company_id, scope.product_id, card_reference]
            );
        }

        await conn.execute(
            `INSERT INTO registraya_cd_product_dossiers
             (id, company_id, product_id, contact_id, card_reference, finalidad, titular, origen_resolucion, doubt_id,
              evidence_chain, version, is_current, witness_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
            [
                dossierId,
                scope.company_id,
                scope.product_id,
                contact_id || current?.contact_id || null,
                card_reference,
                finalidad === null ? null : String(finalidad),
                titular === null ? null : String(titular),
                origen_resolucion === null ? null : String(origen_resolucion),
                doubt_id === null ? null : String(doubt_id),
                evidence_chain,
                newVersion,
                witnessId,
            ]
        );

        await conn.execute(
            `INSERT INTO registraya_cd_correction_witnesses
             (id, dossier_id, company_id, product_id, previous_version, new_version, changed_fields,
              previous_values, new_values, reason, evidence_ref, actor, witnessed_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                witnessId,
                dossierId,
                scope.company_id,
                scope.product_id,
                previousVersion,
                newVersion,
                JSON.stringify(changedFields),
                previousValues ? JSON.stringify(previousValues) : null,
                JSON.stringify(newValues),
                reason,
                evidence_ref,
                actor,
                witnessed_at,
            ]
        );

        await conn.commit();

        const [dossierRows]: any = await pool.execute('SELECT * FROM registraya_cd_product_dossiers WHERE id = ? LIMIT 1', [dossierId]);
        const [witnessRows]: any = await pool.execute('SELECT * FROM registraya_cd_correction_witnesses WHERE id = ? LIMIT 1', [witnessId]);

        return {
            dossier: serializeDossier(dossierRows[0]),
            correction_witness: serializeWitness(witnessRows[0]),
            changed_fields: changedFields,
        };
    } catch (err) {
        try { await conn.rollback(); } catch {}
        throw err;
    } finally {
        conn.release();
    }
}

export async function readDossiers(query: any) {
    await ensureContactTables();
    const scope = assertScope(query);

    const where = ['company_id = ?', 'product_id = ?'];
    const params: any[] = [scope.company_id, scope.product_id];
    const card_reference = normalizeString(query?.card_reference ?? query?.card_slug);
    const contact_id = normalizeString(query?.contact_id);
    if (card_reference) {
        where.push('card_reference = ?');
        params.push(card_reference);
    }
    if (contact_id) {
        if (!isUuid(contact_id)) throw bibFail(400, 'invalid_contact_id', '"contact_id" debe ser un UUID válido.');
        where.push('contact_id = ?');
        params.push(contact_id);
    }

    const [rows]: any = await pool.execute(
        `SELECT * FROM registraya_cd_v_crm_product_dossier
         WHERE ${where.join(' AND ')}
         ORDER BY updated_at DESC, id DESC LIMIT 100`,
        params
    );
    return { dossiers: rows.map(serializeDossier) };
}

export async function readDossierHistory(query: any) {
    await ensureContactTables();
    const scope = assertScope(query);

    const where = ['d.company_id = ?', 'd.product_id = ?'];
    const params: any[] = [scope.company_id, scope.product_id];
    const card_reference = normalizeString(query?.card_reference ?? query?.card_slug);
    if (!card_reference) {
        throw bibFail(400, 'missing_card_reference', 'El parámetro "card_reference" es requerido para consultar el historial.');
    }
    where.push('d.card_reference = ?');
    params.push(card_reference);
    const contact_id = normalizeString(query?.contact_id);
    if (contact_id) {
        if (!isUuid(contact_id)) throw bibFail(400, 'invalid_contact_id', '"contact_id" debe ser un UUID válido.');
        where.push('d.contact_id = ?');
        params.push(contact_id);
    }

    const page = Math.max(1, Math.floor(Number(query?.page) || 1));
    const limit = Math.min(Math.max(Math.floor(Number(query?.limit) || 50), 1), 200);
    const offset = (page - 1) * limit;
    const whereSql = where.join(' AND ');

    const [countRows]: any = await pool.execute(
        `SELECT COUNT(*) AS total FROM registraya_cd_product_dossiers d WHERE ${whereSql}`,
        params
    );
    const total = Number(countRows[0]?.total || 0);

    const [rows]: any = await pool.execute(
        `SELECT d.*,
                w.id AS w_id, w.previous_version AS w_previous_version, w.new_version AS w_new_version,
                w.changed_fields AS w_changed_fields, w.previous_values AS w_previous_values,
                w.new_values AS w_new_values, w.reason AS w_reason, w.evidence_ref AS w_evidence_ref,
                w.actor AS w_actor, w.witnessed_at AS w_witnessed_at,
                w.created_at AS w_created_at, w.updated_at AS w_updated_at
         FROM registraya_cd_product_dossiers d
         LEFT JOIN registraya_cd_correction_witnesses w ON w.id = d.witness_id
         WHERE ${whereSql}
         ORDER BY d.version DESC, d.created_at DESC
         LIMIT ${limit} OFFSET ${offset}`,
        params
    );

    const versions = rows.map((row: any) => ({
        ...serializeDossier(row),
        is_current: Number(row.is_current) === 1,
        correction_witness: row.w_id
            ? serializeWitness({
                  id: row.w_id,
                  dossier_id: row.id,
                  company_id: row.company_id,
                  product_id: row.product_id,
                  previous_version: row.w_previous_version,
                  new_version: row.w_new_version,
                  changed_fields: row.w_changed_fields,
                  previous_values: row.w_previous_values,
                  new_values: row.w_new_values,
                  reason: row.w_reason,
                  evidence_ref: row.w_evidence_ref,
                  actor: row.w_actor,
                  witnessed_at: row.w_witnessed_at,
              })
            : null,
    }));

    return {
        card_reference,
        versions,
        pagination: { page, limit, total, has_more: offset + rows.length < total },
    };
}

/* ------------------------------------------------------------------ */
/* Card email choice                                                   */
/* ------------------------------------------------------------------ */

async function getEmailChoiceRow(scope: Scope, cardReference: string): Promise<any | null> {
    const [rows]: any = await pool.execute(
        'SELECT * FROM registraya_cd_card_email_choices WHERE company_id = ? AND product_id = ? AND card_reference = ? LIMIT 1',
        [scope.company_id, scope.product_id, cardReference]
    );
    return rows[0] || null;
}

export async function saveCardEmailChoice(body: any) {
    await ensureContactTables();
    const scope = assertScope(body);

    const card_reference = normalizeString(body?.card_reference);
    if (!card_reference) throw bibFail(400, 'missing_card_reference', 'El campo "card_reference" es requerido.');
    checkLength(card_reference, 255, 'card_reference');

    // El correo del cliente siempre es público: publish queda fijo en true.
    // Se acepta omitido (default true) o true; false se rechaza.
    if (body?.publish !== undefined && body?.publish !== null) {
        const parsedPublish = parseBoolean(body.publish);
        if (parsedPublish === null) {
            throw bibFail(400, 'invalid_publish', 'El campo "publish" debe ser booleano.');
        }
        if (parsedPublish === false) {
            throw bibFail(400, 'publish_not_allowed', 'El correo del cliente siempre es público: "publish" debe ser true u omitirse.');
        }
    }
    const publish = true;

    const chosen_at = parseOptionalDate(body?.chosen_at, 'chosen_at') || new Date();
    const email = normalizeString(body?.email) || null;
    if (email) checkLength(email, 255, 'email');
    const decision_key = normalizeString(body?.decision_key) || null;
    if (decision_key) checkLength(decision_key, 191, 'decision_key');
    const contact_id = normalizeString(body?.contact_id) || null;
    if (contact_id) {
        const contact = await getContactInScope(scope, contact_id);
        if (!contact) throw bibFail(400, 'contact_not_found', 'El contacto indicado no existe en este ámbito.');
    }

    const existing = await getEmailChoiceRow(scope, card_reference);
    if (existing) {
        if (decision_key && existing.decision_key === decision_key) {
            const same = (Number(existing.publish) === 1) === publish && (existing.email || null) === email;
            if (!same) {
                throw bibFail(409, 'conflict', 'Ya existe una decisión con ese decision_key pero con contenido incompatible.');
            }
            return { repeated: true, choice: serializeEmailChoice(existing) };
        }
        await pool.execute(
            `UPDATE registraya_cd_card_email_choices
             SET publish = ?, chosen_at = ?, email = COALESCE(?, email), decision_key = COALESCE(?, decision_key),
                 contact_id = COALESCE(?, contact_id)
             WHERE id = ?`,
            [publish ? 1 : 0, chosen_at, email, decision_key, contact_id, existing.id]
        );
        const [rows]: any = await pool.execute('SELECT * FROM registraya_cd_card_email_choices WHERE id = ? LIMIT 1', [existing.id]);
        return { repeated: false, choice: serializeEmailChoice(rows[0]) };
    }

    const id = crypto.randomUUID();
    try {
        await pool.execute(
            `INSERT INTO registraya_cd_card_email_choices
             (id, company_id, product_id, contact_id, card_reference, email, publish, chosen_at, decision_key)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [id, scope.company_id, scope.product_id, contact_id, card_reference, email, publish ? 1 : 0, chosen_at, decision_key]
        );
    } catch (err: any) {
        if (err?.code === 'ER_DUP_ENTRY') {
            const raced = await getEmailChoiceRow(scope, card_reference);
            if (raced) return { repeated: true, choice: serializeEmailChoice(raced) };
        }
        throw err;
    }

    const [rows]: any = await pool.execute('SELECT * FROM registraya_cd_card_email_choices WHERE id = ? LIMIT 1', [id]);
    return { repeated: false, choice: serializeEmailChoice(rows[0]) };
}

export async function readCardEmailChoices(query: any) {
    await ensureContactTables();
    const scope = assertScope(query);

    const where = ['company_id = ?', 'product_id = ?'];
    const params: any[] = [scope.company_id, scope.product_id];
    const card_reference = normalizeString(query?.card_reference ?? query?.card_slug);
    const contact_id = normalizeString(query?.contact_id);
    if (card_reference) {
        where.push('card_reference = ?');
        params.push(card_reference);
    }
    if (contact_id) {
        if (!isUuid(contact_id)) throw bibFail(400, 'invalid_contact_id', '"contact_id" debe ser un UUID válido.');
        where.push('contact_id = ?');
        params.push(contact_id);
    }

    const [rows]: any = await pool.execute(
        `SELECT * FROM registraya_cd_card_email_choices
         WHERE ${where.join(' AND ')}
         ORDER BY updated_at DESC, id DESC LIMIT 100`,
        params
    );
    return { choices: rows.map(serializeEmailChoice) };
}

/* ------------------------------------------------------------------ */
/* Auditoría                                                           */
/* ------------------------------------------------------------------ */

export async function logBibliotecarioAccess(entry: {
    trace_id: string;
    operation: string;
    company_id?: string | null;
    product_id?: string | null;
    result_status: BibStatus;
    code?: string | null;
    http_status?: number | null;
    detail?: string | null;
}) {
    try {
        await ensureContactTables();
        await pool.execute(
            `INSERT INTO bibliotecario_access_log
             (id, trace_id, operation, company_id, product_id, result_status, code, http_status, detail)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                crypto.randomUUID(),
                entry.trace_id,
                entry.operation.slice(0, 80),
                entry.company_id && isUuid(entry.company_id) ? entry.company_id : null,
                entry.product_id && isUuid(entry.product_id) ? entry.product_id : null,
                entry.result_status,
                entry.code || null,
                entry.http_status ?? null,
                entry.detail ? entry.detail.slice(0, 2000) : null,
            ]
        );
    } catch (err) {
        console.error('[bibliotecario] No se pudo escribir bibliotecario_access_log:', err);
    }
}

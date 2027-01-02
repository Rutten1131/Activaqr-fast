import crypto from 'crypto';
import pool from '@/lib/db';

export type VcardRequestStatus = 'received' | 'accepted' | 'sent' | 'delivered' | 'failed' | 'rejected';

const ALLOWED_ATTEMPT_STATUSES = new Set(['accepted', 'sent', 'delivered', 'failed', 'rejected', 'pending']);

let ensuringTables: Promise<void> | null = null;

function bibliotecarioError(message: string, status: number, code: string) {
    const err: any = new Error(message);
    err.status = status;
    err.code = code;
    return err;
}

export async function ensureBibliotecarioTables(): Promise<void> {
    if (!ensuringTables) {
        ensuringTables = (async () => {
            await pool.execute(`
                CREATE TABLE IF NOT EXISTS registraya_vcard_requests (
                    id CHAR(36) NOT NULL PRIMARY KEY,
                    connection_id VARCHAR(120) NOT NULL,
                    provider VARCHAR(40) NOT NULL,
                    message_id VARCHAR(191) NOT NULL,
                    card_reference VARCHAR(255) NOT NULL,
                    vcard_registro_id VARCHAR(36) NULL,
                    sender_ref VARCHAR(191) NOT NULL,
                    requested_at DATETIME NULL,
                    content_hash CHAR(64) NOT NULL,
                    status VARCHAR(30) NOT NULL DEFAULT 'received',
                    last_attempt_id VARCHAR(120) NULL,
                    raw_payload LONGTEXT NULL,
                    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    UNIQUE KEY uniq_request_idempotency (connection_id, provider, message_id, card_reference),
                    KEY idx_request_connection_created (connection_id, created_at),
                    KEY idx_request_card_reference (card_reference),
                    KEY idx_request_sender_ref (sender_ref),
                    KEY idx_request_status (status)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            `);
            await pool.execute(`
                CREATE TABLE IF NOT EXISTS registraya_vcard_request_attempts (
                    id CHAR(36) NOT NULL PRIMARY KEY,
                    request_id CHAR(36) NOT NULL,
                    attempt_id VARCHAR(120) NOT NULL,
                    status VARCHAR(30) NOT NULL,
                    occurred_at DATETIME NULL,
                    evidence LONGTEXT NULL,
                    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    UNIQUE KEY uniq_request_attempt (request_id, attempt_id),
                    KEY idx_attempt_request_id (request_id),
                    KEY idx_attempt_status (status)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            `);
        })().catch((err) => {
            ensuringTables = null;
            throw err;
        });
    }
    return ensuringTables;
}

function normalizeString(value: any): string {
    return String(value ?? '').trim();
}

function parseOptionalDate(value: any, fieldName: string): Date | null {
    if (value === undefined || value === null || value === '') return null;
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) {
        throw bibliotecarioError(`El campo "${fieldName}" no es una fecha/hora válida.`, 400, 'invalid_date');
    }
    return d;
}

function toIso(value: any): string | null {
    if (!value) return null;
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return typeof value === 'string' ? value : null;
    return d.toISOString();
}

function serializeAttempt(row: any) {
    return {
        id: row.id,
        request_id: row.request_id,
        attempt_id: row.attempt_id,
        status: row.status,
        occurred_at: toIso(row.occurred_at),
        evidence: row.evidence || null,
        created_at: toIso(row.created_at),
        updated_at: toIso(row.updated_at),
    };
}

function serializeRequest(row: any, attempts?: any[]) {
    const out: any = {
        id: row.id,
        connection_id: row.connection_id,
        provider: row.provider,
        message_id: row.message_id,
        card_reference: row.card_reference,
        vcard_registro_id: row.vcard_registro_id || null,
        sender_ref: row.sender_ref,
        requested_at: toIso(row.requested_at),
        status: row.status,
        last_attempt_id: row.last_attempt_id || null,
        created_at: toIso(row.created_at),
        updated_at: toIso(row.updated_at),
    };
    if (attempts) out.attempts = attempts.map(serializeAttempt);
    return out;
}

function buildContentHash(data: {
    connection_id: string;
    provider: string;
    message_id: string;
    card_reference: string;
    sender_ref: string;
    requested_at: Date | null;
    metadata: any;
}) {
    return crypto
        .createHash('sha256')
        .update(JSON.stringify({
            connection_id: data.connection_id,
            provider: data.provider,
            message_id: data.message_id,
            card_reference: data.card_reference,
            sender_ref: data.sender_ref,
            requested_at: data.requested_at ? data.requested_at.toISOString() : null,
            metadata: data.metadata ?? null,
        }))
        .digest('hex');
}

export async function registerVcardRequest(body: any) {
    await ensureBibliotecarioTables();

    const connection_id = normalizeString(body?.connection_id ?? body?.connection);
    const provider = normalizeString(body?.provider).toLowerCase();
    const message_id = normalizeString(body?.message_id);
    const card_reference = normalizeString(body?.card_reference ?? body?.card_slug ?? body?.reference);
    const sender_ref = normalizeString(body?.sender_ref ?? body?.sender);
    const requested_at = parseOptionalDate(body?.requested_at ?? body?.occurred_at, 'requested_at');
    const metadata = body?.metadata ?? null;

    if (!connection_id) throw bibliotecarioError('El campo "connection_id" es requerido.', 400, 'missing_connection_id');
    if (!provider) throw bibliotecarioError('El campo "provider" es requerido.', 400, 'missing_provider');
    if (!message_id) throw bibliotecarioError('El campo "message_id" es requerido.', 400, 'missing_message_id');
    if (!card_reference) throw bibliotecarioError('El campo "card_reference" es requerido.', 400, 'missing_card_reference');
    if (!sender_ref) throw bibliotecarioError('El campo "sender_ref" es requerido.', 400, 'missing_sender_ref');
    if (connection_id.length > 120 || provider.length > 40 || message_id.length > 191 || card_reference.length > 255 || sender_ref.length > 191) {
        throw bibliotecarioError('Uno de los campos excede el largo permitido.', 400, 'invalid_length');
    }

    const content_hash = buildContentHash({ connection_id, provider, message_id, card_reference, sender_ref, requested_at, metadata });

    const [existingRows]: any = await pool.execute(
        `SELECT * FROM registraya_vcard_requests
         WHERE connection_id = ? AND provider = ? AND message_id = ? AND card_reference = ?
         LIMIT 1`,
        [connection_id, provider, message_id, card_reference]
    );
    const existing = existingRows[0];
    if (existing) {
        if (existing.content_hash !== content_hash) {
            throw bibliotecarioError(
                'Ya existe una solicitud con la misma conexión/proveedor/mensaje/tarjeta pero con contenido incompatible.',
                409,
                'conflict'
            );
        }
        return { repeated: true, request: serializeRequest(existing) };
    }

    const [vcardRows]: any = await pool.execute(
        `SELECT v.id
         FROM registraya_vcard_registros v
         LEFT JOIN registraya_cd_contacts c ON c.vcard_registro_id = v.id
         WHERE v.slug = ? OR c.card_reference = ?
         LIMIT 1`,
        [card_reference, card_reference]
    );
    const vcard_registro_id = vcardRows[0]?.id || null;

    const id = crypto.randomUUID();
    const status: VcardRequestStatus = 'received';
    const rawPayload = JSON.stringify({ metadata, request: body });

    try {
        await pool.execute(
            `INSERT INTO registraya_vcard_requests
             (id, connection_id, provider, message_id, card_reference, vcard_registro_id, sender_ref, requested_at, content_hash, status, raw_payload)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [id, connection_id, provider, message_id, card_reference, vcard_registro_id, sender_ref, requested_at, content_hash, status, rawPayload.slice(0, 60000)]
        );
    } catch (err: any) {
        if (err?.code === 'ER_DUP_ENTRY') {
            const [racedRows]: any = await pool.execute(
                `SELECT * FROM registraya_vcard_requests
                 WHERE connection_id = ? AND provider = ? AND message_id = ? AND card_reference = ?
                 LIMIT 1`,
                [connection_id, provider, message_id, card_reference]
            );
            const raced = racedRows[0];
            if (raced && raced.content_hash === content_hash) {
                return { repeated: true, request: serializeRequest(raced) };
            }
            throw bibliotecarioError(
                'Ya existe una solicitud con la misma conexión/proveedor/mensaje/tarjeta pero con contenido incompatible.',
                409,
                'conflict'
            );
        }
        throw err;
    }

    const [rows]: any = await pool.execute('SELECT * FROM registraya_vcard_requests WHERE id = ? LIMIT 1', [id]);
    return { repeated: false, request: serializeRequest(rows[0]) };
}

export async function registerVcardRequestAttempt(requestId: string, body: any) {
    await ensureBibliotecarioTables();

    const id = normalizeString(requestId);
    if (!id) throw bibliotecarioError('El ID de solicitud es requerido.', 400, 'missing_request_id');

    const [requestRows]: any = await pool.execute('SELECT * FROM registraya_vcard_requests WHERE id = ? LIMIT 1', [id]);
    const request = requestRows[0];
    if (!request) throw bibliotecarioError('Solicitud de vCard no encontrada.', 404, 'request_not_found');

    const attempt_id = normalizeString(body?.attempt_id);
    const status = normalizeString(body?.status).toLowerCase();
    const occurred_at = parseOptionalDate(body?.occurred_at ?? body?.date, 'occurred_at') || new Date();
    const evidenceRaw = body?.evidence;
    let evidence: string | null = null;
    if (evidenceRaw !== undefined && evidenceRaw !== null) {
        evidence = typeof evidenceRaw === 'string' ? evidenceRaw : JSON.stringify(evidenceRaw);
        if (evidence.length > 60000) {
            throw bibliotecarioError('El campo "evidence" es demasiado largo.', 400, 'invalid_evidence');
        }
    }

    if (!attempt_id) throw bibliotecarioError('El campo "attempt_id" es requerido.', 400, 'missing_attempt_id');
    if (attempt_id.length > 120) throw bibliotecarioError('El campo "attempt_id" excede el largo permitido.', 400, 'invalid_length');
    if (!status || !ALLOWED_ATTEMPT_STATUSES.has(status)) {
        throw bibliotecarioError('El campo "status" debe ser: accepted, sent, delivered, failed, rejected o pending.', 400, 'invalid_status');
    }

    const [existingRows]: any = await pool.execute(
        'SELECT * FROM registraya_vcard_request_attempts WHERE request_id = ? AND attempt_id = ? LIMIT 1',
        [id, attempt_id]
    );
    const existing = existingRows[0];
    if (existing) {
        // Se compara contenido estable (status + evidence); occurred_at no se compara
        // porque si se omite se genera en cada llamada y MySQL lo redondea a segundos.
        const same =
            existing.status === status &&
            (existing.evidence || null) === evidence;
        if (!same) {
            throw bibliotecarioError(
                'Ya existe un intento con ese attempt_id pero con contenido incompatible.',
                409,
                'conflict'
            );
        }
        return { repeated: true, attempt: serializeAttempt(existing), request_status: request.status };
    }

    const attemptId = crypto.randomUUID();
    try {
        await pool.execute(
            `INSERT INTO registraya_vcard_request_attempts
             (id, request_id, attempt_id, status, occurred_at, evidence)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [attemptId, id, attempt_id, status, occurred_at, evidence]
        );
    } catch (err: any) {
        if (err?.code === 'ER_DUP_ENTRY') {
            const [racedRows]: any = await pool.execute(
                'SELECT * FROM registraya_vcard_request_attempts WHERE request_id = ? AND attempt_id = ? LIMIT 1',
                [id, attempt_id]
            );
            const raced = racedRows[0];
            if (raced && raced.status === status) {
                return { repeated: true, attempt: serializeAttempt(raced), request_status: request.status };
            }
            throw bibliotecarioError('Ya existe un intento con ese attempt_id.', 409, 'conflict');
        }
        throw err;
    }

    await pool.execute(
        'UPDATE registraya_vcard_requests SET status = ?, last_attempt_id = ? WHERE id = ?',
        [status, attempt_id, id]
    );
    const [updatedRequestRows]: any = await pool.execute('SELECT status FROM registraya_vcard_requests WHERE id = ? LIMIT 1', [id]);
    const [attemptRows]: any = await pool.execute('SELECT * FROM registraya_vcard_request_attempts WHERE id = ? LIMIT 1', [attemptId]);

    return {
        repeated: false,
        attempt: serializeAttempt(attemptRows[0]),
        request_status: updatedRequestRows[0]?.status || status,
    };
}

export async function listVcardRequests(filters: {
    connection_id?: string;
    provider?: string;
    message_id?: string;
    card_reference?: string;
    sender_ref?: string;
    status?: string;
    from?: string;
    to?: string;
    page?: number;
    limit?: number;
    include_attempts?: boolean;
}) {
    await ensureBibliotecarioTables();

    const where: string[] = [];
    const params: any[] = [];
    if (filters.connection_id) { where.push('connection_id = ?'); params.push(filters.connection_id.trim()); }
    if (filters.provider) { where.push('provider = ?'); params.push(filters.provider.trim().toLowerCase()); }
    if (filters.message_id) { where.push('message_id = ?'); params.push(filters.message_id.trim()); }
    if (filters.card_reference) { where.push('card_reference = ?'); params.push(filters.card_reference.trim()); }
    if (filters.sender_ref) { where.push('sender_ref = ?'); params.push(filters.sender_ref.trim()); }
    if (filters.status) { where.push('status = ?'); params.push(filters.status.trim().toLowerCase()); }
    if (filters.from) {
        const from = parseOptionalDate(filters.from, 'from');
        if (from) { where.push('created_at >= ?'); params.push(from); }
    }
    if (filters.to) {
        const to = parseOptionalDate(filters.to, 'to');
        if (to) { where.push('created_at <= ?'); params.push(to); }
    }

    const page = Math.max(1, Math.floor(Number(filters.page) || 1));
    const limit = Math.min(Math.max(Math.floor(Number(filters.limit) || 50), 1), 200);
    const offset = (page - 1) * limit;
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [countRows]: any = await pool.execute(
        `SELECT COUNT(*) AS total FROM registraya_vcard_requests ${whereSql}`,
        params
    );
    const total = Number(countRows[0]?.total || 0);

    const [rows]: any = await pool.execute(
        `SELECT * FROM registraya_vcard_requests ${whereSql} ORDER BY created_at DESC, id DESC LIMIT ${limit} OFFSET ${offset}`,
        params
    );

    let attemptsByRequest: Record<string, any[]> = {};
    if (filters.include_attempts !== false && rows.length > 0) {
        const ids = rows.map((r: any) => r.id);
        const placeholders = ids.map(() => '?').join(',');
        const [attemptRows]: any = await pool.execute(
            `SELECT * FROM registraya_vcard_request_attempts WHERE request_id IN (${placeholders}) ORDER BY occurred_at ASC, created_at ASC`,
            ids
        );
        attemptsByRequest = attemptRows.reduce((acc: Record<string, any[]>, a: any) => {
            if (!acc[a.request_id]) acc[a.request_id] = [];
            acc[a.request_id].push(a);
            return acc;
        }, {});
    }

    const requests = rows.map((row: any) => serializeRequest(row, filters.include_attempts !== false ? (attemptsByRequest[row.id] || []) : undefined));
    return {
        requests,
        pagination: {
            page,
            limit,
            total,
            has_more: offset + rows.length < total,
        },
        filters: {
            connection_id: filters.connection_id || null,
            provider: filters.provider || null,
            message_id: filters.message_id || null,
            card_reference: filters.card_reference || null,
            sender_ref: filters.sender_ref || null,
            status: filters.status || null,
            from: filters.from || null,
            to: filters.to || null,
        },
    };
}

export function validateBibliotecarioKey(req: Request): boolean {
    const provided = req.headers.get('x-api-key') || req.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
    const expected = process.env.BIBLIOTECARIO_API_KEY || process.env.EXTERNAL_API_KEY;
    if (!expected || !provided) return false;
    const a = Buffer.from(String(provided));
    const b = Buffer.from(String(expected));
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
}

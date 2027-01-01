import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { validateAdminKey } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/**
 * GET /api/admin/migrations/whatsapp-continuity  (header x-admin-key o ?secret=ADMIN_API_KEY)
 * Aplica la tabla whatsapp_continuity (idempotente: CREATE TABLE IF NOT EXISTS).
 *
 * DELETE /api/admin/migrations/whatsapp-continuity (misma autenticación)
 * Reversa: DROP TABLE IF EXISTS whatsapp_continuity. No toca contacts/conversations.
 */
function isAuthorized(req: NextRequest): boolean {
    const secret = new URL(req.url).searchParams.get('secret');
    return validateAdminKey(req) || (!!process.env.ADMIN_API_KEY && secret === process.env.ADMIN_API_KEY);
}

const CREATE_SQL = `
CREATE TABLE IF NOT EXISTS whatsapp_continuity (
    company_id CHAR(36) NOT NULL,
    product_id CHAR(36) NOT NULL,
    contact_id CHAR(36) NOT NULL,
    conversation_id CHAR(36) NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (company_id, product_id, contact_id),
    UNIQUE KEY uniq_wc_product_conversation (company_id, product_id, conversation_id),
    KEY idx_wc_contact (contact_id),
    KEY idx_wc_conversation (conversation_id),
    CONSTRAINT fk_wc_contact
        FOREIGN KEY (contact_id) REFERENCES registraya_cd_contacts (id)
        ON DELETE CASCADE ON UPDATE RESTRICT,
    CONSTRAINT fk_wc_conversation
        FOREIGN KEY (conversation_id) REFERENCES registraya_cd_conversations (id)
        ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;

async function getSchemaSummary() {
    const [columns]: any = await pool.query(
        `SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_KEY, COLUMN_DEFAULT, EXTRA
         FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'whatsapp_continuity'
         ORDER BY ORDINAL_POSITION`
    );
    const [indexes]: any = await pool.query(
        `SELECT INDEX_NAME, NON_UNIQUE, COLUMN_NAME, SEQ_IN_INDEX
         FROM information_schema.STATISTICS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'whatsapp_continuity'
         ORDER BY INDEX_NAME, SEQ_IN_INDEX`
    );
    const [constraints]: any = await pool.query(
        `SELECT CONSTRAINT_NAME, CONSTRAINT_TYPE
         FROM information_schema.TABLE_CONSTRAINTS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'whatsapp_continuity'
         ORDER BY CONSTRAINT_NAME`
    );
    const [meta]: any = await pool.query(
        `SELECT ENGINE, TABLE_COLLATION
         FROM information_schema.TABLES
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'whatsapp_continuity'`
    );
    const [foreignKeys]: any = await pool.query(
        `SELECT CONSTRAINT_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
         FROM information_schema.KEY_COLUMN_USAGE
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'whatsapp_continuity'
           AND REFERENCED_TABLE_NAME IS NOT NULL
         ORDER BY CONSTRAINT_NAME, ORDINAL_POSITION`
    );
    return { meta: meta[0] || null, columns, indexes, constraints, foreignKeys };
}

export async function GET(req: NextRequest) {
    if (!isAuthorized(req)) {
        return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
    try {
        // Comprobar que existan las tablas padre (no se crean ni modifican aquí).
        const [tables]: any = await pool.query(
            `SELECT TABLE_NAME FROM information_schema.TABLES
             WHERE TABLE_SCHEMA = DATABASE()
               AND TABLE_NAME IN ('registraya_cd_contacts', 'registraya_cd_conversations')`
        );
        const found = new Set((tables || []).map((t: any) => String(t.TABLE_NAME)));
        if (!found.has('registraya_cd_contacts') || !found.has('registraya_cd_conversations')) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'Faltan tablas padre (registraya_cd_contacts / registraya_cd_conversations). No se aplicó la migración.',
                },
                { status: 409 }
            );
        }

        const [before]: any = await pool.query(
            `SELECT COUNT(*) AS n FROM information_schema.TABLES
             WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'whatsapp_continuity'`
        );
        const alreadyExists = Number(before[0]?.n || 0) > 0;

        await pool.query(CREATE_SQL);
        const schema = await getSchemaSummary();
        return NextResponse.json({
            success: true,
            migration: 'whatsapp-continuity',
            direction: 'up',
            already_exists: alreadyExists,
            message: alreadyExists
                ? 'La tabla whatsapp_continuity ya existía; no se modificó.'
                : 'Tabla whatsapp_continuity creada correctamente.',
            schema,
        });
    } catch (err: any) {
        console.error('[Migration whatsapp-continuity UP] Error:', err);
        return NextResponse.json({ success: false, error: err?.message || 'Error aplicando migración' }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    if (!isAuthorized(req)) {
        return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }
    try {
        await pool.query('DROP TABLE IF EXISTS whatsapp_continuity');
        return NextResponse.json({
            success: true,
            migration: 'whatsapp-continuity',
            direction: 'down',
            message: 'Tabla whatsapp_continuity eliminada (reversa aplicada).',
        });
    } catch (err: any) {
        console.error('[Migration whatsapp-continuity DOWN] Error:', err);
        return NextResponse.json({ success: false, error: err?.message || 'Error aplicando reversa' }, { status: 500 });
    }
}

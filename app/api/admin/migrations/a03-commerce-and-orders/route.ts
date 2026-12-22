import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { validateAdminKey } from '@/lib/auth';

export const dynamic = 'force-dynamic';

async function columnExists(conn: any, table: string, column: string): Promise<boolean> {
    const [rows]: any = await conn.query(
        `SELECT COUNT(*) as cnt
         FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE()
           AND TABLE_NAME = ?
           AND COLUMN_NAME = ?`,
        [table, column]
    );
    return Number(rows[0]?.cnt || 0) > 0;
}

/**
 * GET /api/admin/migrations/a03-commerce-and-orders
 * Migración idempotente y aditiva para:
 * - Modalidad explícita de vendedor/comercio (sin reclasificar cuentas existentes)
 * - Historial de aceptaciones de acuerdos (registraya_seller_terms_acceptances)
 * - Snapshot económico y referencias de pago/devolución en registraya_vcard_registros
 */
export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const secret = searchParams.get('secret');
    const isAuthorized = validateAdminKey(req) || (!!process.env.ADMIN_API_KEY && secret === process.env.ADMIN_API_KEY);

    if (!isAuthorized) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let conn: any;
    const applied: string[] = [];

    try {
        conn = await (pool as any).getConnection();

        // 1. registraya_vcard_sellers: columnas de modalidad y aceptación vigente
        const sellerCols: Array<[string, string]> = [
            ['modalidad', 'VARCHAR(30) NULL'],
            ['negocio_nombre', 'VARCHAR(255) NULL'],
            ['terminos_version', 'VARCHAR(30) NULL'],
            ['terminos_modalidad', 'VARCHAR(30) NULL'],
        ];

        for (const [col, def] of sellerCols) {
            if (!(await columnExists(conn, 'registraya_vcard_sellers', col))) {
                await conn.query(`ALTER TABLE registraya_vcard_sellers ADD COLUMN ${col} ${def}`);
                applied.push(`registraya_vcard_sellers.${col}`);
            }
        }

        // 2. Tabla de historial inmutable de aceptaciones
        await conn.query(`
            CREATE TABLE IF NOT EXISTS registraya_seller_terms_acceptances (
                id INT AUTO_INCREMENT PRIMARY KEY,
                seller_id INT NOT NULL,
                modalidad VARCHAR(30) NOT NULL,
                version VARCHAR(30) NOT NULL,
                texto_aceptado MEDIUMTEXT NOT NULL,
                accepted_at DATETIME NOT NULL,
                email_sent TINYINT(1) DEFAULT 0,
                email_sent_at DATETIME NULL,
                email_error TEXT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_seller_modalidad (seller_id, modalidad)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
        `);
        applied.push('registraya_seller_terms_acceptances');

        // 3. registraya_vcard_registros: snapshot de precios, IVA, comisión y transacción
        const regCols: Array<[string, string]> = [
            ['plan_version', 'VARCHAR(30) NULL'],
            ['base_amount', 'DECIMAL(10,2) NULL'],
            ['tax_rate', 'DECIMAL(5,4) NULL'],
            ['tax_amount', 'DECIMAL(10,2) NULL'],
            ['total_amount', 'DECIMAL(10,2) NULL'],
            ['currency', "VARCHAR(10) NULL DEFAULT 'USD'"],
            ['commission_rate_snapshot', 'DECIMAL(5,2) NULL'],
            ['commission_amount_snapshot', 'DECIMAL(10,2) NULL'],
            ['commission_rule', 'VARCHAR(50) NULL'],
            ['payment_reference', 'VARCHAR(120) NULL'],
            ['client_transaction_id', 'VARCHAR(120) NULL'],
            ['payphone_transaction_id', 'VARCHAR(120) NULL'],
            ['refunded_at', 'DATETIME NULL'],
            ['refund_reason', 'VARCHAR(255) NULL'],
        ];

        for (const [col, def] of regCols) {
            if (!(await columnExists(conn, 'registraya_vcard_registros', col))) {
                await conn.query(`ALTER TABLE registraya_vcard_registros ADD COLUMN ${col} ${def}`);
                applied.push(`registraya_vcard_registros.${col}`);
            }
        }

        return NextResponse.json({
            success: true,
            applied,
            message: 'Migración A03 y snapshot de pedidos completada sin alterar registros existentes.'
        });
    } catch (err: any) {
        console.error('[Migration] a03-commerce-and-orders failed:', err);
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    } finally {
        if (conn) conn.release();
    }
}

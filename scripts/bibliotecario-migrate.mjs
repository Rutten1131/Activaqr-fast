#!/usr/bin/env node
/**
 * Migración idempotente de las tablas nuevas del Bibliotecario de Contacto Digital.
 *
 * Uso:
 *   node scripts/bibliotecario-migrate.mjs --dry-run   (solo muestra las sentencias)
 *   node scripts/bibliotecario-migrate.mjs             (aplica sobre MYSQL_DATABASE)
 *
 * Lee scripts/bibliotecario/001_contacto_digital_schema.sql y ejecuta cada sentencia.
 * Todas las sentencias son CREATE TABLE IF NOT EXISTS / CREATE OR REPLACE VIEW:
 * no modifican ni borran tablas existentes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sqlPath = path.join(__dirname, 'bibliotecario', '001_contacto_digital_schema.sql');
const dryRun = process.argv.includes('--dry-run');

function splitStatements(sql) {
    const cleaned = sql
        .split(/\r?\n/)
        .filter((line) => !line.trim().startsWith('--'))
        .join('\n');
    return cleaned
        .split(/;\s*(?:\r?\n|$)/)
        .map((s) => s.trim())
        .filter(Boolean);
}

async function main() {
    if (!fs.existsSync(sqlPath)) {
        throw new Error(`No existe ${sqlPath}`);
    }
    const statements = splitStatements(fs.readFileSync(sqlPath, 'utf8'));
    console.log(`[bibliotecario-migrate] ${statements.length} sentencias desde ${path.basename(sqlPath)}`);

    if (dryRun) {
        for (let i = 0; i < statements.length; i++) {
            const firstLine = statements[i].split('\n')[0];
            console.log(`${String(i + 1).padStart(2, '0')}. ${firstLine}`);
        }
        console.log('[bibliotecario-migrate] dry-run: no se ejecutó nada.');
        return;
    }

    const conn = await mysql.createConnection({
        host: process.env.MYSQL_HOST,
        port: Number(process.env.MYSQL_PORT),
        user: process.env.MYSQL_USER,
        password: process.env.MYSQL_PASSWORD,
        database: process.env.MYSQL_DATABASE,
        connectTimeout: 30000,
    });

    try {
        for (let i = 0; i < statements.length; i++) {
            const firstLine = statements[i].split('\n')[0];
            await conn.query(statements[i]);
            console.log(`${String(i + 1).padStart(2, '0')}. OK · ${firstLine}`);
        }
        // H1: columnas aditivas e índice único en registraya_cd_contacts (idempotente)
        const h1Columns = [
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
        const [cols] = await conn.query(
            `SELECT COLUMN_NAME FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'registraya_cd_contacts'`
        );
        const existingCols = new Set(cols.map((r) => String(r.COLUMN_NAME).toLowerCase()));
        let added = 0;
        for (const [name, def] of h1Columns) {
            if (!existingCols.has(name)) {
                await conn.query(`ALTER TABLE registraya_cd_contacts ADD COLUMN \`${name}\` ${def}`);
                added++;
            }
        }
        const [idx] = await conn.query(
            `SELECT INDEX_NAME FROM information_schema.STATISTICS
             WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'registraya_cd_contacts'
               AND INDEX_NAME = 'uniq_cd_contact_card_reference' LIMIT 1`
        );
        if (!idx || idx.length === 0) {
            await conn.query('ALTER TABLE registraya_cd_contacts ADD UNIQUE KEY uniq_cd_contact_card_reference (card_reference)');
            added++;
        }
        console.log(`[bibliotecario-migrate] H1 columnas/índice agregados: ${added}`);

        const [tables] = await conn.query(
            `SELECT TABLE_NAME, TABLE_TYPE FROM information_schema.TABLES
             WHERE TABLE_SCHEMA = ? AND (TABLE_NAME LIKE 'registraya_cd_%' OR TABLE_NAME = 'bibliotecario_access_log')
             ORDER BY TABLE_NAME`,
            [process.env.MYSQL_DATABASE]
        );
        console.log(`[bibliotecario-migrate] objetos en ${process.env.MYSQL_DATABASE}:`);
        for (const row of tables) console.log(`  - ${row.TABLE_NAME} (${row.TABLE_TYPE})`);
    } finally {
        await conn.end();
    }
}

main().catch((err) => {
    console.error('[bibliotecario-migrate] ERROR:', err?.message || err);
    process.exit(1);
});

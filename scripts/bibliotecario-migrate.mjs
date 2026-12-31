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

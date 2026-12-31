#!/usr/bin/env node
/**
 * Aceptación del Bibliotecario v1 (conversaciones, ficha, decisión de correo, auditoría).
 *
 * Requiere el servidor de ActivaQR corriendo (npm run dev o producción) y en .env:
 *   BIBLIOTECARIO_BASE_URL=http://localhost:3000
 *   BIBLIOTECARIO_API_KEY=<opcional; si falta usa EXTERNAL_API_KEY> (x-api-key)
 * También usa MYSQL_* para limpiar los datos de prueba al final.
 */
import crypto from 'node:crypto';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config();

const BASE = (process.env.BIBLIOTECARIO_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const KEY = process.env.BIBLIOTECARIO_API_KEY || process.env.EXTERNAL_API_KEY;

const companyA = crypto.randomUUID();
const productA = crypto.randomUUID();
const companyB = crypto.randomUUID();
const productB = crypto.randomUUID();
const scopeA = { company_id: companyA, product_id: productA };
const scopeB = { company_id: companyB, product_id: productB };

let failures = 0;

function check(name, condition, extra) {
    if (condition) {
        console.log(`  OK   · ${name}`);
    } else {
        failures++;
        console.log(`  FAIL · ${name}${extra ? ' → ' + JSON.stringify(extra) : ''}`);
    }
}

async function call(method, path, { body, key = KEY, query } = {}) {
    const url = new URL(BASE + path);
    if (query) for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null) url.searchParams.set(k, v);
    const res = await fetch(url, {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(key ? { 'x-api-key': key } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    const json = await res.json().catch(() => ({}));
    return { http: res.status, json };
}

async function cleanup() {
    const conn = await mysql.createConnection({
        host: process.env.MYSQL_HOST,
        port: Number(process.env.MYSQL_PORT),
        user: process.env.MYSQL_USER,
        password: process.env.MYSQL_PASSWORD,
        database: process.env.MYSQL_DATABASE,
    });
    try {
        const tables = [
            'registraya_cd_message_display',
            'registraya_cd_conversation_messages',
            'registraya_cd_conversation_turns',
            'registraya_cd_conversations',
            'registraya_cd_contact_identities',
            'registraya_cd_contacts',
            'registraya_cd_product_dossiers',
            'registraya_cd_correction_witnesses',
            'registraya_cd_card_email_choices',
            'bibliotecario_access_log',
        ];
        for (const table of tables) {
            await conn.execute(`DELETE FROM ${table} WHERE company_id IN (?, ?)`, [companyA, companyB]);
        }
        console.log('[aceptación] Datos de prueba eliminados.');
    } finally {
        await conn.end();
    }
}

async function main() {
    if (!KEY) throw new Error('Falta BIBLIOTECARIO_API_KEY / EXTERNAL_API_KEY en .env');

    console.log('[aceptación] Base:', BASE);
    console.log('[aceptación] scopeA:', companyA, productA);
    console.log('[aceptación] scopeB:', companyB, productB);

    // 1. Auth
    const noKey = await call('GET', '/api/bibliotecario/v1/dossiers', { key: null, query: scopeA });
    check('sin x-api-key → 401 DENIED unauthorized', noKey.http === 401 && noKey.json.status === 'DENIED' && noKey.json.code === 'unauthorized', noKey);

    const noScope = await call('GET', '/api/bibliotecario/v1/dossiers');
    check('sin company_id/product_id → 403 DENIED missing_scope', noScope.http === 403 && noScope.json.status === 'DENIED' && noScope.json.code === 'missing_scope', noScope);

    const badScopeFmt = await call('GET', '/api/bibliotecario/v1/dossiers', { query: { company_id: 'x', product_id: 'y' } });
    check('scope no UUID → 400 FAIL invalid_scope', badScopeFmt.http === 400 && badScopeFmt.json.code === 'invalid_scope', badScopeFmt);

    // 2. Abrir conversación + contacto
    const openBody = {
        ...scopeA,
        connection_id: 'conn-test-001',
        provider: 'whatsapp',
        external_conversation_id: `ext-${companyA}`,
        contact: {
            external_ref: `ct-${companyA}`,
            display_name: 'Cliente Prueba',
            identity: { channel: 'whatsapp', value: '593999000111' },
        },
    };
    const open1 = await call('POST', '/api/bibliotecario/v1/conversations', { body: openBody });
    check('abrir conversación → 201 created', open1.http === 201 && open1.json.status === 'OK' && open1.json.code === 'created', open1);
    const convId = open1.json?.data?.conversation?.id;
    const contactId = open1.json?.data?.contact?.id;
    check('conversación devuelve id y contacto', Boolean(convId && contactId), open1.json?.data);

    const open2 = await call('POST', '/api/bibliotecario/v1/conversations', { body: openBody });
    check('repetir apertura → 200 repeated mismo id', open2.http === 200 && open2.json.code === 'repeated' && open2.json?.data?.conversation?.id === convId, open2);

    const openOtherScope = await call('POST', '/api/bibliotecario/v1/conversations', { body: { ...openBody, ...scopeB } });
    check('misma conversación externa en otro ámbito → 403 DENIED scope_mismatch', openOtherScope.http === 403 && openOtherScope.json.code === 'scope_mismatch', openOtherScope);

    // 3. Turno
    const turnKey = `turn-${companyA}`;
    const turnBody = { ...scopeA, turn_key: turnKey, input_event_id: crypto.randomUUID(), trace_id: crypto.randomUUID(), state: 'received' };
    const turn1 = await call('POST', `/api/bibliotecario/v1/conversations/${convId}/turns`, { body: turnBody });
    check('guardar turno → 201 created', turn1.http === 201 && turn1.json.status === 'OK', turn1);
    const turnId = turn1.json?.data?.turn?.id;

    const turn2 = await call('POST', `/api/bibliotecario/v1/conversations/${convId}/turns`, { body: turnBody });
    check('repetir turno → 200 repeated', turn2.http === 200 && turn2.json.code === 'repeated', turn2);

    const turnConflict = await call('POST', `/api/bibliotecario/v1/conversations/${convId}/turns`, { body: { ...turnBody, trace_id: crypto.randomUUID() } });
    check('mismo turn_key con otro contenido → 409 conflict', turnConflict.http === 409 && turnConflict.json.code === 'conflict', turnConflict);

    const turnPatch = await call('PATCH', `/api/bibliotecario/v1/conversations/${convId}/turns/${turnId}`, { body: { ...scopeA, state: 'answered' } });
    check('actualizar state del turno → 200', turnPatch.http === 200 && turnPatch.json?.data?.turn?.state === 'answered', turnPatch);

    // 4. Mensajes + display
    const userMsgKey = `msg-u-${companyA}`;
    const msg1 = await call('POST', `/api/bibliotecario/v1/conversations/${convId}/messages`, {
        body: { ...scopeA, turn_id: turnId, role: 'user', raw_text: 'Hola, quiero mi Contacto Digital', message_key: userMsgKey, shown: true },
    });
    check('guardar mensaje user mostrado → 201', msg1.http === 201 && msg1.json?.data?.message?.shown === true, msg1);

    const msg1b = await call('POST', `/api/bibliotecario/v1/conversations/${convId}/messages`, {
        body: { ...scopeA, turn_id: turnId, role: 'user', raw_text: 'Hola, quiero mi Contacto Digital', message_key: userMsgKey, shown: true },
    });
    check('repetir mensaje → 200 repeated', msg1b.http === 200 && msg1b.json.code === 'repeated', msg1b);

    const msgConflict = await call('POST', `/api/bibliotecario/v1/conversations/${convId}/messages`, {
        body: { ...scopeA, turn_id: turnId, role: 'user', raw_text: 'Otro texto', message_key: userMsgKey },
    });
    check('mismo message_key con otro texto → 409 conflict', msgConflict.http === 409 && msgConflict.json.code === 'conflict', msgConflict);

    const msg2 = await call('POST', `/api/bibliotecario/v1/conversations/${convId}/messages`, {
        body: { ...scopeA, turn_id: turnId, role: 'assistant', raw_text: 'Respuesta no mostrada', message_key: `msg-a-${companyA}`, shown: false },
    });
    check('guardar mensaje assistant sin mostrar → 201', msg2.http === 201 && msg2.json?.data?.message?.shown === false, msg2);
    const msg2Check = msg2.json?.data?.message;
    check(
        'respuesta de mensaje trae campos completos',
        Boolean(msg2Check && msg2Check.id && msg2Check.conversation_id && msg2Check.role === 'assistant' && typeof msg2Check.raw_text === 'string' && 'shown_at' in msg2Check),
        msg2Check
    );

    const listShown = await call('GET', `/api/bibliotecario/v1/conversations/${convId}/messages`, {
        query: { ...scopeA, only_displayed: 'true' },
    });
    check('leer mensajes mostrados → 1 (solo el mostrado)', listShown.http === 200 && listShown.json?.data?.messages?.length === 1, listShown);

    const readConv = await call('GET', `/api/bibliotecario/v1/conversations/${convId}`, { query: scopeA });
    check('leer conversación con turno y contacto', readConv.http === 200 && readConv.json?.data?.turns?.length === 1 && readConv.json?.data?.contact?.id === contactId, readConv);

    const readConvB = await call('GET', `/api/bibliotecario/v1/conversations/${convId}`, { query: scopeB });
    check('otro ámbito lee conversación → EMPTY', readConvB.http === 200 && readConvB.json.status === 'EMPTY', readConvB);

    // 5. Ficha + correction witness
    const dossierBase = {
        ...scopeA,
        contact_id: contactId,
        card_reference: `card-${companyA}`,
        finalidad: 'Contacto Digital',
        titular: 'Cliente Prueba',
        origen_resolucion: 'conversacion',
        doubt_id: null,
        evidence_chain: [{ stage: 'H5', ref: 'ev-001' }],
    };
    const noWitness = await call('PUT', '/api/bibliotecario/v1/dossiers', { body: dossierBase });
    check('ficha sin correction_witness → 400 FAIL missing_correction_witness', noWitness.http === 400 && noWitness.json.code === 'missing_correction_witness', noWitness);

    const dossier1 = await call('PUT', '/api/bibliotecario/v1/dossiers', {
        body: { ...dossierBase, correction_witness: { reason: 'Alta inicial', actor: 'bot-test' } },
    });
    check('guardar ficha v1 con testigo → 200 version 1', dossier1.http === 200 && dossier1.json?.data?.dossier?.version === 1 && Boolean(dossier1.json?.data?.correction_witness?.id), dossier1);

    const dossier2 = await call('PUT', '/api/bibliotecario/v1/dossiers', {
        body: {
            ...dossierBase,
            titular: 'Cliente Prueba Corregido',
            correction_witness: { reason: 'Corrección de titular', actor: 'bot-test', evidence_ref: 'ev-002' },
        },
    });
    check(
        'guardar ficha v2 → version 2, changed_fields incluye titular',
        dossier2.http === 200 &&
            dossier2.json?.data?.dossier?.version === 2 &&
            Array.isArray(dossier2.json?.data?.changed_fields) &&
            dossier2.json.data.changed_fields.includes('titular'),
        dossier2
    );

    const readDossier = await call('GET', '/api/bibliotecario/v1/dossiers', { query: { ...scopeA, card_reference: dossierBase.card_reference } });
    check(
        'leer v_crm_product_dossier → 1 ficha vigente v2',
        readDossier.http === 200 &&
            readDossier.json.status === 'OK' &&
            readDossier.json?.data?.dossiers?.length === 1 &&
            readDossier.json.data.dossiers[0].version === 2 &&
            readDossier.json.data.dossiers[0].titular === 'Cliente Prueba Corregido',
        readDossier
    );

    const readDossierB = await call('GET', '/api/bibliotecario/v1/dossiers', { query: { ...scopeB, card_reference: dossierBase.card_reference } });
    check('otro ámbito lee ficha → EMPTY', readDossierB.http === 200 && readDossierB.json.status === 'EMPTY', readDossierB);

    const history = await call('GET', '/api/bibliotecario/v1/dossiers/history', { query: { ...scopeA, card_reference: dossierBase.card_reference } });
    check(
        'historial de versiones → 2 versiones con testigo (v2 vigente, v1 anterior)',
        history.http === 200 &&
            history.json.status === 'OK' &&
            history.json?.data?.versions?.length === 2 &&
            history.json.data.versions[0].version === 2 &&
            history.json.data.versions[0].is_current === true &&
            history.json.data.versions[0].correction_witness?.reason === 'Corrección de titular' &&
            history.json.data.versions[1].version === 1 &&
            history.json.data.versions[1].is_current === false,
        history
    );

    const historyOther = await call('GET', '/api/bibliotecario/v1/dossiers/history', { query: { ...scopeB, card_reference: dossierBase.card_reference } });
    check('otro ámbito lee historial → EMPTY', historyOther.http === 200 && historyOther.json.status === 'EMPTY', historyOther);

    // 6. Decisión de correo público
    const choiceBody = { ...scopeA, contact_id: contactId, card_reference: dossierBase.card_reference, email: 'cliente@example.com', publish: true, decision_key: `dec-${companyA}` };
    const choice1 = await call('POST', '/api/bibliotecario/v1/card-email-choices', { body: choiceBody });
    check('decisión correo publicar=true → guardada', choice1.http === 200 && choice1.json?.data?.choice?.publish === true, choice1);

    const choice2 = await call('POST', '/api/bibliotecario/v1/card-email-choices', { body: choiceBody });
    check('repetir decisión mismo decision_key → repeated', choice2.http === 200 && choice2.json.code === 'repeated', choice2);

    const choiceFalse = await call('POST', '/api/bibliotecario/v1/card-email-choices', {
        body: { ...choiceBody, publish: false, decision_key: `dec2-${companyA}` },
    });
    check('publish=false → 400 publish_not_allowed', choiceFalse.http === 400 && choiceFalse.json.code === 'publish_not_allowed', choiceFalse);

    const choiceOmit = await call('POST', '/api/bibliotecario/v1/card-email-choices', {
        body: { ...choiceBody, publish: undefined, decision_key: `dec3-${companyA}` },
    });
    check('publish omitido → default true', choiceOmit.http === 200 && choiceOmit.json?.data?.choice?.publish === true, choiceOmit);

    const readChoice = await call('GET', '/api/bibliotecario/v1/card-email-choices', { query: { ...scopeA, card_reference: dossierBase.card_reference } });
    check('leer decisión → publish=true y decision_key actual', readChoice.http === 200 && readChoice.json?.data?.choices?.[0]?.publish === true && readChoice.json?.data?.choices?.[0]?.decision_key === `dec3-${companyA}`, readChoice);

    console.log(failures === 0 ? '\n[aceptación] TODO OK' : `\n[aceptación] ${failures} fallo(s)`);
}

main()
    .catch((err) => {
        failures++;
        console.error('[aceptación] ERROR:', err?.message || err);
    })
    .finally(async () => {
        try {
            await cleanup();
        } catch (err) {
            console.error('[aceptación] Error limpiando:', err?.message || err);
        }
        process.exitCode = failures === 0 ? 0 : 1;
    });

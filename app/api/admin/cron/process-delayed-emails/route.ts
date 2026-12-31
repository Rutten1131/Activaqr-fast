import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { getInternalApiUrl } from '@/lib/vcard-delivery';

export const dynamic = 'force-dynamic';
// Deployment trigger: Actualización de automatización de correos

export async function GET(req: NextRequest) {
    const authHeader = req.headers.get('Authorization');
    const cronSecret = process.env.CRON_SECRET || process.env.ADMIN_API_KEY;

    // Basic security to prevent unauthorized calls
    if (authHeader !== `Bearer ${cronSecret}`) {
        // Fallback check for query param for easier manual testing/cron setup if desired
        const { searchParams } = new URL(req.url);
        if (searchParams.get('key') !== cronSecret) {
            return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
        }
    }

    try {
        console.log('[Cron] Iniciando procesamiento de correos retrasados...');

        // 1. Buscar registros pagados hace más de 24 horas que no se hayan enviado automáticamente
        const query = `
            SELECT * FROM registraya_vcard_registros 
            WHERE status = 'pagado' 
            AND auto_email_sent = 0 
            AND paid_at <= DATE_SUB(NOW(), INTERVAL 1 MINUTE)
            LIMIT 20
        `;

        const [rows]: any = await pool.execute(query);
        const registros = rows as any[];

        console.log(`[Cron] Encontrados ${registros.length} registros para procesar.`);

        const results = [];

        for (const registro of registros) {
            try {
                // Preparar datos para enviar email
                const origin = req.headers.get('origin') || 'https://activaqr.com';
                const vcardUrl = `${origin}/api/vcard/${registro.slug || registro.id}`;
                const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(vcardUrl)}`;

                // Llamar al API de envío de email
                // Usamos la URL absoluta basada en el request actual
                const sendEmailUrl = getInternalApiUrl('/api/send-vcard');

                // Determinar el plan efectivo basado en los datos reales del registro
                let effectivePlan = registro.plan;
                try {
                    if (registro.catalogo_json) {
                        const cat = typeof registro.catalogo_json === 'string' ? JSON.parse(registro.catalogo_json) : registro.catalogo_json;
                        if (cat && cat.products && cat.products.length > 0) {
                            effectivePlan = 'catalogo';
                        } else if (Array.isArray(cat) && cat.length > 0) {
                            effectivePlan = 'catalogo'; // Soporte legacy
                        }
                    }
                } catch (e) {
                    console.error("Error parsing catalogo_json for cron email:", e);
                }

                if (effectivePlan !== 'catalogo' && (registro.portada_movil || registro.portada_desktop)) {
                    effectivePlan = 'business';
                }

                const emailRes = await fetch(sendEmailUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-admin-key': process.env.ADMIN_API_KEY || ''
                    },
                    body: JSON.stringify({
                        vcardUrl,
                        qrUrl,
                        plan: effectivePlan,
                        slug: registro.slug || registro.id,
                        email: registro.email,
                        nombre: registro.nombre,
                        edit_code: registro.edit_code
                    })
                });

                if (emailRes.ok) {
                    // Marcar como enviado y entregado
                    await pool.execute(
                        'UPDATE registraya_vcard_registros SET auto_email_sent = 1, status = ? WHERE id = ?',
                        ['entregado', registro.id]
                    );
                    results.push({ id: registro.id, email: registro.email, status: 'success' });
                    console.log(`[Cron] Email enviado con éxito a ${registro.email}`);
                } else {
                    const error = await emailRes.text();
                    results.push({ id: registro.id, email: registro.email, status: 'error', details: error });
                    console.error(`[Cron] Error al enviar email a ${registro.email}:`, error);
                }

            } catch (err: any) {
                console.error(`[Cron] Error procesando registro ${registro.id}:`, err);
                results.push({ id: registro.id, email: registro.email, status: 'exception', error: err.message });
            }
        }

        return NextResponse.json({
            success: true,
            processed: results.length,
            results: results
        });

    } catch (err: any) {
        console.error('[Cron] Error crítico en el cron job:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

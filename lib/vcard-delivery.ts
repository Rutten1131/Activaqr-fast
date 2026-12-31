import pool from '@/lib/db';

/**
 * Envía inmediatamente al cliente el correo con su Contacto Digital (vCard + QR + código de edición)
 * y marca el registro como entregado para que el cron no lo vuelva a enviar.
 * Se usa cuando el pago ya fue verificado/confirmado (PayPhone, PayPal, aprobación manual admin).
 */
/**
 * URL interna para llamadas server-to-server dentro del mismo contenedor.
 * Evita usar req.url (detrás de Caddy puede venir como https hacia un puerto HTTP
 * y provocar ERR_SSL_WRONG_VERSION_NUMBER).
 */
export function getInternalApiUrl(path: string): string {
    const explicit = (process.env.INTERNAL_BASE_URL || '').trim();
    if (explicit) return new URL(path, explicit).toString();
    const port = (process.env.PORT || (process.env.NODE_ENV === 'production' ? '3001' : '3000')).toString().trim();
    return `http://127.0.0.1:${port}${path}`;
}

export async function sendVcardToClientNow(params: {
    reqUrl?: string;
    origin?: string | null;
    registro: any;
}): Promise<{ success: boolean; error?: string }> {
    const { registro } = params;
    if (!registro?.id || !registro?.email) {
        return { success: false, error: 'Registro sin ID o email' };
    }

    try {
        const origin = params.origin || 'https://activaqr.com';
        const vcardUrl = `${origin}/api/vcard/${registro.slug || registro.id}`;
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(vcardUrl)}`;

        // Determinar plan efectivo según los datos reales del registro
        let effectivePlan = registro.plan;
        try {
            if (registro.catalogo_json) {
                const cat = typeof registro.catalogo_json === 'string'
                    ? JSON.parse(registro.catalogo_json)
                    : registro.catalogo_json;
                if (cat && cat.products && cat.products.length > 0) {
                    effectivePlan = 'catalogo';
                } else if (Array.isArray(cat) && cat.length > 0) {
                    effectivePlan = 'catalogo';
                }
            }
        } catch (e) {
            console.error('[vcard-delivery] Error parsing catalogo_json:', e);
        }

        if (effectivePlan !== 'catalogo' && (registro.portada_movil || registro.portada_desktop)) {
            effectivePlan = 'business';
        }

        const sendEmailUrl = getInternalApiUrl('/api/send-vcard');
        const emailRes = await fetch(sendEmailUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-admin-key': process.env.ADMIN_API_KEY || '',
            },
            body: JSON.stringify({
                vcardUrl,
                qrUrl,
                plan: effectivePlan,
                slug: registro.slug || registro.id,
                email: registro.email,
                nombre: registro.nombre,
                edit_code: registro.edit_code,
            }),
        });

        if (!emailRes.ok) {
            const error = await emailRes.text().catch(() => 'Error enviando correo al cliente');
            console.error(`[vcard-delivery] Error enviando vCard a ${registro.email}:`, error);
            return { success: false, error };
        }

        await pool.execute(
            'UPDATE registraya_vcard_registros SET auto_email_sent = 1, status = ? WHERE id = ?',
            ['entregado', registro.id]
        );

        return { success: true };
    } catch (err: any) {
        console.error('[vcard-delivery] Error crítico enviando vCard al cliente:', err);
        return { success: false, error: err?.message || 'Error crítico' };
    }
}

import pool from '@/lib/db';
import { sendMail } from '@/lib/mailer';

export const PURCHASE_REVIEW_RECIPIENTS = 'cristhopheryeah113@gmail.com, objetivo.cesar@gmail.com';

function escapeMailHtml(value: any): string {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

/**
 * Aviso interno para comprobar SIEMPRE la nueva compra/contacto generado.
 * Se envía sin importar el método de pago ni si el estado quedó como pagado o pendiente.
 */
export async function notifyPurchaseReview(params: {
    nombre: string;
    email: string;
    whatsapp?: string | null;
    planName: string;
    baseAmount: number;
    taxAmount: number;
    totalAmount: number;
    gatewayFeeAmount?: number;
    status: string;
    paymentMethod?: string | null;
    receiptUrl?: string | null;
    sellerId?: number | null;
    sellerCode?: string | null;
    slug?: string | null;
    action: 'created' | 'updated';
    sourceLabel?: string | null;
    billingData?: {
        ruc_cedula?: string | null;
        razon_social?: string | null;
        direccion?: string | null;
        correo?: string | null;
        telefono?: string | null;
    } | null;
}) {
    try {
        let sellerName = 'Vendedor no identificado';
        let sellerCode = params.sellerCode || '';
        let sellerEmail = '';

        if (params.sellerId) {
            const [sellerRows]: any = await pool.execute(
                'SELECT nombre, COALESCE(code, codigo) as codigo, email FROM registraya_vcard_sellers WHERE id = ? LIMIT 1',
                [params.sellerId]
            );
            if (sellerRows.length > 0) {
                sellerName = sellerRows[0].nombre || sellerName;
                sellerCode = sellerCode || sellerRows[0].codigo || '';
                sellerEmail = sellerRows[0].email || '';
            }
        }

        const statusLabel = params.status === 'pagado' || params.status === 'entregado'
            ? 'Pagado / Entregado (verificar igualmente)'
            : params.status === 'cancelado'
                ? 'Cancelado'
                : 'Pendiente de verificación';
        const methodLabel = params.paymentMethod === 'transfer'
            ? 'Transferencia'
            : params.paymentMethod === 'payphone'
                ? 'PayPhone'
                : params.paymentMethod === 'paypal'
                    ? 'PayPal'
                    : params.paymentMethod === 'crypto'
                        ? 'Cripto'
                        : (params.paymentMethod || 'No especificado');
        const cardUrl = params.slug ? `https://activaqr.com/${encodeURIComponent(params.slug)}` : '';
        const sourceLabel = params.sourceLabel || (params.sellerId ? 'Panel de vendedor / venta atribuida' : 'Registro web');

        const html = `
            <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 640px; margin: 0 auto; padding: 24px; color: #1e293b; line-height: 1.6; border: 1px solid #e2e8f0; border-radius: 16px;">
                <h2 style="color: #FF6B00; margin-top: 0; border-bottom: 2px solid #FF6B00; padding-bottom: 10px;">
                    🔔 Nueva compra/contacto generado — Verificar pago
                </h2>
                <p style="font-size: 14px;">Se registró ${params.action === 'updated' ? 'una actualización de' : 'un nuevo'} Contacto Digital. <strong>Revisa y verifica el pago</strong> antes de continuar.</p>

                <div style="background: #fff7ed; border: 1px solid #fed7aa; border-radius: 12px; padding: 16px; margin: 18px 0;">
                    <p style="margin: 6px 0;"><strong>Origen:</strong> ${escapeMailHtml(sourceLabel)}</p>
                    <p style="margin: 6px 0;"><strong>Cliente:</strong> ${escapeMailHtml(params.nombre)}</p>
                    <p style="margin: 6px 0;"><strong>Correo:</strong> ${escapeMailHtml(params.email)}</p>
                    <p style="margin: 6px 0;"><strong>WhatsApp:</strong> ${escapeMailHtml(params.whatsapp || 'No registrado')}</p>
                    <p style="margin: 6px 0;"><strong>Plan:</strong> ${escapeMailHtml(params.planName)}</p>
                    <p style="margin: 6px 0;"><strong>Método de pago:</strong> ${escapeMailHtml(methodLabel)}</p>
                    <p style="margin: 6px 0;"><strong>Estado del registro:</strong> ${escapeMailHtml(statusLabel)}</p>
                    <p style="margin: 6px 0;"><strong>Base:</strong> $${params.baseAmount.toFixed(2)} USD</p>
                    <p style="margin: 6px 0;"><strong>IVA:</strong> $${params.taxAmount.toFixed(2)} USD</p>
                    ${params.gatewayFeeAmount && params.gatewayFeeAmount > 0
                        ? `<p style="margin: 6px 0;"><strong>Recargo PayPhone:</strong> $${params.gatewayFeeAmount.toFixed(2)} USD</p>`
                        : ''}
                    <p style="margin: 6px 0; font-size: 18px; color: #FF6B00;"><strong>Total del plan: $${params.totalAmount.toFixed(2)} USD</strong></p>
                </div>

                <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin: 18px 0;">
                    <p style="margin: 6px 0;"><strong>Vendedor:</strong> ${escapeMailHtml(sellerName)} ${sellerCode ? `(código ${escapeMailHtml(sellerCode)})` : ''}</p>
                    ${sellerEmail ? `<p style="margin: 6px 0;"><strong>Correo del vendedor:</strong> ${escapeMailHtml(sellerEmail)}</p>` : ''}
                    ${cardUrl ? `<p style="margin: 6px 0;"><strong>Contacto generado:</strong> <a href="${cardUrl}" style="color: #FF6B00;">${escapeMailHtml(cardUrl)}</a></p>` : ''}
                    ${params.receiptUrl ? `<p style="margin: 6px 0;"><strong>Comprobante subido:</strong> <a href="${escapeMailHtml(params.receiptUrl)}" style="color: #FF6B00;">Ver comprobante</a></p>` : '<p style="margin: 6px 0;"><strong>Comprobante:</strong> No se subió comprobante.</p>'}
                </div>

                ${params.billingData && (params.billingData.ruc_cedula || params.billingData.razon_social) ? `
                <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 16px; margin: 18px 0;">
                    <p style="margin: 0 0 8px 0; font-weight: bold; color: #166534;">🧾 Datos para la factura:</p>
                    <p style="margin: 4px 0;"><strong>RUC / Cédula:</strong> ${escapeMailHtml(params.billingData.ruc_cedula || 'No indicado')}</p>
                    <p style="margin: 4px 0;"><strong>Razón Social / Nombre:</strong> ${escapeMailHtml(params.billingData.razon_social || 'No indicado')}</p>
                    <p style="margin: 4px 0;"><strong>Dirección:</strong> ${escapeMailHtml(params.billingData.direccion || 'No indicada')}</p>
                    <p style="margin: 4px 0;"><strong>Correo factura:</strong> ${escapeMailHtml(params.billingData.correo || params.email)}</p>
                    <p style="margin: 4px 0;"><strong>Teléfono:</strong> ${escapeMailHtml(params.billingData.telefono || params.whatsapp || 'No indicado')}</p>
                </div>` : ''}

                <p style="margin: 18px 0; font-size: 14px;">Ingresa al panel de administración para verificar el pago y enviar el correo al cliente:</p>
                <div style="text-align: center; margin: 22px 0;">
                    <a href="https://activaqr.com/admin" style="background: #FF6B00; color: #ffffff; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-weight: bold; display: inline-block;">Ir al panel de administración</a>
                </div>
                <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;">
                <p style="font-size: 11px; color: #94a3b8; text-align: center;">Aviso automático de ActivaQR • Revisa siempre el pago antes de aprobar.</p>
            </div>
        `;

        await sendMail({
            to: PURCHASE_REVIEW_RECIPIENTS,
            subject: `🔔 Verificar pago: ${params.nombre} - ${params.planName} (${methodLabel})`,
            html,
        });
    } catch (mailErr: any) {
        console.error('[PURCHASE-NOTIFY] Error enviando aviso de nueva compra para verificación:', mailErr?.message || mailErr);
    }
}

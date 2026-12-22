import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { resolvePlan, resolveSellerModality, calculateA03Commission, calculateOrderAmounts } from '@/lib/plans';

export const dynamic = 'force-dynamic';

/**
 * POST /api/orders/prepare
 * Prepara en servidor el pedido autorizado con plan, versión, base, IVA, total,
 * moneda y referencia del asociado para derivar cualquier medio de pago.
 */
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { plan: rawPlan, email, seller_id, seller_code, payment_method } = body;

        const plan = resolvePlan(rawPlan);
        if (!plan) {
            return NextResponse.json(
                {
                    error: `El plan seleccionado ("${rawPlan || 'vacío'}") no es válido. Selecciona Contacto Digital, Contacto Business o Business + Catálogo.`
                },
                { status: 400 }
            );
        }

        // Resolver vendedor/asociado en servidor si se proporcionó
        let resolvedSeller: any = null;
        if (seller_id || seller_code) {
            const codeOrId = seller_code || seller_id;
            if (seller_id && !isNaN(Number(seller_id))) {
                const [rows]: any = await pool.execute(
                    `SELECT id, nombre, modalidad, comision_porcentaje, parent_id, COALESCE(code, codigo) as codigo
                     FROM registraya_vcard_sellers
                     WHERE id = ? AND (activo = 1 OR activo IS NULL)
                     LIMIT 1`,
                    [Number(seller_id)]
                );
                resolvedSeller = rows[0] || null;
            }
            if (!resolvedSeller && codeOrId) {
                const codeStr = String(codeOrId).trim();
                const cleanCode = codeStr.replace(/[^a-zA-Z0-9]/g, '');
                const withHash = `#${cleanCode}`;
                const [rows]: any = await pool.execute(
                    `SELECT id, nombre, modalidad, comision_porcentaje, parent_id, COALESCE(code, codigo) as codigo
                     FROM registraya_vcard_sellers
                     WHERE (
                         LOWER(code) = LOWER(?) OR LOWER(code) = LOWER(?) OR LOWER(REPLACE(code, "#", "")) = LOWER(?) OR
                         LOWER(codigo) = LOWER(?) OR LOWER(codigo) = LOWER(?) OR LOWER(REPLACE(codigo, "#", "")) = LOWER(?)
                     ) AND (activo = 1 OR activo IS NULL)
                     LIMIT 1`,
                    [codeStr, withHash, cleanCode, codeStr, withHash, cleanCode]
                );
                resolvedSeller = rows[0] || null;
            }
        }

        const modality = resolvedSeller ? resolveSellerModality(resolvedSeller) : null;
        let commissionRate = 0;
        let commissionAmount = 0;
        let commissionRule = 'direct_no_seller';

        if (resolvedSeller && modality) {
            if (modality === 'comercio_a03') {
                const a03 = calculateA03Commission({
                    planId: plan.id,
                    baseAmount: plan.basePrice,
                    status: 'pagado', // preview para snapshot al confirmar pago
                });
                commissionRate = a03.rate;
                commissionAmount = a03.amount;
                commissionRule = a03.rule;
            } else {
                const pct = parseFloat(resolvedSeller.comision_porcentaje || '30');
                commissionRate = pct;
                commissionAmount = Math.round(plan.basePrice * (pct / 100) * 100) / 100;
                commissionRule = `${modality}_${pct}pct_base`;
            }
        }

        const suffix = Math.random().toString(36).substring(2, 8).toUpperCase();
        const paymentReference = `AQR-${plan.id.toUpperCase()}-${suffix}`;
        const clientTransactionId = `aqr_${Date.now()}_${suffix}`;
        const amounts = calculateOrderAmounts(plan, payment_method);

        // Si ya existe un registro pendiente con este email, fijar el pedido en BD
        if (email) {
            await pool.execute(
                `UPDATE registraya_vcard_registros
                 SET plan = ?,
                     plan_version = ?,
                     base_amount = ?,
                     tax_rate = ?,
                     tax_amount = ?,
                     total_amount = ?,
                     currency = ?,
                     payment_method = COALESCE(?, payment_method),
                     payment_reference = COALESCE(payment_reference, ?),
                     client_transaction_id = ?,
                     seller_id = COALESCE(?, seller_id)
                 WHERE email = ? AND status = 'pendiente'`,
                [
                    plan.id,
                    plan.planVersion,
                    amounts.baseAmount,
                    amounts.taxRate,
                    amounts.taxAmount,
                    amounts.totalAmount,
                    plan.currency,
                    payment_method || null,
                    paymentReference,
                    clientTransactionId,
                    resolvedSeller?.id || null,
                    email
                ]
            );
        }

        return NextResponse.json({
            success: true,
            order: {
                planId: plan.id,
                planName: plan.name,
                planVersion: plan.planVersion,
                baseAmount: amounts.baseAmount,
                taxRate: amounts.taxRate,
                taxAmount: amounts.taxAmount,
                subtotalWithTax: amounts.subtotalWithTax,
                gatewayFeeRate: amounts.gatewayFeeRate,
                gatewayFeeAmount: amounts.gatewayFeeAmount,
                totalAmount: amounts.totalAmount,
                currency: plan.currency,
                amountWithoutTaxInCents: Math.round(amounts.baseAmount * 100),
                taxInCents: Math.round(amounts.taxAmount * 100),
                gatewayFeeInCents: Math.round(amounts.gatewayFeeAmount * 100),
                amountInCents: Math.round(amounts.totalAmount * 100),
                paymentReference,
                clientTransactionId,
                sellerId: resolvedSeller?.id || null,
                sellerCode: resolvedSeller?.codigo || null,
                sellerModality: modality,
                commissionPreview: {
                    rate: commissionRate,
                    amount: commissionAmount,
                    rule: commissionRule,
                }
            }
        });
    } catch (err: any) {
        console.error('[Orders Prepare] Error:', err);
        return NextResponse.json({ error: 'Error preparando el pedido en servidor' }, { status: 500 });
    }
}

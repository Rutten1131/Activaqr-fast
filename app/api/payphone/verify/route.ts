import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { resolvePlan, resolveSellerModality, calculateA03Commission } from '@/lib/plans';
import { notifyPurchaseReview } from '@/lib/purchase-notifications';
import { sendVcardToClientNow } from '@/lib/vcard-delivery';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
    try {
        const { id, clientTransactionId, email } = await req.json();

        if (!id || !clientTransactionId) {
            return NextResponse.json({ error: 'Datos de transacción incompletos' }, { status: 400 });
        }

        // 1. Buscar el pedido en servidor primero (por clientTransactionId o email)
        let orderRow: any = null;
        if (clientTransactionId) {
            const [byTx]: any = await pool.execute(
                'SELECT * FROM registraya_vcard_registros WHERE client_transaction_id = ? LIMIT 1',
                [clientTransactionId]
            );
            if (byTx.length > 0) orderRow = byTx[0];
        }
        if (!orderRow && email) {
            const [byEmail]: any = await pool.execute(
                'SELECT * FROM registraya_vcard_registros WHERE email = ? ORDER BY created_at DESC LIMIT 1',
                [email]
            );
            if (byEmail.length > 0) orderRow = byEmail[0];
        }

        if (!orderRow) {
            return NextResponse.json({ error: 'Pedido no encontrado para verificar el pago' }, { status: 404 });
        }

        const plan = resolvePlan(orderRow.plan);

        // Idempotencia: si esta misma transacción PayPhone ya fue confirmada, no duplicar ni re-notificar
        if (
            (orderRow.status === 'pagado' || orderRow.status === 'entregado') &&
            orderRow.payphone_transaction_id === String(id)
        ) {
            return NextResponse.json({
                success: true,
                alreadyConfirmed: true,
                message: 'Pago ya confirmado anteriormente',
                transactionId: id,
                order: {
                    id: orderRow.id,
                    planId: plan?.id || orderRow.plan,
                    planName: plan?.name || orderRow.plan,
                    baseAmount: Number(orderRow.base_amount || plan?.basePrice || 0),
                    taxAmount: Number(orderRow.tax_amount || plan?.taxAmount || 0),
                    totalAmount: Number(orderRow.total_amount || plan?.totalPrice || 0),
                    currency: orderRow.currency || 'USD',
                    reference: orderRow.payment_reference || orderRow.id,
                }
            });
        }

        // 2. Verificar el pago con la API oficial de PayPhone (Server-to-Server)
        const PAYPHONE_TOKEN = process.env.PAYPHONE_TOKEN;
        if (!PAYPHONE_TOKEN) {
            console.error('[PayPhone Verify] Falta PAYPHONE_TOKEN en variables de entorno');
            return NextResponse.json({ error: 'Configuración de pasarela incompleta' }, { status: 500 });
        }

        const ppResponse = await fetch('https://pay.payphonetodoesposible.com/api/button/V2/Confirm', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${PAYPHONE_TOKEN}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id: parseInt(String(id), 10),
                clientTransactionId
            })
        });

        const ppData = await ppResponse.json();

        // 3. Validar respuesta de PayPhone (Approved) + importe + moneda
        const isApproved = ppResponse.ok && (ppData.transactionStatus === 'Approved' || ppData.status === 'Approved');
        if (!isApproved) {
            console.error('[PayPhone Verify] PayPhone rechazó la confirmación:', ppData);
            return NextResponse.json({
                success: false,
                error: 'PayPhone no pudo confirmar el pago. Estado: ' + (ppData.transactionStatus || ppData.message || 'Desconocido')
            }, { status: 402 });
        }

        // Validar moneda si viene en la respuesta
        if (ppData.currency && ppData.currency.toUpperCase() !== (orderRow.currency || 'USD').toUpperCase()) {
            console.error('[PayPhone Verify] Moneda no coincide:', ppData.currency, orderRow.currency);
            return NextResponse.json({ success: false, error: 'La moneda confirmada no coincide con el pedido' }, { status: 402 });
        }

        // Validar monto cobrado vs total esperado del pedido en servidor
        const expectedTotal = orderRow.total_amount !== null && orderRow.total_amount !== undefined
            ? Number(orderRow.total_amount)
            : (plan?.totalPrice ?? 0);
        const expectedCents = Math.round(expectedTotal * 100);
        const paidCents = typeof ppData.amount === 'number' ? ppData.amount : null;

        if (paidCents !== null && expectedCents > 0 && Math.abs(paidCents - expectedCents) > 5) {
            console.error(`[PayPhone Verify] Monto no coincide! Esperado=${expectedCents}c, PayPhone=${paidCents}c, order=${orderRow.id}`);
            return NextResponse.json({
                success: false,
                error: `El importe confirmado (${(paidCents / 100).toFixed(2)} USD) no coincide con el total del pedido (${expectedTotal.toFixed(2)} USD).`
            }, { status: 402 });
        }

        // 4. Calcular snapshot de comisión al confirmar pago
        let commRate: number | null = orderRow.commission_rate_snapshot ?? null;
        let commAmount: number | null = orderRow.commission_amount_snapshot ?? null;
        let commRule: string | null = orderRow.commission_rule ?? null;

        if (orderRow.seller_id && commAmount === null) {
            const [sRows]: any = await pool.execute(
                'SELECT id, modalidad, comision_porcentaje, parent_id FROM registraya_vcard_sellers WHERE id = ? LIMIT 1',
                [orderRow.seller_id]
            );
            if (sRows.length > 0) {
                const s = sRows[0];
                const mod = resolveSellerModality(s);
                const base = Number(orderRow.base_amount || plan?.basePrice || 0);
                if (mod === 'comercio_a03') {
                    const a03 = calculateA03Commission({
                        planId: orderRow.plan,
                        baseAmount: base,
                        status: 'pagado',
                    });
                    commRate = a03.rate;
                    commAmount = a03.amount;
                    commRule = a03.rule;
                } else {
                    const pct = parseFloat(s.comision_porcentaje || '30');
                    commRate = pct;
                    commAmount = Math.round(base * (pct / 100) * 100) / 100;
                    commRule = `${mod}_${pct}pct_base`;
                }
            }
        }

        // 5. Actualizar base de datos de forma atómica (solo si no estaba ya confirmado con este txId)
        const [updateResult]: any = await pool.execute(
            `UPDATE registraya_vcard_registros
             SET status = 'pagado',
                 paid_at = COALESCE(paid_at, NOW()),
                 payphone_transaction_id = ?,
                 client_transaction_id = COALESCE(client_transaction_id, ?),
                 commission_rate_snapshot = COALESCE(commission_rate_snapshot, ?),
                 commission_amount_snapshot = COALESCE(commission_amount_snapshot, ?),
                 commission_rule = COALESCE(commission_rule, ?)
             WHERE id = ? AND (payphone_transaction_id IS NULL OR payphone_transaction_id <> ?)`,
            [
                String(id),
                clientTransactionId,
                commRate,
                commAmount,
                commRule,
                orderRow.id,
                String(id)
            ]
        );

        // 6. Notificar por WhatsApp y por correo interno para verificación solo si esta ejecución confirmó el pago
        if (updateResult.affectedRows > 0) {
            try {
                const amountBaseForMail = Number(orderRow.base_amount || plan?.basePrice || 0);
                const amountTaxForMail = Number(orderRow.tax_amount || plan?.taxAmount || 0);
                const totalForMail = Number(expectedTotal || (amountBaseForMail + amountTaxForMail));
                await notifyPurchaseReview({
                    nombre: orderRow.nombre || orderRow.nombre_negocio || 'Cliente',
                    email: orderRow.email,
                    whatsapp: orderRow.whatsapp,
                    planName: plan?.name || orderRow.plan,
                    baseAmount: amountBaseForMail,
                    taxAmount: amountTaxForMail,
                    totalAmount: totalForMail,
                    gatewayFeeAmount: Math.max(0, totalForMail - amountBaseForMail - amountTaxForMail),
                    status: 'pagado',
                    paymentMethod: orderRow.payment_method || 'payphone',
                    receiptUrl: orderRow.comprobante_url || null,
                    sellerId: orderRow.seller_id || null,
                    sellerCode: null,
                    slug: orderRow.slug || null,
                    action: 'created',
                    sourceLabel: orderRow.seller_id ? 'Pago PayPhone confirmado (venta atribuida / panel vendedor)' : 'Pago PayPhone confirmado (registro web)',
                });
            } catch (mailNotifyErr) {
                console.error('[PayPhone Verify] Error al enviar aviso interno de compra:', mailNotifyErr);
            }
            try {
                const wpNotifyUrl = new URL('/api/notify-whatsapp', req.url).toString();
                await fetch(wpNotifyUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: orderRow.nombre,
                        email: orderRow.email,
                        whatsapp: orderRow.whatsapp,
                        plan: orderRow.plan,
                        businessName: orderRow.nombre_negocio,
                        profession: orderRow.profesion,
                        foto_url: orderRow.foto_url,
                        catalogo_json: orderRow.catalogo_json,
                        hero_button_text: orderRow.hero_button_text,
                        hero_action: orderRow.hero_action
                    })
                });
            } catch (notifyErr) {
                console.error('[PayPhone Verify] Error al notificar WhatsApp:', notifyErr);
            }

            // Enviar directamente al cliente su Contacto Digital verificado (sin esperar cron)
            try {
                const origin = req.headers.get('origin') || 'https://activaqr.com';
                const delivery = await sendVcardToClientNow({
                    reqUrl: req.url,
                    origin,
                    registro: orderRow,
                });
                if (delivery.success) {
                    console.log(`[PayPhone Verify] ✅ Contacto Digital enviado directamente a ${orderRow.email}`);
                } else {
                    console.warn('[PayPhone Verify] No se pudo enviar directo; queda para reintento:', delivery.error);
                }
            } catch (deliveryErr) {
                console.error('[PayPhone Verify] Error en envío directo al cliente:', deliveryErr);
            }
        }

        return NextResponse.json({
            success: true,
            message: 'Pago verificado y procesado con éxito',
            transactionId: id,
            order: {
                id: orderRow.id,
                planId: plan?.id || orderRow.plan,
                planName: plan?.name || orderRow.plan,
                baseAmount: Number(orderRow.base_amount || plan?.basePrice || 0),
                taxAmount: Number(orderRow.tax_amount || plan?.taxAmount || 0),
                totalAmount: expectedTotal,
                currency: orderRow.currency || 'USD',
                reference: orderRow.payment_reference || orderRow.id,
            }
        });
    } catch (error: any) {
        console.error('[PayPhone Verify] Error crítico:', error);
        return NextResponse.json({ error: 'Error del servidor al verificar pago' }, { status: 500 });
    }
}

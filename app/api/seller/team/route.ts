import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const parentId = searchParams.get('parent_id');

    if (!parentId) {
        return NextResponse.json({ error: 'Parent ID es requerido' }, { status: 400 });
    }

    try {
        const query = `
            SELECT 
                s.id, s.nombre, COALESCE(s.code, s.codigo) as code, s.email, s.activo, s.created_at,
                s.comision_porcentaje, s.modalidad,
                COUNT(r.id) as total_ventas,
                SUM(CASE WHEN r.status IN ('pagado', 'entregado') THEN 1 ELSE 0 END) as ventas_pagadas
            FROM registraya_vcard_sellers s
            LEFT JOIN registraya_vcard_registros r ON s.id = r.seller_id
            WHERE s.parent_id = ? AND s.activo = 1
            GROUP BY s.id, s.nombre, s.code, s.codigo, s.email, s.activo, s.created_at, s.comision_porcentaje, s.modalidad
            ORDER BY s.created_at DESC
        `;
        const [rows] = await pool.execute(query, [parentId]);
        return NextResponse.json({ data: rows });
    } catch (err: any) {
        console.error('Error fetching team:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const { parent_id, nombre, email, password, comision_porcentaje } = await req.json();

        if (!parent_id || !nombre || !email || !password) {
            return NextResponse.json({ error: 'Faltan campos obligatorios' }, { status: 400 });
        }

        const parsedCommission = comision_porcentaje === undefined || comision_porcentaje === null || comision_porcentaje === ''
            ? 30
            : Number(comision_porcentaje);

        if (!Number.isFinite(parsedCommission) || parsedCommission < 1 || parsedCommission > 50) {
            return NextResponse.json({ error: 'El porcentaje de comisión debe estar entre 1% y 50%.' }, { status: 400 });
        }
        const memberCommission = Math.round(parsedCommission * 100) / 100;

        // 1. Obtener el código y modalidad del padre
        const [parentRows]: any = await pool.execute(
            'SELECT COALESCE(code, codigo) as code, modalidad FROM registraya_vcard_sellers WHERE id = ? AND activo = 1',
            [parent_id]
        );

        if (parentRows.length === 0) {
            return NextResponse.json({ error: 'Vendedor padre no encontrado' }, { status: 404 });
        }

        if (parentRows[0].modalidad === 'comercio_a03') {
            return NextResponse.json({ error: 'La modalidad Comercio Asociado A03 no permite crear equipo.' }, { status: 403 });
        }

        const parentCode = parentRows[0].code || 'VEND';

        // 2. Generar código de sub-vendedor: CODIGO_PADRE-XXXX
        const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
        const code = `${parentCode}-${suffix}`;

        // 3. Insertar sub-vendedor como Asesor de Ventas con el porcentaje definido por el líder
        const query = `
            INSERT INTO registraya_vcard_sellers (parent_id, nombre, email, password, role, modalidad, comision_porcentaje, code, activo)
            VALUES (?, ?, ?, ?, 'seller', 'asesor', ?, ?, 1)
        `;

        const [result]: any = await pool.execute(query, [
            parent_id,
            nombre,
            email,
            password,
            memberCommission,
            code
        ]);

        // 4. Enviar correo de bienvenida al sub-vendedor
        try {
            const { sendMail } = await import('@/lib/mailer');

            const htmlContent = `
                <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                    <div style="text-align: center; margin-bottom: 20px;">
                        <h2 style="color: #FF8A33; margin: 0;">¡Bienvenido a ActivaQR!</h2>
                        <p style="color: #666; font-size: 14px; margin-top: 5px;">Tu cuenta de Sub-Vendedor ha sido creada</p>
                    </div>
                    
                    <p>Hola <strong>${nombre}</strong>,</p>
                    <p>Has sido registrado exitosamente como Asesor de Ventas en nuestro sistema.</p>
                    
                    <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="margin-top: 0; color: #001549;">Tus Credenciales de Acceso:</h3>
                        <p style="margin: 5px 0;"><strong>Enlace de Ingreso:</strong> <a href="https://activaqr.com/admin/vendedor" style="color: #FF8A33;">https://activaqr.com/admin/vendedor</a></p>
                        <p style="margin: 5px 0;"><strong>Email:</strong> ${email}</p>
                        <p style="margin: 5px 0;"><strong>Contraseña:</strong> ${password} <span style="font-size: 12px; color: #666;">(Te recomendamos cambiarla al ingresar)</span></p>
                        <p style="margin: 5px 0;"><strong>Tu Código de Vendedor:</strong> <span style="background: #001549; color: white; padding: 3px 8px; border-radius: 4px;">${code}</span></p>
                        <p style="margin: 5px 0;"><strong>Tu Comisión:</strong> ${memberCommission}% por venta confirmada.</p>
                    </div>
                    
                    <p>Ya puedes ingresar a tu panel de control, firmar tu Acuerdo de Rendimiento y empezar a generar perfiles digitales para tus clientes.</p>
                    
                    <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
                    <p style="font-size: 12px; color: #999; text-align: center;">Generador de Tarjetas Digitales - ActivaQR</p>
                </div>
            `;

            await sendMail({
                to: email,
                subject: 'Tu cuenta de Ventas ActivaQR ha sido creada 🚀',
                html: htmlContent
            });
            console.log('Correo de bienvenida enviado exitosamente a:', email);
        } catch (mailError) {
            console.error('Error enviando correo de bienvenida al sub-vendedor:', mailError);
            // No detenemos el flujo aunque falle el correo, el usuario ya se creó.
        }

        return NextResponse.json({
            success: true,
            data: {
                id: result.insertId,
                nombre,
                codigo: code,
                code,
                email,
                comision_porcentaje: memberCommission,
                modalidad: 'asesor'
            }
        });
    } catch (err: any) {
        console.error('Error creating team member:', err);
        if (err.code === 'ER_DUP_ENTRY') {
            return NextResponse.json({ error: 'El email ya está registrado como Vendedor/Asesor.' }, { status: 400 });
        }
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    let connection;
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');
        const parentId = searchParams.get('parent_id');

        if (!id || !parentId) {
            return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();

        // 1. Verificar y Desactivar Sub-vendedor
        const deactivateQuery = `
            UPDATE registraya_vcard_sellers 
            SET activo = 0 
            WHERE id = ? AND parent_id = ?
        `;
        const [result]: any = await connection.execute(deactivateQuery, [id, parentId]);

        if (result.affectedRows === 0) {
            await connection.rollback();
            return NextResponse.json({ error: 'Not authorized or not found' }, { status: 403 });
        }

        // Obtener nombre para la trazabilidad
        const [sellerRows]: any = await connection.execute('SELECT nombre FROM registraya_vcard_sellers WHERE id = ?', [id]);
        const sellerName = sellerRows.length > 0 ? sellerRows[0].nombre : 'Desconocido';
        const dateStr = new Date().toLocaleDateString('es-ES');
        const note = `\n\n[Sistema]: Cliente heredado del Asesor: ${sellerName} en fecha ${dateStr}`;

        // 2. Heredar Clientes/Ventas (Reasignar seller_id y añadir nota al historial - usando 'bio' como cajón de notas)
        const reassignClientsQuery = `
            UPDATE registraya_vcard_registros 
            SET 
                seller_id = ?,
                bio = CONCAT(IFNULL(bio, ''), ?)
            WHERE seller_id = ?
        `;
        await connection.execute(reassignClientsQuery, [parentId, note, id]);

        // 3. Heredar Visitas de Campo (Puntos en el Mapa)
        const reassignVisitsQuery = `
            UPDATE registraya_vcard_field_visits 
            SET seller_id = ? 
            WHERE seller_id = ?
        `;
        await connection.execute(reassignVisitsQuery, [parentId, id]);

        // 4. Heredar Seguimientos Activos
        const reassignFollowUpsQuery = `
            UPDATE registraya_vcard_follow_ups 
            SET seller_id = ? 
            WHERE seller_id = ?
        `;
        await connection.execute(reassignFollowUpsQuery, [parentId, id]);

        await connection.commit();

        return NextResponse.json({ success: true });
    } catch (err: any) {
        if (connection) {
            await connection.rollback();
        }
        console.error('Error in heritage transaction:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    } finally {
        if (connection) {
            connection.release();
        }
    }
}

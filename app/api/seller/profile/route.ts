import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';
import { hashPassword, requireSellerAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function PATCH(req: NextRequest) {
    try {
        const sellerAuth = requireSellerAuth(req);
        const { id, password } = await req.json();

        const targetId = sellerAuth?.id || id;
        if (!targetId || !password || String(password).trim().length < 4) {
            return NextResponse.json({ error: 'Faltan datos (ID de vendedor o contraseña válida de al menos 4 caracteres)' }, { status: 400 });
        }

        const hashed = await hashPassword(String(password).trim());

        const query = `
            UPDATE registraya_vcard_sellers 
            SET password = ? 
            WHERE id = ?
        `;

        const [result]: any = await pool.execute(query, [hashed, targetId]);

        if (result.affectedRows === 0) {
            return NextResponse.json({ error: 'Vendedor no encontrado' }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: 'Perfil actualizado correctamente' });

    } catch (err: any) {
        console.error('Error updating profile:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

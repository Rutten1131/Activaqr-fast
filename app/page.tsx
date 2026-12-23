import { Metadata } from 'next';
import { headers } from 'next/headers';
import pool from '@/lib/db';
import Portada, { portadaMetadata } from './nueva-home/portada';
import CatalogPage, { generateMetadata as generateCatalogMetadata } from './catalog/[slug]/page';
import CardPage, { generateMetadata as generateCardMetadata } from './card/[slug]/page';

const ROOT_DOMAINS = new Set([
    'activaqr.com',
    'www.activaqr.com',
    'localhost',
    '127.0.0.1',
    'activaqr2.vercel.app',
    'gimnasios.activaqr.com',
    'restaurante.activaqr.com'
]);

async function getCustomDomainClient(host: string) {
    if (!host || ROOT_DOMAINS.has(host) || host.endsWith('.vercel.app')) {
        return null;
    }
    try {
        const [rows]: any = await pool.execute(
            'SELECT id, slug, plan, status FROM registraya_vcard_registros WHERE custom_domain = ? LIMIT 1',
            [host]
        );
        if (rows && rows.length > 0) {
            return rows[0];
        }
    } catch (err) {
        console.error('[Home] Error resolving custom domain client:', err);
    }
    return null;
}

export async function generateMetadata(): Promise<Metadata> {
    const headersList = await headers();
    const rawHost = headersList.get('x-forwarded-host') || headersList.get('host') || '';
    const host = rawHost.split(':')[0].toLowerCase().trim();

    const client = await getCustomDomainClient(host);
    if (client && client.slug) {
        if (client.plan === 'catalog') {
            return generateCatalogMetadata({ params: { slug: client.slug } });
        } else {
            return generateCardMetadata({ params: { slug: client.slug } });
        }
    }

    return portadaMetadata;
}

export default async function Home() {
    const headersList = await headers();
    const rawHost = headersList.get('x-forwarded-host') || headersList.get('host') || '';
    const host = rawHost.split(':')[0].toLowerCase().trim();

    const client = await getCustomDomainClient(host);
    if (client && client.slug) {
        if (client.plan === 'catalog') {
            return <CatalogPage params={{ slug: client.slug }} />;
        } else {
            return <CardPage params={{ slug: client.slug }} />;
        }
    }

    return <Portada />;
}

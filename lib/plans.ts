export type CanonicalPlanId = 'digital' | 'business' | 'catalogo' | 'auditoria' | 'completo';

export type SellerModality = 'lider' | 'asesor' | 'vendedor' | 'comercio_a03';

export interface ProductPlanConfig {
    id: CanonicalPlanId;
    aliases: string[];
    name: string;
    basePrice: number;
    taxRate: number;
    taxAmount: number;
    totalPrice: number;
    currency: 'USD';
    planVersion: string;
    monthlyPrice?: number;
    period?: string;
    features: string[];
    a03Eligible: boolean;
}

export const PLAN_CATALOG_VERSION = '2026-12-v1';
export const DEFAULT_IVA_RATE = 0.15;
export const PAYPHONE_CARD_FEE_RATE = 0.056; // 5.6% comisión por procesamiento con tarjeta en PayPhone

export interface OrderAmountsBreakdown {
    baseAmount: number;
    taxRate: number;
    taxAmount: number;
    subtotalWithTax: number;
    gatewayFeeRate: number;
    gatewayFeeAmount: number;
    totalAmount: number;
}

export function calculateOrderAmounts(
    plan: ProductPlanConfig,
    paymentMethod?: string | null
): OrderAmountsBreakdown {
    const isPayphone = (paymentMethod || '').trim().toLowerCase() === 'payphone';
    const subtotalWithTax = plan.totalPrice;
    const gatewayFeeRate = isPayphone ? PAYPHONE_CARD_FEE_RATE : 0;
    const gatewayFeeAmount = isPayphone ? roundMoney(subtotalWithTax * PAYPHONE_CARD_FEE_RATE) : 0;
    const totalAmount = roundMoney(subtotalWithTax + gatewayFeeAmount);

    return {
        baseAmount: plan.basePrice,
        taxRate: plan.taxRate,
        taxAmount: plan.taxAmount,
        subtotalWithTax,
        gatewayFeeRate,
        gatewayFeeAmount,
        totalAmount,
    };
}

function roundMoney(n: number): number {
    return Math.round(n * 100) / 100;
}

function buildPlan(
    id: CanonicalPlanId,
    name: string,
    basePrice: number,
    taxRate: number,
    aliases: string[],
    features: string[],
    options?: { monthlyPrice?: number; period?: string; a03Eligible?: boolean }
): ProductPlanConfig {
    const taxAmount = roundMoney(basePrice * taxRate);
    const totalPrice = roundMoney(basePrice + taxAmount);
    return {
        id,
        aliases,
        name,
        basePrice,
        taxRate,
        taxAmount,
        totalPrice,
        currency: 'USD',
        planVersion: PLAN_CATALOG_VERSION,
        monthlyPrice: options?.monthlyPrice,
        period: options?.period,
        features,
        a03Eligible: options?.a03Eligible ?? false,
    };
}

export const PRODUCT_PLANS: ProductPlanConfig[] = [
    buildPlan(
        'digital',
        'Contacto Digital',
        35,
        DEFAULT_IVA_RATE,
        ['digital', 'pro', 'basic', 'card', 'contacto_digital'],
        ['vCard profesional', 'Redes sociales', 'Bio y servicios', 'Soporte 24/7'],
        { a03Eligible: true }
    ),
    buildPlan(
        'business',
        'Contacto Business',
        100,
        DEFAULT_IVA_RATE,
        ['business', 'contacto_business'],
        ['Todo lo anterior', 'Imágenes Hero (Desktop/Móvil)', 'Diseño premium', 'Prioridad en soporte']
    ),
    buildPlan(
        'catalogo',
        'Business + Catálogo',
        200,
        DEFAULT_IVA_RATE,
        ['catalogo', 'catalog', 'business_catalogo'],
        ['Todo lo anterior', 'Catálogo interactivo', 'Gestión de productos', 'Gestión de categorías']
    ),
    buildPlan(
        'auditoria',
        'Auditoría Operativa',
        100,
        DEFAULT_IVA_RATE,
        ['auditoria'],
        ['Control total de tu negocio', 'Evidencia en tiempo real', 'Reportes automáticos', 'Garantía 30 días'],
        { monthlyPrice: 13, period: '/mes' }
    ),
    buildPlan(
        'completo',
        'Sitio Web Completo',
        1000,
        DEFAULT_IVA_RATE,
        ['completo'],
        ['Todo lo anterior', 'Dominio .com propio', 'Multi-secciones de autoridad', 'SEO & Analytics VIP']
    ),
];

export const SELLER_DIRECT_PLANS = PRODUCT_PLANS.filter(p =>
    p.id === 'digital' || p.id === 'business' || p.id === 'catalogo'
);

/**
 * Resuelve un identificador de plan (incluyendo alias históricos como 'catalog' -> 'catalogo').
 * Retorna null si el plan no existe o es desconocido (nunca hace fallback silencioso).
 */
export function resolvePlan(rawPlan?: string | null): ProductPlanConfig | null {
    if (!rawPlan || typeof rawPlan !== 'string') return null;
    const normalized = rawPlan.trim().toLowerCase();
    return PRODUCT_PLANS.find(
        p => p.id === normalized || p.aliases.includes(normalized)
    ) || null;
}

/**
 * Resuelve la modalidad efectiva de un vendedor/asociado sin reclasificar cuentas históricas.
 */
export function resolveSellerModality(seller: {
    modalidad?: string | null;
    parent_id?: number | null;
    role?: string | null;
} | null | undefined): SellerModality {
    if (!seller) return 'vendedor';
    const explicit = seller.modalidad?.trim().toLowerCase();
    if (explicit === 'comercio_a03' || explicit === 'a03' || explicit === 'comercio') {
        return 'comercio_a03';
    }
    if (explicit === 'lider' || explicit === 'asesor' || explicit === 'vendedor') {
        return explicit;
    }
    if (seller.parent_id) return 'asesor';
    return 'lider';
}

export const A03_COMMISSION_RATE = 15; // 15% sobre base sin IVA de Contacto Digital

/**
 * Calcula la comisión para una venta A03 (15% sobre base sin IVA de Contacto Digital = USD 5.25).
 * Retorna 0 para otros planes, ventas no pagadas o ventas devueltas.
 */
export function calculateA03Commission(params: {
    planId: string | null | undefined;
    baseAmount?: number | null;
    status?: string | null;
    refundedAt?: string | Date | null;
}): { rate: number; amount: number; rule: string } {
    if (params.refundedAt) {
        return { rate: 0, amount: 0, rule: 'a03_refunded' };
    }
    const plan = resolvePlan(params.planId);
    if (!plan || !plan.a03Eligible) {
        return { rate: 0, amount: 0, rule: 'a03_non_eligible_plan' };
    }
    const isPaid = params.status === 'pagado' || params.status === 'entregado';
    if (!isPaid) {
        return { rate: 0, amount: 0, rule: 'a03_pending_payment' };
    }
    const base = typeof params.baseAmount === 'number' && params.baseAmount > 0
        ? params.baseAmount
        : plan.basePrice;
    return {
        rate: A03_COMMISSION_RATE,
        amount: roundMoney(base * (A03_COMMISSION_RATE / 100)),
        rule: 'a03_15pct_digital_base',
    };
}

/**
 * Fallback histórico para registros antiguos que aún no tienen base_amount guardado en BD.
 */
export function getHistoricalPlanFallbackPrice(rawPlan?: string | null): number {
    const legacyMap: Record<string, number> = {
        digital: 20,
        pro: 20,
        basic: 20,
        card: 10,
        business: 60,
        catalog: 120,
        catalogo: 120,
    };
    const key = (rawPlan || 'digital').trim().toLowerCase();
    return legacyMap[key] ?? 20;
}

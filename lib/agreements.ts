import { SellerModality } from './plans';

export interface AgreementLine {
    label?: string;
    text: string;
}

export type AgreementAccent = 'blue' | 'green' | 'primary';

export interface AgreementSection {
    id: string;
    badge?: string;
    heading?: string;
    accent?: AgreementAccent;
    paragraphs: AgreementLine[];
    bullets?: AgreementLine[];
}

export interface AgreementDocument {
    modalidad: SellerModality;
    version: string;
    title: string;
    subtitle: string;
    checkboxLabel: string;
    acceptButtonLabel: string;
    paragraphs: string[];
    sections: AgreementSection[];
    plainText: string;
    htmlBody: string;
}

export const AGREEMENT_VERSIONS: Record<SellerModality, string> = {
    comercio_a03: 'A03-2026-v1',
    lider: 'LIDER-2026-v2',
    asesor: 'ASESOR-2026-v2',
    vendedor: 'VENDEDOR-2026-v2',
};

export const SUPPORT_WHATSAPP_NUMBER = '593963425323';
export const SUPPORT_EMAIL = 'soporte@activaqr.com';

function flattenLine(line: AgreementLine): string {
    return line.label ? `${line.label} ${line.text}` : line.text;
}

function escapeHtml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function renderLineHtml(line: AgreementLine): string {
    return `${line.label ? `<strong>${escapeHtml(line.label)}</strong> ` : ''}${escapeHtml(line.text)}`;
}

function buildCommerceParagraphs(displayName: string, displayBusiness: string): AgreementLine[] {
    return [
        {
            text: `Hola, ${displayName}. Desde ${displayBusiness} puedes recomendar Contacto Digital a tus clientes. En tu panel podrás consultar las ventas que se atribuyan a tu código y el estado de tus comisiones.`,
        },
        {
            label: 'Cómo recomendar.',
            text: 'Cuando alguien quiera su propio Contacto Digital, comparte tu enlace o QR de recomendación. Para participar como comercio asociado no necesitas formar un equipo ni cumplir una cuota mensual.',
        },
        {
            label: 'Cuánto recibes.',
            text: 'Por cada alta nueva de Contacto Digital atribuida a tu código y cuyo pago confirme ActivaQR, recibes el 15 % del precio base sin IVA. Con el precio anual de USD 35 más IVA, tu comisión es de USD 5,25 por venta. Esta modalidad no incluye comisiones por renovaciones ni por otros productos.',
        },
        {
            label: 'Cuándo se paga.',
            text: `El cliente paga por los canales oficiales de ActivaQR. Una solicitud pendiente todavía no genera comisión. ActivaQR (Regístrame Ya) liquidará las comisiones verificadas de forma quincenal mediante transferencia bancaria a la cuenta registrada. Si una venta se anula o se devuelve, podrás consultar el ajuste de esa operación en tu panel.`,
        },
        {
            label: 'Uso responsable.',
            text: `Comparte información veraz, respeta los datos de tus clientes y utiliza únicamente tu código asignado. Si detectas una venta faltante o un importe incorrecto, comunícate con Soporte oficial de ActivaQR (WhatsApp +593 96 342 5323 o ${SUPPORT_EMAIL}) e indica la referencia del pedido.`,
        },
        {
            text: 'Puedes consultar el acuerdo y el aviso de privacidad en tu panel (/privacidad). Al aceptar, recibirás una copia por correo.',
        },
    ];
}

export function buildAgreementDocument(params: {
    modalidad: SellerModality;
    nombre: string;
    negocioNombre?: string | null;
    acceptedAtIso?: string;
}): AgreementDocument {
    const { modalidad, nombre, negocioNombre, acceptedAtIso } = params;
    const version = AGREEMENT_VERSIONS[modalidad];
    const displayName = nombre?.trim() || 'Asociado';
    const displayBusiness = negocioNombre?.trim() || 'tu negocio';
    const isCommerceOnly = modalidad === 'comercio_a03';
    const isAsesor = modalidad === 'asesor';

    const commerceParagraphs = buildCommerceParagraphs(displayName, displayBusiness);

    const title = isCommerceOnly
        ? 'Acuerdo de comercio asociado ActivaQR'
        : 'Acuerdo de Rendimiento Comercial y Comercio Asociado ActivaQR';
    const subtitle = isCommerceOnly
        ? `ActivaQR • Modalidad Comercio Asociado A03 • Versión ${version}`
        : `ActivaQR Matriz • Documento Legal Requerido • Modalidad ${isAsesor ? 'Asesor' : 'Líder / Vendedor'} • Versión ${version}`;
    const checkboxLabel = isCommerceOnly
        ? 'He leído y acepto el acuerdo de comercio asociado de ActivaQR.'
        : 'He leído y acepto el Acuerdo de Rendimiento Comercial y el Acuerdo de comercio asociado de ActivaQR.';
    const acceptButtonLabel = 'Aceptar y entrar a mi panel';

    const sections: AgreementSection[] = [];

    if (isCommerceOnly) {
        sections.push({
            id: 'comercio-asociado',
            paragraphs: commerceParagraphs,
        });
    } else {
        sections.push({
            id: 'intro',
            paragraphs: [
                { text: `Bienvenido/a ${displayName}.` },
                {
                    text: `Para garantizar la calidad de nuestra red y el valor de nuestra plataforma, ActivaQR establece las siguientes cuotas y políticas de rendimiento de cumplimiento obligatorio para acceder al panel de gestión de ${isAsesor ? 'Asesores (Sub-vendedores)' : 'Líderes Oficiales'}.`,
                },
            ],
        });

        if (!isAsesor) {
            sections.push({
                id: 'regla-1',
                badge: 'Regla N° 1',
                heading: 'Cuota Mínima Acumulativa (Líderes)',
                accent: 'blue',
                paragraphs: [
                    {
                        text: 'Para tener derecho a sumar las ventas generadas por tu equipo de Asesores y alcanzar las escalas de comisión premiadas (40% o 50%), debes cumplir una cuota de Ventas Personales Directas. La escala de comisiones por ventas confirmadas es la siguiente:',
                    },
                ],
                bullets: [
                    {
                        label: 'Escala inicial (15%):',
                        text: 'de 1 a 29 ventas confirmadas.',
                    },
                    {
                        label: 'Escala base (30%):',
                        text: 'de 30 a 99 ventas confirmadas (hasta antes de llegar a 100 ventas).',
                    },
                    {
                        label: 'Escala Plata (40%):',
                        text: 'de 100 a 199 ventas confirmadas.',
                    },
                    {
                        label: 'Escala Oro (50%):',
                        text: 'de 200 ventas confirmadas en adelante.',
                    },
                    {
                        label: 'Mínimo Requerido:',
                        text: '30 contactos digitales vendidos directamente por ti al mes.',
                    },
                    {
                        label: 'Beneficio si cumples (>= 30):',
                        text: 'Se suman todas las ventas de tu red de Asesores para subir tu rango general al 40% o 50%, cobrando el diferencial de todo el equipo.',
                    },
                    {
                        label: 'Penalidad si no cumples (< 30):',
                        text: 'Tu rango se limitará estrictamente a la escala inicial del 15% (de 1 a 29 ventas) basado únicamente en tus propias ventas. Perderás el derecho a ganar comisiones sobre el volumen de tu equipo (dicho diferencial pasará íntegramente a ActivaQR Matrix).',
                    },
                ],
            });
        } else {
            sections.push({
                id: 'regla-1',
                badge: 'Regla N° 1',
                heading: 'Rendimiento de Campo (Asesores)',
                accent: 'green',
                paragraphs: [
                    {
                        text: 'El acceso a la infraestructura tecnológica de ActivaQR requiere de actividad constante. Se evaluará tu rendimiento directamente a través del mapa de geolocalización.',
                    },
                ],
                bullets: [
                    {
                        label: 'Cuota Semanal:',
                        text: 'Registro mínimo de 20 visitas presenciales validadas vía GPS en la plataforma.',
                    },
                    {
                        label: 'Conversión Esperada:',
                        text: 'Esta actividad debe traducirse en un cierre mínimo de 5 ventas directas mensuales para mantener la cuenta activa.',
                    },
                    {
                        label: 'Auditoría:',
                        text: 'ActivaQR y tu Líder auditarán las coordenadas de las visitas registradas para asegurar su veracidad.',
                    },
                ],
            });
        }

        sections.push({
            id: 'regla-2',
            badge: 'Regla N° 2',
            heading: 'Flujo Financiero y Ética',
            accent: 'primary',
            paragraphs: [],
            bullets: [
                {
                    label: 'Transparencia:',
                    text: 'Todos los pagos de los clientes (salvo acuerdo expreso de efectivo local) deben ingresar íntegramente a las cuentas oficiales de la matriz ("Regístrame Ya" / ActivaQR). Las comisiones correspondientes se liquidarán posterior a la verificación.',
                },
                {
                    label: 'Información Limpia:',
                    text: 'Suplantar identidad, registrar clientes falsos o alterar localizaciones deliberadamente es causal de eliminación inmediata de la red sin derecho a cobro de comisiones pendientes.',
                },
            ],
        });

        sections.push({
            id: 'comercio-asociado',
            heading: 'Acuerdo de comercio asociado ActivaQR',
            accent: 'primary',
            paragraphs: commerceParagraphs,
        });
    }

    const paragraphs = sections.flatMap(section => {
        const headingLines = section.heading || section.badge
            ? [[section.badge, section.heading].filter(Boolean).join(' — ')]
            : [];
        return [
            ...headingLines,
            ...section.paragraphs.map(flattenLine),
            ...(section.bullets?.map(flattenLine) || []),
        ];
    });

    const plainBlocks: string[] = [`${title} (${version})`];
    sections.forEach(section => {
        if (section.badge || section.heading) {
            plainBlocks.push([section.badge, section.heading].filter(Boolean).join(' — '));
        }
        section.paragraphs.forEach(p => plainBlocks.push(flattenLine(p)));
        if (section.bullets && section.bullets.length > 0) {
            plainBlocks.push(section.bullets.map(b => `• ${flattenLine(b)}`).join('\n'));
        }
    });
    const plainText = plainBlocks.join('\n\n');

    const sectionsHtml = sections.map(section => {
        if (!section.heading && !section.badge) {
            return section.paragraphs.map(p => `<p>${renderLineHtml(p)}</p>`).join('\n');
        }
        const accentColor = section.accent === 'blue'
            ? '#3b82f6'
            : section.accent === 'green'
                ? '#16a34a'
                : '#FF6B00';
        const headingHtml = [section.badge, section.heading].filter(Boolean).map(part => escapeHtml(String(part))).join(' — ');
        return `
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-left: 4px solid ${accentColor}; border-radius: 12px; padding: 16px 20px; margin: 18px 0;">
                <h3 style="margin: 0 0 12px; color: ${accentColor}; font-size: 12px; letter-spacing: 1px; text-transform: uppercase;">${headingHtml}</h3>
                ${section.paragraphs.map(p => `<p style="margin: 8px 0;">${renderLineHtml(p)}</p>`).join('\n')}
                ${section.bullets && section.bullets.length > 0
                    ? `<ul style="margin: 8px 0 0; padding-left: 20px;">${section.bullets.map(b => `<li style="margin: 6px 0;">${renderLineHtml(b)}</li>`).join('\n')}</ul>`
                    : ''}
            </div>
        `;
    }).join('\n');

    const htmlBody = `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 640px; margin: 0 auto; padding: 24px; color: #1e293b; line-height: 1.6;">
            <h2 style="color: #FF6B00; border-bottom: 2px solid #FF6B00; padding-bottom: 10px; margin-top: 0;">${escapeHtml(title)}</h2>
            <p style="font-size: 12px; color: #64748b; margin-top: -6px;">Versión ${escapeHtml(version)}${acceptedAtIso ? ` • Aceptado el ${escapeHtml(acceptedAtIso)}` : ''}</p>
            ${sectionsHtml}
            <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 24px 0;">
            <p style="font-size: 11px; text-align: center; color: #94a3b8;">ActivaQR • Documento generado automáticamente</p>
        </div>
    `;

    return {
        modalidad,
        version,
        title,
        subtitle,
        checkboxLabel,
        acceptButtonLabel,
        paragraphs,
        sections,
        plainText,
        htmlBody,
    };
}

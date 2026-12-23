import PlanEditorialPage, { type PlanEditorialConfig } from "@/components/plan-editorial/PlanEditorialPage";

const config: PlanEditorialConfig = {
  id: "business",
  kicker: "Contacto Business · $100 USD / año",
  headlineStart: "Muestra tus servicios",
  headlineAccent: "y promociones al instante.",
  lead: "Además de guardar tu contacto en el teléfono, tus clientes ven tus servicios, fotos y ofertas actualizadas desde el mismo código QR.",
  primaryCta: "Activar Business",
  secondaryCta: "Ver cómo funciona",
  registerPlan: "business",
  image: "/images/planes/contacto-business.webp",
  imageAlt: "Perfil digital Contacto Business de ActivaQR para mostrar servicios y promociones",
  planName: "Contacto Business",
  price: "100",
  periodLabel: "Pago anual · Actualizaciones ilimitadas",
  flowLabel: "Para negocios activos",
  flowTitle: "Tu vitrina de servicios en el mismo QR de siempre.",
  flowIntro: "Ideal cuando no solo quieres que guarden tu número, sino que conozcan lo que ofreces hoy antes de escribirte por WhatsApp.",
  flowSteps: [
    {
      step: "Paso 01",
      title: "Tu cliente escanea o abre tu enlace",
      description: "Accede a tu perfil comercial desde tu mostrador, empaque, factura o mensaje de WhatsApp."
    },
    {
      step: "Paso 02",
      title: "Consulta servicios y promociones",
      description: "Ve tus fotografías, horarios, ubicación y novedades sin esperar a que le respondas uno por uno."
    },
    {
      step: "Paso 03",
      title: "Guarda tu contacto y te escribe",
      description: "Te guarda en su agenda y te escribe por WhatsApp ya decidido sobre el servicio que necesita."
    }
  ],
  scopeLabel: "Qué incluye",
  scopeTitle: "Presenta tu negocio con claridad y actualízalo cuando quieras.",
  scopeIntro: "Diseñado para consultorios, talleres, peluquerías, restaurantes, inmobiliarias y negocios locales con ofertas frecuentes.",
  includes: [
    "Todo lo del plan Contacto Digital (ficha de contacto vCard + QR dinámico).",
    "Sección de servicios con descripción clara y fotos reales de tu trabajo.",
    "Bloque de promociones y avisos del día editables desde tu teléfono.",
    "Galería visual para mostrar instalaciones, resultados o equipo.",
    "Ubicación con mapa directo y enlaces a todas tus redes.",
    "Actualización inmediata sin volver a imprimir tu código QR."
  ],
  deliverTitle: "Qué necesitas para activarlo",
  deliverIntro: "Al confirmar tu registro, preparamos tu perfil comercial con tu información:",
  deliverItems: [
    "Logo y nombre de tu negocio",
    "Fotos de tus servicios o local",
    "Lista de 3 a 8 servicios principales",
    "WhatsApp de atención y dirección exacta"
  ],
  compareTitle: "Compara con las demás soluciones",
  comparisons: [
    {
      label: "Nivel inicial",
      title: "Contacto Digital",
      description: "Ficha esencial para que guarden tu número, foto y oficio en su agenda.",
      href: "/contacto-digital",
      price: "$35 USD / año"
    },
    {
      label: "Pedidos por WhatsApp",
      title: "Business + Catálogo",
      description: "Añade productos con precio y carrito para recibir pedidos listos por WhatsApp.",
      href: "/contacto-business-catalogo",
      price: "$200 USD / año"
    },
    {
      label: "Presencia completa",
      title: "Sitio Web Completo",
      description: "Página web con dominio propio, páginas de servicios y contacto para guardar.",
      href: "/sitio-web-completo",
      price: "$1,000 USD / único"
    }
  ],
  faqs: [
    {
      question: "¿Cuál es la diferencia entre Contacto Digital y Contacto Business?",
      answer: "Contacto Digital se enfoca en que guarden tu ficha de contacto. Contacto Business suma secciones de servicios, galería y promociones actualizables bajo el mismo QR."
    },
    {
      question: "¿Puedo cambiar mis promociones sin ayuda técnica?",
      answer: "Sí. Desde tu acceso de clientes puedes editar textos, fotos y ofertas cuando lo necesites."
    },
    {
      question: "¿Puedo pasar luego a Business + Catálogo?",
      answer: "Sí, puedes escalar tu cuenta cuando necesites publicar productos con precios y recibir pedidos por WhatsApp."
    }
  ],
  footerStart: "Presenta tu negocio",
  footerAccent: "sin fricciones."
};

export default function ContactoBusinessPage() {
  return <PlanEditorialPage config={config} />;
}

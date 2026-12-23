import PlanEditorialPage, { type PlanEditorialConfig } from "@/components/plan-editorial/PlanEditorialPage";

const config: PlanEditorialConfig = {
  id: "completo",
  kicker: "Sitio Web Completo · $1,000 USD / único",
  headlineStart: "Tu página web con",
  headlineAccent: "dominio propio.",
  lead: "Presenta tu negocio en Google con una web rápida, páginas claras para tus servicios o productos y tu contacto digital integrado para que te guarden.",
  primaryCta: "Solicitar propuesta web",
  secondaryCta: "Ver alcance del servicio",
  registerPlan: "completo",
  image: "/images/planes/sitio-web-completo.webp",
  imageAlt: "Sitio Web Completo de ActivaQR con dominio propio y catálogo",
  planName: "Sitio Web Completo",
  price: "1,000",
  periodLabel: "Inversión única de implementación",
  flowLabel: "Implementación llave en mano",
  flowTitle: "Una web pensada para convertir visitas en clientes.",
  flowIntro: "No entregamos una plantilla vacía: estructuramos tus páginas, textos comerciales, SEO base y enlace directo a tu WhatsApp y contacto.",
  flowSteps: [
    {
      step: "Paso 01",
      title: "Levantamiento de oferta y estructura",
      description: "Definimos tus servicios o catálogo, preguntas frecuentes y llamadas a la acción según tu cliente."
    },
    {
      step: "Paso 02",
      title: "Diseño, desarrollo y SEO técnico",
      description: "Construimos tu web rápida para móvil y escritorio con metadatos, canónicas y datos estructurados."
    },
    {
      step: "Paso 03",
      title: "Publicación en tu dominio propio",
      description: "Conectamos tu dominio, tu ficha de contacto ActivaQR y la medición de visitas y clics."
    }
  ],
  scopeLabel: "Qué incluye",
  scopeTitle: "Presencia web completa conectada con tu WhatsApp.",
  scopeIntro: "Pensado para empresas, clínicas, estudios, comercios y marcas que quieren posicionarse en buscadores con su propio dominio.",
  includes: [
    "Sitio web completo de hasta 8 páginas o secciones comerciales dedicadas.",
    "Conexión con dominio propio y certificado de seguridad SSL.",
    "Integración de tu contacto digital ActivaQR y catálogo o portafolio.",
    "SEO técnico base: títulos, descripciones, mapa del sitio y carga rápida en móvil.",
    "Formularios o enlaces directos a WhatsApp con seguimiento de clics.",
    "Acompañamiento de puesta en marcha hasta dejar el sitio publicado."
  ],
  deliverTitle: "Cómo iniciamos tu proyecto",
  deliverIntro: "Registra tu solicitud para coordinar alcance, dominio y calendario de entrega:",
  deliverItems: [
    "Nombre de tu empresa y dominio deseado (o actual)",
    "Lista de servicios o líneas de productos a destacar",
    "Material gráfico o logotipo disponible",
    "WhatsApp y correo del responsable del proyecto"
  ],
  compareTitle: "¿Buscas empezar primero con QR y WhatsApp?",
  comparisons: [
    {
      label: "Nivel inicial",
      title: "Contacto Digital",
      description: "Ficha esencial para que guarden tu número, foto y oficio en su agenda.",
      href: "/contacto-digital",
      price: "$35 USD / año"
    },
    {
      label: "Servicios",
      title: "Contacto Business",
      description: "Perfil digital para mostrar servicios, galería y promociones sin web completa.",
      href: "/contacto-business",
      price: "$100 USD / año"
    },
    {
      label: "Pedidos por WhatsApp",
      title: "Business + Catálogo",
      description: "Catálogo con fotos y precios para recibir pedidos organizados por WhatsApp.",
      href: "/contacto-business-catalogo",
      price: "$200 USD / año"
    }
  ],
  faqs: [
    {
      question: "¿El pago de $1,000 USD es único o mensual?",
      answer: "Corresponde a la inversión de diseño, desarrollo y puesta en marcha del sitio web. El dominio anual o funciones posteriores se aclaran antes de iniciar."
    },
    {
      question: "¿Incluye también la tarjeta digital con QR de ActivaQR?",
      answer: "Sí. Integramos tu contacto digital para que quienes visiten tu web o escaneen tu QR puedan guardar tu negocio en su agenda."
    },
    {
      question: "¿Puedo conectar pagos o catálogo de productos?",
      answer: "Sí. Según tu operación definimos si conviene catálogo con pedido a WhatsApp o tienda en línea con pasarela."
    }
  ],
  footerStart: "Lleva tu marca a",
  footerAccent: "su propio dominio."
};

export default function SitioWebCompletoPage() {
  return <PlanEditorialPage config={config} />;
}

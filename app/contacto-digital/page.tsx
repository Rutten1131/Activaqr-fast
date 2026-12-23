import PlanEditorialPage, { type PlanEditorialConfig } from "@/components/plan-editorial/PlanEditorialPage";

const config: PlanEditorialConfig = {
  id: "digital",
  kicker: "Contacto Digital · $35 USD / año",
  headlineStart: "Que guarden tu contacto",
  headlineAccent: "en segundos.",
  lead: "Comparte tu nombre, foto, oficio y teléfono en una ficha que tu cliente abre desde tu QR o WhatsApp y guarda directo en su agenda.",
  primaryCta: "Activar mi contacto",
  secondaryCta: "Cómo se guarda",
  registerPlan: "digital",
  image: "/images/planes/contacto-digital.webp",
  imageAlt: "Ficha digital con código QR de ActivaQR para guardar contacto en el teléfono",
  planName: "Contacto Digital",
  price: "35",
  periodLabel: "Pago anual · Sin comisiones",
  flowLabel: "En la práctica",
  flowTitle: "De un escaneo a quedar guardado en su teléfono.",
  flowIntro: "Evita que tu número se pierda en un papel o entre chats olvidados. Tu cliente recibe tu ficha ordenada y la guarda en un par de toques.",
  flowSteps: [
    {
      step: "Paso 01",
      title: "Escanea tu QR o abre tu enlace",
      description: "Tu cliente apunta la cámara a tu tarjeta, etiqueta o mensaje de WhatsApp sin instalar aplicaciones."
    },
    {
      step: "Paso 02",
      title: "Ve tu foto, nombre y oficio",
      description: "Identifica al instante quién eres, qué haces, tu ubicación y tus canales de contacto."
    },
    {
      step: "Paso 03",
      title: "Toca Guardar en su agenda",
      description: "La ficha descarga tus datos en Android o iPhone para que vuelva a encontrarte cuando te necesite."
    }
  ],
  scopeLabel: "Qué incluye",
  scopeTitle: "Todo lo necesario para que no olviden tu número.",
  scopeIntro: "Pensado para profesionales independientes, técnicos, médicos, asesores y comercios que cierran ventas por WhatsApp.",
  includes: [
    "Ficha de contacto digital con foto, nombre, oficio y descripción breve.",
    "Archivo de contacto (vCard) listo para guardar en Android y iPhone.",
    "Código QR dinámico que puedes imprimir o compartir sin volver a cambiarlo.",
    "Botones directos a WhatsApp, llamada, correo, ubicación y redes sociales.",
    "Edición de tus datos cuando cambies de teléfono, horario o dirección.",
    "Soporte para puesta en marcha inicial desde tu registro."
  ],
  deliverTitle: "Qué necesitas para activarlo",
  deliverIntro: "En el siguiente paso completas tu registro y el pago. Solo ten a mano:",
  deliverItems: [
    "Tu nombre completo o nombre comercial",
    "Tu foto de perfil o logotipo",
    "Número de WhatsApp y correo electrónico",
    "Breve lista de lo que haces o servicios principales"
  ],
  compareTitle: "¿Necesitas mostrar servicios, catálogo o sitio web?",
  comparisons: [
    {
      label: "Siguiente nivel",
      title: "Contacto Business",
      description: "Muestra tus servicios, fotos y promociones del día sin reimprimir tu QR.",
      href: "/contacto-business",
      price: "$100 USD / año"
    },
    {
      label: "Pedidos por WhatsApp",
      title: "Business + Catálogo",
      description: "Presenta tus productos con fotos y precios para recibir pedidos organizados.",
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
      question: "¿Se guarda automáticamente el contacto en el teléfono?",
      answer: "Tu cliente abre tu ficha o recibe el archivo por WhatsApp, toca Guardar y confirma en su teléfono. El botón exacto varía entre Android y iPhone, sin apps extra."
    },
    {
      question: "¿Tengo que imprimir otro QR si cambio de número o dirección?",
      answer: "No. Tu código QR apunta a tu ficha dinámica: actualizas tus datos desde tu acceso de cliente y el mismo QR sigue funcionando."
    },
    {
      question: "¿Cuánto cuesta y cómo se renueva?",
      answer: "Contacto Digital cuesta $35 USD al año. Antes del vencimiento te avisamos para que decidas si deseas renovar tu servicio."
    }
  ],
  footerStart: "Que te guarden",
  footerAccent: "a la primera."
};

export default function ContactoDigitalPage() {
  return <PlanEditorialPage config={config} />;
}

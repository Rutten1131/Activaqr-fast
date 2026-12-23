import PlanEditorialPage, { type PlanEditorialConfig } from "@/components/plan-editorial/PlanEditorialPage";

const config: PlanEditorialConfig = {
  id: "catalogo",
  kicker: "Business + Catálogo · $200 USD / año",
  headlineStart: "Recibe pedidos por WhatsApp",
  headlineAccent: "desde tu catálogo digital.",
  lead: "Presenta tus productos con fotos y precios claros. Tu cliente elige lo que quiere y te envía el pedido organizado en un solo mensaje.",
  primaryCta: "Contratar mi catálogo",
  secondaryCta: "Cómo llegan los pedidos",
  registerPlan: "catalogo",
  image: "/images/planes/contacto-business-catalogo.webp",
  imageAlt: "Catálogo digital de ActivaQR para recibir pedidos organizados por WhatsApp",
  planName: "Business + Catálogo",
  price: "200",
  periodLabel: "Pago anual · Sin comisiones por venta",
  flowLabel: "Del catálogo al despacho",
  flowTitle: "Menos preguntas repetidas, más pedidos listos para cobrar.",
  flowIntro: "Cuando un cliente quiere volver a pedirte, no tiene que esperar una lista en PDF ni escribir producto por producto.",
  flowSteps: [
    {
      step: "Paso 01",
      title: "Explora productos por categoría",
      description: "Tu cliente ve fotos, nombres, descripciones y precios actualizados desde su celular."
    },
    {
      step: "Paso 02",
      title: "Arma su pedido en segundos",
      description: "Selecciona cantidades y variantes sin registrarse ni descargar aplicaciones externas."
    },
    {
      step: "Paso 03",
      title: "Envía el resumen a tu WhatsApp",
      description: "Recibes el detalle exacto con productos, cantidades y total listo para confirmar y despachar."
    }
  ],
  scopeLabel: "Qué incluye",
  scopeTitle: "Catálogo listo para vender y ficha para que te guarden.",
  scopeIntro: "Pensado para restaurantes, cafeterías, tiendas, distribuidores, florerías y comercios con pedidos recurrentes.",
  includes: [
    "Todo lo del plan Contacto Business (ficha vCard + perfil comercial + QR dinámico).",
    "Catálogo organizado por categorías con fotografía, descripción y precio por producto.",
    "Carrito de pedido que envía el resumen estructurado directo a tu WhatsApp.",
    "Actualización rápida de precios, stock o productos de temporada.",
    "Enlace compartible para redes sociales, estados de WhatsApp y empaques.",
    "Cero comisiones por cada pedido recibido."
  ],
  deliverTitle: "Qué necesitas para activarlo",
  deliverIntro: "Completa el registro del plan y prepara tus primeros productos:",
  deliverItems: [
    "Nombre, logo y WhatsApp donde recibirás los pedidos",
    "Lista de categorías (ej. platos, combos, prendas, repuestos)",
    "Foto, nombre y precio de cada producto",
    "Horario de atención y zonas o modalidades de entrega"
  ],
  compareTitle: "Otras opciones según la etapa de tu negocio",
  comparisons: [
    {
      label: "Solo contacto",
      title: "Contacto Digital",
      description: "Para profesionales que solo necesitan que guarden su número y oficio.",
      href: "/contacto-digital",
      price: "$35 USD / año"
    },
    {
      label: "Servicios sin carrito",
      title: "Contacto Business",
      description: "Presenta servicios, galería y promociones sin listado de pedidos.",
      href: "/contacto-business",
      price: "$100 USD / año"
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
      question: "¿ActivaQR cobra comisión por cada venta?",
      answer: "No. Pagas únicamente tu plan anual de $200 USD y los pedidos llegan directo a tu WhatsApp sin intermediarios."
    },
    {
      question: "¿Puedo editar precios o pausar productos agotados?",
      answer: "Sí. Puedes actualizar precios, fotos y disponibilidad en cualquier momento sin cambiar el enlace ni el QR."
    },
    {
      question: "¿También incluye la tarjeta para que guarden mi contacto?",
      answer: "Sí. Incluye tu ficha digital completa para que el cliente te guarde en su agenda y te vuelva a pedir después."
    }
  ],
  footerStart: "Convierte visitas en",
  footerAccent: "pedidos claros."
};

export default function ContactoBusinessCatalogoPage() {
  return <PlanEditorialPage config={config} />;
}

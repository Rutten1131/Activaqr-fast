import type { SoftwareLandingConfig } from "@/components/software-landing/types";

export const fidelizacionClientesConfig: SoftwareLandingConfig = {
  slug: "fidelizacion-clientes",
  themeStorageKey: "activaqr-software-theme",
  seo: {
    title: "Fidelización de Clientes y CRM WhatsApp | ActivaQR",
    description:
      "Convierte cada mensaje de WhatsApp en un cliente registrado. Atención 24/7, recordatorios automáticos de garantías, mantenimientos y recompras.",
    keywords: [
      "fidelización de clientes",
      "CRM WhatsApp Ecuador",
      "recordatorios automáticos WhatsApp",
      "automatización de atención al cliente",
      "programa de recompra y referidos",
    ],
  },
  brand: {
    name: "CRM Fideliza",
    tagline: "Fidelización & CRM WhatsApp",
    logoSrc: "/all-logo-192.png",
    logoAlt: "ActivaQR",
    showNameInHeader: false,
    footerSummary: "Atención 24/7 · Fichas CRM · Recordatorios · Recompra",
    copyrightName: "ActivaQR",
  },
  whatsapp: {
    url: "https://wa.me/593963410409?text=Hola%2C%20quiero%20ver%20c%C3%B3mo%20funcionar%C3%ADa%20el%20Sistema%20de%20Fidelizaci%C3%B3n%20y%20CRM%20WhatsApp%20en%20mi%20negocio.",
    label: "Coordinar sesión de 20 min",
    phoneDisplay: "+593 96 341 0409",
    headerCtaLabel: "Ver demo",
  },
  navigation: [
    { label: "Flujo continuo", href: "#demos" },
    { label: "Componentes", href: "#precios" },
    { label: "Preguntas", href: "#preguntas" },
  ],
  hero: {
    eyebrow: "CRM WhatsApp & Fidelización · 24/7",
    title:
      "No atiendas solo a quien quiere comprar. Atiende y haz volver a tus clientes.",
    scrollHint: "Un scroll por situación",
    slides: [
      {
        id: "atender-24-7",
        control: "Atender",
        title: "Respuesta inmediata por WhatsApp a cualquier hora",
        description:
          "A la una de la mañana, un cliente pregunta por el X200. Mientras el dueño duerme, el negocio confirma disponibilidad y precio y le ofrece facturar o atenderlo en el local.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/fidelizacion-clientes/hero/s01.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/fidelizacion-clientes/hero/s01.jpg",
        image: "/software-landings/fidelizacion-clientes/img-1.jpg",
        imageAlt: "CRM WhatsApp con atención automática 24/7",
      },
      {
        id: "registrar-contexto",
        control: "Registrar",
        title: "Que tus conversaciones no se pierdan si un asesor se va",
        description:
          "Antes de devolver una llamada, abre la ficha del cliente. Ahí están su última compra, el saldo y la conversación con el asesor anterior.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/fidelizacion-clientes/hero/s02.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/fidelizacion-clientes/hero/s02.jpg",
        image: "/software-landings/fidelizacion-clientes/img-1.jpg",
        imageAlt: "Ficha histórica de cliente en CRM",
      },
      {
        id: "recordatorios",
        control: "Fidelizar",
        title: "De una sola venta a una relación que se repite",
        description:
          "Luis vuelve al taller porque recibió por WhatsApp el aviso del mantenimiento de los seis meses. La cita queda confirmada en su historial.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/fidelizacion-clientes/hero/s03.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/fidelizacion-clientes/hero/s03.jpg",
        image: "/software-landings/fidelizacion-clientes/img-1.jpg",
        imageAlt: "Recordatorios automáticos de garantías y recompras",
      },
    ],
  },
  demosSection: {
    eyebrow: "Un sistema que trabaja contigo",
    heading: "Del primer mensaje de WhatsApp a la segunda compra, en automático",
    defaultId: "agente-whatsapp",
    items: [
      {
        id: "agente-whatsapp",
        label: "01 · Respuesta 24/7",
        description:
          "Agente de ventas por WhatsApp que atiende, muestra catálogo/servicios y cotiza fuera de horario.",
        moment:
          "Silvia recibe un estimado de $130 por la mano de obra. Los repuestos se cotizan aparte. Cuando ella acepta seguir, el asesor recibe el pedido de cotización.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/fidelizacion-clientes/demos/t01.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/fidelizacion-clientes/demos/t01.jpg",
        image: "/software-landings/fidelizacion-clientes/img-1.jpg",
        imageAlt: "Agente de ventas WhatsApp 24/7",
      },
      {
        id: "ficha-crm",
        label: "02 · Clientes con contexto",
        description:
          "CRM automático que se arma solo desde el primer chat con historial de compras y vencimientos.",
        moment:
          "Al contestar, el asesor ve que el cliente compró dos equipos, tiene garantía hasta julio y dejó pendiente una cotización de accesorios por $140.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/fidelizacion-clientes/demos/t02.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/fidelizacion-clientes/demos/t02.jpg",
        image: "/software-landings/fidelizacion-clientes/img-1.jpg",
        imageAlt: "CRM automático con contexto de cada cliente",
      },
      {
        id: "avisos-garantia",
        label: "03 · Recordatorios activos",
        description:
          "Avisos automáticos de mantenimientos, renovaciones, garantías, citas y cumpleaños.",
        moment:
          "Revisa los 18 avisos enviados hoy por mantenimiento, renovaciones y cumpleaños. Siete clientes ya confirmaron.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/fidelizacion-clientes/demos/t03.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/fidelizacion-clientes/demos/t03.jpg",
        image: "/software-landings/fidelizacion-clientes/img-1.jpg",
        imageAlt: "Avisos automáticos de mantenimiento y garantía",
      },
      {
        id: "recompra-referidos",
        label: "04 · Recompra y referidos",
        description:
          "Ofertas segmentadas de repuestos, accesorios y programa de referidos para quienes ya confían en ti.",
        moment:
          "Selecciona a quienes compraron hace más de 90 días. Envía una oferta de repuestos con un bono por referido y responde las consultas desde WhatsApp.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/fidelizacion-clientes/demos/t04.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/fidelizacion-clientes/demos/t04.jpg",
        image: "/software-landings/fidelizacion-clientes/img-1.jpg",
        imageAlt: "Campañas de recompra y programa de referidos",
      },
    ],
  },
  pricingSection: {
    eyebrow: "Estructura modular",
    heading: "Componentes del sistema según la etapa de tu negocio",
    note: "Sin contratos forzosos. Absorbe el 70%–80% de consultas repetitivas para que tu equipo se enfoque en cerrar ventas calificadas.",
    items: [
      {
        id: "web-administrable",
        name: "Presencia Web Administrable",
        price: "Desde USD 1.000",
        period: "inversión única · opcional si ya tienes web",
        description:
          "Catálogo o vitrina de servicios con botón directo a WhatsApp, panel autoadministrable y estructura optimizada para Google.",
        featured: false,
      },
      {
        id: "crm-agente-fidelizacion",
        name: "CRM + Agente WhatsApp + Fidelización",
        price: "Inversión única",
        period: "base 100% tuya + mantenimiento anual",
        description:
          "CRM automático, agente WhatsApp 24/7 con traspaso a humano, recordatorios de garantías/citas, cumpleaños, referidos y respaldos.",
        featured: true,
        badge: "Núcleo del sistema",
      },
    ],
  },
  faqSection: {
    eyebrow: "Dudas comunes",
    heading: "Preguntas frecuentes",
    items: [
      {
        question: "¿Los datos de mis clientes son míos o de una plataforma?",
        answer:
          "Son 100% de tu empresa. La base de clientes y su historial quedan bajo tu control, con respaldos periódicos.",
      },
      {
        question: "¿Necesito tener una página web previamente?",
        answer:
          "No es obligatorio. Si ya tienes web conectamos el CRM y el agente; si no, puedes sumar el módulo de sitio web administrable.",
      },
      {
        question: "¿Cómo se configuran los recordatorios de garantía o mantenimiento?",
        answer:
          "Definimos contigo los plazos de cada producto o servicio (ej. cada 3, 6 o 12 meses) y el sistema dispara el aviso por WhatsApp antes del vencimiento.",
      },
      {
        question: "¿Esto reemplaza a mi equipo de ventas?",
        answer:
          "No. Absorbe las preguntas repetitivas y avisos de seguimiento para que tus asesores dediquen su tiempo a clientes listos para cerrar.",
      },
    ],
  },
  closingSection: {
    eyebrow: "Sesión de trabajo de 20 minutos",
    heading: "Haz que tus clientes vuelvan a comprar una y otra vez.",
    description:
      "Evaluamos tus canales actuales por WhatsApp y te mostramos en vivo cómo quedaría tu flujo de atención y recordatorios.",
  },
};

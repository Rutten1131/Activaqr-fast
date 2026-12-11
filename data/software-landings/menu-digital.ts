import type { SoftwareLandingConfig } from "@/components/software-landing/types";

export const menuDigitalConfig: SoftwareLandingConfig = {
  slug: "menu-digital",
  themeStorageKey: "activaqr-software-theme",
  seo: {
    title: "Menú Digital para Restaurantes | 0% Comisión | ActivaQR",
    description:
      "Menú digital interactivo con código QR para restaurantes. Actualiza precios y platos desde tu celular en segundos, sin comisiones por pedido.",
    keywords: [
      "menú digital para restaurantes",
      "carta QR sin comisiones",
      "menú interactivo Ecuador",
      "pedidos por WhatsApp restaurante",
      "MenúObjetivo",
    ],
  },
  brand: {
    name: "MenúObjetivo",
    tagline: "Menú Digital · 0% Comisión",
    logoSrc: "/all-logo-192.png",
    logoAlt: "ActivaQR",
    showNameInHeader: false,
    footerSummary: "QR Dinámico · Actualización Móvil · Google SEO · 0% Comisión",
    copyrightName: "ActivaQR",
  },
  whatsapp: {
    url: "https://wa.me/593963410409?text=Hola%2C%20quiero%20mi%20Men%C3%BA%20Digital%20Interactivo%20con%200%25%20comisi%C3%B3n%20para%20mi%20restaurante.",
    label: "Quiero mi menú digital ahora",
    phoneDisplay: "+593 96 341 0409",
    headerCtaLabel: "Pedir demo",
  },
  navigation: [
    { label: "Demostraciones", href: "#demos" },
    { label: "Planes", href: "#precios" },
    { label: "Preguntas", href: "#preguntas" },
  ],
  hero: {
    eyebrow: "Restaurantes · Menú Digital Interactivo",
    title:
      "Deja los PDF pesados y haz que encuentren tu menú en Google y en la mesa.",
    scrollHint: "Un scroll por situación",
    slides: [
      {
        id: "busquedas-ia",
        control: "Google e IA",
        title: "59% de tus nuevos clientes te buscan primero en Google",
        description:
          "Si tu carta es una foto o un PDF en redes, no apareces cuando alguien busca dónde almorzar. Con dominio propio y menú indexable sí te encuentran.",
        image: "/software-landings/menu-digital/img-1.webp",
        imageAlt: "Menú digital interactivo para restaurantes en celular",
      },
      {
        id: "actualizacion",
        control: "En vivo",
        title: "Cambia precios y activa platos en 3 clics desde tu celular",
        description:
          "Se acabó abrir Canva a medianoche cada semana. Activa o desactiva platos agotados al instante y tu código QR de mesa siempre queda actualizado.",
        image: "/software-landings/menu-digital/img-2.jpg",
        imageAlt: "Panel de administración en vivo para actualizar el menú",
      },
      {
        id: "whatsapp-directo",
        control: "0% Comisión",
        title: "Pedidos directos por WhatsApp sin regalar comisiones",
        description:
          "Tus clientes ven fotos reales, categorías y precios claros y envían su pedido directo a tu WhatsApp con 0% de comisión por orden.",
        image: "/software-landings/menu-digital/img-3.jpg",
        imageAlt: "Menú público con pedidos directos por WhatsApp",
      },
    ],
  },
  demosSection: {
    eyebrow: "Cómo funciona",
    heading: "Administra tu carta desde el teléfono sin depender de diseñadores",
    defaultId: "actualizar-menu",
    items: [
      {
        id: "actualizar-menu",
        label: "Actualizar menú en vivo",
        description:
          "Activa o desactiva un plato y cambia precios desde tu celular en segundos.",
        moment:
          "Se acaba el almuerzo del día: un toque en el panel y desaparece al instante del menú público.",
        image: "/software-landings/menu-digital/img-2.jpg",
        imageAlt: "Panel de control para activar o desactivar platos",
      },
      {
        id: "menu-publico",
        label: "Menú público con QR",
        description:
          "Código QR dinámico: lo imprimes una vez en mesas o tarjetas y siempre abre tu carta al día.",
        moment:
          "El comensal escanea en mesa y navega categorías, fotos y precios sin descargar PDFs.",
        image: "/software-landings/menu-digital/img-1.webp",
        imageAlt: "Vista pública del menú digital en smartphone",
      },
      {
        id: "pedidos-whatsapp",
        label: "Pedidos por WhatsApp",
        description:
          "Botón integrado para recibir pedidos a domicilio o para llevar directo en tu WhatsApp.",
        moment:
          "El cliente arma su pedido desde el enlace y llega ordenado a tu chat sin intermediarios.",
        image: "/software-landings/menu-digital/img-3.jpg",
        imageAlt: "Flujo de pedido directo por WhatsApp",
      },
      {
        id: "seo-restaurante",
        label: "Dominio propio y Google",
        description:
          "Tu carta vive en tu propio dominio (ej. www.turestaurante.com) optimizada para búsquedas locales.",
        moment:
          "Viajeros y comensales locales encuentran tu restaurante al buscar comida en tu ciudad.",
        image: "/software-landings/menu-digital/img-1.webp",
        imageAlt: "Posicionamiento en Google con dominio propio",
      },
    ],
  },
  pricingSection: {
    eyebrow: "Precios transparentes",
    heading: "Elige el alcance ideal para tu carta",
    note: "Sin comisiones por pedido ni letra chica. Incluye 14 días de garantía, pagos por etapas y soporte para dudas y actualizaciones.",
    items: [
      {
        id: "emprendedor",
        name: "Plan Emprendedor",
        price: "USD 150",
        period: "pago único de lanzamiento",
        description:
          "Diseño personalizado, menú digital completo en 1 página optimizada, código QR dinámico, actualizaciones ilimitadas y panel fácil de usar.",
        featured: true,
        badge: "Sin mensualidades ocultas",
      },
      {
        id: "crecimiento-pro",
        name: "Crecimiento / Pro",
        price: "A medida",
        period: "hasta 8, 20 o 40 páginas",
        description:
          "Para cartas extensas, galería de eventos, promociones destacadas, dominio + hosting hasta 2 años y blog para posicionar en Google.",
        featured: false,
      },
    ],
  },
  faqSection: {
    eyebrow: "Las preguntas que todos hacen",
    heading: "Preguntas frecuentes",
    items: [
      {
        question: "¿Es difícil de usar si no soy bueno con la tecnología?",
        answer:
          "Si sabes usar WhatsApp, sabes usar MenúObjetivo. El panel es visual y está diseñado para celular en 3 clics, con soporte paso a paso.",
      },
      {
        question: "¿Esto es solo para restaurantes grandes?",
        answer:
          "Todo lo contrario: está pensado para restaurantes pequeños y medianos, cafeterías o pizzerías cuyo menú cambia diario, semanal o mensualmente.",
      },
      {
        question: "Ya tengo redes sociales. ¿Para qué necesito un menú digital?",
        answer:
          "Las redes sirven para conversar con clientes actuales, pero no posicionan tus platos en Google ni te dan un dominio propio para búsquedas nuevas.",
      },
      {
        question: "¿Cobran comisión por cada pedido?",
        answer:
          "Cero. Tu plataforma es 100% tuya y no hay comisiones por pedido ni costos ocultos.",
      },
    ],
  },
  closingSection: {
    eyebrow: "Sin compromisos",
    heading: "Pásate al menú digital que posiciona tu restaurante.",
    description:
      "Escríbenos por WhatsApp, revisamos tu carta actual y te mostramos cómo quedaría tu menú interactivo en vivo.",
  },
};

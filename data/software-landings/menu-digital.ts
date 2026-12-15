import type { SoftwareLandingConfig } from "@/components/software-landing/types";

export const menuDigitalConfig: SoftwareLandingConfig = {
  slug: "menu-digital",
  themeStorageKey: "activaqr-software-theme",
  seo: {
    title: "Menú Digital QR para Restaurantes en Ecuador | ActivaQR",
    description:
      "Menú digital QR para restaurantes por $200. Cambia precios desde tu celular, incorpora videos, recibe pedidos por WhatsApp y facilita las reseñas en Google.",
    keywords: [
      "Menú digital para restaurantes",
      "Menú QR Ecuador",
      "Precio menú digital QR",
      "Menú digital sin mensualidades",
      "Menú QR editable",
      "Carta digital para restaurantes",
      "Pedidos por WhatsApp sin comisión",
      "Posicionamiento SEO para restaurantes",
      "Reseñas de Google para restaurantes",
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
    { label: "Precio", href: "#precios" },
    { label: "Preguntas", href: "#preguntas" },
  ],
  hero: {
    eyebrow: "Restaurantes · Menú Digital Interactivo",
    title:
      "Deja los PDF pesados y haz que encuentren tu menú en Google y en la mesa.",
    video:
      "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/Men%C3%BA%20Digital.mp4",
    videoPoster:
      "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/hero/hero-poster.jpg",
    videoAlt: "Video explicativo del menú digital para restaurantes de ActivaQR",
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
    eyebrow: "Demostraciones",
    heading: "¿Qué te gustaría mejorar en tu restaurante?",
    intro: "Selecciona lo que más te interesa y descubre cómo funciona.",
    defaultId: "conoce-activaqr",
    catalogLink: {
      label: "Explorar un menú real",
      href: "/catalog/el-matti-grill-hv4h",
    },
    items: [
      {
        id: "conoce-activaqr",
        label: "Conoce ActivaQR",
        icon: "sparkles",
        description:
          "Descubre todo lo que puedes hacer con tu menú digital.",
        summary:
          "Un recorrido rápido por tu menú digital: actualiza precios, muestra videos, recibe pedidos por WhatsApp y facilita las reseñas en Google desde un solo lugar.",
        video: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t01.mp4",
        poster: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t01.jpg",
        captions: "/software-landings/menu-digital/demos/t01.vtt",
      },
      {
        id: "mi-menu-digital",
        label: "Mi menú digital",
        icon: "book",
        description: "Así podrían ver tu menú tus clientes.",
        summary:
          "Tus clientes abren tu enlace o escanean el código QR y encuentran una carta clara, organizada por categorías, con fotografías, descripciones y precios.",
        video: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t02.mp4",
        poster: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t02.jpg",
        captions: "/software-landings/menu-digital/demos/t02.vtt",
      },
      {
        id: "cambiar-precios",
        label: "Cambiar precios",
        icon: "tag",
        description: "¿Cambiaste un precio? No hagas otro menú.",
        summary:
          "Modifica el precio de un plato desde tu celular y el cambio se publica al instante. Tu código QR y tu enlace siguen siendo exactamente los mismos.",
        video: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t03.mp4",
        poster: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t03.jpg",
        captions: "/software-landings/menu-digital/demos/t03.vtt",
      },
      {
        id: "resenas-google",
        label: "Reseñas en Google",
        icon: "star",
        description: "Haz que tus clientes compartan su experiencia.",
        summary:
          "Integra opciones de valoración y acceso directo a tus reseñas de Google para que tus clientes compartan su experiencia cuando terminen de comer.",
        video: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t04.mp4",
        poster: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t04.jpg",
        captions: "/software-landings/menu-digital/demos/t04.vtt",
      },
      {
        id: "agregar-platos",
        label: "Agregar platos",
        icon: "plus",
        description: "¿Tienes algo nuevo para ofrecer?",
        summary:
          "Suma un plato nuevo con foto, descripción y precio cuando quieras. No necesitas rediseñar la carta ni imprimir otro código QR.",
        video: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t05.mp4",
        poster: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t05.jpg",
        captions: "/software-landings/menu-digital/demos/t05.vtt",
      },
      {
        id: "videos-platos",
        label: "Videos de tus platos",
        icon: "play",
        description: "Tu menú también puede abrir el apetito.",
        summary:
          "Incorpora videos cortos de tus especialidades para mostrar cómo se preparan o cómo se ven servidas y despertar el apetito antes del pedido.",
        video: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t06.mp4",
        poster: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t06.jpg",
        captions: "/software-landings/menu-digital/demos/t06.vtt",
      },
      {
        id: "pedidos-whatsapp",
        label: "Pedidos por WhatsApp",
        icon: "chat",
        description: "Recibe tus pedidos directamente.",
        summary:
          "Tus clientes consultan la carta y envían su pedido directamente a tu WhatsApp. Recibes la orden completa sin pagar comisiones por venta.",
        video: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t07.mp4",
        poster: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t07.jpg",
        captions: "/software-landings/menu-digital/demos/t07.vtt",
      },
      {
        id: "aparecer-google",
        label: "Aparecer en Google",
        icon: "search",
        description: "¿Te encuentran quienes todavía no te conocen?",
        summary:
          "Tu menú se publica como contenido web con tus platos, ubicación y contacto para que Google entienda tu propuesta y pueda mostrarlo en búsquedas locales.",
        video: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t08.mp4",
        poster: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t08.jpg",
        captions: "/software-landings/menu-digital/demos/t08.vtt",
      },
      {
        id: "platos-agotados",
        label: "Platos agotados",
        icon: "cutlery",
        description: "¿Se terminó un plato? Retíralo desde tu celular.",
        summary:
          "Marca un plato como agotado desde tu celular y desaparece del menú público al instante. Cuando vuelva a estar disponible, actívalo con un toque.",
        video: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t09.mp4",
        poster: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/demos/t09.jpg",
        captions: "/software-landings/menu-digital/demos/t09.vtt",
      },
    ],
  },
  pricingSection: {
    heading: "Tu menú digital. Un precio claro.",
    subtitle: "Sin mensualidades ni comisiones por tus pedidos.",
    layout: "menu-digital",
    includeFaq: true,
    items: [
      {
        id: "contratacion",
        name: "Tu menú digital",
        price: "$200",
        period: "Inversión inicial",
        description:
          "Diseño personalizado, menú con fotografías y videos, código QR, administración desde tu celular, pedidos directos por WhatsApp e integración de reseñas de Google.",
        featured: true,
        emphasis: "primary",
        icon: "phone",
        ctaLabel: "Quiero mi menú digital",
        features: [
          "Diseño personalizado.",
          "Menú con fotografías y videos.",
          "Código QR.",
          "Administración desde tu celular.",
          "Pedidos directos por WhatsApp.",
          "Integración de reseñas de Google.",
        ],
      },
      {
        id: "renovacion",
        name: "Renovación anual",
        price: "$100",
        period: "A partir del segundo año.",
        description:
          "Mantén tu menú digital disponible y continúa administrando tus platos, precios y contenido.",
        featured: false,
        emphasis: "info",
        icon: "calendar",
        showCta: false,
        infoBox: {
          label: "Equivalente mensual",
          value: "$8,33",
          note: "Facturación anual",
        },
      },
    ],
  },
  faqSection: {
    eyebrow: "Antes de contratar",
    heading: "Preguntas frecuentes",
    defaultOpenIndex: -1,
    visibleCount: 5,
    moreLabel: "Ver más preguntas",
    lessLabel: "Ver menos preguntas",
    items: [
      {
        question:
          "¿Cuánto cuesta un menú digital QR para restaurantes en Ecuador?",
        answer:
          "El menú digital de ActivaQR cuesta $200, con una renovación anual de $100 a partir del segundo año. Puedes administrar tu menú desde el celular y compartirlo mediante un código QR o enlace directo.",
      },
      {
        question:
          "¿Cómo tener un menú QR editable sin pagar mensualidades?",
        answer:
          "ActivaQR funciona mediante una contratación inicial y una renovación anual. Puedes modificar platos, precios y fotografías sin volver a diseñar tu carta ni generar otro código QR.",
      },
      {
        question:
          "¿Cómo recibir pedidos de comida por WhatsApp sin pagar comisiones?",
        answer:
          "Tus clientes pueden consultar tu menú digital y realizar sus pedidos directamente por WhatsApp. ActivaQR no cobra porcentajes sobre cada venta.",
      },
      {
        question:
          "¿Un menú digital ayuda a posicionar mi restaurante en Google?",
        answer:
          "Una carta publicada como contenido web puede ayudar a los buscadores a comprender qué platos ofreces, dónde está tu restaurante y cómo contactarte. Esto complementa tu estrategia de posicionamiento local.",
      },
      {
        question:
          "¿Cómo conseguir más reseñas de mi restaurante en Google Maps?",
        answer:
          "ActivaQR incorpora opciones de valoración y acceso a reseñas desde el menú digital, facilitando que tus clientes compartan voluntariamente su experiencia.",
      },
      {
        question:
          "¿Puedo contratar un menú digital desde cualquier ciudad de Ecuador?",
        answer:
          "Sí. ActivaQR está dirigido a restaurantes, cafeterías y negocios gastronómicos de todo Ecuador.",
      },
      {
        question:
          "¿Qué diferencia hay entre un menú digital interactivo y un menú QR en PDF?",
        answer:
          "Un menú interactivo permite actualizar precios, organizar productos por categorías, incorporar videos y ofrecer opciones de pedido sin tener que reemplazar archivos PDF.",
      },
      {
        question:
          "¿Puedo crear un menú digital con fotos y videos de mis platos?",
        answer:
          "Sí. Puedes incorporar contenido audiovisual para mostrar tus especialidades, la preparación de tus platos y el ambiente de tu restaurante.",
      },
      {
        question:
          "¿Puedo compartir mi menú digital en Instagram, Facebook y WhatsApp?",
        answer:
          "Sí. Tu menú tiene un enlace que puedes compartir en redes sociales, WhatsApp y tu Perfil de Empresa en Google.",
      },
    ],
  },
  promoPopup: {
    id: "quecomerenloja-anual",
    brandLine: "ActivaQR × QueComerEnLoja",
    eyebrow: "Beneficio exclusivo para clientes ActivaQR en Loja.",
    headline:
      "Anuncia tu restaurante los 365 días del año con un 50% de descuento.",
    description:
      "Haz que más personas descubran lo que preparas en QueComerEnLoja.com.",
    priceBefore: "$120",
    priceAfter: "$60",
    priceNote: "primer año",
    footnote:
      "El botón te llevará a la landing comercial de QueComerEnLoja.",
    ctaLabel: "Más información",
    ctaUrl: "https://quecomerenloja.com/anuncia-tu-restaurante",
    video: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/promo/quecomerenloja.mp4",
    poster: "https://activaqr-archivos.b-cdn.net/software-landings/menu-digital/promo/quecomerenloja.jpg",
    captions: "/software-landings/menu-digital/promo/quecomerenloja.vtt",
    city: "Loja",
    sessionKey: "activaqr:promo:quecomerenloja:closed",
  },
};

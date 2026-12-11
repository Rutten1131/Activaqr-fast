import type { SoftwareLandingConfig } from "@/components/software-landing/types";

export const motorReservasHotelConfig: SoftwareLandingConfig = {
  slug: "motor-reservas-hotel",
  themeStorageKey: "activaqr-software-theme",
  seo: {
    title: "Motor de Reservas para Hoteles | 0% Comisión | ActivaQR",
    description:
      "Sistema de reservas directas sin comisiones para hoteles y hostales en Ecuador. Propiedad 100% tuya, dominio, hosting y reservas por WhatsApp.",
    keywords: [
      "motor de reservas hotel",
      "reservas directas sin comisión",
      "software para hoteles Ecuador",
      "alternativa a comisiones Booking",
      "página web para hotel con reservas",
    ],
  },
  brand: {
    name: "Hotel Digital",
    tagline: "Motor de Reservas · 0% Comisión",
    logoSrc: "/all-logo-192.png",
    logoAlt: "ActivaQR",
    showNameInHeader: false,
    footerSummary: "Reservas Directas · 0% Comisión · SEO Local · Propiedad Total",
    copyrightName: "ActivaQR",
  },
  whatsapp: {
    url: "https://wa.me/593963410409?text=Hola%2C%20quiero%20informaci%C3%B3n%20sobre%20el%20Motor%20de%20Reservas%200%25%20Comisi%C3%B3n%20para%20mi%20hotel.",
    label: "Quiero empezar ahora",
    phoneDisplay: "+593 96 341 0409",
    headerCtaLabel: "Solicitar info",
  },
  navigation: [
    { label: "Plataforma", href: "#demos" },
    { label: "Planes", href: "#precios" },
    { label: "Preguntas", href: "#preguntas" },
  ],
  hero: {
    eyebrow: "Hotelería · 0% Comisiones por Reserva",
    title:
      "Tu hotel con más huéspedes directos sin regalar comisiones cada mes.",
    scrollHint: "Un scroll por situación",
    slides: [
      {
        id: "comisiones",
        control: "0% Comisión",
        title: "Deja de perder hasta un 18% por cada reserva",
        description:
          "Una sola inversión, sin mensualidades ocultas ni comisiones por reserva. El control y la base de datos de tus huéspedes quedan en tus manos.",
        image: "/software-landings/motor-reservas-hotel/img-1.png",
        imageAlt: "Motor de reservas directas para hoteles sin comisiones",
      },
      {
        id: "fidelizacion",
        control: "Lealtad",
        title: "Las OTAs traen al primer huésped. Tú lo fidelizas directo.",
        description:
          "Captura el contacto del huésped en su primera estadía y haz que su segunda y tercera reserva entren directo a tu hotel con 0% de comisión.",
        image: "/software-landings/motor-reservas-hotel/img-2.jpg",
        imageAlt: "Estrategia de fidelización y reservas directas",
      },
      {
        id: "busquedas-locales",
        control: "Google",
        title: "Captura las búsquedas locales en tu ciudad desde el celular",
        description:
          "Posiciona tu hotel en Google para quienes buscan alojamiento en tu zona, con actualización instantánea de precios y disponibilidad desde tu teléfono.",
        image: "/software-landings/motor-reservas-hotel/img-1.png",
        imageAlt: "Plataforma hotelera optimizada para búsquedas locales",
      },
    ],
  },
  demosSection: {
    eyebrow: "Tu plataforma hotelera",
    heading: "Todo lo que necesitas para captar reservas directas",
    defaultId: "reservas-directas",
    items: [
      {
        id: "reservas-directas",
        label: "Reservas sin comisión",
        description:
          "Motor de reservas propio integrado con WhatsApp y disponibilidad en tiempo real, 0% de comisión por reserva.",
        moment:
          "El huésped consulta fechas y tarifa en tu web y confirma directo contigo sin intermediarios.",
        image: "/software-landings/motor-reservas-hotel/img-1.png",
        imageAlt: "Flujo de reserva directa en el hotel",
      },
      {
        id: "gestion-celular",
        label: "Gestión desde el celular",
        description:
          "Actualizaciones ilimitadas de tarifas, temporadas y disponibilidad directamente desde tu teléfono.",
        moment:
          "Cambias el precio de fin de semana en segundos sin depender de terceros.",
        image: "/software-landings/motor-reservas-hotel/img-2.jpg",
        imageAlt: "Actualización de tarifas desde móvil",
      },
      {
        id: "qr-habitaciones",
        label: "QR en recepción y cuartos",
        description:
          "Código QR para recepción y habitaciones que conecta servicios del hotel y futuras reservas directas.",
        moment:
          "El huésped escanea en habitación y accede a servicios o reserva su próxima visita.",
        image: "/software-landings/motor-reservas-hotel/img-1.png",
        imageAlt: "Código QR para habitaciones y recepción",
      },
      {
        id: "seo-local",
        label: "Posicionamiento Google",
        description:
          "Estructura optimizada para búsquedas locales y blog de posicionamiento para atraer tráfico orgánico.",
        moment:
          "Apareces cuando viajeros buscan hotel en tu ciudad en lugar de regalar ese clic a Booking.",
        image: "/software-landings/motor-reservas-hotel/img-2.jpg",
        imageAlt: "Posicionamiento local en buscadores",
      },
    ],
  },
  pricingSection: {
    eyebrow: "Elige tu nivel de independencia",
    heading: "Inversión única con propiedad 100% tuya",
    note: "Incluye dominio y hosting por 2 años, capacitación personalizada y garantía 60/40: solo pagas el 40% final cuando estés 100% satisfecho.",
    items: [
      {
        id: "plan-pro",
        name: "Plan Pro",
        price: "USD 700",
        period: "inversión única",
        description:
          "Ideal para hostales o hoteles pequeños (hasta 13 habitaciones): motor de reservas directo, dominio + hosting 2 años y autonomía total.",
        featured: false,
      },
      {
        id: "plan-elite",
        name: "Plan Élite",
        price: "USD 1.800",
        period: "inversión única",
        description:
          "Para hoteles de 10 a 40 habitaciones: incluye Blog de posicionamiento Google profesional para dominar búsquedas locales.",
        featured: true,
        badge: "Más elegido",
      },
      {
        id: "plan-imperio",
        name: "Plan Imperio",
        price: "USD 2.800",
        period: "inversión única",
        description:
          "Para hoteles boutique o cadenas (20 a 80 habitaciones): posicionamiento IA & Regional con mayor arquitectura de contenido.",
        featured: false,
      },
    ],
  },
  faqSection: {
    eyebrow: "Sin excusas",
    heading: "Preguntas frecuentes",
    items: [
      {
        question: "¿Tengo que dejar de usar Booking o Airbnb?",
        answer:
          "No. La estrategia inteligente es usar las OTAs para captar turistas internacionales la primera vez, pero convertirlos en huéspedes directos y capturar búsquedas locales sin pagar comisión.",
      },
      {
        question: "¿Qué pasa si contrato y no me gusta cómo queda?",
        answer:
          "Trabajamos con pago dividido 60/40 y avances semanales: solo pagas el 40% final cuando estés 100% satisfecho.",
      },
      {
        question: "¿El código y el dominio quedan a mi nombre?",
        answer:
          "Sí. Dominio, hosting (2 años incluidos) y el código fuente son 100% de tu propiedad, sin dependencia ni mensualidades ocultas.",
      },
      {
        question: "¿Cuánto demora la configuración?",
        answer:
          "Iniciamos la configuración de tu hotel digital en 48 horas tras confirmar el plan y los datos de tus habitaciones.",
      },
    ],
  },
  closingSection: {
    eyebrow: "Transformación hotelera",
    heading: "Deja de trabajar un tercio del año para pagar comisiones.",
    description:
      "Cuéntanos cuántas habitaciones tiene tu hotel y te mostramos qué plan te da el retorno más rápido.",
  },
};

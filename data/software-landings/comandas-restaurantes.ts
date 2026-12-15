import type { SoftwareLandingConfig } from "@/components/software-landing/types";

export const comandasRestaurantesConfig: SoftwareLandingConfig = {
  slug: "comandas-restaurantes",
  themeStorageKey: "activaqr-software-theme",
  seo: {
    title: "Comandas para Restaurantes y Carta Digital | ActivaQR",
    description:
      "Controla ventas del día, mesas ocupadas, pedidos a cocina y base de clientes desde tu celular. Carta digital con QR incluida.",
    keywords: [
      "comandas para restaurantes",
      "carta digital con QR",
      "software para restaurantes Ecuador",
      "pantalla de cocina",
      "control de mesas y ventas",
    ],
  },
  brand: {
    name: "Mi-Rest",
    tagline: "Comandas & Carta Digital",
    logoSrc: "/all-logo-192.png",
    logoAlt: "ActivaQR",
    showNameInHeader: false,
    footerSummary: "Comandas · Carta Digital · Clientes · Cocina",
    copyrightName: "ActivaQR",
  },
  whatsapp: {
    url: "https://wa.me/593963410409?text=Hola%2C%20quiero%20ver%20una%20carta%20de%20prueba%20del%20Sistema%20de%20Comandas%20para%20Restaurantes.",
    label: "Quiero ver mi carta de prueba",
    phoneDisplay: "+593 96 341 0409",
    headerCtaLabel: "Pedir demo",
  },
  navigation: [
    { label: "Demostraciones", href: "#demos" },
    { label: "Precios", href: "#precios" },
    { label: "Preguntas", href: "#preguntas" },
  ],
  hero: {
    eyebrow: "Comandas & Carta Digital · Restaurantes",
    title:
      "Tu restaurante vende todos los días. Controla ventas, mesas y cocina desde tu celular.",
    scrollHint: "Un scroll por situación",
    slides: [
      {
        id: "ventas-dia",
        control: "Ventas",
        title: "¿Cierras caja sin saber cuánto se vendió realmente?",
        description:
          "Ve en vivo cuánto suman los pedidos tomados, qué mesas están ocupadas y cuántos clientes nuevos se registraron sin preguntar al cajero.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/comandas-restaurantes/hero/s01.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/comandas-restaurantes/hero/s01.jpg",
        image: "/software-landings/comandas-restaurantes/img-1.jpg",
        imageAlt: "Dashboard de ventas y comandas para restaurantes en celular",
      },
      {
        id: "cocina",
        control: "Cocina",
        title: "Se acabaron los gritos y los papeles mojados en cocina",
        description:
          "Cada comanda llega a la pantalla de cocina ordenada automáticamente por minutos de espera. Cero platos retrasados ni pedidos perdidos.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/comandas-restaurantes/hero/s02.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/comandas-restaurantes/hero/s02.jpg",
        image: "/software-landings/comandas-restaurantes/img-3.jpg",
        imageAlt: "Pantalla de comandas ordenadas por tiempo en cocina",
      },
      {
        id: "clientes",
        control: "Clientes",
        title: "Un QR lo hace cualquiera. Recuperar clientes, no.",
        description:
          "Registra nombre, WhatsApp, cumpleaños y plato favorito. Recibe alertas de comensales que llevan semanas sin volver y feedback privado antes de Google.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/comandas-restaurantes/hero/s03.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/comandas-restaurantes/hero/s03.jpg",
        image: "/software-landings/comandas-restaurantes/img-2.jpg",
        imageAlt: "Carta digital y registro de clientes desde el celular",
      },
    ],
  },
  demosSection: {
    eyebrow: "Lo que ves cada día",
    heading: "¿Qué parte de tu restaurante quieres ordenar hoy?",
    defaultId: "como-va-tu-dia",
    items: [
      {
        id: "como-va-tu-dia",
        label: "Cómo va tu día",
        description:
          "Visualiza en vivo las ventas del turno, mesas ocupadas y pedidos activos desde tu teléfono.",
        moment:
          "El dueño consulta el cierre parcial del turno y ve qué mesas están consumiendo en tiempo real.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/comandas-restaurantes/demos/t01.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/comandas-restaurantes/demos/t01.jpg",
        image: "/software-landings/comandas-restaurantes/img-1.jpg",
        imageAlt: "Panel diario de ventas y mesas activas",
      },
      {
        id: "comandas-cocina",
        label: "Cocina en orden",
        description:
          "Los pedidos pasan directo a la pantalla de cocina ordenados por tiempo de espera.",
        moment:
          "Un mesero toma la orden y cocina la recibe al instante con cronómetro de prioridad.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/comandas-restaurantes/demos/t02.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/comandas-restaurantes/demos/t02.jpg",
        image: "/software-landings/comandas-restaurantes/img-3.jpg",
        imageAlt: "Comandas ordenadas en pantalla de cocina",
      },
      {
        id: "carta-digital",
        label: "Carta digital con fotos",
        description:
          "Carta con fotos, buscador rápido, categorías, mapa y botón de pedido por WhatsApp.",
        moment:
          "Actualizas un precio o plato agotado desde el celular en segundos sin reimprimir cartas.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/comandas-restaurantes/demos/t03.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/comandas-restaurantes/demos/t03.jpg",
        image: "/software-landings/comandas-restaurantes/img-2.jpg",
        imageAlt: "Carta digital interactiva en celular",
      },
      {
        id: "base-clientes",
        label: "Clientes y retorno",
        description:
          "Guarda nombre, WhatsApp, cumpleaños y plato favorito con alertas de quienes dejaron de venir.",
        moment:
          "El sistema avisa cuando un cliente habitual lleva 24 días sin visitarte para enviarle una cortesía.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/comandas-restaurantes/demos/t04.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/comandas-restaurantes/demos/t04.jpg",
        image: "/software-landings/comandas-restaurantes/img-1.jpg",
        imageAlt: "Registro de clientes habituales y alertas de retorno",
      },
      {
        id: "feedback-privado",
        label: "Feedback privado",
        description:
          "Recibe sugerencias o quejas en privado antes de que terminen en una mala reseña pública.",
        moment:
          "Un comensal envía una observación interna al dueño o elige dejar reseña positiva en Google.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/comandas-restaurantes/demos/t05.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/comandas-restaurantes/demos/t05.jpg",
        image: "/software-landings/comandas-restaurantes/img-2.jpg",
        imageAlt: "Canal privado de sugerencias y reseñas",
      },
    ],
  },
  pricingSection: {
    eyebrow: "Inversión clara",
    heading: "Empieza con tu carta de prueba sin costo",
    note: "Armamos tu carta de prueba con tus fotos reales antes de contratar. Renovación del segundo año informada por escrito; cero débitos sorpresa.",
    items: [
      {
        id: "mensual",
        name: "12 cuotas sin intereses",
        price: "USD 50",
        period: "al mes con PayPhone",
        description:
          "Incluye dominio propio, QR de mesas, carta digital, pantalla de cocina, dashboard de ventas y base de clientes.",
        featured: false,
      },
      {
        id: "anual",
        name: "Primer año completo",
        price: "USD 600",
        period: "pago anual",
        description:
          "Todo incluido durante el primer año con piloto de un turno y capacitación para tu equipo.",
        featured: true,
        badge: "Todo incluido",
      },
    ],
  },
  faqSection: {
    eyebrow: "Resolvemos tus dudas",
    heading: "Preguntas frecuentes",
    items: [
      {
        question: "¿Cómo empezamos sin riesgo?",
        answer:
          "Nos escribes por WhatsApp con tus platos principales, armamos tu carta digital de prueba con tus fotos reales y te enviamos el enlace para que la pruebes en tu celular sin costo.",
      },
      {
        question: "¿Qué pasa si no sé de tecnología?",
        answer:
          "Todo está pensado para manejarse desde el celular de forma visual y directa. Cambiar precios, ocultar un plato o revisar ventas toma segundos.",
      },
      {
        question: "¿Incluye dirección web propia y código QR?",
        answer:
          "Sí. Incluye tu dominio propio (por ejemplo www.turestaurante.com) y el código QR para tus mesas que lleva directo a tu carta.",
      },
      {
        question: "¿Cómo funciona la cocina sin papeles?",
        answer:
          "Cada pedido tomado en el sistema aparece en la pantalla de cocina ordenado por minutos de espera para saber exactamente qué sacar primero.",
      },
      {
        question: "¿De quién son los datos de mis clientes?",
        answer:
          "La base de clientes con nombres, WhatsApp, cumpleaños y platos favoritos pertenece íntegramente a tu restaurante.",
      },
    ],
  },
  closingSection: {
    eyebrow: "Prueba sin costo",
    heading: "¿Quieres ver tu carta en el celular de tus clientes?",
    description:
      "Escríbenos por WhatsApp, preparamos tu carta de prueba con tus platos y la revisas en vivo antes de decidir.",
  },
};

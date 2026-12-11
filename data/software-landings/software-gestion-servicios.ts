import type { SoftwareLandingConfig } from "@/components/software-landing/types";

export const softwareGestionServiciosConfig: SoftwareLandingConfig = {
  slug: "software-gestion-servicios",
  themeStorageKey: "activaqr-software-theme",
  seo: {
    title: "Software de Gestión de Servicios y CRM a Medida | ActivaQR",
    description:
      "El control total de tus proyectos, técnicos en campo, agendamiento y cotizaciones en PDF hecho exactamente para tu empresa.",
    keywords: [
      "software gestión de servicios",
      "CRM a medida Ecuador",
      "control de técnicos en campo",
      "bitácora offline GPS",
      "cotizaciones PDF automáticas",
    ],
  },
  brand: {
    name: "Gestión Servicios",
    tagline: "CRM & Operaciones a Medida",
    logoSrc: "/all-logo-192.png",
    logoAlt: "ActivaQR",
    showNameInHeader: false,
    footerSummary: "Proyectos · Rutas GPS · Agendamiento · Cotizaciones PDF",
    copyrightName: "ActivaQR",
  },
  whatsapp: {
    url: "https://wa.me/593963410409?text=Hola%2C%20quiero%20ver%20una%20demo%20del%20Software%20de%20Gesti%C3%B3n%20de%20Servicios%20y%20CRM%20a%20Medida.",
    label: "Quiero ver demo en vivo",
    phoneDisplay: "+593 96 341 0409",
    headerCtaLabel: "Ver demo",
  },
  navigation: [
    { label: "Módulos", href: "#demos" },
    { label: "Inversión", href: "#precios" },
    { label: "Preguntas", href: "#preguntas" },
  ],
  hero: {
    eyebrow: "Ingeniería a Medida · CRM & Operaciones",
    title: "El control total de tus proyectos y clientes hecho para ti.",
    scrollHint: "Un scroll por situación",
    slides: [
      {
        id: "proyectos-obras",
        control: "Proyectos",
        title: "No instalamos una plantilla. Construimos tu herramienta.",
        description:
          "Define alcance, presupuesto inicial, responsables y fechas límite desde el primer día sobre la forma real en que opera tu empresa.",
        image: "/software-landings/software-gestion-servicios/img-1.webp",
        imageAlt: "Software personalizado para control de proyectos y clientes",
      },
      {
        id: "campo-gps",
        control: "Campo",
        title: "Control de técnicos y obras incluso sin señal de internet",
        description:
          "Bitácora offline, ubicación GPS en tiempo real, fotos y reportes desde campo para que nunca pierdas visibilidad de una orden.",
        image: "/software-landings/software-gestion-servicios/img-4.png",
        imageAlt: "Gestión de técnicos y reportes desde campo",
      },
      {
        id: "cotizaciones-agenda",
        control: "Cotizar",
        title: "Cotizaciones PDF al instante y agendamiento automático",
        description:
          "Calendario centralizado con recordatorios, inventario integrado e IVA automático para cerrar más trabajos en menos tiempo.",
        image: "/software-landings/software-gestion-servicios/img-5.webp",
        imageAlt: "Módulos de agendamiento y cotizaciones a medida",
      },
    ],
  },
  demosSection: {
    eyebrow: "Mira cómo funciona",
    heading: "Elige lo que necesitas y escala sin pagar por funciones que no usas",
    defaultId: "proyectos-rutas",
    items: [
      {
        id: "proyectos-rutas",
        label: "Proyectos y Rutas",
        description:
          "Control de proyectos y equipo en campo con ubicación GPS, bitácora offline y fotos de respaldo.",
        moment:
          "Un técnico registra avance y evidencias en obra sin señal y se sincroniza al volver.",
        image: "/software-landings/software-gestion-servicios/img-4.png",
        imageAlt: "Módulo de proyectos y rutas en campo",
      },
      {
        id: "registros-obras",
        label: "Registros de obras",
        description:
          "Centraliza documentación, presupuestos, responsables y fechas límite de cada cliente.",
        moment:
          "Gerencia revisa el historial completo de una obra sin buscar chats ni hojas sueltas.",
        image: "/software-landings/software-gestion-servicios/img-1.webp",
        imageAlt: "Registro centralizado de obras y clientes",
      },
      {
        id: "agendamiento",
        label: "Agendamiento",
        description:
          "Calendario centralizado con código QR dinámico, asignación automática de técnicos y recordatorios.",
        moment:
          "Se agenda una visita técnica y el sistema asigna responsable y aviso automático por WhatsApp.",
        image: "/software-landings/software-gestion-servicios/img-3.webp",
        imageAlt: "Calendario y automatización de citas",
      },
      {
        id: "cotizaciones-pdf",
        label: "Cotizaciones PDF",
        description:
          "Generación automática de PDFs personalizados al instante con inventario integrado e IVA.",
        moment:
          "De la solicitud del cliente al PDF profesional listo para enviar en menos de un minuto.",
        image: "/software-landings/software-gestion-servicios/img-5.webp",
        imageAlt: "Cotizador automático con inventario",
      },
      {
        id: "suite-sectores",
        label: "Suite por sector",
        description:
          "Adaptado a servicios, industria, manufactura, turismo, salud, educación o comercio.",
        moment:
          "Tu flujo de cotización, tus módulos, tus reportes y tu marca integrados en un solo panel.",
        image: "/software-landings/software-gestion-servicios/img-8.webp",
        imageAlt: "Resultados operativos por sector",
      },
    ],
  },
  pricingSection: {
    eyebrow: "Que se pague sola",
    heading: "Tres módulos independientes o Suite Completa",
    note: "Puedes empezar con un módulo y crecer cuando quieras. Diferible hasta 24 meses sin intereses con todas las tarjetas.",
    items: [
      {
        id: "modulo-individual",
        name: "Módulo Individual",
        price: "Modular",
        period: "Proyectos, Agendamiento o Cotizaciones",
        description:
          "Empieza por el cuello de botella principal de tu operación con configuración completa para tu empresa.",
        featured: false,
      },
      {
        id: "suite-completa",
        name: "Suite Completa a Medida",
        price: "Hasta 24 MSI",
        period: "con todas las tarjetas",
        description:
          "Todos los módulos integrados (Proyectos, Rutas GPS, Agendamiento, Cotizaciones PDF e Inventario) bajo tu marca.",
        featured: true,
        badge: "Máxima eficiencia",
      },
    ],
  },
  faqSection: {
    eyebrow: "Respuestas claras, sin rodeos",
    heading: "Preguntas frecuentes",
    items: [
      {
        question: "¿Por qué no seguir usando Excel o Notion?",
        answer:
          "Excel y Notion dependen de carga manual y no conectan técnicos en campo, GPS, bitácora offline, inventario y cotizaciones PDF automáticas en un solo flujo.",
      },
      {
        question: "¿Qué pasa si mis técnicos se quedan sin internet en una obra?",
        answer:
          "El módulo de campo incluye bitácora offline para registrar fotos, avances y novedades sin señal.",
      },
      {
        question: "¿Tengo que pagar por funciones que no voy a usar?",
        answer:
          "No. Los módulos son independientes: puedes comenzar solo con Proyectos, Agendamiento o Cotizaciones y sumar el resto cuando tu empresa lo necesite.",
      },
      {
        question: "¿Qué diferencia hay frente a un software enlatado?",
        answer:
          "No forzamos tu negocio a una plantilla genérica: levantamos cómo opera tu equipo y construimos la herramienta sobre tus reglas reales.",
      },
    ],
  },
  closingSection: {
    eyebrow: "Sin compromisos",
    heading: "Construyamos el control operativo sobre tu realidad.",
    description:
      "Conversamos sobre tu flujo actual de proyectos, visitas y cotizaciones para mostrarte cómo quedaría tu herramienta a medida.",
  },
};

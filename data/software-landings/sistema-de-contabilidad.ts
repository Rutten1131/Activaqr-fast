import type { SoftwareLandingConfig } from "@/components/software-landing/types";

export const sistemaDeContabilidadConfig: SoftwareLandingConfig = {
  slug: "sistema-de-contabilidad",
  themeStorageKey: "activaqr-software-theme",
  seo: {
    title: "Control Financiero Local para Hosterías y Pequeños Hoteles | ActivaQR",
    description:
      "Recupera 12 horas al mes y olvida las facturas perdidas. Sistema financiero local para hosterías y hostales: sin mensualidades y 100% sin internet.",
    keywords: [
      "control financiero para hosterías",
      "sistema contable local hoteles",
      "software sin internet hostales",
      "control de gastos e ingresos hostería",
      "software sin mensualidades Ecuador",
    ],
  },
  brand: {
    name: "Control Financiero",
    tagline: "Gestión Local para Hosterías",
    logoSrc: "/all-logo-192.png",
    logoAlt: "ActivaQR",
    showNameInHeader: false,
    footerSummary: "Instalación Local · 100% Offline · Sin Mensualidades · Código Fuente",
    copyrightName: "ActivaQR",
  },
  whatsapp: {
    url: "https://wa.me/593963410409?text=Hola%2C%20quiero%20cotizar%20el%20Sistema%20de%20Control%20Financiero%20Local%20para%20mi%20hoster%C3%ADa.",
    label: "Quiero control total",
    phoneDisplay: "+593 96 341 0409",
    headerCtaLabel: "Cotizar",
  },
  navigation: [
    { label: "Centro de mando", href: "#demos" },
    { label: "Inversión", href: "#precios" },
    { label: "Preguntas", href: "#preguntas" },
  ],
  hero: {
    eyebrow: "Especializado en Hotelería · Hasta 20 habitaciones",
    title: "Vas a olvidarte de las facturas perdidas en el celular.",
    scrollHint: "Un scroll por situación",
    slides: [
      {
        id: "centro-mando",
        control: "Rentabilidad",
        title: "Toda la rentabilidad de tu hostería en una sola pantalla",
        description:
          "Recupera 12 horas de tu mes (~USD 180 de ahorro mensual estimado). Deja atrás cuadernos y papeles sueltos con un panel local, rápido y privado.",
        image: "/software-landings/sistema-de-contabilidad/img-1.jpg",
        imageAlt: "Centro de mando financiero para hosterías",
      },
      {
        id: "offline-local",
        control: "Sin internet",
        title: "Instalación local en PC, Mac o Linux: funciona 100% sin internet",
        description:
          "Ideal si el internet en tu zona rural o turística no es fiable. Tus datos viven en tu equipo bajo tu control total.",
        image: "/software-landings/sistema-de-contabilidad/img-2.jpg",
        imageAlt: "Sistema financiero local funcionando sin conexión",
      },
      {
        id: "retorno-rapido",
        control: "Pago único",
        title: "El sistema se paga solo en 4 meses y no pagas mensualidades",
        description:
          "Frente a más de USD 1.200 en 18 meses de software genérico, inviertes una sola vez USD 800 (USD 760 pago anticipado) e incluye código fuente.",
        image: "/software-landings/sistema-de-contabilidad/img-1.jpg",
        imageAlt: "Comparativa de inversión única frente a mensualidades",
      },
    ],
  },
  demosSection: {
    eyebrow: "Tu centro de mando financiero",
    heading: "Simplicidad para hosterías, hostales y pequeños hoteles",
    defaultId: "panel-financiero",
    items: [
      {
        id: "panel-financiero",
        label: "Panel de rentabilidad",
        description:
          "Visualiza ingresos, egresos y utilidad real de tu hostería en un clic sin hojas de cálculo enredadas.",
        moment:
          "En lugar de buscar fotos de facturas en el chat, registras y ves el margen mensual al instante.",
        image: "/software-landings/sistema-de-contabilidad/img-1.jpg",
        imageAlt: "Dashboard de rentabilidad de hostería",
      },
      {
        id: "operacion-offline",
        label: "100% local y privado",
        description:
          "Corre directamente en tu computadora (PC/Mac/Linux) sin depender de conexión a internet.",
        moment:
          "Aunque falle la red en tu zona, sigues registrando movimientos y consultando balances.",
        image: "/software-landings/sistema-de-contabilidad/img-2.jpg",
        imageAlt: "Operación financiera offline",
      },
      {
        id: "migracion-excel",
        label: "Migración con plantilla",
        description:
          "Incluye plantilla Excel para cargar tus datos actuales rápido y capacitación práctica de 1.5 horas.",
        moment:
          "En 4 semanas de implementación pasas de cuadernos a control digital ordenado.",
        image: "/software-landings/sistema-de-contabilidad/img-1.jpg",
        imageAlt: "Plantilla de migración y capacitación",
      },
    ],
  },
  pricingSection: {
    eyebrow: "Comparativa de inversión",
    heading: "A partir del mes 5, todo es ganancia neta para tu hostería",
    note: "Implementación en 4 semanas (3 cupos mensuales). Incluye código fuente, capacitación de 1.5h, 2 horas de soporte prioritario el primer mes y plantilla de migración.",
    items: [
      {
        id: "pago-anticipado",
        name: "Inversión Única (Anticipado)",
        price: "USD 760",
        period: "total si liquidas al inicio (ahorras $40)",
        description:
          "Instalación local PC/Mac/Linux, funcionamiento 100% offline, código fuente, capacitación y soporte prioritario.",
        featured: true,
        badge: "Ahorra $40",
      },
      {
        id: "inversion-estandar",
        name: "Inversión Única Estándar",
        price: "USD 800",
        period: "sin mensualidades",
        description:
          "Sistema completo para hosterías de hasta 20 habitaciones con todos los bonos de arranque incluidos.",
        featured: false,
      },
    ],
  },
  faqSection: {
    eyebrow: "¿Es esto para ti?",
    heading: "Preguntas frecuentes",
    items: [
      {
        question: "¿Para qué tipo de alojamiento está pensado?",
        answer:
          "Para hosterías, hostales y pequeños hoteles de hasta 20 habitaciones que buscan simplicidad, propiedad local de sus datos y cero mensualidades.",
      },
      {
        question: "¿Qué NO incluye este sistema?",
        answer:
          "No es un ERP corporativo multisucursal complejo ni incluye facturación electrónica SRI integrada ni apps móviles nativas; está enfocado en control financiero local simple.",
      },
      {
        question: "¿Funciona si se va el internet?",
        answer:
          "Sí. Se instala localmente en PC, Mac o Linux y opera 100% sin internet.",
      },
      {
        question: "¿Incluye capacitación para mi equipo?",
        answer:
          "Sí: incluye 1.5 horas de capacitación, plantilla Excel de migración y 2 horas de soporte prioritario durante el primer mes.",
      },
    ],
  },
  closingSection: {
    eyebrow: "3 cupos mensuales",
    heading: "No dejes que tu rentabilidad se escape en papeles sueltos.",
    description:
      "Escríbenos por WhatsApp para revisar si tu hostería califica y reservar uno de los 3 cupos de implementación del mes.",
  },
};

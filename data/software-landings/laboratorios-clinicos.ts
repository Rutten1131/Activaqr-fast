import type { SoftwareLandingConfig } from "@/components/software-landing/types";

export const laboratoriosClinicosConfig: SoftwareLandingConfig = {
  slug: "laboratorios-clinicos",
  themeStorageKey: "activaqr-software-theme",
  seo: {
    title: "Sistema de Turnos para Consultorios Médicos y Laboratorios | ActivaQR",
    description:
      "Organiza tu sala de espera con turnos por QR, registro desde el celular, llamado en pantalla y envío de resultados por WhatsApp desde ventanilla.",
    keywords: [
      "sistema de turnos laboratorios clínicos",
      "turnos por QR consultorios médicos",
      "envío de resultados por WhatsApp",
      "pantalla de turnos sala de espera",
      "software laboratorios Ecuador",
    ],
  },
  brand: {
    name: "Turnos Salud",
    tagline: "Consultorios & Laboratorios",
    logoSrc: "/all-logo-192.png",
    logoAlt: "ActivaQR",
    showNameInHeader: false,
    footerSummary: "Turnos por QR · Pantalla en Sala · Resultados por WhatsApp",
    copyrightName: "ActivaQR",
  },
  whatsapp: {
    url: "https://wa.me/593963410409?text=Hola%2C%20quiero%20agendar%20una%20llamada%20de%2012%20minutos%20para%20ver%20el%20Sistema%20de%20Turnos%20para%20mi%20consultorio%20o%20laboratorio.",
    label: "Agendar llamada de 12 min",
    phoneDisplay: "+593 96 341 0409",
    headerCtaLabel: "Agendar llamada",
  },
  navigation: [
    { label: "Flujos", href: "#demos" },
    { label: "Planes", href: "#precios" },
    { label: "Preguntas", href: "#preguntas" },
  ],
  hero: {
    eyebrow: "Consultorios Médicos & Laboratorios Clínicos",
    title: "No más colas: tus pacientes llegan con su turno QR desde casa.",
    scrollHint: "Un scroll por situación",
    slides: [
      {
        id: "registro-casa",
        control: "Desde casa",
        title: "1 / 3 · Tus pacientes adelantan sus datos desde el celular",
        description:
          "El paciente elige su examen o consulta desde casa, confirma sus datos y recibe un código QR para presentarse directo en recepción.",
        image: "/software-landings/laboratorios-clinicos/img-1.webp",
        imageAlt: "Registro de turno por QR desde casa en el celular",
      },
      {
        id: "resultados-whatsapp",
        control: "Resultados",
        title: "2 / 3 · Envío de resultados de laboratorio por WhatsApp",
        description:
          "Cuando el resultado está listo, recepción lo envía por WhatsApp desde ventanilla con un clic del personal. El plan Pro añade seguimiento.",
        image: "/software-landings/laboratorios-clinicos/img-2.webp",
        imageAlt: "Envío de resultados clínicos por WhatsApp desde ventanilla",
      },
      {
        id: "sala-espera",
        control: "En sala",
        title: "3 / 3 · Orden en recepción y llamado en pantalla",
        description:
          "Quien necesita ayuda puede elegir «Solo quiero un turno», tomar asiento y ver su número en pantalla mientras recepción abre su ficha al instante.",
        image: "/software-landings/laboratorios-clinicos/img-3.webp",
        imageAlt: "Pantalla de llamado de turnos en sala de espera",
      },
    ],
  },
  demosSection: {
    eyebrow: "Cómo funciona en tu fila",
    heading: "¿Cuántas personas en tu fila podrían llegar con sus datos listos?",
    defaultId: "laboratorios",
    items: [
      {
        id: "registro-qr",
        label: "Registro previo con QR",
        description:
          "El paciente que ya sabe qué examen necesita adelanta sus datos desde el celular y muestra su QR al llegar.",
        moment:
          "En ventanilla se escanea el QR, se abre su ficha al instante y recepción confirma examen y valor.",
        image: "/software-landings/laboratorios-clinicos/img-1.webp",
        imageAlt: "Paciente adelantando datos y recibiendo código QR",
      },
      {
        id: "consultorios",
        label: "Consultorios médicos",
        description:
          "Turnos por orden de atención con ficha lista en recepción y llamado ordenado en la pantalla de sala.",
        moment:
          "Quien prefiere asistencia elige «Solo quiero un turno» al llegar y espera sentado su llamado.",
        image: "/software-landings/laboratorios-clinicos/img-3.webp",
        imageAlt: "Turnos y pantalla de llamado para consultorios médicos",
      },
      {
        id: "laboratorios",
        label: "Laboratorios clínicos",
        description:
          "Registro antes de dejar la muestra y envío manual de resultados por WhatsApp desde ventanilla con un clic.",
        moment:
          "El paciente recibe sus resultados sin volver a hacer fila presencial; en plan Pro incluye seguimiento.",
        image: "/software-landings/laboratorios-clinicos/img-2.webp",
        imageAlt: "Entrega de resultados por WhatsApp en laboratorio clínico",
      },
    ],
  },
  pricingSection: {
    eyebrow: "Tarifas transparentes",
    heading: "Elige el plan para tu consultorio o laboratorio",
    note: "Básico (USD 25/mes) incluye turnos y entrega de resultados. Pro (USD 45/mes) añade seguimiento por WhatsApp. Anual equivale a 10 meses.",
    items: [
      {
        id: "mensual-basico-pro",
        name: "Mensual (Básico / Pro)",
        price: "USD 25 – 45",
        period: "al mes · mantenimiento incluido",
        description:
          "Básico USD 25/mes (turnos + resultados) o Pro USD 45/mes (añade seguimiento por WhatsApp). Renovación mensual.",
        featured: false,
      },
      {
        id: "anual",
        name: "Plan Anual",
        price: "10 meses",
        period: "pagas 10 meses al año · mantenimiento incluido",
        description:
          "Ahorras 2 meses al año con mantenimiento técnico incluido en modalidad Básica o Pro.",
        featured: false,
      },
      {
        id: "licencia-pro",
        name: "Licencia Pro de por vida",
        price: "Pago único",
        period: "1er año incluido · luego USD 110/año mant.",
        description:
          "Incluye funciones Pro completas (turnos, entrega de resultados y seguimiento por WhatsApp). Cupo de mensajes confirmado según tu volumen.",
        featured: true,
        badge: "Licencia Pro",
      },
    ],
  },
  faqSection: {
    eyebrow: "Detalles operativos",
    heading: "Preguntas frecuentes",
    items: [
      {
        question: "¿El registro desde el celular es una cita con hora fija?",
        answer:
          "Genera un turno por orden de atención con código QR para agilizar recepción, distinto de una reserva con hora fija asignada a un profesional.",
      },
      {
        question: "¿Qué pasa con pacientes adultos mayores o que necesitan ayuda?",
        answer:
          "Al llegar pueden elegir la opción «Solo quiero un turno», tomar asiento y esperar su llamado en la pantalla de sala.",
      },
      {
        question: "¿Cómo se envían los resultados de laboratorio?",
        answer:
          "El envío por WhatsApp se inicia manualmente desde ventanilla con un clic del personal autorizado cuando el resultado está listo.",
      },
      {
        question: "¿Cómo sé qué plan o cupo de mensajes necesito?",
        answer:
          "En una llamada de 12 minutos revisamos el volumen diario de pacientes de tu consultorio o laboratorio para confirmar la modalidad ideal.",
      },
    ],
  },
  closingSection: {
    eyebrow: "Llamada de 12 minutos",
    heading: "Veamos el flujo aplicado a tu consultorio o laboratorio.",
    description:
      "Revisamos tu proceso actual de recepción, toma de muestras y entrega de resultados en 12 minutos para elegir la modalidad ideal.",
  },
};

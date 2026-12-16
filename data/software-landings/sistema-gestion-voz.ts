import type { SoftwareLandingConfig } from "@/components/software-landing/types";

export const sistemaGestionVozConfig: SoftwareLandingConfig = {
  slug: "sistema-gestion-voz",
  themeStorageKey: "all-theme",
  seo: {
    title: "all | Sistema de gestión por Voz para negocios | ActivaQR",
    description:
      "Cotizaciones, agenda, clientes, tareas y caja. Maneja tu negocio con tu voz y compártelo por WhatsApp.",
    keywords: [
      "sistema de gestión por voz",
      "software para negocios",
      "cotizaciones por voz",
      "agenda de visitas",
      "tareas para equipos",
    ],
  },
  brand: {
    name: "all",
    tagline: "Sistema de gestión por Voz",
    logoSrc: "/all-logo-192.png",
    logoAlt: "",
    footerSummary: "Cotizaciones · Citas · Tareas · Producción",
    copyrightName: "all",
  },
  whatsapp: {
    url: "https://wa.me/593963410409?text=Quiero%20una%20demo%20para%20mi%20negocio.%20%C2%BFCu%C3%A1ndo%20podemos%20verla%3F",
    label: "Quiero una demo para mi negocio",
    phoneDisplay: "+593 96 341 0409",
    headerCtaLabel: "Pedir demo",
  },
  navigation: [
    { label: "Demostraciones", href: "#demos" },
    { label: "Precios", href: "#precios" },
    { label: "Preguntas", href: "#preguntas" },
  ],
  hero: {
    eyebrow: "all · Sistema de gestión por Voz",
    title:
      "Cotizaciones, agenda, clientes, tareas y caja. Tú lo dices; all lo organiza.",
    scrollHint: "Un scroll por situación",
    slides: [
      {
        id: "cotizaciones",
        control: "Cotizar",
        title: "¿Cuántos trabajos perdiste por cotizar tarde?",
        description:
          "Dicta la cotización en una nota de voz. El sistema la prepara, tú revisas el precio y, cuando la apruebas, la envía por WhatsApp.",
      },
      {
        id: "visitas",
        control: "Agendar",
        title: "Que un olvido no te cueste otro trabajo",
        description:
          "Dicta el día y la hora de la visita. El sistema la deja en agenda y le manda un recordatorio por WhatsApp a quien tiene que ir.",
      },
      {
        id: "tareas",
        control: "Delegar",
        title: "¿Harto de que te pregunten todo?",
        description:
          "Dile al sistema qué hay que hacer y quién se encarga. Cada persona recibe su tarea y tú puedes ver en qué quedó.",
      },
    ],
  },
  demosSection: {
    eyebrow: "Demostraciones",
    heading: "¿Qué quieres dejar de cargar tú solo?",
    defaultId: "cotizaciones",
    items: [
      {
        id: "ventas",
        label: "Ventas y caja",
        description:
          "Consulta cuánto vendiste, qué te deben y cómo cerró la caja.",
        moment:
          "El dueño dicta una consulta de saldo o cuentas por cobrar y ve la respuesta en el sistema.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-voz/videos/01-nuevo.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-voz/videos/01.jpg",
      },
      {
        id: "cotizaciones",
        label: "Cotizaciones",
        description:
          "Dicta lo que vas a cobrar, revisa el borrador y aprueba el envío por WhatsApp.",
        moment: "Nota de voz, borrador, aprobación y envío.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-voz/videos/02.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-voz/videos/02.jpg",
      },
      {
        id: "citas",
        label: "Citas",
        description:
          "Registra una visita por voz y recibe el aviso antes de que te toque salir.",
        moment:
          "Confirmación de día y hora en agenda y recordatorio recibido.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-voz/videos/03.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-voz/videos/03.jpg",
      },
      {
        id: "tareas",
        label: "Tareas del equipo",
        description: "Dile al sistema qué hay que hacer y quién se encarga.",
        moment:
          "Un encargo llega al responsable y el dueño ve cuándo se completa.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-voz/videos/04.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-voz/videos/04.jpg",
      },
      {
        id: "produccion",
        label: "Órdenes de producción",
        description:
          "Cada responsable recibe su parte del trabajo y pasa la orden al siguiente cuando termina.",
        moment:
          "Una orden real de prueba cambia de responsable al completar un paso.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-voz/videos/05.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-voz/videos/05.jpg",
      },
      {
        id: "materiales",
        label: "Materiales",
        description:
          "Recibe un aviso cuando un material baja del stock que definiste.",
        moment: "Un movimiento activa la alerta de stock bajo.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-voz/videos/06.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-voz/videos/06.jpg",
      },
      {
        id: "archivos",
        label: "Archivos de clientes",
        description:
          "Encuentra por voz el comprobante, la foto o el documento que guardaste.",
        moment:
          "La consulta recupera el archivo correcto desde la carpeta del cliente.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-voz/videos/07.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-voz/videos/07.jpg",
      },
      {
        id: "permisos",
        label: "Permisos",
        description: "Decide qué puede consultar cada persona del equipo.",
        moment:
          "La vista del dueño frente a la de un colaborador con acceso limitado.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-voz/videos/08.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-voz/videos/08.jpg",
      },
    ],
  },
  pricingSection: {
    eyebrow: "Precios",
    heading: "Elige cómo quieres contratar el sistema",
    note: "Cuéntanos cómo trabajas y te mostramos el sistema aplicado a tu negocio antes de contratar.",
    items: [
      {
        id: "mensual",
        name: "Mensual",
        price: "USD 97,40",
        period: "al mes + IVA",
        description: "Incluye todo.",
        featured: false,
      },
      {
        id: "compra",
        name: "Compra del sistema",
        price: "USD 2.500",
        period: "+ IVA",
        description: "Pago único por el sistema.",
        featured: true,
        badge: "Pago único",
      },
    ],
  },
  faqSection: {
    eyebrow: "Preguntas frecuentes",
    heading: "Antes de pedir tu demo",
    items: [
      {
        question: "¿Necesito cambiar mi WhatsApp actual?",
        answer:
          "En la demo revisamos cómo atiendes hoy y qué necesitas para conectar tus conversaciones con el sistema. No tienes que cambiar nada antes de conocer el funcionamiento.",
      },
      {
        question: "¿Cómo se pone en marcha con mi equipo?",
        answer:
          "Partimos de un caso real de tu negocio y revisamos contigo el recorrido, los responsables y las condiciones necesarias para empezar.",
      },
      {
        question: "¿Puedo limitar lo que ve cada persona?",
        answer:
          "Sí. El sistema contempla permisos por persona. En la demo puedes comparar la vista del dueño con la de un colaborador que tiene acceso limitado.",
      },
      {
        question: "¿Qué cubre la compra del sistema?",
        answer:
          "La compra corresponde a un pago único por el sistema. Antes de contratar revisamos contigo instalación, alojamiento, soporte, actualizaciones y consumos para que conozcas el alcance completo.",
      },
      {
        question: "¿Los precios incluyen IVA?",
        answer:
          "Los valores están expresados en dólares y el IVA se añade al importe mostrado. Esta página no realiza cobros: el botón abre WhatsApp para coordinar la demostración.",
      },
      {
        question: "¿Cómo coordino la demo?",
        answer:
          "Pulsa cualquiera de los botones y envía el mensaje precargado desde WhatsApp. En ese mensaje indicas que quieres una demo para tu negocio y coordinas cuándo verla.",
      },
    ],
  },
  closingSection: {
    eyebrow: "Tu caso, en una demo",
    heading: "Veamos un caso de tu negocio.",
    description:
      "Cuéntame qué se te acumula más entre cotizaciones, visitas y tareas del equipo. En la demo te muestro cómo lo resolverías con el sistema.",
  },
};

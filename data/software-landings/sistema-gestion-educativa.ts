import type { SoftwareLandingConfig } from "@/components/software-landing/types";

export const sistemaGestionEducativaConfig: SoftwareLandingConfig = {
  slug: "sistema-gestion-educativa",
  themeStorageKey: "activaqr-software-theme",
  seo: {
    title: "Sistema de Gestión y Seguimiento Educativo | Objetivo",
    description:
      "Observaciones, expedientes, decisiones y seguimiento en un solo sistema. Escucha a estudiantes, docentes y representantes y comprueba los resultados de las decisiones de tu institución.",
    keywords: [
      "sistema de gestión educativa",
      "seguimiento educativo",
      "gestión escolar",
      "expediente del estudiante",
      "inteligencia educativa",
    ],
  },
  brand: {
    name: "Objetivo",
    tagline: "Gestión y Seguimiento Educativo",
    logoSrc: "/all-logo-192.png",
    logoAlt: "ActivaQR",
    showNameInHeader: false,
    footerSummary: "De la observación a la decisión. De la decisión al resultado.",
    copyrightName: "ActivaQR",
  },
  whatsapp: {
    url: "https://wa.me/593963410409?text=Hola%2C%20quiero%20conocer%20el%20proyecto%20del%20Sistema%20de%20Gesti%C3%B3n%20y%20Seguimiento%20Educativo.",
    label: "Quiero conversar sobre un piloto",
    phoneDisplay: "+593 96 341 0409",
    headerCtaLabel: "Solicitar presentación",
  },
  navigation: [
    { label: "Cómo funciona", href: "#como-funciona" },
    { label: "Demostraciones", href: "#demos" },
    { label: "El piloto", href: "#piloto" },
    { label: "Preguntas", href: "#preguntas" },
  ],
  hero: {
    variant: "compact",
    eyebrow: "Gestión, seguimiento e inteligencia educativa",
    title:
      "Que ninguna situación importante dependa de la memoria de tus profesores.",
    description:
      "Observaciones, expedientes, decisiones y seguimiento en un solo sistema.",
    primaryCtaLabel: "Quiero conocer el proyecto",
    secondaryCta: { label: "Ver demostraciones", href: "#demos" },
    scrollHint: "Un scroll por situación",
    slides: [
      {
        id: "memoria",
        control: "Memoria institucional",
        title:
          "¿Cuántas situaciones importantes se pierden porque nadie las registró a tiempo?",
        description:
          "Entre clases, reuniones y responsabilidades, una observación puede olvidarse. Regístrala cuando ocurre y consúltala después con sus antecedentes, evidencias y seguimiento.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/hero/s01.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/hero/s01.jpg",
      },
      {
        id: "seguimiento",
        control: "Seguimiento",
        title: "Una decisión no termina cuando se escribe en un acta.",
        description:
          "Cada compromiso necesita un responsable, una fecha y una verificación. Comprueba qué se hizo, qué sigue pendiente y qué resultados se obtuvieron.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/hero/s02.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/hero/s02.jpg",
      },
      {
        id: "tiempo",
        control: "Tiempo de calidad",
        title:
          "Que tus profesores dediquen más tiempo a educar, no a perseguir información.",
        description:
          "Menos informes reconstruidos desde cero, menos compromisos olvidados y menos trabajo administrativo. Más tiempo para escuchar, acompañar y enseñar.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/hero/s03.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/hero/s03.jpg",
      },
    ],
  },
  demosSection: {
    eyebrow: "Demostraciones",
    heading: "¿Qué necesitas dejar de resolver manualmente?",
    intro:
      "Una plataforma para registrar situaciones, organizar expedientes, dar seguimiento y convertir la información en mejores decisiones.",
    defaultId: "registrar-voz",
    items: [
      {
        id: "registrar-voz",
        label: "Registrar por voz",
        description:
          "Habla desde tu teléfono. La plataforma organiza la observación, identifica el curso y el estudiante y solicita confirmación antes de guardar.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/demos/t01.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/demos/t01.jpg",
      },
      {
        id: "expediente-estudiante",
        label: "Expediente del estudiante",
        description:
          "Consulta en un solo lugar sus antecedentes, observaciones, evidencias, versiones, compromisos y evolución.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/demos/t02.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/demos/t02.jpg",
      },
      {
        id: "seguimiento-compromisos",
        label: "Seguimiento de compromisos",
        description:
          "Asigna responsables, establece fechas y comprueba qué acciones se realizaron y cuáles necesitan atención.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/demos/t03.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/demos/t03.jpg",
      },
      {
        id: "juntas-curso",
        label: "Juntas de curso",
        description:
          "Llega a las reuniones con información organizada. Registra las decisiones, genera el acta y deja preparado el seguimiento.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/demos/t04.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/demos/t04.jpg",
      },
      {
        id: "escuchar-a-todos",
        label: "Escuchar a todos",
        description:
          "Permite que estudiantes, docentes y representantes comuniquen sus observaciones y versiones. Conserva cada aporte para que pueda analizarse con contexto.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/demos/t05.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/demos/t05.jpg",
      },
      {
        id: "informes-docentes",
        label: "Informes docentes",
        description:
          "Prepara informes a partir de los registros existentes. Revisa la información, corrige lo necesario y aprueba el documento antes de emitirlo.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/demos/t06.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/demos/t06.jpg",
      },
      {
        id: "alertas-analisis",
        label: "Alertas y análisis",
        description:
          "Relaciona observaciones, antecedentes y cambios para identificar situaciones que merecen revisión y acompañamiento.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/demos/t07.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/demos/t07.jpg",
      },
      {
        id: "aprender-resultados",
        label: "Aprender de los resultados",
        description:
          "Compara las hipótesis, las decisiones y las intervenciones con lo que sucedió después. Identifica qué estrategias están aportando mejores resultados.",
        video:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/demos/t08.mp4",
        poster:
          "https://activaqr-archivos.b-cdn.net/software-landings/sistema-gestion-educativa/demos/t08.jpg",
      },
    ],
  },
  valueSection: {
    eyebrow: "El verdadero valor",
    heading:
      "No basta con saber qué está pasando. Hay que comprobar qué estamos haciendo para mejorarlo.",
    paragraphs: [
      "Una observación puede convertirse en una decisión. Una decisión puede convertirse en una intervención. Y una intervención debe tener seguimiento.",
      "El sistema conserva esa trayectoria para que la institución pueda aprender de sus propias experiencias.",
    ],
    highlight:
      "No te ofrecemos solamente un sistema para registrar lo que sucede con tus estudiantes. Te ofrecemos un sistema para comprobar qué estás haciendo frente a esas situaciones, qué resultados estás obteniendo y qué necesitas cambiar para mejorar.",
  },
  pilotSection: {
    eyebrow: "El piloto",
    heading:
      "Comprueba cómo funciona en tu institución antes de ampliarlo.",
    description:
      "Proponemos comenzar con un grupo delimitado de estudiantes y sus profesores para probar el ciclo completo de gestión y seguimiento.",
    checklistTitle: "Una implementación controlada para evaluar:",
    checklist: [
      "El tiempo que los profesores dedican a registrar información y preparar informes.",
      "La calidad y continuidad de los registros.",
      "El cumplimiento de los compromisos.",
      "El tiempo entre la detección de una situación y su atención.",
      "La utilidad de las recomendaciones.",
      "Los resultados de las intervenciones.",
    ],
    note: "La institución aporta el conocimiento y los criterios educativos. Objetivo desarrolla la plataforma, la automatización y los mecanismos de análisis.",
    ctaLabel: "Quiero evaluar un piloto",
  },
  faqSection: {
    eyebrow: "Dudas comunes",
    heading: "Preguntas frecuentes",
    items: [
      {
        question: "¿Tenemos que reemplazar nuestro sistema académico?",
        answer:
          "No necesariamente. Primero revisamos qué herramientas utiliza la institución para matrículas, calificaciones, asistencia y otros procesos. Buscamos aprovechar la información existente y evitar duplicar funcionalidades.",
      },
      {
        question: "¿Los profesores tienen que escribir todos los reportes?",
        answer:
          "La propuesta contempla registrar observaciones mediante voz. El sistema organiza la información para facilitar consultas e informes posteriores, que el profesor puede revisar y aprobar.",
      },
      {
        question: "¿La inteligencia artificial toma decisiones sobre los estudiantes?",
        answer:
          "No. La IA organiza información, identifica patrones y presenta hipótesis y recomendaciones. Los profesionales autorizados evalúan la información y toman las decisiones.",
      },
      {
        question: "¿Los estudiantes y representantes también pueden participar?",
        answer:
          "La plataforma contempla canales institucionales para que puedan comunicar sus versiones, inquietudes y respuestas. Cada participación queda documentada de acuerdo con los permisos y protocolos establecidos por la institución.",
      },
      {
        question: "¿Cómo se protege la información?",
        answer:
          "El diseño contempla accesos por funciones, restricciones de consulta, trazabilidad y medidas de seguridad. Antes de trabajar con información real se definen con la institución las finalidades, responsabilidades y condiciones de tratamiento de datos personales.",
      },
      {
        question: "¿Necesitamos tener todo organizado para comenzar?",
        answer:
          "No. El piloto permite partir de un grupo delimitado, revisar los procesos existentes y determinar qué información es necesaria para poner en funcionamiento el sistema.",
      },
      {
        question: "¿Cuánto cuesta implementar la plataforma?",
        answer:
          "La inversión depende del tamaño de la institución, los procesos que se integran, la infraestructura y el alcance de implementación. Primero revisamos la realidad del colegio y luego presentamos una propuesta.",
      },
      {
        question: "¿Podemos ver una demostración?",
        answer:
          "Sí. Podemos presentar los flujos de funcionamiento y revisar un caso de uso de tu institución. La demostración inicial permite conocer la propuesta; el piloto funcional se desarrolla después de validar el alcance.",
      },
    ],
  },
  closingSection: {
    eyebrow: "Siguiente paso",
    heading:
      "¿Qué cambiaría en tu institución si ninguna situación importante quedara sin seguimiento?",
    description:
      "Cuéntanos cómo trabajan actualmente tus profesores, cómo realizan las juntas de curso y qué ocurre después de tomar una decisión.",
    secondaryDescription:
      "Conozcamos tu realidad y evaluemos cómo podría funcionar un piloto en tu institución.",
  },
};

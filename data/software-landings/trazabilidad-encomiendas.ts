import type { SoftwareLandingConfig } from "@/components/software-landing/types";

export const trazabilidadEncomiendasConfig: SoftwareLandingConfig = {
  slug: "trazabilidad-encomiendas",
  themeStorageKey: "activaqr-software-theme",
  seo: {
    title: "Trazabilidad de Encomiendas para Buses Interprovinciales | ActivaQR",
    description:
      "Control de carga por código QR, manifiestos digitales, modo 100% offline en carretera, entrega con Cédula/PIN y avisos por WhatsApp.",
    keywords: [
      "trazabilidad de encomiendas",
      "software para cooperativas de transporte",
      "control de carga QR",
      "encomiendas interprovinciales Ecuador",
      "app offline encomiendas",
    ],
  },
  brand: {
    name: "Carga QR",
    tagline: "Trazabilidad de Encomiendas",
    logoSrc: "/all-logo-192.png",
    logoAlt: "ActivaQR",
    showNameInHeader: false,
    footerSummary: "Admisión QR · Andén · Modo Offline · Entrega con PIN",
    copyrightName: "ActivaQR",
  },
  whatsapp: {
    url: "https://wa.me/593963410409?text=Hola%2C%20quiero%20una%20demostraci%C3%B3n%20del%20Sistema%20de%20Trazabilidad%20de%20Encomiendas.",
    label: "Solicitar demostración",
    phoneDisplay: "+593 96 341 0409",
    headerCtaLabel: "Solicitar demo",
  },
  navigation: [
    { label: "Módulos", href: "#demos" },
    { label: "Modalidades", href: "#precios" },
    { label: "Preguntas", href: "#preguntas" },
  ],
  hero: {
    eyebrow: "Transporte Interprovincial · Control de Carga",
    title:
      "Control de encomiendas sin paquetes perdidos ni carga equivocada.",
    scrollHint: "Un scroll por situación",
    slides: [
      {
        id: "anden",
        control: "Andén",
        title: "Cero carga cruzada antes de cerrar el maletero",
        description:
          "Escaneo bulto por bulto con etiqueta QR única al subir al bus. Si un paquete no pertenece a esa ruta, salta alerta acústica roja al instante.",
        image: "/software-landings/trazabilidad-encomiendas/img-1.jpg",
        imageAlt: "Control de encomiendas y carga por código QR en andén",
      },
      {
        id: "carretera",
        control: "Offline",
        title: "Modo 100% offline en páramos y carretera",
        description:
          "La app móvil valida en cada parada únicamente los paquetes asignados a ese destino, registra escaneos sin señal y sincroniza al recuperar internet.",
        image: "/software-landings/trazabilidad-encomiendas/img-1.jpg",
        imageAlt: "Validación móvil offline en ruta interprovincial",
      },
      {
        id: "entrega",
        control: "Entrega",
        title: "Entrega blindada con Cédula/PIN y WhatsApp automático",
        description:
          "Reduce un 70% las llamadas a ventanilla con avisos automáticos de admisión, arribo y retiro seguro verificado con PIN.",
        image: "/software-landings/trazabilidad-encomiendas/img-1.jpg",
        imageAlt: "Notificación por WhatsApp y entrega segura con PIN",
      },
    ],
  },
  demosSection: {
    eyebrow: "El viaje del paquete",
    heading: "Control total desde ventanilla hasta el retiro final",
    defaultId: "admision-qr",
    items: [
      {
        id: "admision-qr",
        label: "Admisión y sticker QR",
        description:
          "Pesaje, tarifación automática e impresión térmica dual: comprobante del cliente + etiqueta QR irrepetible por bulto.",
        moment:
          "Se registra remitente, destinatario y multi-bulto (1 de 3, 2 de 3) en segundos.",
        image: "/software-landings/trazabilidad-encomiendas/img-1.jpg",
        imageAlt: "Registro y etiquetado QR en ventanilla",
      },
      {
        id: "conciliacion-anden",
        label: "Conciliación en andén",
        description:
          "Validación bulto por bulto al cargar el maletero para impedir físicamente que suba carga ajena.",
        moment:
          "El bodeguero escanea el código QR y el sistema bloquea cualquier paquete de otra unidad.",
        image: "/software-landings/trazabilidad-encomiendas/img-1.jpg",
        imageAlt: "Conciliación de carga antes de la salida del bus",
      },
      {
        id: "transito-offline",
        label: "Tránsito offline (PWA)",
        description:
          "Operación continua sin internet en carretera con validación por parada y sincronización automática.",
        moment:
          "El conductor o auxiliar confirma entregas parciales en ruta aunque no haya señal celular.",
        image: "/software-landings/trazabilidad-encomiendas/img-1.jpg",
        imageAlt: "Operación en ruta sin conexión a internet",
      },
      {
        id: "recepcion-whatsapp",
        label: "Recepción y WhatsApp",
        description:
          "La agencia receptora escanea la carga y el destinatario recibe automáticamente su aviso de retiro por WhatsApp.",
        moment:
          "Desaparecen las llamadas repetidas preguntando si la encomienda ya llegó.",
        image: "/software-landings/trazabilidad-encomiendas/img-1.jpg",
        imageAlt: "Recepción en bodega y aviso por WhatsApp",
      },
      {
        id: "entrega-pin",
        label: "Entrega con Cédula/PIN",
        description:
          "Liberación de encomienda solo con verificación de cédula, PIN de seguridad y registro de operador.",
        moment:
          "Queda cerrado el ciclo con auditoría exacta de hora, agencia y persona que entregó.",
        image: "/software-landings/trazabilidad-encomiendas/img-1.jpg",
        imageAlt: "Cierre de entrega con verificación de identidad",
      },
      {
        id: "arqueo-caja",
        label: "Arqueo y flete al cobro",
        description:
          "Control estricto de dinero recaudado en ventanilla y fletes por cobrar en destino al centavo.",
        moment:
          "Gerencia supervisa ingresos por agencia, novedades y cuadre diario sin talonarios de papel.",
        image: "/software-landings/trazabilidad-encomiendas/img-1.jpg",
        imageAlt: "Arqueo de caja y auditoría por agencia",
      },
    ],
  },
  pricingSection: {
    eyebrow: "Implementación para cooperativas",
    heading: "Compatible con el equipo que ya tienes",
    note: "No requieres terminales industriales costosos: funciona con smartphones Android, lectores USB/Bluetooth e impresoras térmicas de 58/80mm.",
    items: [
      {
        id: "piloto-flota",
        name: "Demo y diagnóstico operativo",
        price: "A medida",
        period: "según número de agencias y rutas",
        description:
          "Configuramos un recorrido práctico con las rutas, tarifas y roles de ventanilla, bodega y conducción de tu cooperativa.",
        featured: false,
      },
      {
        id: "implementacion-flota",
        name: "Implementación completa",
        price: "Llave en mano",
        period: "con 11 módulos operativos",
        description:
          "Despliegue adaptado al modelo de cooperativas interprovinciales en Ecuador, capacitación por rol y auditoría en cada toque.",
        featured: true,
        badge: "Sin hardware propietario",
      },
    ],
  },
  faqSection: {
    eyebrow: "Dudas operativas",
    heading: "Preguntas frecuentes",
    items: [
      {
        question: "¿Funciona si se pierde la señal en carretera o páramos?",
        answer:
          "Sí. Incluye modo offline (PWA) para registrar escaneos sin internet en ruta y sincronizar automáticamente al recuperar señal.",
      },
      {
        question: "¿Qué equipos necesito comprar?",
        answer:
          "Ninguno privativo. Trabaja con teléfonos Android estándar, lectores de códigos USB o Bluetooth e impresoras térmicas de 58mm u 80mm.",
      },
      {
        question: "¿Cómo evita que se pierda o cruce un paquete?",
        answer:
          "Cada bulto recibe un código QR irrepetible y el andén exige escaneo previo al cierre del maletero, emitiendo alerta si pertenece a otra ruta.",
      },
      {
        question: "¿Cómo se controla el flete al cobro en destino?",
        answer:
          "El sistema separa lo cobrado en origen de los fletes pendientes en destino y realiza el arqueo de caja al centavo por operador y agencia.",
      },
    ],
  },
  closingSection: {
    eyebrow: "Demostración en vivo",
    heading: "Moderniza el control de encomiendas de tu flota hoy mismo.",
    description:
      "Coordinemos una demostración práctica para ver cómo se concilia la carga en tiempo real y cómo se adapta a las rutas de tu cooperativa.",
  },
};

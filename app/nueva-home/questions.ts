export const questions = [
  {
    category: "WhatsApp",
    question: "¿Para qué necesito ActivaQR si ya tengo WhatsApp?",
    answer: "WhatsApp permite conversar. ActivaQR facilita que el cliente guarde tu negocio como contacto y pueda reconocerte después de cerrar el chat.",
    details: ["El cliente escanea tu QR y envía el mensaje que aparece en WhatsApp.", "Recibe una respuesta de bienvenida y tu ficha de contacto. También puedes incluir un vídeo.", "Toca «Guardar» y confirma en su teléfono. Después puede buscarte en su agenda."],
    id: "b473d784-04bc-47f4-bcae-c2bd51752b31",
    link: "#demo", action: "Probar el recorrido"
  },
  {
    category: "Código QR",
    question: "¿Cómo comparto mi contacto si el cliente no sabe escanear un código QR?",
    answer: "Puedes compartir el acceso por WhatsApp. También es útil cuando el cliente está viendo tu tarjeta en el mismo teléfono con el que quiere guardarla.",
    details: ["Si tienes el QR impreso, pídele que abra la cámara y toque el aviso que aparece.", "Si están a distancia, comparte el enlace de contacto por chat."],
    id: "9278c314-648f-4220-b1d4-b2c94535ffa8",
    link: "/blog/como-funciona-qr-contacto", action: "Ver la guía de contacto QR"
  },
  {
    category: "Actualización",
    question: "¿Debo imprimir otro QR si cambio de número o de trabajo?",
    answer: "Si usas un QR dinámico de ActivaQR, puedes actualizar tu ficha y conservar el código impreso. Los contactos ya guardados en otros teléfonos pueden necesitar una nueva confirmación.",
    details: ["Edita tus datos y prueba el QR con otro teléfono.", "Si cambió el número de WhatsApp, comprueba a dónde llega el mensaje antes de volver a compartirlo."],
    id: "191c563b-d77d-4620-b775-0d5b659e28fe",
    link: "/blog/qr-dinamico-vs-estatico", action: "Comparar tipos de QR"
  },
  {
    category: "Resultados",
    question: "¿Cómo sé si mis clientes usan mi tarjeta digital?",
    answer: "Las visitas al perfil y los intentos de descarga te ayudan a saber si hay interés. Para saber si vuelven a contactarte, revisa también las consultas y los pedidos que recibes.",
    details: ["Compara los datos disponibles en tu plan durante periodos similares.", "Una descarga por sí sola no confirma que alguien guardó el contacto o hizo una compra."],
    id: "516952e4-63b3-4a20-8327-c6b8656d6456",
    link: "#planes", action: "Comparar planes"
  },
  {
    category: "Tarjeta digital",
    question: "¿En qué se diferencia una tarjeta digital de ActivaQR de un QR que abre un enlace?",
    answer: "El destino del QR determina qué pasa después de escanearlo. Un código puede abrir una red social o una página. Con el recorrido de ActivaQR por WhatsApp, el cliente recibe además una ficha para guardar.",
    details: ["La ficha puede incluir nombre, teléfono, foto y oficio, según la configuración y el dispositivo.", "Puedes añadir un perfil de servicios o un catálogo si también quieres mostrar lo que vendes."],
    id: "d33fc8ea-f301-42ac-89e3-60b3b3ee56fb",
    link: "/contacto-digital", action: "Conocer Contacto Digital"
  },
  {
    category: "Profesiones y negocios",
    question: "¿Para qué profesiones y negocios sirve una tarjeta con QR?",
    answer: "Resulta útil cuando el cliente necesita encontrarte otra vez o recomendarte. Piensa en una cita médica, una reparación, un pedido al restaurante o una cotización de fábrica.",
    details: ["Médicos, dentistas y abogados pueden compartir su contacto profesional.", "Carpinteros, electricistas y mecánicos pueden incluir el oficio en el nombre de la ficha.", "Tiendas, restaurantes y fabricantes pueden mostrar su catálogo y recibir pedidos por WhatsApp."],
    id: "4b1d000d-878e-417a-871a-0a45192f2cd9",
    link: "#planes", action: "Elegir una solución"
  }
];

export const videoUrl = (id: string) =>
  "https://iframe.mediadelivery.net/embed/636136/" + id + "?autoplay=false&loop=false&muted=false&preload=true&responsive=true";

export const faqSchema = {
  "@type": "FAQPage",
  "@id": "https://www.activaqr.com/#preguntas",
  inLanguage: "es",
  mainEntity: questions.map(({question, answer, details}) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: [answer, ...details].join(" ") }
  }))
};
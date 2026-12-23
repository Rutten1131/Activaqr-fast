# ActivaQR · Plan de posicionamiento y ventas

**Plan comercial · Portada multisectorial en pruebas locales · 21 de diciembre de 2026**

**[Abrir el mapa interactivo](mapa-intenciones-activaqr.html) · [Descargar la versión para imprimir](mapa-intenciones-activaqr.pdf)**

[Auditoría de la portada y pendientes para Abel](auditoria-home-activaqr.md) · [Ficha de control](../.agent/skills/activaqr-home/references/portada.json)

La portada debe demostrar cómo volver a encontrar un negocio y ofrecer cuatro caminos para contratarlo. La página de cada solución debe conseguir una compra o una reunión, según lo que haga falta para contratarla. Quien llegue desde Google directamente a una solución tiene que poder decidir sin pasar por la portada.

**Primera apuesta comercial** — Empezar en Ecuador con tarjetas digitales y catálogos para WhatsApp. Usar Loja para obtener demostraciones y casos propios. Mantener el español comprensible fuera del país desde el primer día. En paralelo, trabajar educación como primera prueba de venta consultiva. Estas prioridades se basan en ajuste con la oferta y facilidad de demostración. Faltan datos de demanda y margen para ordenarlas por rentabilidad.

## 1. Qué corregir antes de invertir en animaciones

| Evidencia | Consecuencia posible | Acción y prueba de cierre |
|---|---|---|
| En el HTML público de /contacto-digital, /contacto-digital-v2, /contacto-business, /contacto-business-catalogo, /sitio-web-completo, /auditoria-operativa, /blog y /blog/como-funciona-qr-contacto, la etiqueta canonical apunta a la raíz. En /sistema-gestion-educativa y /menu-digital apunta a cada página. | Declaramos que documentos distintos tienen la misma versión preferida. Google puede ignorar la señal o consolidarlos. | Revisar la herencia de app/layout.tsx. Cada contenido independiente debe declarar su propia dirección absoluta. Comprobar HTML publicado y luego la URL elegida por Google en Inspección de URLs. |
| El [sitemap público](https://www.activaqr.com/sitemap.xml) incluye rutas base de Digital, Business y Web. La [portada](https://www.activaqr.com/) enlaza versiones -v2 y -producto. Catálogo y Auditoría faltan como páginas comerciales en el mapa revisado. | El sitio recomienda diferentes destinos según cómo se recorra. | Elegir una dirección por intención. Alinear menú, botones, artículos, sitemap y canónicas. Sustituir fechas generadas en cada petición por fechas reales de cambio o suprimirlas. |
| En constants/planes.tsx, Digital y Business llevan a /contacto-digital-v2, que ofrece registro digital. Catálogo lleva a /sitio-web-completo-v2, que ofrece el plan completo. PricingSection usa esos enlaces. | Se puede perder la selección del comprador. | Probar cada tarjeta hasta el resumen de pago. Exigir coincidencia entre producto, importe, periodo y plan seleccionado en móvil y escritorio. Revisar también el diagnóstico local que aún menciona $20 frente a $35 de Digital. |
| Los dos botones iniciales de HomeClient apuntan a #demo-video. No encontré enlaces HTML directos a Educación o Menú Digital en la portada servida. | Dos botones llevan al mismo punto y quedan soluciones difíciles de descubrir. | Diferenciar selección y prueba. Conectar las páginas sectoriales desde un índice accesible con enlaces HTML. |
| La etiqueta de Analytics aparece en el HTML. Hay resultados públicos del dominio, entre ellos [Digital v2](https://www.activaqr.com/contacto-digital-v2). | Ningún dato indica cuántas personas entraron o compraron. | Validar eventos en tiempo real y contrastar pedidos con el registro comercial antes de declarar que el tráfico es cero. |

La revisión cubrió HTML público, enlaces, sitemap y código local. No se consultaron informes privados, ventas ni volúmenes de palabras clave. Una canónica es una señal, no una orden. [Criterios de Google para consolidar URL](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).

## 2. El mapa de intenciones dirige el diseño

**[Explorar el flujograma interactivo y las diez fichas SEO](mapa-intenciones-activaqr.html) · [Consultar el PDF](mapa-intenciones-activaqr.pdf)**

![Mapa de búsquedas de ActivaQR](mapa-intenciones-activaqr.png)

### Qué cambia tras revisar Astra Comercial

La pregunta del dueño es **«¿Cómo hago para que mis clientes no se olviden de mí?»**. Su cliente, en cambio, pregunta «¿Quién hizo esa torta?». El primero busca una solución en Google. El segundo necesita recuperar una referencia en su teléfono. La home debe unir esos dos momentos. Comprar palabras como «pastelería cerca de mí» o intentar posicionar la portada para «taxi en Loja» confundiría al comprador de ActivaQR con el usuario de sus clientes.

| Evidencia interna en Astra_Comercial/Activaqr | Decisión |
|---|---|
| Audios sueltos, especialmente ActivaQR Sales Mastery, Socio de venta, transcripcion_fuentes_activaqr y transcripciones_fuentes_auton8n | Ante «ya tengo WhatsApp» o «ya tengo QR», abrir un chat y luego mostrar cómo recuperar al proveedor semanas después. Conservar la rutina del negocio. |
| 01-Estrategia, 02-Reingenieria, 03-Diseno y A01-activaqr | Hacer que el visitante pruebe el guardado y la recuperación antes de comparar. Dar un atajo directo a los cuatro productos. |
| A03-mostrador, veinte guiones y artes por oficio | Usar escenas de segunda compra, recomendación y reconocimiento. Comenzar por pastelería y taller. Probar los demás oficios como ejemplos antes de crear páginas similares. |
| 10-textos-en-caja, 15-prueba-en-caja, encargos de campo y materiales de asociados | Diferenciar el QR para guardar al local del que sirve para contratar ActivaQR. Etiquetar orígenes por separado. Las comisiones y la captación de vendedores pertenecen a /ventas. |
| 04-Campo, 08-estados-activaqr, 14-crm-multimarca-campanas y documentos de distribución | La plantilla de campo está vacía. No usar proyecciones, registros ni descargas como testimonios o ventas. Separar origen, cobro y prueba de recuperación. |

Se inventariaron 77 archivos. El ZIP reproduce material disponible en la carpeta y los dos grupos de diez JPG coinciden byte por byte. La revisión temática de los textos, imágenes y PDF priorizó lenguaje comercial, objeciones y ejemplos. Las compilaciones recogen ideas repetidas y ofertas históricas. Confirmar importes, IVA, renovación y alcance web antes de publicarlos o añadir Offer.

### Qué debe ver quien entra en la portada

**Título** — Contacto digital con QR y WhatsApp para negocios | ActivaQR  
**H1** — Que te recuerden.  
**Metadescripción** — Descubre cómo tus clientes pueden escanear un QR, recibir tu tarjeta digital por WhatsApp y guardar tu negocio en su agenda. Compara los cuatro planes.  
**Texto inicial** — «Que tus clientes te encuentren aunque olviden tu nombre. Con ActivaQR pueden guardar tu negocio en el teléfono y volver a escribirte cuando lo necesiten».  
**Acción principal** — Probar cómo me guardarían. **Atajo** — Ver planes.

1. Abrir con profesionales, comercios y empresas. El vídeo de WhatsApp acompaña el primer bloque. La composición animada muestra palabras por oficio antes de apilar los retratos.
2. Simular el recorrido de Taller Rivera. Escanear, enviar el mensaje preparado, recibir un saludo con la ficha y confirmar el guardado. El negocio puede incluir un vídeo. Ni la simulación ni un clic se cuentan como contacto guardado real.
3. Permitir saltar al ejemplo o a los planes. El escenario de la pastelería se conserva como ejemplo de campaña y vista clásica. Las primeras tres páginas del plan visual y editorial describen el boceto anterior.
4. Ofrecer cuatro destinos. Digital para guardar, Business para mostrar, Catálogo para pedir y Web para descubrir. Web se dirige actualmente a registro completo. El paso a presupuesto consultivo se decidirá antes de cambiar la contratación.
5. Enlazar las guías 23, 14 y 09. Mantener seis respuestas escritas con vídeos y enlaces útiles. Comprobar el recorrido de vuelta al producto y los eventos comerciales con datos de prueba.

**Límite del mensaje.** Los cuatro productos comparten una ficha de contacto según la definición comercial de César. El endpoint app/api/vcard/[slug]/route.ts entrega un archivo VCF adjunto con campos según disponibilidad. ClassicTemplate y HedkandiTemplate también ofrecen descarga mediante un botón. El registro en VCardClient ocurre antes de completar la descarga. No acredita instalación. Verificar los cuatro planes en Android y iPhone, por QR y WhatsApp, anotando apertura, confirmación, campos conservados, búsqueda y recuperación. Probar qué ocurre tras actualizar la ficha. Evitar prometer instalación silenciosa, sincronización o búsqueda por oficio en todos los teléfonos.

### Por qué la pregunta también merece una guía

La consulta amplia devuelve consejos de retención, como [esta guía de Leadsales](https://leadsales.io/blog/como-retener-clientes-guia/). Las búsquedas de recompra incluyen [orientación sobre fidelización](https://www.juntadeandalucia.es/emprendimientoandaluz/como-fidelizar-clientes-y-conseguir-que-vuelvan). Es una muestra exploratoria. No demuestra volumen en Ecuador. Usar la pregunta como hilo narrativo de la portada y como H1 literal de un artículo existente. En la guía dar una respuesta práctica completa. En la home demostrar el contacto y orientar. Cuando la búsqueda ya nombre una solución, dirigirla a la página específica.

En Search Console comparar durante 28 días completos tras la indexación las familias **recordar y volver**, **guardar y compartir**, **recomendar**, **pedido repetido** y **dominio propio**. Separar marca, país y página. Si dos URL responden a la misma consulta, revisar qué espera el lector y qué página logra pruebas o ventas. Si la muestra es escasa, extender el periodo. No lanzar una guía adicional hasta contrastar contenido existente.

### Contrato SEO del mapa

El HTML es una herramienta interna. Al pulsar cada nodo se muestran URL, título, descripción, H1, consultas, ejemplo, acción, métrica, enlaces y JSON-LD. El PDF permite decidir en equipo. Las rutas son propuestas. Aplicar las canónicas definitivas después de la revisión técnica del apartado 1.

- Home con Organization, WebSite, WebPage e ItemList para la lista visible de cuatro soluciones. La home incluye FAQPage para las seis respuestas visibles. Google [retiró los resultados enriquecidos de preguntas frecuentes](https://developers.google.com/search/updates) en mayo de 2026. Evaluar su utilidad y los clics al producto. Reutilizar los mismos identificadores de marca y sitio en todo el dominio.
- Soluciones con [Service](https://schema.org/Service) y guías con BlogPosting. Incluir [BreadcrumbList](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb) donde exista la ruta visible. Añadir autor, fechas e imagen reales al publicar cada guía. No inventar puntuaciones. Service describe el servicio sin garantizar resultados enriquecidos.
- Generar título, descripción, canonical, Open Graph, imagen social propia con alternativa, idioma y robots en HTML servido. Comprobar que el marcado concuerda con el contenido visible y que no duplica entidades globales. Validar con [Schema.org](https://validator.schema.org/) y [prueba de resultados enriquecidos](https://search.google.com/test/rich-results). El JSON-LD del mapa es una propuesta por página, aún sin desplegar.


## 3. Mapa de búsquedas y conversiones

Las rutas base son destinos propuestos sujetos a la revisión de señales históricas. Las consultas son hipótesis comerciales. Las acciones y demostraciones describen trabajo por realizar. Confirmar disponibilidad antes de publicarlas. **P1** corresponde al primer lanzamiento, **P2** a la ampliación y **P3** a validación sectorial.

| Fase y ruta | Búsqueda objetivo y comprador | Prueba que debe ver | Acción principal → éxito |
|---|---|---|---|
| P1 /contacto-digital | tarjeta de presentación digital con QR en Ecuador · profesional independiente | Guardar un ejemplo y buscarlo por oficio | Activar mi contacto → pago confirmado |
| P1 /contacto-business | perfil digital para negocio con QR actualizable · comercio | Cambiar una promoción y abrir el mismo QR | Activar Business → pago Business |
| P1 /contacto-business-catalogo | catálogo digital con pedidos por WhatsApp · vendedor | Elegir variantes y revisar el pedido antes de enviarlo | Contratar mi catálogo → pago Catálogo |
| P1 /sistema-gestion-educativa | software de seguimiento de estudiantes y compromisos docentes · dirección académica | Del acta de junta al seguimiento de un acuerdo | Solicitar presentación → reunión calificada realizada |
| P1 /soluciones (nueva) | software para empresas por sector · responsable de operación | Lista por tarea, sector y ejemplo | Elegir una tarea → visita a solución con inicio de demo |
| P2 /menu-digital | menú digital QR para restaurantes en Ecuador · propietario | Abrir la carta y ver un cambio de disponibilidad | Solicitar mi menú → solicitud válida |
| P2 /comandas-restaurantes | sistema de comandas para restaurantes · jefe de sala | Mesa, cocina y estado del pedido | Agendar demostración → reunión realizada |
| P1 /sitio-web-completo | diseño de página web con dominio propio en Ecuador · pyme | Ejemplo publicado, alcance, plazos y mantenimiento | Solicitar propuesta → presupuesto calificado |
| P2 /letrero-locales | letrero con código QR para negocio · local físico | Foto instalado y prueba desde la calle | Cotizar letrero → cotización válida |
| P2 /para-taxis-y-camionetas | tarjeta digital para taxistas con WhatsApp · conductor | Volver a llamar al mismo conductor | Activar mi contacto → pago atribuido |
| P2 /auditoria-operativa | sistema de quejas por QR por sucursal · gerente | Incidencia de muestra y seguimiento hasta cierre | Evaluar un piloto → piloto acordado |
| P2 /fidelizacion-clientes | programa de fidelización por WhatsApp · comercio | Flujo de segunda visita con permiso del cliente | Solicitar demo → reunión realizada |
| P3 /motor-reservas-hotel | motor de reservas directas para hoteles · administrador | Fechas, disponibilidad y confirmación | Revisar mi hotel → oportunidad calificada |
| P3 /sistema-de-contabilidad | control de ingresos y gastos para hosterías · propietario | Cierre diario de ejemplo | Ver demostración → reunión realizada |
| P3 /laboratorios-clinicos | sistema de turnos para laboratorios y consultorios · administrador | Turno ficticio desde recepción hasta atención | Solicitar piloto → piloto acordado |
| P3 /software-gestion-servicios | software de órdenes de servicio y CRM · empresa técnica | Solicitud, responsable y cierre | Revisar mi proceso → diagnóstico realizado |
| P3 /sistema-gestion-voz | registro de tareas por voz para negocios · supervisor | Dictado, revisión y asignación | Probar un flujo → demo calificada |
| P3 /trazabilidad-encomiendas | seguimiento de encomiendas para cooperativas de transporte · operaciones | Recepción, traslado y entrega de prueba | Evaluar una ruta → piloto acordado |

El índice /soluciones agrupará restaurantes, alojamiento, educación, salud, transporte y gestión empresarial. Enlazar carta con comandas, reservas con control financiero y contacto con catálogo. Cada pareja debe explicar qué necesidad resuelve la otra. Corregir el prefijo «all» del título público de gestión por voz.

### Qué hacer con las demás rutas

| Superficie | Función y decisión |
|---|---|
| /blog y /blog/[slug] | Resolver una pregunta por artículo y llevar al ejemplo relacionado. Medir visitas al producto y ventas asistidas. Revisar duplicados antes de escribir. |
| /diagnostico y /encuesta | Recomendar plan y recoger necesidades respectivamente. Medir recomendación seguida y encuesta terminada. Retirar del mapa comercial si se reservan para campañas. |
| /registro, /pedir y /pedir/[ref] | Completar alta o pedido. Medir finalización y abandono por paso. Proponer exclusión de búsquedas para flujos transaccionales. |
| /demo/* | Probar el producto y regresar al plan elegido. Medir prueba completa y retorno. Evitar indexar copias sin valor independiente. |
| /ventas | Captar vendedores. Medir postulaciones válidas en un informe aparte. |
| /feria, /feria-loja, agenda, propuesta y fichas de feria | Atender búsquedas de evento según vigencia. Medir visitas a expositores o solicitudes de participación. Conservar archivo útil y revisar propuestas internas. |
| /solidario-nestor | Mantener la finalidad solidaria separada de ventas. Revisar vigencia y permisos antes de promocionar. |
| /card/[slug], /catalog/[slug], /menu/[slug] y dominios propios | Servir al cliente final. Medir contacto, pedido o consulta por negocio. Revisar publicación y canónica de cada dominio por separado. Excluir de adquisición de ActivaQR. |
| /mi-qr y referencias, /contrato/[uuid], /onboarding-menu/[uuid], /admin y API | Acceso y operación. Medir tareas completadas o errores. Proteger acceso y excluir superficies privadas de indexación. |
| /privacidad y /terminos | Facilitar consulta de condiciones. Mantener accesibles desde contratación y pie. |

**Migración segura.** Inventariar /v2, variantes -v2 y -producto de Digital, Business, Catálogo y Web, /auditoria-operativa-producto y las grafías /Contacto-Bussines y /Contacto-Bussines-catalogo. Comparar intención, clics, enlaces externos, campañas, registros y QR impresos. Si una versión ya aporta negocio, conservar su dirección cuando sea viable. Para equivalentes retirados usar redirección permanente directa al destino correspondiente, preservando parámetros de atribución. Si cumplen funciones distintas, diferenciarlas. Probar rutas antiguas y dominios de clientes antes de desplegar. No redirigir todo a la home.

## 4. Dos páginas de venta para construir primero

### Contacto Digital · venta directa

**Título SEO** — Tarjeta de presentación digital con QR en Ecuador | ActivaQR
**H1** — Una tarjeta digital con QR para que te guarden por lo que haces
**Demostración** — «Imagina que hace tres meses conociste a Jorge. Hoy necesitas un mecánico y olvidaste su apellido». Abrir un contacto de prueba con permiso del usuario, mostrar cómo se guarda y cómo buscarlo. Dar alternativa en vídeo sin tocar la agenda.
**Oferta** — Mostrar los $35 al año publicados, qué incluye, qué recibe el comprador, renovación, cómo editar y qué sucede con lo ya guardado. Probar en Android y iPhone antes de describir diferencias entre actualizar el perfil y modificar la agenda local.
**Cierre** — «Activar mi contacto» hacia el registro con Digital seleccionado. Mostrar Business solo cuando el visitante quiera publicar novedades. Confirmar el pago y medir aparte la primera activación.

### [Gestión educativa](https://www.activaqr.com/sistema-gestion-educativa) · venta consultiva

La página actual identifica una situación reconocible, permite explorar funciones y presenta un piloto acotado. Su pregunta sobre qué se pierde por falta de registro es más útil que un listado de módulos. El título usa la marca Objetivo. Aclarar en la página qué relación existe con ActivaQR y quién presta el servicio tras confirmarlo con el equipo.

**Título SEO** — Seguimiento de estudiantes y acuerdos docentes | Objetivo
**H1** — Sistema de seguimiento estudiantil para colegios
**Promesa** — «Que cada acuerdo de la junta de curso tenga responsable, fecha y seguimiento». Mantener la idea actual sobre la memoria de los profesores como apoyo.
**Prueba** — Un docente registra una observación ficticia. En la junta se establece un compromiso. La dirección revisa qué quedó pendiente. Mostrar el mismo caso en tres pantallas, identificar las simulaciones y dejar las ocho funciones actuales como exploración secundaria.
**Acción** — Unificar «conocer el proyecto», «conversar» y «solicitar presentación» en «Solicitar una presentación para mi colegio». Acción secundaria «Ver el caso de la junta de curso». Pedir institución, cargo, canal de contacto y proceso que les preocupa. Evitar datos de estudiantes.

**Cierre comercial** — Tras la presentación, acordar un grupo, responsables, alcance, duración y criterio de éxito. Por ejemplo, comparar la proporción de compromisos con seguimiento documentado antes y durante el piloto. La propia página distingue demostración inicial y desarrollo posterior al acuerdo. Mantener esa precisión. Registrar reunión realizada, piloto aceptado y contrato por separado.

**Qué replicar del ejemplo.** Partir de un problema que el director reconoce, enseñar cómo se resuelve y pedir un compromiso proporcional al esfuerzo. Para vender un contacto de $35 basta una prueba y un pago. Obligar a pedir una reunión añade una barrera.

## 5. Demanda, contenidos y distribución

Una muestra de resultados permite conocer el lenguaje de la competencia. El orden cambia por ubicación y fecha. No equivale a volumen, posición nacional o dificultad.

| Consulta explorada | Qué aparece | Cómo diferenciarnos |
|---|---|---|
| Tarjeta de presentación digital QR Ecuador | [Tarjetiva](https://tarjetiva.com/tarjeta-de-presentacion-digital-en-ecuador/) y [hola.ec](https://hola.ec/ecard/) | Usar «tarjeta digital» para que se entienda la categoría y demostrar cómo volver a encontrar al profesional. |
| Catálogo digital WhatsApp Ecuador | [Rantiy](https://rantiy.app/ec), [Pedy](https://pedy.app/es-ec) y [WhatsApp](https://faq.whatsapp.com/es/26000275/) | Contestar cuándo basta el catálogo de WhatsApp. Enseñar qué recibe exactamente el vendedor al terminar el pedido. |
| Menú digital QR restaurantes Ecuador | [MenuDigital.ec](https://www.menudigital.ec/) y [Apetí](https://buenapeti.com/menu-digital-quito) | Probar la carta desde una mesa real y separar la consulta de precios del flujo hacia cocina. |
| Sistema gestión educativa Ecuador colegios pensiones | [AcadémicoEc](https://academico.ec/) y [Edukar360](https://edukar360.com/) | La consulta amplia mezcla necesidades administrativas. Probar consultas más precisas sobre juntas, expedientes y compromisos. No ofrecer cobro de pensiones sin capacidad comprobada. |

### Plan visual y editorial para Abel

[Seis páginas de planificación](plan-visual-y-blog.pdf) · [Versión HTML con las 27 entradas enlazadas](plan-visual-y-blog.html)

El 21 de diciembre de 2026 el listado público coincidió con los 27 registros en lib/blog-data.ts. Hay 26 artículos cuya canónica declarada es la raíz y un enlace que redirige a la propuesta de Feria. El estado de indexación individual aún requiere Search Console. En app/blog/[slug]/page.tsx los relacionados se eligen tomando los dos primeros registros distintos del actual. Reemplazar esa regla por dos recomendaciones editoriales con intención similar y evitar que la propuesta de Feria aparezca de forma recurrente.

La prioridad de este inventario prevalece sobre el calendario tentativo. Guardar la línea base, corregir canónicas y enlaces, retirar mensajes de precios obsoletos y promesas de primer puesto, y después trabajar los artículos 23, 14, 22 y 09 del documento. Para los pares 04/21, 05/07 y 16/08, comparar históricos y enlaces antes de decidir. Las guías nuevas quedan condicionadas a que las existentes no resuelvan la misma consulta. No hay borrados programados.

### Calendario editorial inicial

| Semana | Pieza y evidencia que la hace útil | Destino |
|---|---|---|
| 1 | Actualizar /blog/como-funciona-qr-contacto con capturas propias de los dos sistemas móviles. | Probar Digital |
| 2 | Revisar /blog/tarjeta-digital-vs-nfc con una prueba de uso y costes verificables. | Comparar planes de contacto |
| 3 | Publicar una comparación de catálogo nativo y pedido organizado con la misma cesta de ejemplo. | Abrir Catálogo |
| 4 | Publicar una plantilla de seguimiento de acuerdos de junta con datos ficticios y ejemplo resuelto. | Ver el caso educativo |
| 5 | Actualizar /blog/contacto-qr-restaurantes para distinguir contacto, menú y comanda. | Probar menú o ver comandas según necesidad |
| 6 | Publicar un caso autorizado de Loja con periodo, método y resultados verificables. Si faltan datos, publicar la demostración identificada como tal. | Solución realmente utilizada |

Antes de crear piezas, buscar solapamientos en lib/blog-data.ts y en consultas por URL. Distribuir cada prueba entre clientes que hayan aceptado participar, asociaciones del sector y canales propios. Proponer talleres con una cámara de comercio o instituciones educativas locales. Etiquetar enlaces externos con campaña y origen. Evitar confundir difusión propia con búsquedas orgánicas.

## 6. Cómo saber dónde se pierden ventas

**Primera semana.** Obtener en [Search Console](https://support.google.com/webmasters/answer/7576553) los últimos 90 días frente a los 90 anteriores y revisar estacionalidad si hay histórico. Separar país, dispositivo, consulta, página y marca. Revisar cobertura, canónica elegida y última lectura del mapa. En Analytics filtrar entradas orgánicas al dominio comercial. Separar clientes existentes, tráfico interno y visitas a perfiles desde códigos impresos. Conservar la fecha de cada cambio.

| Señal | Comprobación y decisión |
|---|---|
| Sin impresiones | Revisar descubrimiento, indexación y canónica. Si ya está indexada, contrastar demanda y vocabulario con búsquedas y entrevistas. |
| Impresiones, pocos clics | Comparar consultas de posición y dispositivo similares. Revisar título, resultado prometido y competencia. |
| Clics, pocas pruebas | Verificar medición y experiencia móvil. Colocar el ejemplo junto a la promesa. |
| Pruebas, pocos registros | Revisar coherencia de plan, precio, renovación y destino del botón. |
| Registros sin pagos | Separar errores de pago de abandonos. Revisar cada paso por dispositivo. |
| Solicitudes sin reuniones | Medir tiempo de respuesta, cargo y necesidad. Ajustar seguimiento y cualificación. |

**Eventos propuestos** — Guardar página de entrada, producto, origen y campaña sin nombres, teléfonos ni datos de alumnos. Registrar una vez por transacción confirmada. Mantener los clics de WhatsApp como intención hasta confirmar una conversación útil.

- Venta directa · `select_solution` → `demo_start` → `begin_checkout` → `purchase` → `profile_activated`. Admitir compra sin demo y entrada directa a producto. Indicadores finales por página de entrada, pagos únicos y margen por sesión orgánica.
- Venta consultiva · `demo_start` → `generate_lead` → `meeting_held` → `pilot_accepted` → `contract_signed`. Calificar una reunión si asistió alguien con responsabilidad sobre el proceso, existe una necesidad concreta y se acordó un siguiente paso. Cruzar con CRM por identificador interno.
- Evaluación semanal · Informar numeradores y denominadores. Con pocos datos, revisar recorridos individuales y hacer pruebas moderadas antes de decidir por porcentajes. Comparar cohortes del mismo periodo de maduración. Establecer metas de crecimiento después de medir la línea base.

## 7. Secuencia de ejecución y expansión internacional

| Ventana propuesta | Responsable sugerido | Condición para avanzar |
|---|---|---|
| Días 1–7 | Desarrollo y analítica | Línea base guardada, destinos de planes revisados, inventario de URL y eventos comprobados en entorno de prueba. |
| Días 8–21 | Desarrollo y SEO | Publicar correcciones técnicas separadas del cambio visual. Verificar enlaces, códigos HTTP, sitemap, canónicas y registro. Enviar mapa y solicitar revisión de las páginas prioritarias. |
| Días 22–45 | Diseño, ventas y contenido | Prototipar home y dos recorridos, Digital y Educación. Probar con profesionales, comerciantes y directivos. Cada participante debe poder identificar la oferta y completar la tarea sin orientación. |
| Días 46–90 | Equipo comercial y producto | Completar Business, Catálogo, Web e índice sectorial. Revisar por separado ventas, reuniones y coste de atenderlas. Elegir la siguiente vertical con evidencia. |

**Diseño inspirado en Plinth.** Usar animación por líneas en el mensaje inicial y una transición del QR al contacto guardado. Mantener títulos y enlaces en el HTML inicial, precios quietos, navegación por teclado, alternativa con movimiento reducido y demo opcional. Probar en teléfono de gama media y conexión lenta. Comparar velocidad y conversión antes y después. Evitar cambiar rutas y presentación a la vez.

**Del Ecuador a otros mercados.** Atender desde el inicio consultas en español de cualquier país donde se pueda cobrar y dar soporte. Ordenar los siguientes mercados por impresiones sin marca, solicitudes calificadas, margen y capacidad de servicio. Comparar Colombia, Perú y México con los países reales que aparezcan. Ensayar primero Digital y Catálogo, más fáciles de demostrar a distancia. Para educación validar procesos y términos locales por separado.

Crear una versión regional solo cuando cambien sustancialmente pagos, moneda, ejemplos, soporte o condiciones. Mantener una URL genérica en español y usar direcciones regionales y anotaciones hreflang recíprocas cuando existan versiones equivalentes. Permitir elección manual de mercado. Evitar copias por ciudad y traducciones masivas. Abrir un segundo idioma cuando estén disponibles demostración, contratación y soporte en ese idioma. [Guía internacional de Google](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites).

**Decisión al día 90.** Ampliar la familia que haya generado negocio verificable y pueda atenderse con margen. Si el tráfico sigue siendo escaso, revisar primero qué páginas logró descubrir Google y qué consultas activaron impresiones. Si hay demanda y faltan cierres, dedicar el siguiente ciclo al punto de abandono observado.

---
name: activaqr-home
description: Diseñar la arquitectura de páginas de ActivaQR para portada, productos, sectores, campañas y artículos según la intención.
---

# Arquitectura de páginas

El identificador histórico activaqr-home conserva las referencias compartidas. Define primero quién llega, qué quiere resolver, URL existente, decisión principal, prueba y siguiente destino. Para cada bloque declara pregunta, contenido, CTA y señal de éxito. Usa solo los bloques útiles al caso.

| Entrada | Secuencia recomendada | Resultado |
|---|---|---|
| Portada | Identificación → prueba de guardado → elección entre cuatro soluciones → dudas | Elegir producto y seguir hasta compra |
| Producto | Beneficio → demostración → alcance y precio → objeciones → contratación | Compra confirmada para Contacto Digital |
| Sector | Problema concreto → ejemplo del flujo → condiciones → presentación o plan | Reunión realizada o compra según oferta |
| Campaña | Promesa del anuncio → prueba → misma oferta y acción | Pedido atribuido |
| Guía | Respuesta útil → límites → cuándo contratar → ejemplo enlazado | Paso al producto y venta asistida |

En búsquedas de compra lleva directamente a la oferta. Un tutorial solo corresponde al blog cuando puede ayudar a decidir. Coordina [Redacción](../activaqr-redaccion/SKILL.md) y [Analítica](../activaqr-analitica/SKILL.md) antes de cerrar.

## Aplicación específica a la portada

Consulta [la ficha de portada](references/portada.json). Lee [el mapa de rutas](references/rutas.json) y contrástalo con app/HomeClient.tsx, constants/planes.tsx y el menú real. Las rutas son propuestas de planificación. El HTML local permite comprobar cuáles están enlazadas. En app/page.tsx conserva la selección por dominio que también entrega fichas y catálogos de clientes.

## La decisión que debe facilitar

El dueño pregunta «¿Cómo hago para que mis clientes no se olviden de mí?». Su cliente piensa «¿Quién hizo esa torta?». La home convierte esa escena en una prueba de recuperación y orienta a cuatro destinos. La guía 23 responde la pregunta amplia. Una búsqueda de compra entra directamente al producto.

1. Para la portada animada seguir app/nueva-home/studio.tsx. H1 «Que te recuerden.» y apoyo «Que tus clientes te encuentren aunque olviden tu nombre». Mostrar distintos oficios desde el primer vistazo. Antes de la primera tarjeta, desplazar de fondo nombres concretos que un cliente reconocería en su agenda, como médicos, carpinteros, mecánicos y restaurantes. Incluir también negocios y fábricas. Los ejemplos de pastelería se reservan para campañas específicas y la vista clásica.
2. Para el recorrido de WhatsApp seguir app/nueva-home/experience.tsx. Escanear QR → enviar el mensaje preparado sin modificarlo → recibir saludo personalizado y ficha de contacto, con vídeo opcional → abrir la ficha y confirmar Guardar. La simulación de Taller Rivera no envía mensajes ni guarda datos. Diferenciar una vCard directa del QR de WhatsApp. No sugerir que el escaneo envía el mensaje ni que el teléfono guarda automáticamente. Mantener la prueba sin registro y el atajo a precios.
3. Preguntar «¿Qué quieres que pueda hacer tu cliente?». Mostrar simultáneamente guardar, consultar servicios, pedir y descubrir la web. Las cuatro soluciones comparten ficha. Mostrar las cuatro ofertas en la lista interactiva. Web tiene hoy registro completo en el código. Tratar la propuesta consultiva como decisión pendiente hasta que se acuerde y pruebe. No rotar la selección. Separar soluciones sectoriales, vendedores y soporte.
4. Usar las seis preguntas y vídeos de app/nueva-home/questions.ts. Conservar respuestas visibles en HTML y FAQPage coherente con ellas, reproductor activo solo al abrir, CTA pertinente y lectura sin vídeo. Seguir con un caso autorizado o ejemplo identificado, las guías de recuerdo, guardado y segundo pedido, dudas sobre actualización y renovación, y el selector final. Si el usuario ya eligió, respetar esa elección.
5. Ejecutar las comprobaciones de UX, SEO y enlaces de AGENTS.md cuando correspondan. Probar dos entradas diferentes, una desde marca y otra directa a producto. Medir prueba terminada, selección y pago o reunión por sesión de entrada. Si hay selecciones sin ventas, investigar el paso donde cambia o se abandona la oferta.

Para un encargo de planificación entregar el orden de bloques, texto visible, destino, interacción móvil y evento de cada uno. Para implementación, conservar atribución, anclas, modales y accesos de clientes y registrar las pruebas. La revisión multisectorial y el chat de WhatsApp sustituyen el recorrido del boceto inicial de docs/plan-visual-y-blog.pdf.

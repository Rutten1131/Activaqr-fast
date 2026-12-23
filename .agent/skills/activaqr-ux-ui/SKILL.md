---
name: activaqr-ux-ui
description: "Diseñar, construir o revisar la interfaz pública de ActivaQR en Next.js, incluidas animaciones, accesibilidad y adaptación móvil."
---

# UX, UI y movimiento

Consultar ../branding/SKILL.md, ../hero-ui-standard/SKILL.md y ../frontend-lux/SKILL.md. Para animación consultar ../animated-web-objetivo/SKILL.md. En el diseño comercial, la composición de Plinth Home 1 y Home 4 orienta el ritmo. Crear recursos propios y conservar la identidad de ActivaQR.

## Del boceto al componente

- Inspeccionar el layout, componentes reutilizados y estilos globales. Aislar los estilos para no alterar perfiles, paneles, registro o dominios propios. Preservar un H1 semántico visible, enlaces HTML y contenido principal renderizado en servidor. Reservar cliente para los controles interactivos.
- **Regla de Header Global (`components/Navbar.tsx`):** Toda la web pública de ActivaQR (incluida la home `/`) debe usar un único header global tipo hamburguesa (`HeaderWrapper`) con **estética rectangular/editorial** (barra recta de ancho completo, bordes rectos sin píldoras redondeadas, en `#fcf9f5` / `#001549` / `#f66739`). Se muestra al inicio (`scrollY <= 40` en páginas interiores), se oculta suavemente al hacer scroll hacia abajo y vuelve a aparecer al hacer scroll hacia arriba o al llegar al final de la página (y en `/` al hacer clic en `Menú`). No duplicar un segundo menú en la portada ni mostrarlo en fichas de clientes (`/card`, `/catalog`, `/menu`) o `/admin`.
- **Regla de Hero en Móvil (todas las páginas salvo la home `/`):** En pantallas móviles (`<= 960px`), la **imagen grande destacada del hero debe ir primero** arriba (`order: -1`) y el texto (`H1`, descripción y CTA) debajo. La portada `/` es la única excepción aprobada.
- Usar crema #FCF9F5, navy #001549 y tomate #f66739. Si se utiliza panel translúcido, verificar el contraste sobre el fondo real. Usar min-height con espacio para la cabecera y dejar crecer el texto. Mantener tipografía de los estándares locales. Verificar contraste del blanco sobre tomate. Si falla, proponer un tono accesible documentado para ese estado, sin cambiar la paleta global por cuenta propia.
- Especificar para cada escena qué entiende el usuario, disparador, elementos que cambian y estado final. Mantener lectura continua para lectores de pantalla. Conservar el foco y ofrecer salto al selector.
- Usar CSS para transiciones sencillas, Framer Motion para estados y el cargador components/software-landing/motion.ts para secuencias GSAP con ScrollTrigger. Un solo controlador por propiedad. Limpiar listeners, contextos y triggers al desmontar o cambiar de tamaño. Evitar scroll forzado, desplazamiento lateral involuntario, precios que giran solos y botones dependientes del hover.
- En móvil preferir escenas consecutivas y enlaces directos. Para prefers-reduced-motion mostrar el estado legible sin esperas, pin ni parallax. Con JS desactivado mantener lectura y navegación básica. Dimensionar imágenes, cargar contenido pesado fuera de pantalla bajo demanda y comparar LCP, CLS e INP con la línea base cuando sea medible.

## Dirección visual aprobada para la portada

El diseño de referencia para la home está en app/nueva-home/studio.tsx y studio.module.css. Consultar [la ficha vigente](../activaqr-home/references/portada.json). La vista ?vista=clasica conserva el boceto anterior para comparación. En esta portada manda la variante multisectorial aprobada por César. El panel de cristal del estándar inicial corresponde a la alternativa clásica. Para otras páginas elegir la jerarquía según la intención y respetar los estándares locales. No imponer el efecto de portada a formularios ni a artículos.

| Momento | Qué preservar | Prueba de aceptación |
|---|---|---|
| Primer vistazo | Fondo navy animado con acento tomate, opción clara, H1 grande inferior en dos líneas y texto de categoría arriba. Mostrar varios oficios desde el primer fotograma, con acceso a la prueba y los planes | El titular, el punto final y los botones caben sin solaparse. Menú y contraste funcionan en ambos fondos y con teclado |
| Al bajar | Filas grandes de oficios antes de que entre la primera foto. Retratos inclinados que se apilan y se abren en una composición horizontal. Usar recursos propios | Volver hacia arriba revierte la escena sin saltos. «Ir a la prueba» permite saltar la secuencia. Sin movimiento, mostrar retratos y texto estáticos |
| Prueba | Simular el chat de Taller Rivera con pasos manuales, mensaje de salida, respuesta personalizada, contacto y guardado confirmado. Vídeo de bienvenida opcional | Probar avance, retroceso, repetición y salida al selector. Sin enviar mensajes ni guardar contactos en el dispositivo. No confundir con una descarga real |
| Decisión | Lista de cuatro ofertas con nombre, objetivo, periodo y destino estable. FAQ con texto, CTA y vídeo vertical junto a la respuesta o debajo en móvil | Validar cada enlace, foco visible y lectura sin vídeo. El acordeón cierra el reproductor anterior. Evitar que el vídeo se reproduzca sin interacción |

Preservar fotos de perfiles diversos sin presentarlas como clientes reales. Mantener el texto decorativo repetido fuera del árbol accesible y conservar una explicación legible. Verificar que al desactivar JS aún se puede leer y llegar a las ofertas. Comprobar que el botón de salto y las anclas llegan al bloque deseado incluso si falla GSAP. Al revisar la referencia, observar composición y movimiento en varios puntos del scroll, además del primer pantallazo.

## Prueba de salida

Recorrer a 320, 390, 768 y 1440 px, zoom al 200 %, teclado, foco al abrir y cerrar diálogos, movimiento reducido, conexión lenta y navegación atrás. Revisar recortes, superposición de cabecera, objetivos táctiles, contraste, orden de lectura, errores de consola y correspondencia entre selector y destino. Registrar qué se probó en navegador, qué fue simulación y qué requiere teléfono físico. En planificación entregar pantallas clave y comportamiento alternativo sin implementar.

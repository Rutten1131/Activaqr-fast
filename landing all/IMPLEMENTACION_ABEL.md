# Implementación de la landing `all`

Guía para Abel o para la IA que continúe el proyecto.

## Qué es

Landing comercial de una sola página para **all**, un sistema de gestión por voz. La conversión es una demo por WhatsApp. No usa el nombre de ningún cliente y no muestra capturas reales: los mockups son interfaz construida en HTML/CSS con datos ficticios.

La landing está separada del kit de referencia `adon-landing-kit`. **Ese kit no es necesario para ejecutar este proyecto** y no se incluye en el ZIP de entrega.

## Puesta en marcha

Requisito recomendado: Node.js 20 o superior.

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`.

Validaciones:

```bash
npm run typecheck
npm run build
npm run start
```

El build genera una página estática. Puede desplegarse en Vercel o en cualquier hosting compatible con Next.js.

## Estructura importante

```txt
app/
├─ layout.tsx          # Metadatos, fuentes, tema inicial y SEO
├─ page.tsx            # Composición y datos estructurados FAQ
└─ pdr.css             # Tokens de marca, temas y estilos de toda la landing
components/pdr/
├─ PdrHeader.tsx       # Navegación, logo y selector de tema
├─ PdrHero.tsx         # Tres escenas y scroll de una lámina por gesto
├─ PdrDemos.tsx        # Tabs, selector móvil, deep links y videos
├─ PdrPricing.tsx      # Dos modalidades
├─ PdrFaq.tsx          # Acordeón y cierre
├─ PdrFooter.tsx
├─ Visuals.tsx         # Mockups de celular y dashboard
├─ WhatsAppLink.tsx    # CTA y eventos de analítica
├─ ThemeToggle.tsx
└─ PdrReveal.tsx
lib/motion.ts          # Carga cliente de GSAP + ScrollTrigger
pdr-content.ts         # Contenido editable: slides, demos, precios y FAQ
public/
├─ all-logo.png        # Original de marca
└─ all-logo-192.png    # Versión optimizada usada en la UI
assets/fonts/          # BDO Grotesk local
```

## Dónde editar el contenido

Todo el contenido comercial está en `pdr-content.ts`:

- `heroSlides`: tres situaciones del hero.
- `demos`: ocho flujos. Cotizaciones es la opción inicial.
- `pricing`: mensual y compra del sistema.
- `faqItems`: preguntas visibles y respuestas usadas también en JSON-LD.
- `WHATSAPP_URL`: número y texto precargado.
- `navigation`: anclas del header y footer.

No hay textos de clientes ni nombres de productos de referencia en la interfaz. La marca visible es **all**, en minúscula. No usar “ERP” ni reducir el producto a “gestión por WhatsApp”: el posicionamiento es **Sistema de gestión por Voz**.

## WhatsApp y medición

Todos los CTA usan:

- Número: `+593 96 341 0409`.
- Texto: «Quiero una demo para mi negocio. ¿Cuándo podemos verla?».
- Apertura en pestaña nueva con `noopener noreferrer`.

No cambiar la codificación del enlace sin probarlo en iOS y Android.

`WhatsAppLink` publica eventos en `window.dataLayer`:

- `whatsapp_click` con `location`.
- `hero_slide_view` con `slide`.
- `demo_select` con `demo`.
- `demo_video_play` con `demo`.

No hay un contenedor de analítica instalado. Hay que conectar `dataLayer` a la herramienta que se use. El clic y la conversación efectiva deben medirse por separado.

## Hero: comportamiento de scroll

`PdrHero.tsx` usa GSAP ScrollTrigger:

- En escritorio (`min-width: 900px`) fija el hero y presenta tres escenas.
- Un gesto de rueda avanza o retrocede **una** lámina.
- Los botones `Cotizar`, `Agendar` y `Delegar` permiten saltar manualmente.
- Después de la tercera lámina, el siguiente gesto continúa hacia demostraciones.
- En móvil y con `prefers-reduced-motion`, las escenas se muestran como bloques normales.

El timeline está escrito para exactamente tres escenas. Si se cambia el número de slides, hay que generalizar el timeline, no sólo editar el array.

## Demostraciones y videos

La opción inicial es **Cotizaciones**. Cada opción tiene una URL compartible:

```txt
/?demo=cotizaciones#demos
/?demo=citas#demos
/?demo=permisos#demos
```

El botón “Compartir demo” copia el enlace activo.

Para sustituir un mockup por una grabación real, añadir en `pdr-content.ts`:

```ts
video: "/videos/cotizaciones.mp4",
poster: "/videos/cotizaciones.webp",
```

El componente ya renderiza un `<video controls preload="none">` y mantiene el CTA debajo. Usar grabaciones con datos ficticios, subtítulos y una sola acción principal por clip.

## Temas y contraste

El tema se define con `data-theme` en `<html>` y variables CSS en `app/pdr.css`:

- `:root` y `html[data-theme="light"]`: modo día.
- `html[data-theme="dark"]`: modo noche.
- `ThemeToggle` guarda la preferencia en `localStorage` con la clave `all-theme`.
- El script de `app/layout.tsx` aplica el tema antes de hidratar para evitar parpadeos.

Al crear nuevas landings, reutilizar los tokens `--pdr-*` en lugar de introducir colores sueltos. Los mockups de producto son superficies claras deliberadamente; el texto dentro de ellos tiene colores fijos para mantener contraste en ambos temas.

## SEO y accesibilidad

- H1 y textos comerciales en HTML.
- Metadatos y Open Graph en `app/layout.tsx`.
- FAQ visible con acordeón y JSON-LD en `app/page.tsx`.
- Tabs con teclado, foco visible, `aria-expanded`, `aria-controls` y soporte para movimiento reducido.
- Lighthouse al momento de entregar: **100 en accesibilidad, buenas prácticas y SEO, tanto en modo día como noche**.

Al cambiar textos o colores, repetir la auditoría en ambos temas.

## Pendientes antes de publicar

1. Sustituir los mockups por videos o capturas reales cuando estén disponibles.
2. Confirmar por escrito qué cubren instalación, alojamiento, soporte, actualizaciones y consumos en la compra del sistema. No usar “lifetime” si existen cargos obligatorios posteriores.
3. Validar las respuestas comerciales y técnicas de las FAQ.
4. Configurar el dominio definitivo y revisar la URL canónica.
5. Probar el CTA en móvil y escritorio, incluyendo la conversación que efectivamente llega a WhatsApp.

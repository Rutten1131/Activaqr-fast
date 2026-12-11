---
name: software-landing-template
description: "Estándar oficial de plantilla para landings de software en activaqr.com (basado en 'landing all'). Usar siempre que el usuario pida crear una nueva página de software, producto o proyecto con el diseño de 'all'."
---

# Plantilla Estándar de Landings de Software (`activaqr.com`)

Cuando el usuario pida una nueva página para un software (por ejemplo *"haz una página de [software] estilo all"* o *"usando la plantilla de landing all"*), **NO** duplicar los componentes ni copiar la carpeta `landing all/`. Usar la plantilla reutilizable integrada en `Contacto-QR-main`.

## Regla de URLs
- **Siempre en la raíz del dominio:** `activaqr.com/<slug>` (ej. `activaqr.com/sistema-gestion-voz`).
- **Prohibido usar prefijos** como `/proyectos/<slug>` salvo petición explícita del usuario.

## Arquitectura de la Plantilla
- **Componentes compartidos:** `components/software-landing/`
  - `SoftwareLandingPage.tsx`: orquesta Header, Hero GSAP (3 escenas), Demos por pestañas, Precios, FAQ + JSON-LD, Cierre y Footer.
  - `types.ts`: define `SoftwareLandingConfig`.
  - `pdr.css`: estilos y tokens `--pdr-*` (modo día y noche) aislados bajo `.pdr-landing`.
- **Referencia visual original:** `landing all/` (conservada como respaldo de diseño; excluida de `tsconfig.json`).
- **Primera implementación activa:** `/sistema-gestion-voz` (`data/software-landings/sistema-gestion-voz.ts` + `app/sistema-gestion-voz/`).

## Checklist para Crear una Nueva Landing de Software (3 pasos)

1. **Crear archivo de datos** en `data/software-landings/<slug>.ts` exportando un `SoftwareLandingConfig`:
   - `slug`, `themeStorageKey` (único por software o compartido si se desea), `brand` (`logoSrc: "/all-logo-192.png"` y `showNameInHeader: false` por defecto), `whatsapp`, `navigation`.
   - `hero.slides`: **exactamente 3 escenas** (el timeline de `PdrHero.tsx` está calibrado para 3).
   - `demosSection.items`: pestañas interactivas con soporte para `video`, `poster`, `image` o `renderDemoVisual` personalizado.
   - `pricingSection`, `faqSection`, `closingSection`.
2. **Crear la ruta** en `app/<slug>/`:
   - `layout.tsx`: cargar `DM_Sans` (`--pdr-font-body`) y `BDOGrotesk` (`--pdr-font-display` desde `../../assets/fonts/BDOGrotesk-*.ttf`), definir `metadata` (title, description, canonical `/<slug>`, OpenGraph) y envolver `{children}` en `<div className={`${dmSans.variable} ${bdoGrotesk.variable}`}>`.
   - `page.tsx`: renderizar `<SoftwareLandingPage config={...} />`.
3. **Ocultar el layout global de ActivaQR** en `components/LayoutWrapper.tsx`:
   - Agregar `'/<slug>'` a `HIDDEN_LAYOUT_ROUTES` para que no se dupliquen Navbar, Footer ni el widget flotante de WhatsApp.

## Verificación Obligatoria
Al terminar una nueva landing, ejecutar:
- `npx tsc --noEmit`
- `npm run build` (o validar la ruta en `next dev`)

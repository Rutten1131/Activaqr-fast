import type { ReactNode } from "react";

export interface NavItem {
  label: string;
  href: string;
}

export interface HeroSlideItem {
  id: string;
  control: string;
  title: string;
  description: string;
  /** Video vertical (9:16) opcional para el slide. */
  video?: string;
  poster?: string;
  /** Imagen o captura opcional si no se usa un mockup personalizado. */
  image?: string;
  imageAlt?: string;
}

export type DemoIconName =
  | "sparkles"
  | "book"
  | "tag"
  | "star"
  | "plus"
  | "play"
  | "chat"
  | "search"
  | "link"
  | "cutlery";

export interface DemoItem {
  id: string;
  label: string;
  /** Icono para la cuadrícula de tarjetas en móvil. */
  icon?: DemoIconName;
  description: string;
  /** Descripción breve de la demostración (se muestra bajo el titular). */
  summary?: string;
  moment?: string;
  /** URL de grabación real cuando esté disponible. */
  video?: string;
  poster?: string;
  /** Pista de subtítulos WebVTT para entender el video sin sonido. */
  captions?: string;
  /** Imagen estática opcional si no hay video ni mockup personalizado. */
  image?: string;
  imageAlt?: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  featured: boolean;
  badge?: string;
  /** Lista de prestaciones incluidas (variante visual de tarjetas). */
  features?: readonly string[];
  /** Texto propio del botón de contratación. */
  ctaLabel?: string;
  /** Permite ocultar el botón en tarjetas informativas. */
  showCta?: boolean;
  icon?: "phone" | "calendar";
  infoBox?: {
    label: string;
    value: string;
    note?: string;
  };
  emphasis?: "primary" | "info";
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface PromoPopupConfig {
  id: string;
  brandLine?: string;
  eyebrow: string;
  headline: string;
  description: string;
  priceBefore: string;
  priceAfter: string;
  priceNote?: string;
  footnote?: string;
  ctaLabel: string;
  ctaUrl: string;
  video: string;
  poster?: string;
  captions?: string;
  city: string;
  sessionKey: string;
}

export interface SoftwareLandingConfig {
  slug: string;
  themeStorageKey: string;
  seo?: {
    title: string;
    description: string;
    keywords?: string[];
  };
  brand: {
    name: string;
    tagline: string;
    logoSrc: string;
    logoAlt?: string;
    showNameInHeader?: boolean;
    footerSummary: string;
    copyrightName: string;
  };
  whatsapp: {
    url: string;
    label: string;
    phoneDisplay: string;
    headerCtaLabel: string;
  };
  navigation: readonly NavItem[];
  hero: {
    variant?: "default" | "compact";
    eyebrow: string;
    title: string;
    description?: string;
    primaryCtaLabel?: string;
    secondaryCta?: NavItem;
    /** Video principal grande del hero (horizontal 16:9). */
    video?: string;
    videoPoster?: string;
    videoAlt?: string;
    scrollHint: string;
    slides: readonly HeroSlideItem[];
  };
  demosSection: {
    eyebrow: string;
    heading: string;
    intro?: string;
    defaultId: string;
    /** Enlace discreto bajo el reproductor a un menú real publicado. */
    catalogLink?: NavItem;
    items: readonly DemoItem[];
  };
  pricingSection?: {
    eyebrow?: string;
    heading: string;
    subtitle?: string;
    note?: string;
    layout?: "default" | "menu-digital";
    /** Integra la sección de preguntas frecuentes dentro de esta sección. */
    includeFaq?: boolean;
    items: readonly PricingPlan[];
  };
  valueSection?: {
    eyebrow: string;
    heading: string;
    paragraphs: readonly string[];
    highlight?: string;
  };
  pilotSection?: {
    eyebrow: string;
    heading: string;
    description?: string;
    checklistTitle?: string;
    checklist: readonly string[];
    note?: string;
    ctaLabel?: string;
  };
  faqSection: {
    eyebrow: string;
    heading: string;
    items: readonly FaqItem[];
    /** Índice abierto inicialmente. -1 deja todos cerrados. */
    defaultOpenIndex?: number;
    /** Cantidad visible antes de mostrar "Ver más preguntas". */
    visibleCount?: number;
    moreLabel?: string;
    lessLabel?: string;
  };
  closingSection?: {
    eyebrow: string;
    heading: string;
    description: string;
    secondaryDescription?: string;
  };
  promoPopup?: PromoPopupConfig;
  /** Permite inyectar mockups específicos del software (como los de `all`). */
  renderHeroVisual?: (slide: HeroSlideItem, brandName: string) => ReactNode;
  renderDemoVisual?: (demo: DemoItem, brandName: string) => ReactNode;
}

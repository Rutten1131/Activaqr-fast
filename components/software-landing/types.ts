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

export interface DemoItem {
  id: string;
  label: string;
  description: string;
  moment?: string;
  /** URL de grabación real cuando esté disponible. */
  video?: string;
  poster?: string;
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
}

export interface FaqItem {
  question: string;
  answer: string;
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
    scrollHint: string;
    slides: readonly HeroSlideItem[];
  };
  demosSection: {
    eyebrow: string;
    heading: string;
    intro?: string;
    defaultId: string;
    items: readonly DemoItem[];
  };
  pricingSection?: {
    eyebrow: string;
    heading: string;
    note: string;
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
  };
  closingSection: {
    eyebrow: string;
    heading: string;
    description: string;
    secondaryDescription?: string;
  };
  /** Permite inyectar mockups específicos del software (como los de `all`). */
  renderHeroVisual?: (slide: HeroSlideItem, brandName: string) => ReactNode;
  renderDemoVisual?: (demo: DemoItem, brandName: string) => ReactNode;
}

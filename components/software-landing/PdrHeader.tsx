"use client";

import { useEffect, useState } from "react";
import type { SoftwareLandingConfig } from "./types";
import WhatsAppLink from "./WhatsAppLink";
import ThemeToggle from "./ThemeToggle";

export default function PdrHeader({
  config,
}: {
  config: SoftwareLandingConfig;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <header className={`pdr-header${scrolled ? " is-scrolled" : ""}`}>
      <div className="pdr-header__inner pdr-container">
        <a
          className="pdr-brand"
          href="#inicio"
          aria-label={`${config.brand.name}: ir al inicio`}
        >
          <img
            className="pdr-brand__logo"
            src={config.brand.logoSrc}
            alt={config.brand.logoAlt ?? config.brand.name}
            width={38}
            height={38}
          />
          {config.brand.showNameInHeader && <span>{config.brand.name}</span>}
        </a>

        <nav className="pdr-header__nav" aria-label="Navegación principal">
          {config.navigation.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="pdr-header__actions">
          <ThemeToggle storageKey={config.themeStorageKey} />
          <div className="pdr-header__cta">
            <WhatsAppLink
              url={config.whatsapp.url}
              defaultLabel={config.whatsapp.label}
              location="header"
              softwareSlug={config.slug}
              variant="secondary"
            >
              {config.whatsapp.headerCtaLabel}
            </WhatsAppLink>
          </div>
          <button
            type="button"
            className="pdr-menu-button"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      <div className={`pdr-mobile-nav${open ? " is-open" : ""}`}>
        <nav aria-label="Navegación móvil">
          {config.navigation.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ))}
        </nav>
        <WhatsAppLink
          url={config.whatsapp.url}
          defaultLabel={config.whatsapp.label}
          location="menu-movil"
          softwareSlug={config.slug}
          onClick={() => setOpen(false)}
        >
          {config.whatsapp.label}
        </WhatsAppLink>
      </div>
    </header>
  );
}

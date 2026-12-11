"use client";

import { useEffect, useState } from "react";
import { navigation, WHATSAPP_LABEL } from "../../pdr-content";
import WhatsAppLink from "./WhatsAppLink";
import ThemeToggle from "./ThemeToggle";

export default function PdrHeader() {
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
        <a className="pdr-brand" href="#inicio" aria-label="all: ir al inicio">
          <img className="pdr-brand__logo" src="/all-logo-192.png" alt="" width={38} height={38} />
          <span>all</span>
        </a>

        <nav className="pdr-header__nav" aria-label="Navegación principal">
          {navigation.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="pdr-header__actions">
          <ThemeToggle />
          <div className="pdr-header__cta">
            <WhatsAppLink location="header" variant="secondary">
              Pedir demo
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
          {navigation.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ))}
        </nav>
        <WhatsAppLink location="menu-movil" onClick={() => setOpen(false)}>
          {WHATSAPP_LABEL}
        </WhatsAppLink>
      </div>
    </header>
  );
}
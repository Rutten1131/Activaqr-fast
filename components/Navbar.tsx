"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, ScanQrCode, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Inicio", href: "/" },
  { label: "Contacto Digital", href: "/contacto-digital" },
  { label: "Contacto Business", href: "/contacto-business" },
  { label: "Business + Catálogo", href: "/contacto-business-catalogo" },
  { label: "Sitio Web Completo", href: "/sitio-web-completo" },
  { label: "Blog y Guías", href: "/blog" },
  { label: "Activar mi cuenta", href: "/registro" },
  { label: "Ser vendedor", href: "/ventas" },
];

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/" || pathname === "/nueva-home";
  const [visible, setVisible] = useState(!isHome);
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const isPrivateRoute =
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/card/") ||
    pathname?.startsWith("/catalog/") ||
    pathname?.startsWith("/menu/");

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isPrivateRoute) return;
    const onOpenMenu = () => setOpen(true);
    window.addEventListener("activaqr:open-menu", onOpenMenu);
    return () => window.removeEventListener("activaqr:open-menu", onOpenMenu);
  }, [isPrivateRoute]);

  useEffect(() => {
    if (isPrivateRoute) return;

    const handleScroll = () => {
      const y = window.scrollY;
      const doc = document.documentElement;
      const atTop = y <= 40;
      const atBottom = window.innerHeight + y >= doc.scrollHeight - 80;

      if (isHome && atTop) {
        setVisible(false);
      } else if ((!isHome && atTop) || atBottom) {
        setVisible(true);
      } else if (y < lastY.current - 4) {
        setVisible(true);
      } else if (y > lastY.current + 6) {
        setVisible(false);
        setOpen(false);
      }

      lastY.current = y;
    };

    lastY.current = window.scrollY;
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHome, isPrivateRoute]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, [open]);

  if (isPrivateRoute) return null;

  const isShown = visible || open;

  return (
    <header
      ref={menuRef}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ease-out ${
        isShown
          ? "translate-y-0 opacity-100"
          : "-translate-y-full opacity-0 pointer-events-none"
      }`}
    >
      <div className="bg-[#fcf9f5]/95 backdrop-blur-md border-b border-[#001549]/15 text-[#001549] shadow-[0_8px_30px_rgba(0,21,73,0.08)]">
        <div className="mx-auto w-[min(95%,1420px)] h-[70px] flex items-center justify-between gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-bold tracking-[-0.055em] text-xl text-[#001549] hover:text-[#cc4219] transition-colors shrink-0"
            aria-label="ActivaQR, ir al inicio"
          >
            <ScanQrCode className="w-5 h-5 text-[#f66739]" strokeWidth={2.2} />
            <span>ActivaQR</span>
          </Link>

          <div className="flex items-center gap-4 text-sm font-semibold tracking-[-0.02em]">
            <button
              ref={buttonRef}
              type="button"
              aria-expanded={open}
              aria-controls="activaqr-global-menu"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              onClick={() => setOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-none border border-[#001549]/20 bg-[#001549] hover:bg-[#cc4219] hover:border-[#cc4219] text-[#fffef8] px-4 py-2 transition-colors"
            >
              <span>{open ? "Cerrar" : "Menú"}</span>
              {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      <nav
        id="activaqr-global-menu"
        aria-label="Navegación principal"
        hidden={!open}
        className={`bg-[#fcf9f5]/98 backdrop-blur-xl border-b border-[#001549]/15 rounded-none text-[#001549] shadow-[0_24px_60px_rgba(0,21,73,0.16)] ${
          open ? "block" : "hidden"
        }`}
      >
        <div className="mx-auto w-[min(95%,1420px)] py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center justify-between py-3 border-b border-[#001549]/12 text-xl sm:text-2xl font-semibold tracking-[-0.04em] transition-colors ${
                  active
                    ? "text-[#cc4219]"
                    : "text-[#001549] hover:text-[#cc4219]"
                }`}
              >
                <span>{item.label}</span>
                <ArrowUpRight className="w-5 h-5 opacity-70 text-[#f66739]" />
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}

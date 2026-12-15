"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PromoPopupConfig } from "./types";
import { pushDataLayer } from "./tracking";

const GEO_CANDIDATES = [
  {
    url: "https://ipwho.is/",
    parse: (data: Record<string, unknown>) => ({
      ok: data.success !== false,
      city: String(data.city ?? ""),
      region: String(data.region ?? ""),
    }),
  },
  {
    url: "https://get.geojs.io/v1/ip/geo.json",
    parse: (data: Record<string, unknown>) => ({
      ok: true,
      city: String(data.city ?? ""),
      region: String(data.region ?? ""),
    }),
  },
];

export default function PromoPopup({
  promo,
  softwareSlug,
}: {
  promo: PromoPopupConfig;
  softwareSlug: string;
}) {
  const [eligible, setEligible] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [open, setOpen] = useState(false);
  const mountedAtRef = useRef(Date.now());
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const hasTrackedViewRef = useRef(false);
  const openedAutomaticallyRef = useRef(false);

  const dismiss = useCallback(() => {
    setOpen(false);
    setDismissed(true);
    try {
      window.sessionStorage.setItem(promo.sessionKey, "1");
    } catch {
      // sessionStorage puede no estar disponible en contextos restringidos.
    }
  }, [promo.sessionKey]);

  // Elegibilidad: solo Loja (o parámetro manual ?promo=loja para pruebas).
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(promo.sessionKey) === "1") {
        setDismissed(true);
        return;
      }
    } catch {
      // Ignorar errores de almacenamiento.
    }

    const params = new URLSearchParams(window.location.search);
    const promoParam = (params.get("promo") ?? "").toLowerCase();
    if (
      promoParam === "1" ||
      promoParam === "loja" ||
      promoParam === promo.id.toLowerCase()
    ) {
      setEligible(true);
      return;
    }

    const cacheKey = `${promo.sessionKey}:geo`;
    try {
      const cached = window.sessionStorage.getItem(cacheKey);
      if (cached === "1") {
        setEligible(true);
        return;
      }
      if (cached === "0") return;
    } catch {
      // Sin caché disponible: se consulta la ubicación aproximada.
    }

    let cancelled = false;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    const target = promo.city.toLowerCase();

    const detect = async () => {
      for (const candidate of GEO_CANDIDATES) {
        try {
          const response = await fetch(candidate.url, {
            signal: controller.signal,
            cache: "no-store",
          });
          if (!response.ok) continue;
          const data = (await response.json()) as Record<string, unknown>;
          const parsed = candidate.parse(data);
          if (!parsed.ok) continue;
          const haystack = `${parsed.city} ${parsed.region}`.toLowerCase();
          const isLoja = haystack.includes(target);
          if (cancelled) return;
          try {
            window.sessionStorage.setItem(cacheKey, isLoja ? "1" : "0");
          } catch {
            // Ignorar errores de almacenamiento.
          }
          setEligible(isLoja);
          return;
        } catch {
          // Probar el siguiente proveedor.
        }
      }
    };

    detect().finally(() => window.clearTimeout(timeout));

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [promo.city, promo.id, promo.sessionKey]);

  // Disparador automático tras interacción, nunca al ingresar ni sobre precios.
  useEffect(() => {
    if (!eligible || dismissed) return;

    let suppressed = false;
    let disposed = false;

    const onWhatsAppClick = () => {
      suppressed = true;
      setOpen(false);
    };

    const pricingVisible = () => {
      const pricing = document.getElementById("precios");
      if (!pricing) return false;
      const rect = pricing.getBoundingClientRect();
      return rect.top < window.innerHeight * 0.9 && rect.bottom > 0;
    };

    const maybeOpen = () => {
      if (suppressed || disposed || openedAutomaticallyRef.current) return;
      if (Date.now() - mountedAtRef.current < 4500) return;
      if (pricingVisible()) return;

      const demos = document.getElementById("demos");
      if (!demos) return;
      const rect = demos.getBoundingClientRect();
      const demosInView =
        rect.top < window.innerHeight * 0.75 &&
        rect.bottom > window.innerHeight * 0.15;
      if (demosInView) {
        openedAutomaticallyRef.current = true;
        setOpen(true);
      }
    };

    const onDemoSelected = () => {
      window.setTimeout(maybeOpen, 1200);
    };

    window.addEventListener("pdr:whatsapp-click", onWhatsAppClick);
    window.addEventListener("pdr:demo-selected", onDemoSelected);
    window.addEventListener("scroll", maybeOpen, { passive: true });
    const interval = window.setInterval(maybeOpen, 1500);

    return () => {
      disposed = true;
      window.removeEventListener("pdr:whatsapp-click", onWhatsAppClick);
      window.removeEventListener("pdr:demo-selected", onDemoSelected);
      window.removeEventListener("scroll", maybeOpen);
      window.clearInterval(interval);
    };
  }, [eligible, dismissed]);

  useEffect(() => {
    if (!open) return;
    if (!hasTrackedViewRef.current) {
      hasTrackedViewRef.current = true;
    }
    pushDataLayer("promotion_viewed", {
      software: softwareSlug,
      promotion: promo.id,
    });
  }, [open, promo.id, softwareSlug]);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [open, dismiss]);

  if (!eligible || dismissed) return null;

  const titleId = `promo-title-${promo.id}`;

  return (
    <>
      <button
        type="button"
        ref={triggerRef}
        className="pdr-promo-trigger"
        aria-label={`Ver beneficio para restaurantes en ${promo.city}`}
        title={`Beneficio para restaurantes en ${promo.city}`}
        onClick={() => {
          openedAutomaticallyRef.current = true;
          setOpen(true);
        }}
      >
        <span className="pdr-promo-trigger__dot" aria-hidden="true" />
        Beneficio {promo.city}
      </button>

      {open && (
        <div
          className="pdr-promo"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) dismiss();
          }}
        >
          <div
            className="pdr-promo__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
          >
            <div className="pdr-promo__topbar">
              <span className="pdr-promo__brand">
                {promo.brandLine ?? "ActivaQR × QueComerEnLoja"}
              </span>
              <button
                type="button"
                ref={closeButtonRef}
                className="pdr-promo__close"
                aria-label="Cerrar promoción"
                onClick={dismiss}
              >
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="m6 6 12 12M18 6 6 18"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <div className="pdr-promo__content">
              <p className="pdr-promo__eyebrow">{promo.eyebrow}</p>
              <h2 id={titleId}>{promo.headline}</h2>

              <div className="pdr-promo__video">
                <video
                  controls
                  playsInline
                  preload="metadata"
                  poster={promo.poster}
                >
                  <source src={promo.video} type="video/mp4" />
                  {promo.captions && (
                    <track
                      kind="captions"
                      src={promo.captions}
                      srcLang="es"
                      label="Español"
                      default
                    />
                  )}
                </video>
              </div>

              <p className="pdr-promo__price">
                <span className="pdr-promo__price-before">
                  {promo.priceBefore}
                </span>
                <strong>{promo.priceAfter}</strong>
                {promo.priceNote && (
                  <span className="pdr-promo__price-note">
                    {promo.priceNote}
                  </span>
                )}
              </p>
              <p className="pdr-promo__description">{promo.description}</p>
              <a
                className="pdr-button pdr-button--primary pdr-promo__cta"
                href={promo.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  pushDataLayer("promotion_clicked", {
                    software: softwareSlug,
                    promotion: promo.id,
                    url: promo.ctaUrl,
                  });
                  dismiss();
                }}
              >
                {promo.ctaLabel}
                <span aria-hidden="true">→</span>
              </a>
              {promo.footnote && (
                <p className="pdr-promo__footnote">{promo.footnote}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

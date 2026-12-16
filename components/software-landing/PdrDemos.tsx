"use client";

import { useEffect, useRef, useState } from "react";
import type { DemoIconName, SoftwareLandingConfig } from "./types";
import { DemoVisual, FramedImageVisual } from "./Visuals";
import WhatsAppLink from "./WhatsAppLink";
import PdrReveal from "./PdrReveal";
import { pushDataLayer, setLastDemo } from "./tracking";

const FALLBACK_DEMO_ICONS: DemoIconName[] = [
  "sparkles",
  "book",
  "tag",
  "star",
  "plus",
  "play",
  "chat",
  "search",
  "cutlery",
];

function DemoIcon({ name }: { name?: DemoIconName }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (name) {
    case "book":
      return (
        <svg {...common}>
          <path d="M12 6.8C10.2 5.4 7.8 4.8 4.5 5v12.4c3.3-.2 5.7.4 7.5 1.8 1.8-1.4 4.2-2 7.5-1.8V5c-3.3-.2-5.7.4-7.5 1.8Z" />
          <path d="M12 6.8v12.4" />
        </svg>
      );
    case "tag":
      return (
        <svg {...common}>
          <path d="M4.5 11.2V5.5c0-.6.4-1 1-1h5.7c.3 0 .5.1.7.3l7 7c.4.4.4 1 0 1.4l-5.7 5.7c-.4.4-1 .4-1.4 0l-7-7a1 1 0 0 1-.3-.7Z" />
          <circle cx="8.2" cy="8.2" r="1.2" />
        </svg>
      );
    case "star":
      return (
        <svg {...common}>
          <path d="m12 3.8 2.5 5.1 5.6.8-4 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4-4 5.6-.8L12 3.8Z" />
        </svg>
      );
    case "plus":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      );
    case "play":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="m10.2 8.7 5 3.3-5 3.3V8.7Z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "chat":
      return (
        <svg {...common}>
          <path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.4-4A8 8 0 1 1 20 11.5Z" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="10.8" cy="10.8" r="6.3" />
          <path d="m15.5 15.5 4 4" />
        </svg>
      );
    case "link":
      return (
        <svg {...common}>
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
      );
    case "cutlery":
      return (
        <svg {...common}>
          <path d="M7 4v6a2.5 2.5 0 0 0 5 0V4M9.5 4v16" />
          <path d="M16.3 20V4c1.7.7 2.7 2 2.7 4.2 0 1.8-.9 3.1-2.7 3.8" />
        </svg>
      );
    case "sparkles":
    default:
      return (
        <svg {...common}>
          <path d="M11 3.8 12.7 8l4.2 1.7-4.2 1.7L11 15.6l-1.7-4.2L5.1 9.7 9.3 8 11 3.8Z" />
          <path d="m18 15 .8 1.8 1.8.8-1.8.8L18 20.2l-.8-1.8-1.8-.8 1.8-.8L18 15Z" />
        </svg>
      );
  }
}

export default function PdrDemos({
  config,
}: {
  config: SoftwareLandingConfig;
}) {
  const { items: demos, defaultId, eyebrow, heading, intro, catalogLink } =
    config.demosSection;
  const [activeId, setActiveId] = useState<string>(defaultId);
  const [videoMuted, setVideoMuted] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mobilePlayerOpen, setMobilePlayerOpen] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeVideoRef = useRef<HTMLVideoElement | null>(null);
  const activeIndex = demos.findIndex((demo) => demo.id === activeId);
  const resolvedIndex = activeIndex >= 0 ? activeIndex : 0;
  const activeDemo = demos[resolvedIndex] ?? demos[0];

  const pauseActiveVideo = () => {
    const video = activeVideoRef.current;
    if (!video) return;
    video.pause();
    try {
      video.currentTime = 0;
    } catch {
      /* video aún sin metadatos */
    }
  };

  useEffect(() => {
    if (!activeDemo) return;
    setLastDemo(config.slug, activeDemo.id);
  }, [activeDemo, config.slug]);

  useEffect(() => {
    const video = activeVideoRef.current;
    return () => {
      if (!video) return;
      video.pause();
      try {
        video.currentTime = 0;
      } catch {
        /* video aún sin metadatos */
      }
    };
  }, []);

  useEffect(() => {
    const video = activeVideoRef.current;
    if (video) video.muted = videoMuted;
  }, [videoMuted, activeId]);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("demo");
    if (fromUrl && demos.some((demo) => demo.id === fromUrl)) {
      setActiveId(fromUrl);
      setLastDemo(config.slug, fromUrl);
    }
  }, [demos, config.slug]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 899px)");
    const syncMobile = () => {
      setIsMobile(media.matches);
      setMounted(true);
      if (!media.matches) setMobilePlayerOpen(false);
    };
    syncMobile();
    media.addEventListener("change", syncMobile);
    return () => media.removeEventListener("change", syncMobile);
  }, []);

  const selectDemo = (id: string, updateUrl = true) => {
    if (id !== activeId) {
      pauseActiveVideo();
      setVideoMuted(true);
    }
    setActiveId(id);
    setLastDemo(config.slug, id);

    const selected = demos.find((demo) => demo.id === id);
    const payload = {
      software: config.slug,
      demo: id,
      label: selected?.label ?? id,
    };
    pushDataLayer("demo_selected", payload);
    // Se conserva el evento histórico para no romper reportes existentes.
    pushDataLayer("demo_select", payload);
    window.dispatchEvent(
      new CustomEvent("pdr:demo-selected", { detail: { demo: id } }),
    );

    if (!updateUrl) return;

    const url = new URL(window.location.href);
    url.searchParams.set("demo", id);
    url.hash = "demos";
    window.history.replaceState(null, "", url);
  };

  const openMobileDemo = (id: string) => {
    pauseActiveVideo();
    selectDemo(id);
    setMobilePlayerOpen(true);
    window.setTimeout(() => {
      document
        .getElementById(`demo-panel-${id}`)
        ?.scrollIntoView({ block: "start", behavior: "smooth" });
    }, 80);
  };

  const closeMobilePlayer = () => {
    pauseActiveVideo();
    setMobilePlayerOpen(false);
    window.setTimeout(() => {
      const grid = document.querySelector<HTMLElement>(".pdr-demo-card-grid");
      if (!grid) return;
      const hint =
        document.querySelector<HTMLElement>(".pdr-demo-card-hint");
      const header = document.querySelector<HTMLElement>(
        ".pdr-header__inner",
      );
      const headerBottom = header
        ? header.getBoundingClientRect().bottom
        : 0;
      const gapBeforeGrid = hint ? hint.offsetHeight + 18 : 0;
      const blockHeight = grid.offsetHeight + gapBeforeGrid;
      const availableHeight = window.innerHeight - headerBottom;
      const centeredTop =
        headerBottom + Math.max(0, (availableHeight - blockHeight) / 2);
      const gridTop =
        window.scrollY + grid.getBoundingClientRect().top - gapBeforeGrid;
      window.scrollTo({
        top: Math.max(0, gridTop - centeredTop),
        behavior: "smooth",
      });
    }, 50);
  };

  const onTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let next: number | null = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      next = (index + 1) % demos.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      next = (index - 1 + demos.length) % demos.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = demos.length - 1;
    }
    if (next === null) return;

    event.preventDefault();
    selectDemo(demos[next].id);
    tabRefs.current[next]?.focus();
  };

  const renderVisual = (demo: (typeof demos)[number]) => {
    if (!demo.video) {
      if (config.renderDemoVisual) {
        return config.renderDemoVisual(demo, config.brand.name);
      }
      if (demo.image) {
        return (
          <FramedImageVisual
            src={demo.image}
            alt={demo.imageAlt ?? demo.label}
            title={demo.label}
            brandName={config.brand.name}
            caption={config.brand.tagline}
          />
        );
      }
      return <DemoVisual id={demo.id} brandName={config.brand.name} />;
    }

    return (
      <>
        <video
          key={demo.id}
          ref={activeVideoRef}
          controls
          autoPlay
          muted={videoMuted}
          preload="metadata"
          playsInline
          poster={demo.poster}
          onVolumeChange={(event) => {
            setVideoMuted(event.currentTarget.muted);
          }}
          onPlay={() => {
            const payload = { software: config.slug, demo: demo.id };
            pushDataLayer("video_started", payload);
            // Se conserva el evento histórico para no romper reportes existentes.
            pushDataLayer("demo_video_play", payload);
          }}
          onEnded={() => {
            pushDataLayer("video_completed", {
              software: config.slug,
              demo: demo.id,
            });
          }}
        >
          <source src={demo.video} type="video/mp4" />
          {demo.captions && (
            <track
              kind="captions"
              src={demo.captions}
              srcLang="es"
              label="Español"
              default
            />
          )}
        </video>
        <button
          type="button"
          className="pdr-video-sound pdr-video-sound--top"
          onClick={() => setVideoMuted((value) => !value)}
          aria-label={videoMuted ? "Activar sonido" : "Silenciar"}
          title={videoMuted ? "Activar sonido" : "Silenciar"}
        >
          {videoMuted ? (
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 9v6h4l5 4V5L8 9H4Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="m17 9 4 6m0-6-4 6"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M4 9v6h4l5 4V5L8 9H4Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M16 8.5a5 5 0 0 1 0 7M18.8 6a8.5 8.5 0 0 1 0 12"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </>
    );
  };

  return (
    <section className="pdr-demos" id="demos">
      <div className="pdr-container">
        <PdrReveal>
          <div className="pdr-section-heading pdr-section-heading--light">
            <p className="pdr-eyebrow">{eyebrow}</p>
            <h2>{heading}</h2>
            {intro && <p className="pdr-demos__intro">{intro}</p>}
          </div>
        </PdrReveal>

        <div
          className={`pdr-demos__layout${
            isMobile && mobilePlayerOpen ? " is-mobile-player-open" : ""
          }`}
        >
          <div
            className="pdr-demo-tabs"
            role="tablist"
            aria-label="Demostraciones del producto"
          >
            {demos.map((demo, index) => (
              <button
                type="button"
                role="tab"
                id={`demo-tab-${demo.id}`}
                aria-selected={activeId === demo.id}
                aria-controls={`demo-panel-${demo.id}`}
                tabIndex={activeId === demo.id ? 0 : -1}
                className={activeId === demo.id ? "is-active" : ""}
                key={demo.id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                onClick={() => selectDemo(demo.id)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                {demo.label}
              </button>
            ))}
          </div>

          <div className="pdr-demo-mobile-select">
            <label htmlFor="demo-select">Elige una demostración</label>
            <select
              id="demo-select"
              value={activeId}
              onChange={(event) => selectDemo(event.target.value)}
            >
              {demos.map((demo) => (
                <option value={demo.id} key={demo.id}>
                  {demo.label}
                </option>
              ))}
            </select>
          </div>

          <p className="pdr-demo-card-hint">
            <span className="pdr-demo-card-hint__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 4v14m0 0-5-5m5 5 5-5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span>Da clic en una tarjeta para ver su video</span>
          </p>

          <div
            className="pdr-demo-card-grid"
            aria-label="Opciones de demostración"
          >
            {demos.map((demo, index) => (
              <button
                type="button"
                key={demo.id}
                className={`pdr-demo-card${
                  activeId === demo.id ? " is-active" : ""
                }`}
                aria-current={activeId === demo.id ? "true" : undefined}
                onClick={() => openMobileDemo(demo.id)}
              >
                <span className="pdr-demo-card__icon">
                  <DemoIcon
                    name={
                      demo.icon ??
                      FALLBACK_DEMO_ICONS[index % FALLBACK_DEMO_ICONS.length]
                    }
                  />
                </span>
                <span className="pdr-demo-card__label">{demo.label}</span>
              </button>
            ))}
          </div>

          <div className="pdr-demo-panels">
            {demos.map((demo, index) => {
              const isActive = activeId === demo.id;
              return (
                <div
                  className="pdr-demo-panel"
                  role="tabpanel"
                  id={`demo-panel-${demo.id}`}
                  aria-labelledby={`demo-tab-${demo.id}`}
                  hidden={!isActive}
                  key={demo.id}
                >
                  {isActive && isMobile && mobilePlayerOpen && (
                    <button
                      type="button"
                      className="pdr-demo-back"
                      onClick={closeMobilePlayer}
                    >
                      <span aria-hidden="true">←</span>
                      Volver a las demostraciones
                    </button>
                  )}
                  <div className="pdr-demo-panel__copy">
                    <div>
                      <span className="pdr-demo-panel__label">
                        {String(index + 1).padStart(2, "0")} · {demo.label}
                      </span>
                      <h3>{demo.description}</h3>
                      {demo.summary && (
                        <p className="pdr-demo-panel__summary">{demo.summary}</p>
                      )}
                    </div>
                  </div>

                  {isActive && mounted && (!isMobile || mobilePlayerOpen) && (
                    <>
                      <div
                        className={`pdr-demo-panel__visual${
                          demo.video ? " pdr-demo-panel__visual--video" : ""
                        }`}
                      >
                        {renderVisual(demo)}
                      </div>

                      {catalogLink && (
                        <a
                          className="pdr-demo-panel__catalog"
                          href={catalogLink.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            pushDataLayer("catalog_opened", {
                              software: config.slug,
                              demo: demo.id,
                              catalog: catalogLink.href,
                            })
                          }
                        >
                          {catalogLink.label}
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}

                      {demo.moment && (
                        <p className="pdr-demo-panel__moment">{demo.moment}</p>
                      )}
                      <WhatsAppLink
                        url={config.whatsapp.url}
                        defaultLabel={config.whatsapp.label}
                        location={`demo-${demo.id}`}
                        softwareSlug={config.slug}
                      />
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

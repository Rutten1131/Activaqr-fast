"use client";

import { useEffect, useRef, useState } from "react";
import type { SoftwareLandingConfig } from "./types";
import { DemoVisual, FramedImageVisual } from "./Visuals";
import WhatsAppLink from "./WhatsAppLink";
import PdrReveal from "./PdrReveal";

export default function PdrDemos({
  config,
}: {
  config: SoftwareLandingConfig;
}) {
  const { items: demos, defaultId, eyebrow, heading } = config.demosSection;
  const [activeId, setActiveId] = useState<string>(defaultId);
  const [copied, setCopied] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = demos.findIndex((demo) => demo.id === activeId);
  const activeDemo = demos[activeIndex] ?? demos[0];

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("demo");
    if (fromUrl && demos.some((demo) => demo.id === fromUrl)) {
      setActiveId(fromUrl);
    }
  }, [demos]);

  const selectDemo = (id: string, updateUrl = true) => {
    setActiveId(id);
    setCopied(false);
    if (!updateUrl) return;

    const url = new URL(window.location.href);
    url.searchParams.set("demo", id);
    url.hash = "demos";
    window.history.replaceState(null, "", url);
    const win = window as Window & {
      dataLayer?: Array<Record<string, unknown>>;
    };
    win.dataLayer = win.dataLayer || [];
    win.dataLayer.push({
      event: "demo_select",
      software: config.slug,
      demo: id,
    });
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

  const copyDemoLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set("demo", activeId);
    url.hash = "demos";
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="pdr-demos" id="demos">
      <div className="pdr-container">
        <PdrReveal>
          <div className="pdr-section-heading pdr-section-heading--light">
            <p className="pdr-eyebrow">{eyebrow}</p>
            <h2>{heading}</h2>
          </div>
        </PdrReveal>

        <div className="pdr-demos__layout">
          <div
            className="pdr-demo-tabs"
            role="tablist"
            aria-label="Flujos del sistema"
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
                <span>0{index + 1}</span>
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

          <div
            className="pdr-demo-panel"
            role="tabpanel"
            id={`demo-panel-${activeDemo.id}`}
            aria-labelledby={`demo-tab-${activeId}`}
          >
            <div className="pdr-demo-panel__copy">
              <div>
                <span className="pdr-demo-panel__label">
                  {activeDemo.label}
                </span>
                <h3>{activeDemo.description}</h3>
              </div>
              <button
                type="button"
                className="pdr-share-button"
                onClick={copyDemoLink}
              >
                {copied ? "Enlace copiado" : "Compartir demo"}
              </button>
            </div>

            <div className="pdr-demo-panel__visual">
              {activeDemo.video ? (
                <video
                  key={activeDemo.id}
                  controls
                  preload="none"
                  playsInline
                  poster={activeDemo.poster}
                  onPlay={() => {
                    const win = window as Window & {
                      dataLayer?: Array<Record<string, unknown>>;
                    };
                    win.dataLayer = win.dataLayer || [];
                    win.dataLayer.push({
                      event: "demo_video_play",
                      software: config.slug,
                      demo: activeDemo.id,
                    });
                  }}
                >
                  <source src={activeDemo.video} type="video/mp4" />
                </video>
              ) : config.renderDemoVisual ? (
                config.renderDemoVisual(activeDemo, config.brand.name)
              ) : activeDemo.image ? (
                <FramedImageVisual
                  src={activeDemo.image}
                  alt={activeDemo.imageAlt ?? activeDemo.label}
                  title={activeDemo.label}
                  brandName={config.brand.name}
                  caption={config.brand.tagline}
                />
              ) : (
                <DemoVisual id={activeDemo.id} brandName={config.brand.name} />
              )}
              <span className="pdr-demo-panel__visual-label">
                {activeDemo.video ? "Video del sistema" : "Vista previa del flujo"}
              </span>
            </div>

            <p className="pdr-demo-panel__moment">
              <strong>En la demostración:</strong> {activeDemo.moment}
            </p>
            <WhatsAppLink
              url={config.whatsapp.url}
              defaultLabel={config.whatsapp.label}
              location={`demo-${activeDemo.id}`}
              softwareSlug={config.slug}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

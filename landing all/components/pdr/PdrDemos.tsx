"use client";

import { useEffect, useRef, useState } from "react";
import { demos, type DemoId } from "../../pdr-content";
import { DemoVisual } from "./Visuals";
import WhatsAppLink from "./WhatsAppLink";
import PdrReveal from "./PdrReveal";
function isDemoId(value: string | null): value is DemoId {
  return demos.some((demo) => demo.id === value);
}

export default function PdrDemos() {
  const [activeId, setActiveId] = useState<DemoId>("cotizaciones");
  const [copied, setCopied] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = demos.findIndex((demo) => demo.id === activeId);
  const activeDemo = demos[activeIndex] ?? demos[1];

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("demo");
    if (isDemoId(fromUrl)) setActiveId(fromUrl);
  }, []);

  const selectDemo = (id: DemoId, updateUrl = true) => {
    setActiveId(id);
    setCopied(false);
    if (!updateUrl) return;

    const url = new URL(window.location.href);
    url.searchParams.set("demo", id);
    url.hash = "demos";
    window.history.replaceState(null, "", url);
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "demo_select", demo: id });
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
            <p className="pdr-eyebrow">Demostraciones</p>
            <h2>¿Qué quieres dejar de cargar tú solo?</h2>
          </div>
        </PdrReveal>

        <div className="pdr-demos__layout">
          <div className="pdr-demo-tabs" role="tablist" aria-label="Flujos del sistema">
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
              onChange={(event) => selectDemo(event.target.value as DemoId)}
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
                <span className="pdr-demo-panel__label">{activeDemo.label}</span>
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
                    window.dataLayer = window.dataLayer || [];
                    window.dataLayer.push({
                      event: "demo_video_play",
                      demo: activeDemo.id,
                    });
                  }}
                >
                  <source src={activeDemo.video} type="video/mp4" />
                </video>
              ) : (
                <DemoVisual id={activeDemo.id} />
              )}
              <span className="pdr-demo-panel__visual-label">
                {activeDemo.video ? "Video del sistema" : "Vista previa del flujo"}
              </span>
            </div>

            <p className="pdr-demo-panel__moment">
              <strong>En la demostración:</strong> {activeDemo.moment}
            </p>
            <WhatsAppLink location={`demo-${activeDemo.id}`} />
          </div>
        </div>
      </div>
    </section>
  );
}
"use client";

import { useEffect, useRef, useState } from "react";
import { heroSlides } from "../../pdr-content";
import { loadMotion } from "../../lib/motion";
import { HeroVisual } from "./Visuals";
import WhatsAppLink from "./WhatsAppLink";

interface ScrollRange {
  start: number;
  end: number;
}

export default function PdrHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<ScrollRange | null>(null);
  const positionsRef = useRef<number[]>([0, 0.5, 1]);
  const activeRef = useRef(0);
  const wheelLockRef = useRef(false);
  const [active, setActive] = useState(0);

  const updateActive = (index: number) => {
    activeRef.current = index;
    setActive(index);
  };

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const goToSlide = (index: number) => {
    updateActive(index);
    const range = triggerRef.current;
    if (!range) return;
    const progress = positionsRef.current[index] ?? 0;
    window.scrollTo({
      top: range.start + (range.end - range.start) * progress,
      behavior: "smooth",
    });
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let disposed = false;
    let cleanup = () => {};

    loadMotion().then(({ gsap, ScrollTrigger }) => {
      if (disposed) return;
      const media = gsap.matchMedia();

      media.add(
        "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
        () => {
          const slides = gsap.utils.toArray<HTMLElement>(
            ".pdr-hero__slide",
            section,
          );
          if (slides.length !== heroSlides.length) return;

          gsap.set(slides, { autoAlpha: 0, y: 0 });
          gsap.set(slides[0], { autoAlpha: 1 });

          let current = 0;
          const timeline = gsap.timeline({
            defaults: { ease: "power2.inOut" },
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "+=300%",
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const positions = positionsRef.current;
                const next =
                  self.progress >= positions[2] - 0.02
                    ? 2
                    : self.progress >= positions[1] - 0.02
                      ? 1
                      : 0;
                if (next !== current) {
                  current = next;
                  updateActive(next);
                  window.dataLayer = window.dataLayer || [];
                  window.dataLayer.push({
                    event: "hero_slide_view",
                    slide: heroSlides[next].id,
                  });
                }
              },
            },
          });

          timeline
            .addLabel("slide-0", 0)
            .to({}, { duration: 0.5 })
            .to(slides[0], { autoAlpha: 0, y: -24, duration: 0.3 })
            .fromTo(
              slides[1],
              { autoAlpha: 0, y: 30 },
              { autoAlpha: 1, y: 0, duration: 0.3 },
              "<",
            )
            .addLabel("slide-1")
            .to({}, { duration: 0.5 })
            .to(slides[1], { autoAlpha: 0, y: -24, duration: 0.3 })
            .fromTo(
              slides[2],
              { autoAlpha: 0, y: 30 },
              { autoAlpha: 1, y: 0, duration: 0.3 },
              "<",
            )
            .addLabel("slide-2")
            .to({}, { duration: 0.5 });

          const trigger = timeline.scrollTrigger;
          if (trigger) {
            triggerRef.current = { start: trigger.start, end: trigger.end };
            const duration = timeline.duration();
            positionsRef.current = heroSlides.map(
              (_, index) => timeline.labels[`slide-${index}`] / duration,
            );
          }

          const refresh = () => {
            const currentTrigger = timeline.scrollTrigger;
            if (!currentTrigger) return;
            triggerRef.current = {
              start: currentTrigger.start,
              end: currentTrigger.end,
            };
            const duration = timeline.duration();
            positionsRef.current = heroSlides.map(
              (_, index) => timeline.labels[`slide-${index}`] / duration,
            );
          };
          ScrollTrigger.addEventListener("refresh", refresh);

          let releaseTimer: number | undefined;
          const releaseWheel = () => {
            window.clearTimeout(releaseTimer);
            releaseTimer = window.setTimeout(() => {
              wheelLockRef.current = false;
            }, 780);
          };

          const onWheel = (event: WheelEvent) => {
            if (event.ctrlKey) return;
            const range = triggerRef.current;
            if (!range) return;

            const y = window.scrollY;
            const inside = y >= range.start - 2 && y <= range.end + 2;
            if (!inside) return;

            if (wheelLockRef.current) {
              event.preventDefault();
              return;
            }

            const direction = event.deltaY > 0 ? 1 : event.deltaY < 0 ? -1 : 0;
            if (direction === 0) return;

            const currentSlide = activeRef.current;
            if (direction > 0) {
              event.preventDefault();
              wheelLockRef.current = true;
              if (currentSlide < heroSlides.length - 1) {
                goToSlide(currentSlide + 1);
              } else {
                window.scrollTo({ top: range.end + 4, behavior: "smooth" });
              }
              releaseWheel();
            } else if (currentSlide > 0) {
              event.preventDefault();
              wheelLockRef.current = true;
              goToSlide(currentSlide - 1);
              releaseWheel();
            }
          };

          window.addEventListener("wheel", onWheel, { passive: false });

          return () => {
            window.removeEventListener("wheel", onWheel);
            window.clearTimeout(releaseTimer);
            wheelLockRef.current = false;
            ScrollTrigger.removeEventListener("refresh", refresh);
          };
        },
      );

      cleanup = () => {
        media.revert();
        triggerRef.current = null;
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <section className="pdr-hero" id="inicio" ref={sectionRef}>
      <div className="pdr-hero__inner pdr-container">
        <div className="pdr-hero__intro">
          <p className="pdr-eyebrow">all · Sistema de gestión por Voz</p>
          <h1>Cotizaciones, agenda, clientes, tareas y caja. Tú lo dices; all lo organiza.</h1>
        </div>

        <div className="pdr-hero__slides">
          {heroSlides.map((slide, index) => (
            <article
              className="pdr-hero__slide"
              key={slide.id}
              aria-label={`${index + 1} de ${heroSlides.length}: ${slide.control}`}
            >
              <div className="pdr-hero__copy">
                <span className="pdr-hero__number">0{index + 1}</span>
                <h2>{slide.title}</h2>
                <p>{slide.description}</p>
                <WhatsAppLink location={`hero-${slide.id}`} />
              </div>
              <div className="pdr-hero__visual">
                <HeroVisual variant={slide.id} />
              </div>
            </article>
          ))}
        </div>

        <div className="pdr-hero__controls" aria-label="Situaciones del hero">
          {heroSlides.map((slide, index) => (
            <button
              type="button"
              key={slide.id}
              className={active === index ? "is-active" : ""}
              aria-current={active === index ? "step" : undefined}
              onClick={() => goToSlide(index)}
            >
              <span>0{index + 1}</span>
              {slide.control}
            </button>
          ))}
          <span className="pdr-hero__scroll-hint">Un scroll por situación</span>
        </div>
      </div>
    </section>
  );
}
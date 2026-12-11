"use client";

import { useEffect, useRef, useState } from "react";
import type { SoftwareLandingConfig } from "./types";
import { loadMotion } from "./motion";
import { FramedImageVisual, HeroVisual } from "./Visuals";
import WhatsAppLink from "./WhatsAppLink";

interface ScrollRange {
  start: number;
  end: number;
}

export default function PdrHero({
  config,
}: {
  config: SoftwareLandingConfig;
}) {
  const { slides } = config.hero;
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
    if (!section || slides.length !== 3) return;

    let disposed = false;
    let cleanup = () => {};

    loadMotion().then(({ gsap, ScrollTrigger }) => {
      if (disposed) return;
      const media = gsap.matchMedia();

      media.add(
        "(min-width: 900px)",
        () => {
          const slideElements = gsap.utils.toArray<HTMLElement>(
            ".pdr-hero__slide",
            section,
          );
          if (slideElements.length !== slides.length) return;

          gsap.set(slideElements, { autoAlpha: 0, y: 0 });
          gsap.set(slideElements[0], { autoAlpha: 1 });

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
                  const win = window as Window & {
                    dataLayer?: Array<Record<string, unknown>>;
                  };
                  win.dataLayer = win.dataLayer || [];
                  win.dataLayer.push({
                    event: "hero_slide_view",
                    software: config.slug,
                    slide: slides[next].id,
                  });
                }
              },
            },
          });

          timeline
            .addLabel("slide-0", 0)
            .to({}, { duration: 0.5 })
            .to(slideElements[0], { autoAlpha: 0, y: -24, duration: 0.3 })
            .fromTo(
              slideElements[1],
              { autoAlpha: 0, y: 30 },
              { autoAlpha: 1, y: 0, duration: 0.3 },
              "<",
            )
            .addLabel("slide-1")
            .to({}, { duration: 0.5 })
            .to(slideElements[1], { autoAlpha: 0, y: -24, duration: 0.3 })
            .fromTo(
              slideElements[2],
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
            positionsRef.current = slides.map(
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
            positionsRef.current = slides.map(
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
              if (currentSlide < slides.length - 1) {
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
  }, [slides]);

  return (
    <section className="pdr-hero" id="inicio" ref={sectionRef}>
      <div className="pdr-hero__inner pdr-container">
        <div className="pdr-hero__intro">
          <p className="pdr-eyebrow">{config.hero.eyebrow}</p>
          <h1>{config.hero.title}</h1>
        </div>

        <div className="pdr-hero__slides">
          {slides.map((slide, index) => (
            <article
              className="pdr-hero__slide"
              key={slide.id}
              aria-label={`${index + 1} de ${slides.length}: ${slide.control}`}
            >
              <div className="pdr-hero__copy">
                <span className="pdr-hero__number">0{index + 1}</span>
                <h2>{slide.title}</h2>
                <p>{slide.description}</p>
                <WhatsAppLink
                  url={config.whatsapp.url}
                  defaultLabel={config.whatsapp.label}
                  location={`hero-${slide.id}`}
                  softwareSlug={config.slug}
                />
              </div>
              <div className="pdr-hero__visual">
                {config.renderHeroVisual ? (
                  config.renderHeroVisual(slide, config.brand.name)
                ) : slide.image ? (
                  <FramedImageVisual
                    src={slide.image}
                    alt={slide.imageAlt ?? slide.title}
                    title={slide.control}
                    brandName={config.brand.name}
                    caption={config.brand.tagline}
                    priority={index === 0}
                  />
                ) : (
                  <HeroVisual variant={slide.id} brandName={config.brand.name} />
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="pdr-hero__controls" aria-label="Situaciones del hero">
          {slides.map((slide, index) => (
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
          <span className="pdr-hero__scroll-hint">{config.hero.scrollHint}</span>
        </div>
      </div>
    </section>
  );
}

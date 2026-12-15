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
  const hasHeroVideo = Boolean(config.hero.video);
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<ScrollRange | null>(null);
  const positionsRef = useRef<number[]>([0, 0.5, 1]);
  const activeRef = useRef(0);
  const wheelLockRef = useRef(false);
  const [active, setActive] = useState(0);
  const [videoMuted, setVideoMuted] = useState(true);
  const [activeVideoPaused, setActiveVideoPaused] = useState(true);
  const [activeVideoEnded, setActiveVideoEnded] = useState(false);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);

  const updateActive = (index: number) => {
    activeRef.current = index;
    setActive(index);
  };

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    setActiveVideoPaused(true);
    setActiveVideoEnded(false);
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      if (index === active) {
        video.muted = videoMuted;
        const playPromise = video.play();
        if (playPromise) playPromise.catch(() => {});
      } else {
        video.pause();
        try {
          video.currentTime = 0;
        } catch {
          /* video aún sin metadatos */
        }
      }
    });
    // Solo reacciona al cambio de slide activo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, slides]);

  useEffect(() => {
    const video = videoRefs.current[active];
    if (video) video.muted = videoMuted;
  }, [videoMuted, active]);

  useEffect(() => {
    const videos = videoRefs.current;
    return () => {
      videos.forEach((video) => video?.pause());
    };
  }, []);

  const goToSlide = (index: number) => {
    updateActive(index);
    const range = triggerRef.current;
    if (!range) return;
    const mobile = window.matchMedia("(max-width: 899px)").matches;
    const progress = mobile && index === slides.length - 1
      ? 1
      : positionsRef.current[index] ?? 0;
    window.scrollTo({
      top: range.start + (range.end - range.start) * progress,
      behavior: mobile ? "instant" : "smooth",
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
        { desktop: "(min-width: 900px)", mobile: "(max-width: 899px)" },
        (context) => {
          const isDesktop = context.conditions?.desktop;
          const slideElements = gsap.utils.toArray<HTMLElement>(
            ".pdr-hero__slide",
            section,
          );
          if (slideElements.length !== slides.length) return;

          gsap.set(slideElements, { autoAlpha: 0, y: 0 });
          gsap.set(slides[0] ? slideElements[0] : slideElements, { autoAlpha: 1 });

          let current = 0;
          const timeline = gsap.timeline({
            defaults: { ease: "power2.inOut" },
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: isDesktop ? "+=300%" : "+=220%",
              pin: true,
              scrub: isDesktop ? 0.6 : 0.25,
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
            if (!isDesktop) return;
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

          let touchStart: Touch | null = null;
          let advanced = false;
          const onTouchStart = (event: TouchEvent) => {
            advanced = false;
            touchStart = event.touches.length === 1 ? event.touches[0] : null;
          };

          const onTouchMove = (event: TouchEvent) => {
            if (!touchStart || event.touches.length !== 1 || !event.cancelable) return;
            if (advanced) {
              event.preventDefault();
              return;
            }

            const touch = event.touches[0];
            const dy = touchStart.clientY - touch.clientY;
            if (Math.abs(dy) <= Math.abs(touchStart.clientX - touch.clientX)) return;

            const range = triggerRef.current;
            const next = activeRef.current + Math.sign(dy);
            if (!range || window.scrollY < range.start - 2 || window.scrollY > range.end + 2 ||
                next < 0 || next >= slides.length) {
              touchStart = null;
              return;
            }

            event.preventDefault();
            if (Math.abs(dy) >= 24) {
              advanced = true;
              goToSlide(next);
            }
          };

          if (isDesktop) {
            window.addEventListener("wheel", onWheel, { passive: false });
          } else {
            section.addEventListener("touchstart", onTouchStart, { passive: true });
            section.addEventListener("touchmove", onTouchMove, { passive: false });
          }

          return () => {
            window.removeEventListener("wheel", onWheel);
            section.removeEventListener("touchstart", onTouchStart);
            section.removeEventListener("touchmove", onTouchMove);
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
    <section
      className={`pdr-hero${
        config.hero.variant === "compact" ? " pdr-hero--compact" : ""
      }${hasHeroVideo ? " pdr-hero--video" : ""}`}
      id="inicio"
      ref={sectionRef}
    >
      <div className="pdr-hero__inner pdr-container">
        <div className="pdr-hero__intro">
          <p className="pdr-eyebrow">{config.hero.eyebrow}</p>
          <h1>{config.hero.title}</h1>
          {config.hero.description && (
            <p className="pdr-hero__lead">{config.hero.description}</p>
          )}
          {(config.hero.primaryCtaLabel || config.hero.secondaryCta) && (
            <div className="pdr-hero__actions">
              {config.hero.primaryCtaLabel && (
                <WhatsAppLink
                  url={config.whatsapp.url}
                  defaultLabel={config.hero.primaryCtaLabel}
                  location="hero-principal"
                  softwareSlug={config.slug}
                >
                  {config.hero.primaryCtaLabel}
                </WhatsAppLink>
              )}
              {config.hero.secondaryCta && (
                <a
                  className="pdr-button pdr-button--secondary"
                  href={config.hero.secondaryCta.href}
                >
                  {config.hero.secondaryCta.label}
                </a>
              )}
            </div>
          )}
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
                {!config.hero.primaryCtaLabel && (
                  <WhatsAppLink
                    url={config.whatsapp.url}
                    defaultLabel={config.whatsapp.label}
                    location={`hero-${slide.id}`}
                    softwareSlug={config.slug}
                  />
                )}
              </div>
              {!hasHeroVideo && (
                <div className="pdr-hero__visual">
                  {config.renderHeroVisual ? (
                  config.renderHeroVisual(slide, config.brand.name)
                ) : slide.video ? (
                  <div className="pdr-hero__video">
                    <video
                      ref={(node) => {
                        videoRefs.current[index] = node;
                      }}
                      poster={slide.poster}
                      preload="none"
                      playsInline
                      muted={videoMuted}
                      aria-label={slide.imageAlt ?? slide.title}
                      onPlay={() => {
                        if (activeRef.current === index) {
                          setActiveVideoPaused(false);
                          setActiveVideoEnded(false);
                        }
                      }}
                      onPause={() => {
                        if (activeRef.current === index) {
                          setActiveVideoPaused(true);
                        }
                      }}
                      onEnded={() => {
                        if (activeRef.current === index) {
                          setActiveVideoPaused(true);
                          setActiveVideoEnded(true);
                        }
                      }}
                      onClick={(event) => {
                        const video = event.currentTarget;
                        if (video.paused || video.ended) {
                          if (video.ended) video.currentTime = 0;
                          video.play().catch(() => {});
                        } else {
                          video.pause();
                        }
                      }}
                    >
                      <source src={slide.video} type="video/mp4" />
                    </video>
                    {active === index && activeVideoPaused && (
                      <button
                        type="button"
                        className="pdr-video-play"
                        onClick={() => {
                          const video = videoRefs.current[index];
                          if (!video) return;
                          if (video.ended) video.currentTime = 0;
                          video.play().catch(() => {});
                        }}
                      >
                        <span aria-hidden="true">▶</span>
                        {activeVideoEnded ? "Repetir" : "Reproducir"}
                      </button>
                    )}
                    <button
                      type="button"
                      className="pdr-video-sound"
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
                  </div>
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
              )}
            </article>
          ))}
          {hasHeroVideo && (
            <div className="pdr-hero__media">
              <div className="pdr-hero__media-frame">
                <video
                  controls
                  playsInline
                  preload="metadata"
                  poster={config.hero.videoPoster}
                  aria-label={config.hero.videoAlt ?? "Video explicativo"}
                >
                  <source src={config.hero.video} type="video/mp4" />
                </video>
              </div>
            </div>
          )}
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

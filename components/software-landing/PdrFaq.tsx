"use client";

import { useState } from "react";
import type { SoftwareLandingConfig } from "./types";
import WhatsAppLink from "./WhatsAppLink";
import PdrReveal from "./PdrReveal";

export function PdrFaqContent({ config }: { config: SoftwareLandingConfig }) {
  const {
    eyebrow,
    heading,
    items: faqItems,
    defaultOpenIndex = -1,
    visibleCount = 5,
    moreLabel = "Ver más preguntas",
    lessLabel = "Ver menos preguntas",
  } = config.faqSection;
  const [open, setOpen] = useState(defaultOpenIndex);
  const [expanded, setExpanded] = useState(false);
  const hasMore =
    typeof visibleCount === "number" && faqItems.length > visibleCount;

  return (
    <>
      <PdrReveal>
        <div className="pdr-section-heading">
          <p className="pdr-eyebrow">{eyebrow}</p>
          <h2>{heading}</h2>
        </div>
      </PdrReveal>

      <div className="pdr-faq__list">
        {faqItems.map((item, index) => {
          const isOpen = open === index;
          const hiddenByMore =
            hasMore && !expanded && typeof visibleCount === "number"
              ? index >= visibleCount
              : false;
          return (
            <article
              className="pdr-faq__item"
              key={item.question}
              hidden={hiddenByMore}
            >
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${index}`}
                  onClick={() => setOpen(isOpen ? -1 : index)}
                >
                  <span>{item.question}</span>
                  <span className="pdr-faq__icon" aria-hidden="true" />
                </button>
              </h3>
              <div
                className={`pdr-faq__answer${isOpen ? " is-open" : ""}`}
                id={`faq-answer-${index}`}
                role="region"
                aria-hidden={!isOpen}
              >
                <div>
                  <p>{item.answer}</p>
                </div>
              </div>
            </article>
          );
        })}
        {hasMore && (
          <button
            type="button"
            className="pdr-faq__more"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? lessLabel : moreLabel}
          </button>
        )}
      </div>
    </>
  );
}

export default function PdrFaq({
  config,
}: {
  config: SoftwareLandingConfig;
}) {
  return (
    <>
      <section className="pdr-faq" id="preguntas">
        <div className="pdr-container pdr-faq__layout">
          <PdrFaqContent config={config} />
        </div>
      </section>

      {config.closingSection && (
        <section className="pdr-closing" id="contacto">
          <div className="pdr-container pdr-closing__inner">
            <p className="pdr-eyebrow">{config.closingSection.eyebrow}</p>
            <h2>{config.closingSection.heading}</h2>
            <p>{config.closingSection.description}</p>
            {config.closingSection.secondaryDescription && (
              <p>{config.closingSection.secondaryDescription}</p>
            )}
            <WhatsAppLink
              url={config.whatsapp.url}
              defaultLabel={config.whatsapp.label}
              location="cierre"
              softwareSlug={config.slug}
            />
          </div>
        </section>
      )}
    </>
  );
}

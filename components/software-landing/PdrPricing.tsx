import type { SoftwareLandingConfig } from "./types";
import WhatsAppLink from "./WhatsAppLink";
import PdrReveal from "./PdrReveal";
import { PdrFaqContent } from "./PdrFaq";

function PlanIcon({ icon }: { icon?: "phone" | "calendar" }) {
  if (icon === "calendar") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect
          x="3.5"
          y="5.5"
          width="17"
          height="15"
          rx="2.5"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M3.5 10h17M8 3.5v4M16 3.5v4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="6.5"
        y="2.8"
        width="11"
        height="18.4"
        rx="2.4"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M10.5 18.2h3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="m4.5 10.5 3.4 3.4 7.6-7.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function PdrPricing({
  config,
}: {
  config: SoftwareLandingConfig;
}) {
  const section = config.pricingSection;
  if (!section) return null;
  const {
    eyebrow,
    heading,
    subtitle,
    note,
    items: pricing,
  } = section;

  return (
    <section className="pdr-pricing pdr-pricing--menu-digital" id="precios">
      <div className="pdr-container">
        <div className="pdr-md-pricing__head">
          {eyebrow && <p className="pdr-eyebrow">{eyebrow}</p>}
          <h2>{heading}</h2>
          {subtitle && <p className="pdr-md-pricing__subtitle">{subtitle}</p>}
        </div>

        <div className="pdr-md-pricing__grid">
          {pricing.map((plan, index) => (
            <PdrReveal key={plan.id} delay={index * 90}>
              <article
                className={`pdr-md-price-card pdr-md-price-card--${
                  plan.emphasis ?? (plan.featured ? "primary" : "info")
                }`}
              >
                {plan.badge && (
                  <span className="pdr-md-price-card__badge">
                    {plan.badge}
                  </span>
                )}
                <span className="pdr-md-price-card__icon">
                  <PlanIcon
                    icon={plan.icon ?? (index === 0 ? "phone" : "calendar")}
                  />
                </span>
                <h3>{plan.name}</h3>
                <p className="pdr-md-price-card__price">{plan.price}</p>
                <p className="pdr-md-price-card__period">{plan.period}</p>
                <hr className="pdr-md-price-card__divider" />

                {plan.features && (
                  <ul className="pdr-md-price-card__features">
                    {plan.features.map((feature) => (
                      <li key={feature}>
                        <span className="pdr-md-price-card__check">
                          <CheckIcon />
                        </span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {plan.description && !plan.features && (
                  <p className="pdr-md-price-card__description">
                    {plan.description}
                  </p>
                )}

                {plan.infoBox && (
                  <div className="pdr-md-price-card__info">
                    <span>{plan.infoBox.label}</span>
                    <strong>{plan.infoBox.value}</strong>
                    {plan.infoBox.note && <small>{plan.infoBox.note}</small>}
                  </div>
                )}

                {plan.showCta !== false && (
                  <WhatsAppLink
                    url={config.whatsapp.url}
                    defaultLabel={config.whatsapp.label}
                    location={`precio-${plan.id}`}
                    softwareSlug={config.slug}
                    variant="primary"
                    showIcon={false}
                    showArrow={false}
                    className="pdr-md-price-card__cta"
                  >
                    {plan.ctaLabel ?? config.whatsapp.label}
                  </WhatsAppLink>
                )}
              </article>
            </PdrReveal>
          ))}
        </div>

        {note && <p className="pdr-pricing__note">{note}</p>}

        <div className="pdr-pricing__faq" id="preguntas">
          <div className="pdr-faq__layout">
            <PdrFaqContent config={config} />
          </div>
        </div>

        {config.closingSection && (
          <div className="pdr-closing pdr-pricing__closing" id="contacto">
            <div className="pdr-closing__inner">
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
          </div>
        )}
      </div>
    </section>
  );
}

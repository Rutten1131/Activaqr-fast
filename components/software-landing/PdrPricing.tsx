import type { SoftwareLandingConfig } from "./types";
import WhatsAppLink from "./WhatsAppLink";
import PdrReveal from "./PdrReveal";

export default function PdrPricing({
  config,
}: {
  config: SoftwareLandingConfig;
}) {
  const section = config.pricingSection;
  if (!section) return null;
  const { eyebrow, heading, note, items: pricing } = section;

  return (
    <section className="pdr-pricing" id="precios">
      <div className="pdr-container">
        <div className="pdr-section-heading">
          <p className="pdr-eyebrow">{eyebrow}</p>
          <h2>{heading}</h2>
        </div>

        <div className="pdr-pricing__grid">
          {pricing.map((plan, index) => (
            <PdrReveal key={plan.id} delay={index * 90}>
              <article
                className={`pdr-price-card${plan.featured ? " is-featured" : ""}`}
              >
                {plan.featured && (
                  <span className="pdr-price-card__badge">
                    {plan.badge ?? "Pago único"}
                  </span>
                )}
                <h3>{plan.name}</h3>
                <p className="pdr-price-card__price">{plan.price}</p>
                <p className="pdr-price-card__period">{plan.period}</p>
                <p className="pdr-price-card__description">{plan.description}</p>
                <WhatsAppLink
                  url={config.whatsapp.url}
                  defaultLabel={config.whatsapp.label}
                  location={`precio-${plan.id}`}
                  softwareSlug={config.slug}
                  variant={plan.featured ? "primary" : "secondary"}
                />
              </article>
            </PdrReveal>
          ))}
        </div>

        <p className="pdr-pricing__note">{note}</p>
      </div>
    </section>
  );
}

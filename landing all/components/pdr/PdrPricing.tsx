import { pricing } from "../../pdr-content";
import WhatsAppLink from "./WhatsAppLink";
import PdrReveal from "./PdrReveal";

export default function PdrPricing() {
  return (
    <section className="pdr-pricing" id="precios">
      <div className="pdr-container">
        <div className="pdr-section-heading">
          <p className="pdr-eyebrow">Precios</p>
          <h2>Elige cómo quieres contratar el sistema</h2>
        </div>

        <div className="pdr-pricing__grid">
          {pricing.map((plan, index) => (
            <PdrReveal key={plan.id} delay={index * 90}>
              <article
                className={`pdr-price-card${plan.featured ? " is-featured" : ""}`}
              >
                {plan.featured && (
                  <span className="pdr-price-card__badge">Pago único</span>
                )}
                <h3>{plan.name}</h3>
                <p className="pdr-price-card__price">{plan.price}</p>
                <p className="pdr-price-card__period">{plan.period}</p>
                <p className="pdr-price-card__description">{plan.description}</p>
                <WhatsAppLink
                  location={`precio-${plan.id}`}
                  variant={plan.featured ? "primary" : "secondary"}
                />
              </article>
            </PdrReveal>
          ))}
        </div>

        <p className="pdr-pricing__note">
          Cuéntanos cómo trabajas y te mostramos el sistema aplicado a tu negocio
          antes de contratar.
        </p>
      </div>
    </section>
  );
}
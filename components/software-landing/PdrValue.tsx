import type { SoftwareLandingConfig } from "./types";
import PdrReveal from "./PdrReveal";

export default function PdrValue({
  config,
}: {
  config: SoftwareLandingConfig;
}) {
  const section = config.valueSection;
  if (!section) return null;

  return (
    <section className="pdr-value" id="como-funciona">
      <div className="pdr-container">
        <PdrReveal>
          <div className="pdr-section-heading">
            <p className="pdr-eyebrow">{section.eyebrow}</p>
            <h2>{section.heading}</h2>
          </div>
        </PdrReveal>

        <PdrReveal delay={90}>
          <div className="pdr-value__body">
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {section.highlight && (
            <p className="pdr-value__highlight">{section.highlight}</p>
          )}
        </PdrReveal>
      </div>
    </section>
  );
}

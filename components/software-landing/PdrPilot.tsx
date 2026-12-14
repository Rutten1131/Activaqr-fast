import type { SoftwareLandingConfig } from "./types";
import WhatsAppLink from "./WhatsAppLink";
import PdrReveal from "./PdrReveal";

export default function PdrPilot({
  config,
}: {
  config: SoftwareLandingConfig;
}) {
  const section = config.pilotSection;
  if (!section) return null;

  const ctaLabel = section.ctaLabel ?? config.whatsapp.label;

  return (
    <section className="pdr-pilot" id="piloto">
      <div className="pdr-container pdr-pilot__layout">
        <PdrReveal>
          <div className="pdr-pilot__copy">
            <p className="pdr-eyebrow">{section.eyebrow}</p>
            <h2>{section.heading}</h2>
            {section.description && <p>{section.description}</p>}
            {section.note && <p className="pdr-pilot__note">{section.note}</p>}
          </div>
        </PdrReveal>

        <PdrReveal delay={120}>
          <div className="pdr-pilot__card">
            {section.checklistTitle && <h3>{section.checklistTitle}</h3>}
            <ul>
              {section.checklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <WhatsAppLink
              url={config.whatsapp.url}
              defaultLabel={config.whatsapp.label}
              location="piloto"
              softwareSlug={config.slug}
            >
              {ctaLabel}
            </WhatsAppLink>
          </div>
        </PdrReveal>
      </div>
    </section>
  );
}

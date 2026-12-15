import "./pdr.css";
import type { SoftwareLandingConfig } from "./types";
import PdrHeader from "./PdrHeader";
import PdrHero from "./PdrHero";
import PdrDemos from "./PdrDemos";
import PdrPricing from "./PdrPricing";
import PdrValue from "./PdrValue";
import PdrPilot from "./PdrPilot";
import PdrFaq from "./PdrFaq";
import PdrFooter from "./PdrFooter";
import PromoPopup from "./PromoPopup";

const BASE_URL = "https://www.activaqr.com";

function extractNumericPrice(priceText: string): string | undefined {
  const normalized = priceText.replace(/\./g, "").replace(",", ".");
  const match = normalized.match(/\d+(?:\.\d+)?/);
  return match ? match[0] : undefined;
}

export default function SoftwareLandingPage({
  config,
  fontClassName = "",
}: {
  config: SoftwareLandingConfig;
  fontClassName?: string;
}) {
  const pageUrl = `${BASE_URL}/${config.slug}`;
  const title =
    config.seo?.title ?? `${config.brand.name} | ${config.brand.tagline}`;
  const description = config.seo?.description ?? config.hero.title;
  const heroImage =
    config.hero.slides.find((s) => s.image)?.image ?? config.brand.logoSrc;
  const absoluteImage = heroImage.startsWith("http")
    ? heroImage
    : `${BASE_URL}${heroImage}`;

  const offers = (config.pricingSection?.items ?? []).map((plan) => {
    const numeric = extractNumericPrice(plan.price);
    return {
      "@type": "Offer",
      name: plan.name,
      description: `${plan.price} ${plan.period} — ${plan.description}`,
      ...(numeric ? { price: numeric, priceCurrency: "USD" } : {}),
      availability: "https://schema.org/InStock",
      url: pageUrl,
    };
  });

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: title,
        description,
        inLanguage: "es-EC",
        isPartOf: {
          "@type": "WebSite",
          "@id": `${BASE_URL}/#website`,
          name: "ActivaQR",
          url: BASE_URL,
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Inicio",
            item: BASE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: config.brand.name,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${pageUrl}#software`,
        name: config.brand.name,
        alternateName: config.brand.tagline,
        description,
        url: pageUrl,
        image: absoluteImage,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web, Android, iOS",
        inLanguage: "es",
        featureList: config.demosSection.items.map(
          (d) => `${d.label}: ${d.description}`,
        ),
        ...(offers.length > 0
          ? { offers: offers.length === 1 ? offers[0] : offers }
          : {}),
        provider: {
          "@type": "Organization",
          name: "ActivaQR",
          url: BASE_URL,
        },
        areaServed: {
          "@type": "Country",
          name: "Ecuador",
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: config.faqSection.items.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <div
      className={`pdr-landing pdr-landing--${config.slug} ${fontClassName}`.trim()}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <PdrHeader config={config} />
      <main>
        <PdrHero config={config} />
        <PdrDemos config={config} />
        {config.valueSection && <PdrValue config={config} />}
        {config.pilotSection && <PdrPilot config={config} />}
        {config.pricingSection && <PdrPricing config={config} />}
        {!config.pricingSection?.includeFaq && <PdrFaq config={config} />}
      </main>
      <PdrFooter config={config} />
      {config.promoPopup && (
        <PromoPopup promo={config.promoPopup} softwareSlug={config.slug} />
      )}

      {/* Resumen semántico server-side para crawlers e IAs (LLM Visibility) */}
      <div
        style={{
          position: "absolute",
          left: "-10000px",
          top: "auto",
          width: "1px",
          height: "1px",
          overflow: "hidden",
        }}
        aria-hidden="true"
      >
        <h2>{title}</h2>
        <p>{description}</p>
        <h3>Problemas que resuelve</h3>
        <ul>
          {config.hero.slides.map((slide) => (
            <li key={slide.id}>
              {slide.title}: {slide.description}
            </li>
          ))}
        </ul>
        <h3>Módulos y funcionalidades</h3>
        <ul>
          {config.demosSection.items.map((demo) => (
            <li key={demo.id}>
              {demo.label}: {demo.description}
              {demo.summary ? ` — ${demo.summary}` : ""}
              {demo.moment ? ` (${demo.moment})` : ""}
            </li>
          ))}
        </ul>
        {config.valueSection && (
          <>
            <h3>{config.valueSection.eyebrow}</h3>
            <p>{config.valueSection.heading}</p>
            {config.valueSection.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {config.valueSection.highlight && (
              <p>{config.valueSection.highlight}</p>
            )}
          </>
        )}
        {config.pilotSection && (
          <>
            <h3>{config.pilotSection.eyebrow}</h3>
            <p>{config.pilotSection.heading}</p>
            {config.pilotSection.description && (
              <p>{config.pilotSection.description}</p>
            )}
            {config.pilotSection.checklistTitle && (
              <p>{config.pilotSection.checklistTitle}</p>
            )}
            <ul>
              {config.pilotSection.checklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {config.pilotSection.note && <p>{config.pilotSection.note}</p>}
          </>
        )}
        {config.pricingSection && (
          <>
            <h3>Planes y precios en Ecuador</h3>
            <ul>
              {config.pricingSection.items.map((plan) => (
                <li key={plan.id}>
                  {plan.name}: {plan.price} ({plan.period}) — {plan.description}
                </li>
              ))}
            </ul>
          </>
        )}
        <p>
          Contacto directo por WhatsApp: {config.whatsapp.phoneDisplay} —{" "}
          {config.whatsapp.url}
        </p>
      </div>
    </div>
  );
}

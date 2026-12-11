import type { Metadata } from "next";
import { faqItems } from "../pdr-content";
import PdrHeader from "../components/pdr/PdrHeader";
import PdrHero from "../components/pdr/PdrHero";
import PdrDemos from "../components/pdr/PdrDemos";
import PdrPricing from "../components/pdr/PdrPricing";
import PdrFaq from "../components/pdr/PdrFaq";
import PdrFooter from "../components/pdr/PdrFooter";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqItems.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function HomePage() {
  return (
    <div className="pdr-landing">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
        }}
      />
      <PdrHeader />
      <main>
        <PdrHero />
        <PdrDemos />
        <PdrPricing />
        <PdrFaq />
      </main>
      <PdrFooter />
    </div>
  );
}
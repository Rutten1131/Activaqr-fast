import type { Metadata } from "next";
import type { SoftwareLandingConfig } from "./types";

const BASE_URL = "https://www.activaqr.com";

export function buildSoftwareMetadata(config: SoftwareLandingConfig): Metadata {
  const title =
    config.seo?.title ?? `${config.brand.name} | ${config.brand.tagline}`;
  const description = config.seo?.description ?? config.hero.title;
  const pageUrl = `${BASE_URL}/${config.slug}`;
  const ogImageUrl = `${BASE_URL}/software-landings/og/${config.slug}.jpg`;

  return {
    applicationName: config.brand.name,
    title,
    description,
    keywords: config.seo?.keywords,
    category: "Business Software",
    alternates: {
      canonical: `/${config.slug}`,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      },
    },
    icons: {
      icon: config.brand.logoSrc,
      apple: config.brand.logoSrc,
    },
    openGraph: {
      title,
      description,
      type: "website",
      locale: "es_EC",
      siteName: "ActivaQR",
      url: pageUrl,
      images: [
        {
          url: ogImageUrl,
          secureUrl: ogImageUrl,
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

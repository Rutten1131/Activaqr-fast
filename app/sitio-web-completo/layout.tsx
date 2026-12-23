import type { Metadata } from "next";
export const metadata: Metadata = {
  "title": "Página web con dominio propio para tu negocio | ActivaQR",
  "description": "Presenta tu negocio y tus servicios en una página web con dominio propio. Consulta qué incluye el servicio de ActivaQR.",
  "alternates": {
    "canonical": "/sitio-web-completo"
  },
  "openGraph": {
    "title": "Página web con dominio propio para tu negocio",
    "description": "Presenta tu negocio y tus servicios en una página web con dominio propio. Consulta qué incluye el servicio de ActivaQR.",
    "url": "/sitio-web-completo",
    "images": [
      "/images/og-preview.jpg"
    ]
  },
  "twitter": {
    "card": "summary_large_image",
    "title": "Página web con dominio propio para tu negocio",
    "description": "Presenta tu negocio y tus servicios en una página web con dominio propio. Consulta qué incluye el servicio de ActivaQR.",
    "images": [
      "/images/og-preview.jpg"
    ]
  }
};
export default function Layout({children}: {children: React.ReactNode}) { return <>{children}</>; }

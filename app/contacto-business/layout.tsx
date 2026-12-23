import type { Metadata } from "next";
export const metadata: Metadata = {
  "title": "Perfil digital para presentar tus servicios | ActivaQR",
  "description": "Muestra tus servicios y comparte tus datos de contacto con un QR. Conoce Contacto Business y elige tu plan.",
  "alternates": {
    "canonical": "/contacto-business"
  },
  "openGraph": {
    "title": "Perfil digital para presentar tus servicios",
    "description": "Muestra tus servicios y comparte tus datos de contacto con un QR. Conoce Contacto Business y elige tu plan.",
    "url": "/contacto-business",
    "images": [
      "/images/og-preview.jpg"
    ]
  },
  "twitter": {
    "card": "summary_large_image",
    "title": "Perfil digital para presentar tus servicios",
    "description": "Muestra tus servicios y comparte tus datos de contacto con un QR. Conoce Contacto Business y elige tu plan.",
    "images": [
      "/images/og-preview.jpg"
    ]
  }
};
export default function Layout({children}: {children: React.ReactNode}) { return <>{children}</>; }

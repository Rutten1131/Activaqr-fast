import type { Metadata } from "next";
export const metadata: Metadata = {
  "title": "Tarjeta de presentación digital con QR | ActivaQR",
  "description": "Comparte tu ficha por WhatsApp para que tus clientes guarden tu contacto. Conoce el plan Contacto Digital.",
  "alternates": {
    "canonical": "/contacto-digital"
  },
  "openGraph": {
    "title": "Tarjeta de presentación digital con QR",
    "description": "Comparte tu ficha por WhatsApp para que tus clientes guarden tu contacto. Conoce el plan Contacto Digital.",
    "url": "/contacto-digital",
    "images": [
      "/images/og-preview.jpg"
    ]
  },
  "twitter": {
    "card": "summary_large_image",
    "title": "Tarjeta de presentación digital con QR",
    "description": "Comparte tu ficha por WhatsApp para que tus clientes guarden tu contacto. Conoce el plan Contacto Digital.",
    "images": [
      "/images/og-preview.jpg"
    ]
  }
};
export default function Layout({children}: {children: React.ReactNode}) { return <>{children}</>; }

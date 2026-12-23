import type { Metadata } from "next";
export const metadata: Metadata = {
  "title": "Catálogo digital con pedidos por WhatsApp | ActivaQR",
  "description": "Presenta productos con fotos y precios y recibe el pedido por WhatsApp. Conoce el catálogo que preparamos para tu negocio.",
  "alternates": {
    "canonical": "/contacto-business-catalogo"
  },
  "openGraph": {
    "title": "Catálogo digital con pedidos por WhatsApp",
    "description": "Presenta productos con fotos y precios y recibe el pedido por WhatsApp. Conoce el catálogo que preparamos para tu negocio.",
    "url": "/contacto-business-catalogo",
    "images": [
      "/images/og-preview.jpg"
    ]
  },
  "twitter": {
    "card": "summary_large_image",
    "title": "Catálogo digital con pedidos por WhatsApp",
    "description": "Presenta productos con fotos y precios y recibe el pedido por WhatsApp. Conoce el catálogo que preparamos para tu negocio.",
    "images": [
      "/images/og-preview.jpg"
    ]
  }
};
export default function Layout({children}: {children: React.ReactNode}) { return <>{children}</>; }

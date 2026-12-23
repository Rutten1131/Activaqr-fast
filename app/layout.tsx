import type { Metadata } from "next";
import { Viewport } from 'next'
import "./globals.css";
import Script from "next/script";
import PWARegistration from "@/components/PWARegistration";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { HeaderWrapper, FooterWrapper, WhatsAppWidgetWrapper } from "@/components/LayoutWrapper";
import { headers } from "next/headers";

export const viewport: Viewport = {
  themeColor: '#002B49',
  width: 'device-width',
  initialScale: 1,
}

// Definición de variables de fuentes con fallbacks seguros de sistema (evita bloqueos de red en build)
const inter = {
  variable: "--font-inter",
  className: "font-sans",
};

const montserrat = {
  variable: "--font-montserrat",
  className: "font-montserrat",
};

export const metadata: Metadata = {
  metadataBase: new URL('https://www.activaqr.com'),
  title: "ActivaQR - Tu Contacto Profesional en 1 Clic",
  description: "Comparte tu contacto digital con QR y WhatsApp para que tus clientes puedan guardar los datos de tu negocio.",
  openGraph: {
    title: "ActivaQR - Tu Contacto Profesional en 1 Clic",
    description: "Comparte tu contacto digital con QR y WhatsApp para que tus clientes puedan guardar los datos de tu negocio.",
    siteName: "ActivaQR",
    locale: "es_EC",
    type: "website",
    images: [
      {
        url: '/images/og-preview.jpg',
        width: 1200,
        height: 630,
        alt: 'ActivaQR Preview',
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ActivaQR - Tu Contacto Profesional en 1 Clic",
    description: "Comparte tu contacto digital con QR y WhatsApp para que tus clientes puedan guardar los datos de tu negocio.",
    images: ['/images/og-preview.jpg'],
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/images/logo.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'ActivaQR',
  },
  formatDetection: {
    telephone: false,
  },
  verification: {
    google: "C2O4fJj326ms7H7Tl3_lsdfGcTvbGomwgR84STld7bI",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Si el request viene de un dominio personalizado (rewrite transparente),
  // el middleware pone x-custom-domain. En ese caso ocultamos el layout de ActivaQR.
  const headersList = await headers();
  const isCustomDomain = !!headersList.get('x-custom-domain');
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  return (
    <html lang="es" className="scroll-smooth" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${montserrat.variable} font-sans antialiased bg-background text-foreground`}
      >
        {gaId && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${gaId}');
                `,
              }}
            />
          </>
        )}
        <PWARegistration />
        {!isCustomDomain && <HeaderWrapper />}
        {children}
        {!isCustomDomain && <FooterWrapper />}
        {!isCustomDomain && <WhatsAppWidgetWrapper />}
      </body>
    </html>
  );
}


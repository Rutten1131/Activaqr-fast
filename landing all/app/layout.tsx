import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./pdr.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--pdr-font-body",
  display: "swap",
});

const bdoGrotesk = localFont({
  src: [
    {
      path: "../assets/fonts/BDOGrotesk-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../assets/fonts/BDOGrotesk-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../assets/fonts/BDOGrotesk-DemiBold.ttf",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--pdr-font-display",
  display: "swap",
});

export const metadata: Metadata = {
  applicationName: "all",
  title: "all | Sistema de gestión por Voz para negocios",
  description:
    "Cotizaciones, agenda, clientes, tareas y caja. Maneja tu negocio con tu voz y compártelo por WhatsApp.",
  keywords: [
    "sistema de gestión por voz",
    "software para negocios",
    "cotizaciones por voz",
    "agenda de visitas",
    "tareas para equipos",
  ],
  icons: {
    icon: "/all-logo-192.png",
    apple: "/all-logo-192.png",
  },
  openGraph: {
    title: "all | Sistema de gestión por Voz para negocios",
    description:
      "Cotizaciones, agenda, clientes y tareas. Tú lo dices; all lo organiza.",
    type: "website",
    locale: "es_EC",
    siteName: "all",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f6f8" },
    { media: "(prefers-color-scheme: dark)", color: "#030a15" },
  ],
};

const themeScript = `(function(){try{var t=localStorage.getItem("all-theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.dataset.theme=d?"dark":"light";}catch(e){document.documentElement.dataset.theme="light";}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="es"
      className={`${dmSans.variable} ${bdoGrotesk.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
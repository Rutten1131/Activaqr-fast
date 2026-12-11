import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import localFont from "next/font/local";
import type { ReactNode } from "react";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--pdr-font-body",
  display: "swap",
});

const bdoGrotesk = localFont({
  src: [
    {
      path: "../../assets/fonts/BDOGrotesk-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../assets/fonts/BDOGrotesk-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../assets/fonts/BDOGrotesk-DemiBold.ttf",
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
  alternates: {
    canonical: "/sistema-gestion-voz",
  },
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
    siteName: "all · ActivaQR",
    url: "/sistema-gestion-voz",
  },
};

export default function SistemaGestionVozLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className={`${dmSans.variable} ${bdoGrotesk.variable}`}>
      {children}
    </div>
  );
}

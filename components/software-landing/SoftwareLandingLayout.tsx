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

export default function SoftwareLandingLayout({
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

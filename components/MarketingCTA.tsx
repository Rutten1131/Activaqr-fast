"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

interface MarketingCTAProps {
  title?: string;
  description?: string;
  href?: string;
  ctaLabel?: string;
  planLabel?: string;
}

export default function MarketingCTA({
  title,
  description,
  href = "/contacto-digital",
  ctaLabel = "Ver solución recomendada",
  planLabel = "Siguiente paso",
}: MarketingCTAProps) {
  return (
    <aside className="my-12 rounded-[26px] bg-[#001549] text-[#fffef8] p-8 md:p-11 border border-[#001549]/15 shadow-[0_18px_48px_rgba(0,21,73,0.16)]">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#ff835b] mb-3">
            <span className="w-2 h-2 rounded-full bg-[#f66739]" />
            {planLabel}
          </span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-[-0.04em] leading-tight text-[#fffef8]">
            {title || "¿Quieres que tus clientes guarden tu contacto?"}
          </h3>
          <p className="mt-3 text-[#c9d5eb] text-base leading-relaxed">
            {description ||
              "Pasa de la teoría a una ficha real con QR, WhatsApp y catálogo listo para compartir."}
          </p>
        </div>

        <Link
          href={href}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#cc4219] hover:bg-[#b93913] text-white px-7 py-4 font-semibold text-sm sm:text-base transition-transform hover:-translate-y-0.5 shrink-0"
        >
          <span>{ctaLabel}</span>
          <ArrowUpRight size={18} />
        </Link>
      </div>
    </aside>
  );
}

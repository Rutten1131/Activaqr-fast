import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import BlogListingClient from "@/components/BlogListingClient";
import { BLOG_POSTS } from "@/lib/blog-data";

export const metadata: Metadata = {
  alternates: { canonical: "/blog" },
  title: "Guías de contacto digital, QR y WhatsApp | ActivaQR",
  description:
    "Guías prácticas para profesionales y negocios: cómo lograr que tus clientes guarden tu número, escaneen tu QR y vuelvan a comprarte.",
};

export default function BlogListing() {
  return (
    <div className="min-h-screen bg-[#fcf9f5] text-[#001549] flex flex-col">
      <main className="flex-1 pt-28 pb-20 px-5 sm:px-8">
        <div className="mx-auto w-[min(95%,1380px)]">
          <header className="mb-12 pb-10 border-b border-[#001549]/15 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.1em] text-[#001549] mb-4">
                <span className="w-2.5 h-2.5 rounded-full bg-[#f66739]" />
                Guías para tu negocio
              </span>
              <h1 className="text-4xl sm:text-6xl font-bold tracking-[-0.06em] leading-[1.02] text-[#001549]">
                Después del{" "}
                <em className="italic font-serif text-[#cc4219] font-normal">
                  primer contacto.
                </em>
              </h1>
              <p className="mt-5 text-lg sm:text-xl text-[#44516b] max-w-2xl leading-relaxed">
                Estrategias y ejemplos concretos para que tus clientes te guarden en su agenda y vuelvan a encontrarte cuando te necesiten.
              </p>
            </div>

            <Link
              href="/contacto-digital"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#cc4219] hover:bg-[#b93913] text-white px-6 py-3.5 font-semibold text-sm sm:text-base transition-colors shrink-0"
            >
              <span>Ver planes ActivaQR</span>
              <ArrowUpRight size={18} />
            </Link>
          </header>

          <BlogListingClient />

          <div
            style={{
              position: "absolute",
              left: "-10000px",
              top: "auto",
              width: "1px",
              height: "1px",
              overflow: "hidden",
            }}
            aria-hidden="true"
          >
            <h2>Artículos de nuestro Blog</h2>
            <ul>
              {BLOG_POSTS.filter(
                (p) => p.slug !== "propuesta-colaboracion-feria-loja-197"
              ).map((post) => (
                <li key={post.slug}>
                  <h3>{post.title}</h3>
                  <p>{post.excerpt}</p>
                  <a href={`/blog/${post.slug}`}>Leer más</a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>

      <footer className="bg-[#02051b] text-[#fffef8] py-16 px-5 sm:px-8">
        <div className="mx-auto w-[min(95%,1380px)]">
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.055em] leading-[1.02] mb-7">
            Que vuelvan a{" "}
            <em className="italic font-serif text-[#ff835b] font-normal">
              encontrarte.
            </em>
          </h2>
          <Link
            href="/contacto-digital"
            className="inline-flex items-center gap-2 rounded-full bg-[#cc4219] hover:bg-[#b93913] text-white px-7 py-3.5 font-semibold text-sm sm:text-base transition-colors"
          >
            <span>Activar mi contacto</span>
            <ArrowUpRight size={18} />
          </Link>
          <nav
            aria-label="Pie de página"
            className="mt-14 pt-6 border-t border-white/15 flex flex-wrap gap-5 text-sm text-white/80"
          >
            <Link href="/" className="mr-auto font-bold text-base text-white">
              ActivaQR ↑
            </Link>
            <Link href="/contacto-digital" className="hover:text-[#ff835b]">
              Contacto Digital
            </Link>
            <Link href="/contacto-business" className="hover:text-[#ff835b]">
              Contacto Business
            </Link>
            <Link
              href="/contacto-business-catalogo"
              className="hover:text-[#ff835b]"
            >
              Business + Catálogo
            </Link>
            <Link href="/sitio-web-completo" className="hover:text-[#ff835b]">
              Sitio Web Completo
            </Link>
            <Link href="/privacidad" className="hover:text-[#ff835b]">
              Privacidad
            </Link>
            <Link href="/terminos" className="hover:text-[#ff835b]">
              Términos
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

import { BLOG_POSTS } from "@/lib/blog-data";
import { notFound, redirect } from "next/navigation";
import { ArrowUpRight, Calendar, ChevronLeft, User } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import React from "react";
import MarketingCTA from "@/components/MarketingCTA";
import {
  getEditorialRelatedPosts,
  getEditorialTargetForSlug,
} from "@/lib/blog-interlinking";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const slug = (await params).slug;
  const post = BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) return { title: "Artículo no encontrado" };

  return {
    alternates: { canonical: `/blog/${post.slug}` },
    title: `${post.title} | Blog ActivaQR`,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: [post.image],
      type: "article",
    },
  };
}

function renderInline(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\))/g;
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    if (match[2]) {
      parts.push(
        <strong key={key++} className="text-[#001549] font-semibold">
          {match[2]}
        </strong>
      );
    } else if (match[3] && match[4]) {
      parts.push(
        <Link
          key={key++}
          href={match[4]}
          className="text-[#cc4219] font-semibold underline underline-offset-4 hover:text-[#001549] transition-colors"
        >
          {match[3]}
        </Link>
      );
    }
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const slug = (await params).slug;
  if (slug === "propuesta-colaboracion-feria-loja-197") {
    redirect("/feria-loja/propuesta");
  }

  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  const relatedPosts = getEditorialRelatedPosts(slug);
  const editorialTarget = getEditorialTargetForSlug(slug);

  const lines = post.content.split("\n");
  const blocks: string[] = [];
  let currentBlock: string[] = [];
  let inList = false;

  for (const line of lines) {
    const trimmedLine = line.trim();

    if (!trimmedLine) {
      if (currentBlock.length > 0) {
        blocks.push(currentBlock.join("\n"));
        currentBlock = [];
      }
      inList = false;
      continue;
    }

    if (
      trimmedLine.startsWith("# ") ||
      trimmedLine.startsWith("## ") ||
      trimmedLine.startsWith("### ") ||
      trimmedLine === "---"
    ) {
      if (currentBlock.length > 0) {
        blocks.push(currentBlock.join("\n"));
        currentBlock = [];
      }
      blocks.push(trimmedLine);
      inList = false;
    } else if (
      trimmedLine.startsWith("* ") ||
      trimmedLine.startsWith("- ") ||
      /^\d+\.\s/.test(trimmedLine)
    ) {
      if (!inList && currentBlock.length > 0) {
        blocks.push(currentBlock.join("\n"));
        currentBlock = [];
      }
      inList = true;
      currentBlock.push(trimmedLine);
    } else if (trimmedLine.startsWith("|")) {
      if (!currentBlock.some((l) => l.startsWith("|")) && currentBlock.length > 0) {
        blocks.push(currentBlock.join("\n"));
        currentBlock = [];
      }
      currentBlock.push(trimmedLine);
    } else {
      if (inList) {
        blocks.push(currentBlock.join("\n"));
        currentBlock = [];
        inList = false;
      }
      if (currentBlock.length > 0 && currentBlock[0].startsWith("|")) {
        blocks.push(currentBlock.join("\n"));
        currentBlock = [];
      }
      currentBlock.push(trimmedLine);
    }
  }
  if (currentBlock.length > 0) {
    blocks.push(currentBlock.join("\n"));
  }

  let h2Count = 0;
  let ctaIndex = -1;
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].startsWith("## ")) {
      h2Count++;
      if (h2Count === 2) {
        ctaIndex = i;
        break;
      }
    }
  }
  if (ctaIndex === -1) {
    ctaIndex = blocks.findIndex((b) => b === "---");
    if (ctaIndex === -1) ctaIndex = blocks.length - 1;
  }

  return (
    <div className="min-h-screen bg-[#fcf9f5] text-[#001549] flex flex-col">
      <section className="bg-[#02051b] text-[#fffef8] pt-28 pb-16 sm:pb-20 px-5 sm:px-8">
        <div className="mx-auto w-[min(95%,1320px)]">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-white/15">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.09em] text-white/75 hover:text-[#ff835b] transition-colors"
            >
              <ChevronLeft size={16} /> Todas las guías
            </Link>
            <div className="flex items-center gap-4 text-xs text-white/70">
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={13} /> {post.date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <User size={13} /> Equipo ActivaQR
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 order-2 lg:order-1">
              <span className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.1em] text-[#ff835b] mb-4">
                <span className="w-2.5 h-2.5 rounded-full bg-[#f66739]" />
                {post.category}
              </span>
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.055em] leading-[1.03] text-[#fffef8]">
                {post.title}
              </h1>
              <p className="mt-5 text-base sm:text-xl text-[#c9d5eb] leading-relaxed max-w-2xl">
                {post.excerpt}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href={editorialTarget.ruta}
                  className="inline-flex items-center gap-2 rounded-full bg-[#cc4219] hover:bg-[#b93913] text-white px-6 py-3 text-sm sm:text-base font-semibold transition-colors"
                >
                  <span>{editorialTarget.accion}</span>
                  <ArrowUpRight size={17} />
                </Link>
                <span className="text-xs sm:text-sm text-white/70">
                  {editorialTarget.label}
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 order-1 lg:order-2">
              <div className="rounded-[24px] overflow-hidden border border-white/15 bg-[#0a1335] shadow-[0_24px_60px_rgba(0,0,0,0.4)] aspect-[16/11]">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1 py-14 sm:py-20 px-5 sm:px-8">
        <article className="mx-auto w-[min(100%,860px)]">
          <div className="text-[#2f3b54] space-y-6 leading-[1.78] text-[17px] sm:text-[18px]">
            {blocks.map((trimmed, i) => {
              const isCtaPosition = i === ctaIndex;
              const ctaComponent = isCtaPosition ? (
                <MarketingCTA
                  title="Da el siguiente paso en tu negocio"
                  description="Lleva esta guía a la práctica con una solución ActivaQR lista para compartir por QR y WhatsApp."
                  href={editorialTarget.ruta}
                  ctaLabel={editorialTarget.accion}
                  planLabel={editorialTarget.label}
                />
              ) : null;

              if (trimmed.startsWith("# ") && !trimmed.startsWith("## ")) {
                return <React.Fragment key={i}>{ctaComponent}</React.Fragment>;
              }

              if (trimmed.startsWith("## ")) {
                return (
                  <React.Fragment key={i}>
                    {ctaComponent}
                    <h2 className="text-2xl sm:text-4xl font-bold text-[#001549] tracking-[-0.045em] leading-[1.1] pt-6 border-t border-[#001549]/12">
                      {renderInline(trimmed.replace("## ", ""))}
                    </h2>
                  </React.Fragment>
                );
              }

              if (trimmed.startsWith("### ")) {
                return (
                  <React.Fragment key={i}>
                    {ctaComponent}
                    <h3 className="text-xl sm:text-2xl font-bold text-[#001549] tracking-[-0.03em] pt-2">
                      {renderInline(trimmed.replace("### ", ""))}
                    </h3>
                  </React.Fragment>
                );
              }

              if (trimmed === "---") {
                return (
                  <React.Fragment key={i}>
                    {ctaComponent}
                    <hr className="border-t border-[#001549]/15 my-8" />
                  </React.Fragment>
                );
              }

              if (trimmed.includes("|") && trimmed.split("\n").length > 2) {
                const rows = trimmed
                  .split("\n")
                  .filter((r) => !r.match(/^[\|\s-]+$/));
                return (
                  <React.Fragment key={i}>
                    {ctaComponent}
                    <div className="overflow-x-auto my-8 rounded-[20px] border border-[#001549]/15 bg-white">
                      <table className="w-full border-collapse text-left">
                        <tbody>
                          {rows.map((row, ri) => (
                            <tr
                              key={ri}
                              className={
                                ri === 0
                                  ? "bg-[#001549] text-[#fffef8] font-semibold"
                                  : "border-b border-[#001549]/10 last:border-b-0"
                              }
                            >
                              {row
                                .split("|")
                                .filter((c) => c.trim())
                                .map((cell, ci) => (
                                  <td key={ci} className="p-4 text-sm sm:text-base">
                                    {renderInline(cell.trim())}
                                  </td>
                                ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </React.Fragment>
                );
              }

              if (
                trimmed
                  .split("\n")
                  .every(
                    (l) => l.trim().startsWith("* ") || l.trim().startsWith("- ")
                  )
              ) {
                return (
                  <React.Fragment key={i}>
                    {ctaComponent}
                    <ul className="space-y-3 list-none bg-white rounded-[22px] p-6 border border-[#001549]/10">
                      {trimmed.split("\n").map((li, liidx) => (
                        <li key={liidx} className="flex items-start gap-3">
                          <span className="text-[#f66739] mt-1.5 text-xs">●</span>
                          <span>{renderInline(li.replace(/^[\*-]\s*/, ""))}</span>
                        </li>
                      ))}
                    </ul>
                  </React.Fragment>
                );
              }

              if (
                trimmed.split("\n").every((l) => /^\d+\.\s/.test(l.trim()))
              ) {
                return (
                  <React.Fragment key={i}>
                    {ctaComponent}
                    <ol className="space-y-4 bg-white rounded-[22px] p-6 border border-[#001549]/10">
                      {trimmed.split("\n").map((li, liidx) => (
                        <li key={liidx} className="flex items-start gap-4">
                          <span className="bg-[#001549] text-[#fffef8] w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                            {liidx + 1}
                          </span>
                          <span>{renderInline(li.replace(/^\d+\.\s*/, ""))}</span>
                        </li>
                      ))}
                    </ol>
                  </React.Fragment>
                );
              }

              return (
                <React.Fragment key={i}>
                  {ctaComponent}
                  <p>{renderInline(trimmed)}</p>
                </React.Fragment>
              );
            })}
          </div>

          {relatedPosts.length > 0 && (
            <section className="mt-16 pt-12 border-t border-[#001549]/15">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-[#cc4219] mb-2">
                <span className="w-2 h-2 rounded-full bg-[#f66739]" />
                Sigue leyendo
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.04em] text-[#001549] mb-7">
                Guías relacionadas
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                {relatedPosts.map((rp) => (
                  <Link
                    key={rp.slug}
                    href={`/blog/${rp.slug}`}
                    className="group bg-white rounded-[24px] overflow-hidden border border-[#001549]/12 hover:border-[#f66739] transition-all hover:-translate-y-1 flex flex-col"
                  >
                    <div className="aspect-video overflow-hidden bg-[#02051b]">
                      <img
                        src={rp.image}
                        alt={rp.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#cc4219]">
                        {rp.category}
                      </span>
                      <h3 className="text-lg font-bold text-[#001549] mt-2 leading-snug tracking-[-0.03em] group-hover:text-[#cc4219] transition-colors">
                        {rp.title}
                      </h3>
                      <span className="mt-4 pt-3 border-t border-[#001549]/10 inline-flex items-center gap-1.5 text-sm font-semibold text-[#001549] group-hover:text-[#cc4219]">
                        Leer guía <ArrowUpRight size={15} />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>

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
          <h1>{post.title}</h1>
          <p>Categoría: {post.category}</p>
          <p>Fecha: {post.date}</p>
          <p>Palabras clave: {post.keywords}</p>
          <div>{post.content}</div>
        </div>
      </main>

      <footer className="bg-[#02051b] text-[#fffef8] py-16 px-5 sm:px-8">
        <div className="mx-auto w-[min(95%,1320px)]">
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.055em] leading-[1.02] mb-7">
            Que vuelvan a{" "}
            <em className="italic font-serif text-[#ff835b] font-normal">
              encontrarte.
            </em>
          </h2>
          <Link
            href={editorialTarget.ruta}
            className="inline-flex items-center gap-2 rounded-full bg-[#cc4219] hover:bg-[#b93913] text-white px-7 py-3.5 font-semibold text-sm sm:text-base transition-colors"
          >
            <span>{editorialTarget.accion}</span>
            <ArrowUpRight size={18} />
          </Link>
          <nav
            aria-label="Pie de página"
            className="mt-14 pt-6 border-t border-white/15 flex flex-wrap gap-5 text-sm text-white/80"
          >
            <Link href="/" className="mr-auto font-bold text-base text-white">
              ActivaQR ↑
            </Link>
            <Link href="/blog" className="hover:text-[#ff835b]">
              Todas las guías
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

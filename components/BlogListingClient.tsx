"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BLOG_CATEGORIES, BLOG_POSTS } from "@/lib/blog-data";
import { ArrowUpRight, Calendar, Search, X } from "lucide-react";

export default function BlogListingClient() {
  const [activeCategory, setActiveCategory] = useState<string>("Todos");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return BLOG_POSTS.filter((post) => {
      if (post.slug === "propuesta-colaboracion-feria-loja-197") return false;
      const matchesCategory =
        activeCategory === "Todos" || post.category === activeCategory;
      const matchesSearch =
        q === "" ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const featuredPost = filteredPosts[0];
  const restPosts = filteredPosts.slice(1);

  return (
    <>
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-5 mb-14 pb-8 border-b border-[#001549]/15">
        <div className="flex gap-2 flex-wrap">
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold tracking-[-0.01em] transition-colors border ${
                activeCategory === cat
                  ? "bg-[#001549] text-[#fffef8] border-[#001549]"
                  : "bg-white text-[#001549]/75 border-[#001549]/15 hover:border-[#f66739] hover:text-[#cc4219]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search
            size={16}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#001549]/40"
          />
          <input
            type="text"
            placeholder="Buscar guías..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-10 py-2.5 rounded-full border border-[#001549]/20 bg-white text-[#001549] text-sm font-medium focus:outline-none focus:border-[#f66739] placeholder:text-[#001549]/40"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Limpiar búsqueda"
              onClick={() => setSearchQuery("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#001549]/45 hover:text-[#cc4219]"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {filteredPosts.length === 0 && (
        <div className="text-center py-20 rounded-[26px] bg-white border border-[#001549]/10">
          <h3 className="text-2xl font-bold text-[#001549] mb-2">
            Sin resultados
          </h3>
          <p className="text-[#44516b]">
            Intenta con otra búsqueda o cambia de categoría.
          </p>
        </div>
      )}

      {featuredPost && (
        <Link
          href={`/blog/${featuredPost.slug}`}
          className="block mb-12 group"
        >
          <article className="bg-white rounded-[28px] overflow-hidden border border-[#001549]/12 grid md:grid-cols-2 hover:border-[#f66739] transition-colors shadow-[0_18px_45px_rgba(0,21,73,0.06)]">
            <div className="aspect-[16/10] md:aspect-auto overflow-hidden relative bg-[#02051b]">
              <img
                src={featuredPost.image}
                alt={featuredPost.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-8 md:p-11 flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#cc4219]">
                  {featuredPost.category}
                </span>
                <span className="text-[#44516b] text-xs flex items-center gap-1">
                  <Calendar size={12} /> {featuredPost.date}
                </span>
              </div>
              <h2 className="text-2xl md:text-4xl font-bold text-[#001549] mb-4 leading-[1.08] tracking-[-0.04em] group-hover:text-[#cc4219] transition-colors">
                {featuredPost.title}
              </h2>
              <p className="text-[#44516b] mb-6 leading-relaxed">
                {featuredPost.excerpt}
              </p>
              <span className="inline-flex items-center gap-1.5 text-[#001549] font-semibold text-sm group-hover:text-[#cc4219]">
                Leer guía completa <ArrowUpRight size={17} />
              </span>
            </div>
          </article>
        </Link>
      )}

      {restPosts.length > 0 && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group bg-white rounded-[24px] overflow-hidden border border-[#001549]/12 hover:border-[#f66739] transition-all hover:-translate-y-1 flex flex-col"
            >
              <div className="aspect-video overflow-hidden relative bg-[#02051b]">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center justify-between gap-2 mb-3 text-xs">
                  <span className="font-bold uppercase tracking-[0.08em] text-[#cc4219]">
                    {post.category}
                  </span>
                  <span className="text-[#44516b] flex items-center gap-1">
                    <Calendar size={11} /> {post.date}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-[#001549] mb-2.5 leading-snug tracking-[-0.03em] group-hover:text-[#cc4219] transition-colors">
                  {post.title}
                </h3>

                <p className="text-sm text-[#44516b] leading-relaxed line-clamp-3 mb-5 flex-1">
                  {post.excerpt}
                </p>

                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#001549] group-hover:text-[#cc4219] pt-3 border-t border-[#001549]/10">
                  Leer guía <ArrowUpRight size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

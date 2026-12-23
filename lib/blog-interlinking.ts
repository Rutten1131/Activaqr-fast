import articulos from "@/.agent/skills/activaqr-interlinking/references/articulos.json";
import rutas from "@/.agent/skills/activaqr-home/references/rutas.json";
import { BLOG_POSTS, type BlogPost } from "@/lib/blog-data";

export interface EditorialLinkTarget {
  ruta: string;
  accion: string;
  label: string;
}

const DESTINATION_LABELS: Record<string, string> = {
  home: "Explorar soluciones ActivaQR",
  digital: "Contacto Digital · $35 USD/año",
  business: "Contacto Business · $100 USD/año",
  catalogo: "Business + Catálogo · $200 USD/año",
  web: "Sitio Web Completo · $1,000 USD",
};

export function getEditorialTargetForSlug(slug: string): EditorialLinkTarget {
  const entry = articulos.find((item) => item.slug === slug);
  const key = (entry?.destino ?? "digital") as keyof typeof rutas;
  const routeInfo = rutas[key] ?? rutas.digital;

  return {
    ruta: routeInfo.ruta,
    accion: routeInfo.accion,
    label: DESTINATION_LABELS[key] ?? DESTINATION_LABELS.digital,
  };
}

export function getEditorialRelatedPosts(slug: string): BlogPost[] {
  const entry = articulos.find((item) => item.slug === slug);
  const relatedIds = entry?.relacionados ?? [];

  const matched = relatedIds
    .map((id) => articulos.find((a) => a.id === id)?.slug)
    .filter((relSlug): relSlug is string => Boolean(relSlug))
    .map((relSlug) => BLOG_POSTS.find((p) => p.slug === relSlug))
    .filter((post): post is BlogPost => Boolean(post));

  if (matched.length >= 2) {
    return matched.slice(0, 2);
  }

  const fallback = BLOG_POSTS.filter(
    (p) =>
      p.slug !== slug &&
      p.slug !== "propuesta-colaboracion-feria-loja-197" &&
      !matched.some((m) => m.slug === p.slug)
  ).slice(0, 2 - matched.length);

  return [...matched, ...fallback];
}


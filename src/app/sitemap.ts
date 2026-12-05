import type { MetadataRoute } from "next";

type Entry = { link?: string; modified?: string; slug?: string; meta?: Record<string, string> };
const api = (process.env.WORDPRESS_REST_API || "https://metrosteel.co.id/wp-json/wp/v2").replace(/\/$/, "");
const excluded = new Set(["sample-page", "page-dev", "tes-dev", "tesdev", "infogoogle", "waadmin", "belanja", "cart", "shop", "my-account", "sitemaps-metro-steel-indonesia", "libur-lebaran", "promo-juli-2023"]);

async function entries(type: "pages" | "posts"): Promise<Entry[]> {
  try {
    const response = await fetch(`${api}/${type}?status=publish&per_page=100&_fields=link,modified,slug,meta`, { next: { revalidate: 3600 } });
    return response.ok ? (await response.json()) as Entry[] : [];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, posts] = await Promise.all([entries("pages"), entries("posts")]);
  return [...pages, ...posts]
    .filter(item => item.link && item.slug && !excluded.has(item.slug) && item.meta?.["_yoast_wpseo_meta-robots-noindex"] !== "1")
    .map(item => ({ url: item.link as string, lastModified: item.modified ? new Date(item.modified) : undefined }));
}

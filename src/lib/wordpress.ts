const WP_API = (process.env.WORDPRESS_REST_API || "https://metrosteel.co.id/wp-json/wp/v2").replace(/\/$/, "");

export type WpContent = {
  id: number;
  slug: string;
  link: string;
  date: string;
  modified: string;
  type?: string;
  title: { rendered: string };
  content: { rendered: string; protected?: boolean };
  excerpt?: { rendered: string };
  featured_media?: number;
  yoast_head_json?: {
    title?: string;
    description?: string;
    canonical?: string;
    robots?: { index?: string; follow?: string };
    og_title?: string;
    og_description?: string;
    og_url?: string;
    og_image?: Array<{ url: string; width?: number; height?: number; type?: string }>;
    twitter_card?: string;
  };
  _embedded?: {
    "wp:featuredmedia"?: Array<{
      source_url?: string;
      alt_text?: string;
      media_details?: { width?: number; height?: number };
    }>;
  };
};

async function wpFetch<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${WP_API}${path}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 300 },
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export function decodeHtml(value = "") {
  return value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp|hellip|ndash|mdash|rsquo|lsquo|rdquo|ldquo);/gi, (entity, code: string) => {
    const named: Record<string, string> = {
      amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
      hellip: "…", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“",
    };
    if (code[0] === "#") {
      const hex = code[1]?.toLowerCase() === "x";
      const number = Number.parseInt(code.slice(hex ? 2 : 1), hex ? 16 : 10);
      return Number.isFinite(number) ? String.fromCodePoint(number) : entity;
    }
    return named[code.toLowerCase()] ?? entity;
  });
}

export async function getWpPageById(id: number) {
  return wpFetch<WpContent>(`/pages/${id}?_embed=1&_fields=id,slug,link,date,modified,title,content,excerpt,featured_media,yoast_head_json,_embedded`);
}

export async function getWpContentBySlug(slug: string): Promise<WpContent | null> {
  const safeSlug = encodeURIComponent(slug);
  const fields = "_fields=id,slug,link,date,modified,title,content,excerpt,featured_media,yoast_head_json,_embedded";
  const pages = await wpFetch<WpContent[]>(`/pages?slug=${safeSlug}&_embed=1&${fields}`);
  if (pages?.[0]) return pages[0];
  const posts = await wpFetch<WpContent[]>(`/posts?slug=${safeSlug}&_embed=1&${fields}`);
  return posts?.[0] ?? null;
}

export async function getWpPosts(perPage = 100) {
  return (await wpFetch<WpContent[]>(`/posts?status=publish&per_page=${perPage}&orderby=date&order=desc&_embed=1&_fields=id,slug,link,date,modified,title,excerpt,featured_media,_embedded`)) ?? [];
}

export function getFeaturedImage(item: WpContent) {
  return item._embedded?.["wp:featuredmedia"]?.[0] ?? null;
}

export function getWpMetadata(item: WpContent) {
  const seo = item.yoast_head_json;
  const title = decodeHtml(seo?.title || item.title?.rendered || "Metro Steel");
  const description = decodeHtml(seo?.description || item.excerpt?.rendered?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() || "Informasi produk dan layanan Metro Steel Bandung.");
  const image = seo?.og_image?.[0]?.url || getFeaturedImage(item)?.source_url;
  return {
    title,
    description,
    alternates: { canonical: seo?.canonical || item.link },
    openGraph: {
      title: decodeHtml(seo?.og_title || title),
      description: decodeHtml(seo?.og_description || description),
      url: seo?.og_url || item.link,
      type: item.type === "post" ? "article" as const : "website" as const,
      ...(image ? { images: [{ url: image }] } : {}),
    },
    ...(image ? { twitter: { card: "summary_large_image" as const, images: [image] } } : {}),
  };
}

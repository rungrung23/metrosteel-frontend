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

type WpMedia = { id: number; source_url: string; alt_text?: string };

function shortcodeAttribute(attributes: string, key: string) {
  const pattern = new RegExp("(?:^|\\s)" + key + "\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)'|&#8221;([^&#]*?)&#8243;|([^\\s\\]]+))", "i");
  const match = attributes.match(pattern);
  return decodeHtml(match?.[1] ?? match?.[2] ?? match?.[3] ?? match?.[4] ?? "");
}

function escapeAttribute(value: string) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

export async function expandLegacyShortcodes(item: WpContent) {
  let html = item.content?.rendered || "";
  const shortcodeMatches = [...html.matchAll(/\[(ux_gallery|ux_image|ux_banner)\b([^\]]*)\]/gi)];
  const mediaIds = new Set<number>();
  for (const match of shortcodeMatches) {
    const kind = match[1].toLowerCase();
    const raw = kind === "ux_gallery" ? shortcodeAttribute(match[2], "ids") : shortcodeAttribute(match[2], kind === "ux_image" ? "id" : "bg");
    for (const token of raw.split(",")) {
      const id = Number.parseInt(token.trim(), 10);
      if (Number.isInteger(id) && id > 0) mediaIds.add(id);
    }
  }

  let media = new Map<number, WpMedia>();
  if (mediaIds.size) {
    const include = [...mediaIds].join(",");
    const found = await wpFetch<WpMedia[]>("/media?include=" + include + "&per_page=100&_fields=id,source_url,alt_text");
    media = new Map((found || []).map(entry => [entry.id, entry]));
  }

  for (const match of shortcodeMatches) {
    const kind = match[1].toLowerCase();
    const attributes = match[2];
    if (kind === "ux_gallery") {
      const ids = shortcodeAttribute(attributes, "ids").split(",").map(value => Number.parseInt(value.trim(), 10)).filter(Number.isInteger);
      const figures = ids.map(id => {
        const image = media.get(id);
        return image ? '<figure><img src="' + escapeAttribute(image.source_url) + '" alt="' + escapeAttribute(image.alt_text || "") + '" loading="lazy"></figure>' : "";
      }).join("");
      html = html.replace(match[0], '<div class="wp-gallery">' + figures + "</div>");
    } else if (kind === "ux_image") {
      const id = Number.parseInt(shortcodeAttribute(attributes, "id"), 10);
      const image = media.get(id);
      html = html.replace(match[0], image ? '<figure class="wp-inline-image"><img src="' + escapeAttribute(image.source_url) + '" alt="' + escapeAttribute(image.alt_text || "") + '" loading="lazy"></figure>' : "");
    }
  }

  html = html.replace(/\[ux_banner\b([^\]]*)\]/gi, (_tag, attributes: string) => {
    const id = Number.parseInt(shortcodeAttribute(attributes, "bg"), 10);
    const image = media.get(id);
    return image ? '<section class="wp-ux-banner" style="background-image:url(\'' + escapeAttribute(image.source_url) + '\')">' : '<section class="wp-ux-banner">';
  });
  html = html.replace(/\[\/ux_banner\]/gi, "</section>");
  html = html.replace(/\[text_box\b[^\]]*\]/gi, '<div class="wp-ux-textbox">').replace(/\[\/text_box\]/gi, "</div>");
  html = html.replace(/\[row\b[^\]]*\]/gi, '<div class="wp-row">').replace(/\[\/row\]/gi, "</div>");
  html = html.replace(/\[col\b([^\]]*)\]/gi, (_tag, attributes: string) => {
    const span = Number.parseInt(shortcodeAttribute(attributes, "span"), 10);
    const width = span > 0 && span <= 12 ? (span / 12) * 100 : 100;
    return '<div class="wp-col" style="--wp-col-width:' + width + '%">';
  }).replace(/\[\/col\]/gi, "</div>");
  html = html.replace(/\[gap\b([^\]]*)\]/gi, (_tag, attributes: string) => {
    const height = shortcodeAttribute(attributes, "height");
    const safeHeight = /^\d+(?:\.\d+)?(?:px|rem|em|vh)?$/.test(height) ? height : "24px";
    return '<div class="wp-gap" style="height:' + safeHeight + '"></div>';
  });
  html = html.replace(/\[ux_slider\b[^\]]*\]/gi, '<div class="wp-slider">').replace(/\[\/ux_slider\]/gi, "</div>");
  html = html.replace(/\[accordion\]/gi, '<div class="wp-accordion">').replace(/\[\/accordion\]/gi, "</div>");
  html = html.replace(/\[accordion-item\b([^\]]*)\]/gi, (_tag, attributes: string) => '<details><summary>' + escapeAttribute(shortcodeAttribute(attributes, "title")) + "</summary>").replace(/\[\/accordion-item\]/gi, "</details>");
  html = html.replace(/\[title\b([^\]]*)\]/gi, (_tag, attributes: string) => "<h2>" + escapeAttribute(shortcodeAttribute(attributes, "text")) + "</h2>");
  html = html.replace(/\[button\b([^\]]*)\]/gi, (_tag, attributes: string) => {
    const label = escapeAttribute(shortcodeAttribute(attributes, "text") || "Selengkapnya");
    const href = shortcodeAttribute(attributes, "link");
    return href.startsWith("http") || href.startsWith("/") ? '<a class="wp-shortcode-button" href="' + escapeAttribute(href) + '">' + label + "</a>" : '<span class="wp-shortcode-button">' + label + "</span>";
  });
  return html.replace(/\[\/?[a-zA-Z][^\]]*\]/g, "");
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

import type { WpContent } from "@/lib/wordpress";
import { decodeHtml, expandLegacyShortcodes, getFeaturedImage } from "@/lib/wordpress";

function removeLegacyGlobalElements(html: string) {
  // Remove legacy Elementor global header/menu blocks included in CMS page content.
  // Keep the page's own sections and content intact.
  html = html.replace(/<section\b[^>]*elementor-top-section[^>]*>[\s\S]*?<\/section>/gi, (section) => {
    const hasOldNavigation = section.includes("elementor-widget-nav-menu");
    const hasLogo = section.includes("elementor-widget-image");
    const hasOldChat = section.includes("elementor-widget-button");
    const isLegacyHeader = hasOldNavigation && hasLogo && hasOldChat;
    const isLegacyFloatingWhatsapp =
      section.includes("elementor-fixed") &&
      /Order\s+Via\s+Whatsapp|WA\s+Kami|api\.whatsapp\.com|wa\.me/i.test(section);
    return isLegacyHeader || isLegacyFloatingWhatsapp ? "" : section;
  });

  // Some old Elementor pages output their legacy menu as a nav element rather than a section.
  html = html.replace(/<nav\b[^>]*class="[^"]*(?:elementor-nav-menu|elementor-widget-nav-menu)[^"]*"[^>]*>[\s\S]*?<\/nav>/gi, "");
  // Elementor marks entrance-animated widgets as invisible until its frontend JS runs.
  // In a headless Next.js render that JS is intentionally not booted, so remove the
  // visibility gate while keeping the rest of the authored Elementor classes/styles.
  html = html.replace(/\\belementor-invisible\\b/g, "");
  return html;
}

export default async function WordPressContent({ item }: { item: WpContent }) {
  const featured = getFeaturedImage(item);
  const renderedContent = removeLegacyGlobalElements(await expandLegacyShortcodes(item));
  const elementor = item.content?.rendered?.includes("data-elementor-type");

  return (
    <main className={"wp-cms-page" + (item.slug === "portofolio" ? " wp-cms-page--portfolio" : "")}>
      {elementor && <>
        <link rel="stylesheet" href="https://metrosteel.co.id/wp-content/plugins/elementor/assets/css/frontend.min.css" />
        <link rel="stylesheet" href="https://metrosteel.co.id/wp-content/plugins/elementor-pro/assets/css/frontend.min.css" />
        <link rel="stylesheet" href={`https://metrosteel.co.id/wp-content/uploads/elementor/css/post-${item.id}.css`} />
      </>}
      {!elementor && <header className="wp-cms-heading">
        {featured?.source_url && <img src={featured.source_url} alt={featured.alt_text || decodeHtml(item.title.rendered)} />}
        <h1>{decodeHtml(item.title.rendered)}</h1>
      </header>}
      <article className="wp-cms-content" dangerouslySetInnerHTML={{ __html: renderedContent }} />
    </main>
  );
}

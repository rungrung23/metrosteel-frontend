import type { WpContent } from "@/lib/wordpress";
import { decodeHtml, expandLegacyShortcodes, getFeaturedImage } from "@/lib/wordpress";

function removeLegacyGlobalElements(html: string) {
  // Elementor's old site-wide header is embedded in the page content on every page.
  // The new Next.js header replaces it, so remove only the top-level section containing
  // the old logo + WordPress nav-menu + legacy Chat button.
  html = html.replace(/<section\\b[^>]*elementor-top-section[^>]*>[\\s\\S]*?<\\/section>/gi, (section) => {
    const isLegacyHeader =
      section.includes("elementor-widget-nav-menu") &&
      section.includes("elementor-widget-image") &&
      section.includes("elementor-widget-button");
    const isLegacyFloatingWhatsapp =
      section.includes("elementor-fixed") &&
      /Order\\s+Via\\s+Whatsapp|WA\\s+Kami|api\\.whatsapp\\.com|wa\\.me/i.test(section);
    return isLegacyHeader || isLegacyFloatingWhatsapp ? "" : section;
  });
  return html;
}

export default async function WordPressContent({ item }: { item: WpContent }) {
  const featured = getFeaturedImage(item);
  const renderedContent = removeLegacyGlobalElements(await expandLegacyShortcodes(item));
  const elementor = item.content?.rendered?.includes("data-elementor-type");
  return (
    <main className="wp-cms-page">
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

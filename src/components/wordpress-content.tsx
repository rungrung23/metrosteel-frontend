import type { WpContent } from "@/lib/wordpress";
import { decodeHtml, expandLegacyShortcodes, getFeaturedImage } from "@/lib/wordpress";

export default async function WordPressContent({ item }: { item: WpContent }) {
  const featured = getFeaturedImage(item);
  let renderedContent = await expandLegacyShortcodes(item);
  // The legacy Elementor homepage embeds its own header (logo, duplicate nav and chat CTA).
  // The Next.js layout already renders the new global header, so remove that legacy section.
  if (item.id === 3640) {
    renderedContent = renderedContent.replace(/<section\b(?=[^>]*data-id="7136bb7")[\s\S]*?<\/section>/i, "");
    renderedContent = renderedContent.replace(/<section\b(?=[^>]*data-id="d516de7")[\s\S]*?<\/section>/i, "");
    renderedContent = renderedContent.replace(/<section\b(?=[^>]*data-id="0f674e3")[\s\S]*?<\/section>/i, "");
  }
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

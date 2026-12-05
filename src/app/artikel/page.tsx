import type { Metadata } from "next";
import Link from "next/link";
import { getWpPosts, decodeHtml, getFeaturedImage } from "@/lib/wordpress";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Artikel & Tips Konstruksi",
  description: "Artikel, panduan material, dan tips konstruksi dari Metro Steel Bandung.",
};

export default async function ArticlesPage() {
  const posts = await getWpPosts(100);
  return <main className="wrap">
    <div className="eyebrow">Wawasan Metro Steel</div>
    <h1 className="section-title">Artikel & Tips Konstruksi</h1>
    <p className="lead">Artikel dan informasi terbaru seputar material bangunan, besi, serta kebutuhan konstruksi.</p>
    <div className="wp-article-grid">
      {posts.map(post => {
        const image = getFeaturedImage(post);
        return <article className="wp-article-card" key={post.id}>
          {image?.source_url && <Link href={`/${post.slug}/`}><img src={image.source_url} alt={image.alt_text || decodeHtml(post.title.rendered)} loading="lazy" /></Link>}
          <div className="wp-article-card-body">
            <p className="wp-article-date">{new Date(post.date).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</p>
            <h2><Link href={`/${post.slug}/`}>{decodeHtml(post.title.rendered)}</Link></h2>
            <div className="wp-article-excerpt" dangerouslySetInnerHTML={{ __html: post.excerpt?.rendered || "" }} />
            <Link className="card-link" href={`/${post.slug}/`}>Baca artikel →</Link>
          </div>
        </article>;
      })}
    </div>
    {!posts.length && <p className="notice">Artikel WordPress belum dapat dimuat. Silakan periksa koneksi REST API.</p>}
  </main>;
}

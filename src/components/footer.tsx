import Link from "next/link";
import { menuLinks, serviceLinks, site } from "@/lib/site";

export default function Footer() {
  return <footer className="site-footer"><div className="footer-inner">
    <div><div className="brand" style={{color:"white",alignItems:"flex-start"}}><span className="brand-mark">M|S</span><span className="brand-name">CORP.</span></div><p>{site.tagline}. Konten halaman, artikel, gambar, dan metadata dikelola melalui WordPress.</p></div>
    <div><strong>Produk & Layanan</strong>{serviceLinks.map(s=><p key={s.href}><Link href={s.href}>{s.title}</Link></p>)}<p><Link href={menuLinks.blog.href}>Blogpost</Link></p></div>
    <div><strong>Hubungi Kami</strong><p>{site.address}</p><p><a href={site.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp {site.phoneDisplay}</a></p></div>
  </div><div style={{borderTop:"1px solid #ffffff22",padding:"16px 24px",textAlign:"center",fontSize:12,color:"#d5dced"}}>© {new Date().getFullYear()} Metro Steel · Staging website</div></footer>;
}

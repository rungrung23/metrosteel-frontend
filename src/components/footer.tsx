import Link from "next/link";
import { services, site } from "@/lib/site";

export default function Footer() {
  return <footer className="site-footer"><div className="footer-inner">
    <div><div className="logo-mark">M|S<span className="logo-sub">Corp.</span></div><p>{site.tagline}. Konten halaman, artikel, gambar, dan metadata dikelola melalui WordPress.</p></div>
    <div><strong>Halaman</strong>{services.slice(0,5).map(s=><p key={s.href}><Link href={s.href}>{s.title}</Link></p>)}</div>
    <div><strong>Hubungi Kami</strong><p>{site.address}</p><p><Link href={site.whatsapp}>Informasi kontak Metro Steel</Link></p></div>
  </div><div style={{borderTop:"1px solid #ffffff22",padding:"16px 24px",textAlign:"center",fontSize:12,color:"#d5dced"}}>© {new Date().getFullYear()} Metro Steel · Staging website</div></footer>;
}

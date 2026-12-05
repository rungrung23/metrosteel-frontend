import Link from "next/link";
import { menuLinks, serviceLinks, site } from "@/lib/site";

function Chevron() {
  return <svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12"><path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export default function Header() {
  return <header className="site-header">
    <div className="header-inner">
      <Link href="/" className="brand" aria-label="Metro Steel - Home">
        <span className="brand-mark">M|S</span><span className="brand-name">CORP.</span>
      </Link>
      <nav className="main-nav" aria-label="Navigasi utama">
        <Link className="nav-link" href={menuLinks.home.href}>Home</Link>
        <details className="nav-dropdown">
          <summary className="nav-link">{menuLinks.products.title}<Chevron /></summary>
          <div className="nav-submenu">
            <Link className="nav-sub-link nav-sub-parent" href={menuLinks.products.href}>Semua Produk & Layanan</Link>
            {serviceLinks.map(item => <Link className="nav-sub-link" href={item.href} key={item.href}>{item.title}</Link>)}
          </div>
        </details>
        <details className="nav-dropdown">
          <summary className="nav-link">{menuLinks.portfolio.title}<Chevron /></summary>
          <div className="nav-submenu">
            <Link className="nav-sub-link" href={menuLinks.portfolio.href}>Portofolio Proyek</Link>
            <Link className="nav-sub-link" href={menuLinks.blog.href}>{menuLinks.blog.title}</Link>
          </div>
        </details>
        <Link className="nav-link" href={menuLinks.contact.href}>Kontak Kami</Link>
      </nav>
      <a className="chat-button" href={site.whatsapp} target="_blank" rel="noopener noreferrer">Konsultasi Beli Besi <span aria-hidden="true">↗</span></a>
    </div>
  </header>;
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { menuLinks, serviceLinks, site } from "@/lib/site";

function Chevron() {
  return <svg aria-hidden="true" viewBox="0 0 12 12" width="12" height="12"><path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function WhatsAppIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="23" height="23" fill="currentColor"><path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.6 0 .3 5.3.3 11.8c0 2.1.6 4.1 1.6 5.9L.2 24l6.5-1.7a11.8 11.8 0 0 0 5.4 1.3h.1c6.5 0 11.8-5.3 11.8-11.8 0-3.1-1.2-6.1-3.5-8.3ZM12.2 21.6h-.1a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.9 1 1-3.8-.3-.4a9.8 9.8 0 1 1 8.7 4.8Zm5.4-7.3c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.5-1.6-.9-.8-1.6-1.8-1.8-2.1-.2-.3 0-.5.1-.6l.5-.6.3-.5c.1-.2 0-.4 0-.6-.1-.2-.7-1.7-.9-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.6s1.1 3 1.2 3.2c.2.2 2.2 3.4 5.4 4.8.8.3 1.4.5 1.9.6.8.2 1.5.2 2 .1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.3-.6-.5Z"/></svg>;
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMenu = () => setMobileOpen(false);

  return <header className="site-header">
    <div className="header-inner">
      <button className="mobile-menu-toggle" type="button" aria-label={mobileOpen ? "Tutup menu" : "Buka menu"} aria-expanded={mobileOpen} onClick={() => setMobileOpen(!mobileOpen)}>
        {mobileOpen ? <span className="hamburger-close">×</span> : <span className="hamburger-lines"><i /><i /><i /></span>}
      </button>
      <Link href="/" className="brand" aria-label="Metro Steel - Home" onClick={closeMenu}>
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
      <a className="mobile-whatsapp" href={site.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Chat WhatsApp Metro Steel"><WhatsAppIcon /></a>
    </div>
    {mobileOpen && <nav className="mobile-nav-panel" aria-label="Menu mobile">
      <Link href={menuLinks.home.href} onClick={closeMenu}>Home</Link>
      <details><summary>Produk & Layanan <Chevron /></summary><div className="mobile-submenu">
        <Link href={menuLinks.products.href} onClick={closeMenu}>Semua Produk & Layanan</Link>
        {serviceLinks.map(item => <Link href={item.href} key={item.href} onClick={closeMenu}>{item.title}</Link>)}
      </div></details>
      <details><summary>Portofolio <Chevron /></summary><div className="mobile-submenu">
        <Link href={menuLinks.portfolio.href} onClick={closeMenu}>Portofolio Proyek</Link>
        <Link href={menuLinks.blog.href} onClick={closeMenu}>Blogpost</Link>
      </div></details>
      <Link href={menuLinks.contact.href} onClick={closeMenu}>Kontak Kami</Link>
    </nav>}
  </header>;
}

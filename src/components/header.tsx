import Link from "next/link";
import { site } from "@/lib/site";

export default function Header() {
  return <header className="site-header">
    <div className="header-inner">
      <Link href="/" aria-label="Metro Steel homepage">
        <div className="logo-mark">M|S<span className="logo-sub">Corp.</span></div>
      </Link>
      <nav className="main-nav" aria-label="Navigasi utama">
        <Link href="/">Home</Link>
        <Link href="/harga-update-besi-dan-bahan-bangunan/">Harga Besi</Link>
        <Link href="/pasang-baja-ringan-di-metro-steel-aja/">Baja Ringan</Link>
        <Link href="/jasa-hotmix-aspal/">Hotmix | Aspal</Link>
        <Link href="/rental-alat-berat-metro-steel/">Rental Alat Berat</Link>
        <Link href="/portofolio/">Portofolio</Link>
        <Link href="/artikel/">Artikel</Link>
        <Link href="/kontak-kami-official-metro-steel/">Kontak</Link>
      </nav>
      <Link className="chat-button" href={site.whatsapp}>Kontak</Link>
    </div>
  </header>;
}

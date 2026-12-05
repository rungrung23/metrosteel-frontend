import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/header";
import Footer from "@/components/footer";
import Analytics from "@/components/analytics";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL("https://metrosteel.co.id"),
  title: { default: "Metro Steel | Toko Besi Bandung", template: "%s | Metro Steel" },
  description: "Informasi produk besi, bahan bangunan, layanan konstruksi, dan kontak Metro Steel Bandung.",
  robots: { index: false, follow: false, noarchive: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body><Analytics /><Header />{children}<Footer /><a className="mobile-chat" href={site.whatsapp} target="_blank" rel="noopener noreferrer">Konsultasi Beli Besi via WhatsApp</a></body></html>;
}

import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/header";
import Analytics from "@/components/analytics";

export const metadata: Metadata = {
  metadataBase: new URL("https://metrosteel.co.id"),
  title: { default: "Metro Steel | Toko Besi Bandung", template: "%s | Metro Steel" },
  description: "Informasi produk besi, bahan bangunan, layanan konstruksi, dan kontak Metro Steel Bandung.",
  robots: { index: false, follow: false, noarchive: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body><Analytics /><Header />{children}</body></html>;
}

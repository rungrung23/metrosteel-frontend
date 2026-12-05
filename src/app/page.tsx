import type { Metadata } from "next";
import { getWpPageById, getWpMetadata } from "@/lib/wordpress";
import WordPressContent from "@/components/wordpress-content";
import HomeSlider from "@/components/home-slider";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getWpPageById(3640);
  return page ? getWpMetadata(page) : { title: "Metro Steel | Toko Besi Bandung" };
}

export default async function HomePage() {
  const page = await getWpPageById(3640);
  if (!page) return <main className="wrap"><h1>Metro Steel</h1><p className="notice">Konten homepage belum dapat dimuat dari WordPress. Periksa koneksi REST API.</p></main>;
  return <><HomeSlider /><WordPressContent item={page} /></>;
}

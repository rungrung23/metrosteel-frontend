import type { Metadata } from "next";
import PageLayout from "@/components/page-layout";
import WordPressContent from "@/components/wordpress-content";
import PriceTables from "./price-tables";
import { getWpContentBySlug, getWpMetadata } from "@/lib/wordpress";

export const revalidate = 60;

async function getTables() {
  const base = process.env.WORDPRESS_API_URL || "https://metrosteel.co.id/wp-json/metrosteel/v1";
  try {
    const res = await fetch(`${base}/price-tables`, { next: { revalidate: 60 } });
    if (!res.ok) return { tables: [], error: `API WordPress merespons ${res.status}.` };
    const json = await res.json();
    const tables = Array.isArray(json.tables) ? json.tables : Array.isArray(json.data) ? json.data : [];
    return { tables, error: tables.length ? "" : "Format respons API belum dikenali." };
  } catch {
    return { tables: [], error: "Belum bisa terhubung ke API harga WordPress." };
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await getWpContentBySlug("harga-update-besi-dan-bahan-bangunan");
  return page ? getWpMetadata(page) : { title: "Harga Update Besi dan Bahan Bangunan" };
}

export default async function PricePage() {
  const [page, { tables, error }] = await Promise.all([
    getWpContentBySlug("harga-update-besi-dan-bahan-bangunan"),
    getTables(),
  ]);
  return <>
    {page && <WordPressContent item={page} />}
    <PageLayout title="Daftar Harga Besi dan Bahan Bangunan" description="Data harga disinkronkan dari WordPress TablePress. Perubahan harga tetap dilakukan melalui dashboard WordPress.">
      <PriceTables tables={tables} error={error} />
    </PageLayout>
  </>;
}

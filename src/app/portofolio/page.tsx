import type { Metadata } from "next";
import { notFound } from "next/navigation";
import WordPressContent from "@/components/wordpress-content";
import { getWpContentBySlug, getWpMetadata } from "@/lib/wordpress";

export const revalidate = 300;
const slug = "portofolio";
export async function generateMetadata(): Promise<Metadata> {
  const item = await getWpContentBySlug(slug);
  return item ? getWpMetadata(item) : { title: "Portofolio" };
}
export default async function PortfolioPage() {
  const item = await getWpContentBySlug(slug);
  if (!item) notFound();
  return <WordPressContent item={item} />;
}

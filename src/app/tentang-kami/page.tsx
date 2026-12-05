import type { Metadata } from "next";
import { notFound } from "next/navigation";
import WordPressContent from "@/components/wordpress-content";
import { getWpContentBySlug, getWpMetadata } from "@/lib/wordpress";

export const revalidate = 300;
const slug = "tentang-kami";
export async function generateMetadata(): Promise<Metadata> {
  const item = await getWpContentBySlug(slug);
  return item ? getWpMetadata(item) : { title: "Tentang Kami" };
}
export default async function AboutPage() {
  const item = await getWpContentBySlug(slug);
  if (!item) notFound();
  return <WordPressContent item={item} />;
}

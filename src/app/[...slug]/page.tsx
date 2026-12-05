import type { Metadata } from "next";
import { notFound } from "next/navigation";
import WordPressContent from "@/components/wordpress-content";
import { getWpContentBySlug, getWpMetadata } from "@/lib/wordpress";

export const revalidate = 300;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string[] }> };

async function resolveContent(params: Props["params"]) {
  const { slug } = await params;
  if (!slug?.length) return null;
  return getWpContentBySlug(slug.join("/"));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await resolveContent(params);
  if (!item) return { title: "Halaman tidak ditemukan | Metro Steel" };
  return getWpMetadata(item);
}

export default async function WordPressRoute({ params }: Props) {
  const item = await resolveContent(params);
  if (!item) notFound();
  return <WordPressContent item={item} />;
}

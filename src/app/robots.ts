import type { MetadataRoute } from "next";

// Staging must never be indexed. Remove this block and the root noindex metadata only during the approved production cutover.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}

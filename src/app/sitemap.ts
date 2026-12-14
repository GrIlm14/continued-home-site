import type { MetadataRoute } from "next";
import { getSitemapEntries } from "@/lib/queries";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

/**
 * Sitemap: published, indexable content only. Drafts, archived and
 * noindex content are excluded by the query.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = [
    { path: "/", lastmod: new Date() },
    { path: "/shop", lastmod: new Date() },
    { path: "/contact" },
    { path: "/privacy" },
    { path: "/affiliate-disclosure" },
    { path: "/terms" },
  ];

  let entries: { path: string; lastmod?: Date }[] = [];
  try {
    entries = await getSitemapEntries();
  } catch {
    // Database unavailable at build time: ship static pages only.
  }

  const all = [...staticPages, ...entries];
  return all.map((entry) => ({
    url: `${SITE_URL}${entry.path === "/" ? "" : entry.path}`,
    lastModified: entry.lastmod,
    changeFrequency: entry.path === "/" ? ("daily" as const) : ("weekly" as const),
  }));
}
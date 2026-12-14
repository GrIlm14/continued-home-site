import { NextResponse } from "next/server";
import { searchAll } from "@/lib/queries";
import { getMediaById } from "@/lib/queries";

export const dynamic = "force-dynamic";

/**
 * Combined search index: articles, products and collections in one place.
 * Requires no external search service — plain Postgres ILIKE/tsquery.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").slice(0, 200);
  if (q.trim().length < 2) {
    return NextResponse.json([]);
  }

  const results = await searchAll(q);
  const out: {
    type: string;
    title: string;
    description?: string | null;
    href: string;
    imageUrl?: string | null;
  }[] = [];

  for (const a of results.articles) {
    const hero = a.heroMediaId ? await getMediaById(a.heroMediaId) : null;
    out.push({
      type: "Article",
      title: a.title,
      description: a.excerpt,
      href: `/${a.slug}`,
      imageUrl: hero ? `/api/media/${hero.s3Key}` : null,
    });
  }
  for (const p of results.products) {
    const m = p.mediaId ? await getMediaById(p.mediaId) : null;
    out.push({
      type: "Product",
      title: p.brand ? `${p.name} — ${p.brand}` : p.name,
      description: p.description,
      href: `/shop?q=${encodeURIComponent(p.name)}`,
      imageUrl: m ? `/api/media/${m.s3Key}` : null,
    });
  }
  for (const c of results.collections) {
    const m = c.imageMediaId ? await getMediaById(c.imageMediaId) : null;
    out.push({
      type: "Collection",
      title: c.title,
      description: c.description,
      href: `/shop?collection=${c.id}`,
      imageUrl: m ? `/api/media/${m.s3Key}` : null,
    });
  }

  return NextResponse.json(out.slice(0, 30));
}
import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";

export const dynamic = "force-dynamic";

/**
 * Affiliate click gateway. Records a first-party click event (product,
 * referring article/collection, placement, timestamp) BEFORE redirecting,
 * then 302s to the stored affiliate URL. The destination is never taken
 * from the query string — open-redirect safe. Only http(s) destinations
 * are honored.
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ productId: string }> },
) {
  const { productId } = await params;
  const id = Number.parseInt(productId, 10);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const url = new URL(req.url);
  const articleId = Number.parseInt(url.searchParams.get("a") ?? "", 10);
  const collectionId = Number.parseInt(url.searchParams.get("c") ?? "", 10);
  const placement = (url.searchParams.get("p") ?? "").slice(0, 100) || null;

  const database = db();
  const rows = await database
    .select({
      affiliateUrl: schema.products.affiliateUrl,
      destinationUrl: schema.products.destinationUrl,
      status: schema.products.status,
    })
    .from(schema.products)
    .where(eq(schema.products.id, id))
    .limit(1);

  const product = rows[0];
  if (!product || product.status !== "active") notFound();

  // Prefer the affiliate URL; fall back to the plain destination.
  const target = product.affiliateUrl || product.destinationUrl;
  if (!target) notFound();

  // Validate the scheme: only http(s) may be redirected to.
  let parsed: URL;
  try {
    parsed = new URL(target);
  } catch {
    notFound();
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    notFound();
  }

  // Record the click. Fire-and-forget relative to the redirect: a tracking
  // failure must never break the shopper's journey.
  try {
    await database.insert(schema.affiliateClicks).values({
      productId: id,
      articleId: Number.isInteger(articleId) && articleId > 0 ? articleId : null,
      collectionId:
        Number.isInteger(collectionId) && collectionId > 0 ? collectionId : null,
      placement,
      referrer: req.headers.get("referer")?.slice(0, 500) ?? null,
    });
  } catch {
    /* tracking is best-effort */
  }

  redirect(parsed.toString());
}
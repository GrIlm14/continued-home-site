import { NextResponse } from "next/server";
import { getShopProducts, getMediaById } from "@/lib/queries";

export const dynamic = "force-dynamic";

/**
 * Shop product grid API backing the client-side Shop controls: category
 * selection, search and Load More all filter instantly without page
 * reloads or URL navigation.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const categoryId = Number.parseInt(url.searchParams.get("category") ?? "", 10);
  const collectionId = Number.parseInt(
    url.searchParams.get("collection") ?? "",
    10,
  );
  const q = url.searchParams.get("q") ?? "";
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") ?? "1", 10) || 1);
  const limit = 12;

  const result = await getShopProducts({
    categoryId: Number.isInteger(categoryId) && categoryId > 0 ? categoryId : undefined,
    collectionId:
      Number.isInteger(collectionId) && collectionId > 0 ? collectionId : undefined,
    search: q,
    offset: (page - 1) * limit,
    limit,
  });

  const products = await Promise.all(
    result.rows.map(async (p) => {
      const m = p.mediaId ? await getMediaById(p.mediaId) : null;
      const variants =
        (m?.variants as { width: number; key: string }[] | null) ?? [];
      const sorted = [...variants].sort((a, b) => a.width - b.width);
      let key = m?.s3Key ?? null;
      for (const v of sorted) {
        if (v.width >= 480) {
          key = v.key;
          break;
        }
      }
      return {
        id: p.id,
        name: p.name,
        brand: p.brand,
        description: p.description,
        imageUrl: key ? `/api/media/${key}` : null,
      };
    }),
  );

  return NextResponse.json({
    products,
    total: result.total,
    page,
    hasMore: page * limit < result.total,
  });
}
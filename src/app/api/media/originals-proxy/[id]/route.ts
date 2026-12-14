import "drizzle-orm";
import "@/db";
import {getMediaById} from "@/lib/queries";

export const dynamic = "force-dynamic";

/**
 * Original-image proxy for admin pickers: /api/media/originals-proxy/[id]
 * streams the stored original (or its largest variant) for a media row.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const mediaId = Number.parseInt(id, 10);
  if (!Number.isInteger(mediaId)) {
    return new Response("Not found", { status: 404 });
  }
  const m = await getMediaById(mediaId);
  if (!m) return new Response("Not found", { status: 404 });

  const { getObjectStream } = await import("@/lib/media");
  const variants =
    (m.variants as { width: number; key: string }[] | null) ?? [];
  // Prefer a reasonably large variant for editor thumbnails.
  const key =
    variants.length > 0
      ? ([...variants].sort((a, b) => b.width - a.width)[0]?.key ?? m.s3Key)
      : m.s3Key;
  try {
    const { stream, contentType } = await getObjectStream(key);
    return new Response(stream, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
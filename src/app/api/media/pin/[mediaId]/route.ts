
import {notFound} from "next/navigation";
import {getMediaById} from "@/lib/queries";
import "@/lib/media";

export const dynamic = "force-dynamic";

/**
 * Stable pin-image URL for Pinterest metadata: redirects to the largest
 * WebP variant of a media item (Pinterest prefers tall, high-res images).
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ mediaId: string }> },
) {
  const { mediaId } = await params;
  const id = Number.parseInt(mediaId, 10);
  if (!Number.isInteger(id)) notFound();
  const m = await getMediaById(id);
  if (!m) notFound();

  const variants =
    (m.variants as { width: number; key: string; format: string }[] | null) ??
    [];
  if (variants.length > 0) {
    const sorted = [...variants].sort((a, b) => b.width - a.width);
    const best = sorted[0];
    return Response.redirect(new URL(`/api/media/${best.key}`, "http://internal"), 302);
  }
  return Response.redirect(new URL(`/api/media/${m.s3Key}`, "http://internal"), 302);
}
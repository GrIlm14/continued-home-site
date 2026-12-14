import { getMediaById } from "./queries";

/**
 * Server-only helper: resolve a media row's best responsive variant for a
 * render width. Lives outside component modules so client components never
 * pull the database driver into their bundle.
 */
export async function mediaSrcFor(
  mediaId: number | null | undefined,
  width: number,
): Promise<string | null> {
  const m = await getMediaById(mediaId);
  if (!m) return null;
  const variants =
    (m.variants as { width: number; key: string; format: string }[] | null) ??
    [];
  if (variants.length === 0) return `/api/media/${m.s3Key}`;
  const sorted = [...variants].sort((a, b) => a.width - b.width);
  let chosen = sorted[sorted.length - 1];
  for (const v of sorted) {
    if (v.width >= width) {
      chosen = v;
      break;
    }
  }
  return `/api/media/${chosen.key}`;
}
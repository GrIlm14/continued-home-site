import { getObjectStream } from "@/lib/media";

export const dynamic = "force-dynamic";

const CONTENT_TYPES: Record<string, string> = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
};

/**
 * Media proxy: serves bucket objects (originals + responsive variants)
 * through the app because Railway buckets are private. Long immutable cache
 * headers keep repeat views and Pinterest scrapes cheap. Keys are validated
 * to the known prefixes to avoid path traversal.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path } = await params;
  const key = path.join("/");

  // Only allow keys we generate ourselves.
  if (
    !/^(originals|variants)\/[A-Za-z0-9._\-/]+$/.test(key) ||
    key.includes("..")
  ) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const { stream, contentType } = await getObjectStream(key);
    const ext = key.slice(key.lastIndexOf("."));
    return new Response(stream, {
      headers: {
        "Content-Type": contentType || CONTENT_TYPES[ext] || "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
        Vary: "Accept",
      },
    });
  } catch (err) {
    // Log the S3 error class so credential/endpoint problems are visible
    // in deploy logs, distinct from plain missing objects.
    console.error(
      "media fetch failed",
      key,
      (err as { name?: string; $metadata?: { httpStatusCode?: number } })?.name,
      (err as { $metadata?: { httpStatusCode?: number } })?.$metadata
        ?.httpStatusCode,
    );
    return new Response("Not found", { status: 404 });
  }
}
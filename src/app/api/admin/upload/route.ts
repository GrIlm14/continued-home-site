import {NextResponse} from "next/server";
import "drizzle-orm";
import {requireAdmin} from "@/lib/auth";
import {db, schema} from "@/db";
import {processUpload} from "@/lib/media";

export const dynamic = "force-dynamic";

const MAX_BYTES = 25 * 1024 * 1024; // 25 MB original
const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

/**
 * Media upload: stores the original untouched in the Railway bucket,
 * generates responsive WebP variants with sharp, and records a media
 * library row (alt, caption and focal point are editable afterwards).
 */
export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Invalid form" }, { status: 400 });

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File too large (max 25 MB)" },
      { status: 400 },
    );
  }
  if (!ALLOWED.has(file.type)) {
    return NextResponse.json(
      { error: "Unsupported image type" },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    const processed = await processUpload(buffer, file.name);
    const [row] = await db()
      .insert(schema.media)
      .values({
        s3Key: processed.originalKey,
        filename: file.name.slice(0, 300),
        mimeType: processed.mimeType,
        width: processed.width,
        height: processed.height,
        bytes: processed.bytes,
        variants: processed.variantKeys,
      })
      .returning();
    return NextResponse.json({ id: row.id, filename: row.filename });
  } catch (err) {
    console.error("upload failed", err);
    return NextResponse.json(
      { error: "Upload failed — check bucket configuration" },
      { status: 500 },
    );
  }
}
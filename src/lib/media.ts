import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";

/**
 * Railway bucket (S3-compatible, private) image pipeline.
 *
 * Design: originals are stored untouched under originals/. Responsive
 * variants are generated with sharp on upload and served through the app
 * (/api/media/[...key]) because Railway buckets are private and presigned
 * URLs are impractical for public editorial pages. Variant keys follow
 * variants/<w>/<hash>.<fmt>.
 */

let s3: S3Client | null = null;

function getClient(): S3Client {
  if (!s3) {
    const accessKeyId = process.env.BUCKET_ACCESS_KEY_ID;
    const secretAccessKey = process.env.BUCKET_SECRET_ACCESS_KEY;
    if (!accessKeyId || !secretAccessKey) {
      throw new Error("Bucket credentials are not configured");
    }
    s3 = new S3Client({
      region: process.env.BUCKET_REGION || "auto",
      endpoint: process.env.BUCKET_ENDPOINT || "https://t3.storageapi.dev",
      credentials: { accessKeyId, secretAccessKey },
      requestHandler: { requestTimeout: 60_000 },
    });
  }
  return s3;
}

export function bucketName(): string {
  return process.env.BUCKET_NAME || "continued-home-media";
}

export async function putObject(
  key: string,
  body: Buffer,
  contentType: string,
): Promise<void> {
  await getClient().send(
    new PutObjectCommand({
      Bucket: bucketName(),
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
}

export async function getObject(key: string): Promise<Buffer> {
  const res = await getClient().send(
    new GetObjectCommand({ Bucket: bucketName(), Key: key }),
  );
  if (!res.Body) throw new Error(`Empty object: ${key}`);
  return Buffer.from(await res.Body.transformToByteArray());
}

export async function getObjectStream(
  key: string,
): Promise<{ stream: ReadableStream<Uint8Array>; contentType: string }> {
  const res = await getClient().send(
    new GetObjectCommand({ Bucket: bucketName(), Key: key }),
  );
  if (!res.Body) throw new Error(`Empty object: ${key}`);
  // @aws-sdk v3 streams: the transformToByteArray path is simplest and safe
  // for editorial image sizes.
  const buf = Buffer.from(await res.Body.transformToByteArray());
  return {
    stream: new ReadableStream({
      start(controller) {
        controller.enqueue(new Uint8Array(buf));
        controller.close();
      },
    }),
    contentType: res.ContentType ?? "application/octet-stream",
  };
}

function mimeForFormat(format: string | undefined): string {
  switch (format) {
    case "jpeg":
    case "jpg":
      return "image/jpeg";
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    case "gif":
      return "image/gif";
    case "avif":
      return "image/avif";
    case "tiff":
      return "image/tiff";
    default:
      return "application/octet-stream";
  }
}

/** Responsive widths served to the public site. */
export const VARIANT_WIDTHS = [480, 768, 1200, 1920] as const;
export type VariantWidth = (typeof VARIANT_WIDTHS)[number];

export interface ProcessedUpload {
  originalKey: string;
  width: number;
  height: number;
  bytes: number;
  mimeType: string;
  variantKeys: { width: number; key: string; format: "webp" | "jpeg" }[];
}

/**
 * Process an uploaded image: store the original untouched, then generate
 * WebP variants at responsive widths (falling back to JPEG for sources
 * sharp cannot re-encode). Returns metadata for the media library row.
 */
export async function processUpload(
  buffer: Buffer,
  originalFilename: string,
): Promise<ProcessedUpload> {
  const image = sharp(buffer, { failOn: "none" }).rotate();
  const meta = await image.metadata();
  if (!meta.width || !meta.height) {
    throw new Error("Uploaded file is not a valid image");
  }

  const ext = (meta.format ?? "bin").replace("jpeg", "jpg");
  const stamp = Date.now();
  const safeName = originalFilename
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .slice(-60);
  const originalKey = `originals/${stamp}-${safeName}.${ext}`;

  await putObject(originalKey, buffer, mimeForFormat(meta.format));

  const variantKeys: ProcessedUpload["variantKeys"] = [];
  for (const w of VARIANT_WIDTHS) {
    if (w > meta.width) continue; // never upscale
    const key = `variants/${w}/${stamp}-${w}.webp`;
    try {
      const webp = await sharp(buffer, { failOn: "none" })
        .rotate()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer();
      await putObject(key, webp, "image/webp");
      variantKeys.push({ width: w, key, format: "webp" });
    } catch {
      // Fallback: JPEG variant if WebP encoding fails for this source.
      const key = `variants/${w}/${stamp}-${w}.jpg`;
      const jpeg = await sharp(buffer, { failOn: "none" })
        .rotate()
        .resize({ width: w, withoutEnlargement: true })
        .jpeg({ quality: 85 })
        .toBuffer();
      await putObject(key, jpeg, "image/jpeg");
      variantKeys.push({ width: w, key, format: "jpeg" });
    }
  }

  return {
    originalKey,
    width: meta.width,
    height: meta.height,
    bytes: buffer.byteLength,
    mimeType: mimeForFormat(meta.format),
    variantKeys,
  };
}

/** Public URL for a media variant served through the app proxy. */
export function mediaUrl(
  key: string | null | undefined,
  opts: { width?: number; fallbackKey?: string | null } = {},
): string | null {
  if (!key) return opts.fallbackKey ? `/api/media/${opts.fallbackKey}` : null;
  if (opts.width) {
    // Pick the closest variant at or above the requested width.
    const m = key.match(/variants\/(\d+)\//);
    if (m) return `/api/media/${key}`;
  }
  return `/api/media/${key}`;
}

/** Choose the best variant key for a desired render width. */
export function variantKeyFor(
  variantKeys: { width: number; key: string }[] | undefined,
  desiredWidth: number,
): string | null {
  if (!variantKeys || variantKeys.length === 0) return null;
  const sorted = [...variantKeys].sort((a, b) => a.width - b.width);
  for (const v of sorted) {
    if (v.width >= desiredWidth) return v.key;
  }
  return sorted[sorted.length - 1].key;
}
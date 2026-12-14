import { desc } from "drizzle-orm";
import { guardAdmin } from "@/lib/admin-guard";
import { db, schema } from "@/db";
import { MediaLibrary } from "@/components/admin/media-library";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  await guardAdmin();
  const rows = await db()
    .select()
    .from(schema.media)
    .orderBy(desc(schema.media.id))
    .limit(300);

  const items = rows.map((m) => ({
    id: m.id,
    filename: m.filename,
    url: `/api/media/originals-proxy/${m.id}`,
    width: m.width,
    height: m.height,
    alt: m.alt,
    caption: m.caption,
    focalX: m.focalX,
    focalY: m.focalY,
    createdAt: m.createdAt.toISOString(),
  }));

  return (
    <div>
      <h1 className="publication-heading text-2xl text-charcoal mb-2">
        Media Library
      </h1>
      <p className="text-sm text-muted-foreground mb-6">
        Upload images once; reuse them across articles, gift guides,
        collections and the Shop. Originals are preserved; responsive
        variants are generated automatically.
      </p>
      <MediaLibrary initialItems={items} />
    </div>
  );
}
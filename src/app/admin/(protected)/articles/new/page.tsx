import { guardAdmin } from "@/lib/admin-guard";
import { db, schema } from "@/db";
import { desc } from "drizzle-orm";
import { ArticleEditor } from "@/components/admin/article-editor";
import type { Block } from "@/lib/blocks";

export const dynamic = "force-dynamic";

/** Shared data loader for the article editor (new + edit). */
async function editorData() {
  const database = db();
  const [categories, products, mediaItems] = await Promise.all([
    database
      .select({ id: schema.categories.id, title: schema.categories.title })
      .from(schema.categories)
      .orderBy(schema.categories.sortOrder),
    database
      .select({
        id: schema.products.id,
        name: schema.products.name,
        brand: schema.products.brand,
      })
      .from(schema.products)
      .orderBy(desc(schema.products.id))
      .limit(500),
    database
      .select({
        id: schema.media.id,
        filename: schema.media.filename,
      })
      .from(schema.media)
      .orderBy(desc(schema.media.id))
      .limit(200),
  ]);
  return {
    categories,
    products,
    mediaItems: mediaItems.map((m) => ({
      id: m.id,
      filename: m.filename,
      url: `/api/media/originals-proxy/${m.id}`,
    })),
  };
}

export default async function NewArticlePage() {
  await guardAdmin();
  const data = await editorData();
  const templates = await db()
    .select({
      id: schema.templates.id,
      name: schema.templates.name,
      description: schema.templates.description,
      kind: schema.templates.kind,
      blocks: schema.templates.blocks,
    })
    .from(schema.templates);
  return (
    <div>
      <h1 className="publication-heading text-2xl text-charcoal mb-6">
        New Article
      </h1>
      <ArticleEditor
        categories={data.categories}
        products={data.products}
        mediaItems={data.mediaItems}
        templates={templates.map((t) => ({
          name: t.name,
          description: t.description,
          kind: t.kind,
          blocks: t.blocks as Block[],
        }))}
      />
    </div>
  );
}
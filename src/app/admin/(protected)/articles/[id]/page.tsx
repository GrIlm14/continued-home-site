import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { guardAdmin } from "@/lib/admin-guard";
import { db, schema } from "@/db";
import { parseBlocks } from "@/lib/blocks";
import { ArticleEditor } from "@/components/admin/article-editor";

export const dynamic = "force-dynamic";

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await guardAdmin();
  const { id } = await params;
  const articleId = Number.parseInt(id, 10);
  if (!Number.isInteger(articleId)) notFound();

  const database = db();
  const rows = await database
    .select()
    .from(schema.articles)
    .where(eq(schema.articles.id, articleId))
    .limit(1);
  const article = rows[0];
  if (!article) notFound();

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
      .orderBy(schema.products.id)
      .limit(500),
    database
      .select({ id: schema.media.id, filename: schema.media.filename })
      .from(schema.media)
      .orderBy(schema.media.id)
      .limit(200),
  ]);

  return (
    <div>
      <h1 className="publication-heading text-2xl text-charcoal mb-6">
        Edit Article
      </h1>
      <ArticleEditor
        articleId={article.id}
        initial={{
          title: article.title,
          slug: article.slug,
          excerpt: article.excerpt,
          kind: article.kind,
          categoryId: article.categoryId,
          status: article.status,
          blocks: parseBlocks(article.blocks),
          heroMediaId: article.heroMediaId,
          seoTitle: article.seoTitle,
          seoDescription: article.seoDescription,
          indexable: article.indexable,
          scheduledAt: article.scheduledAt?.toISOString() ?? null,
        }}
        categories={categories}
        products={products}
        mediaItems={mediaItems.map((m) => ({
          id: m.id,
          filename: m.filename,
          url: `/api/media/originals-proxy/${m.id}`,
        }))}
      />
    </div>
  );
}
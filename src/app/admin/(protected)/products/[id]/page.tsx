import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { guardAdmin } from "@/lib/admin-guard";
import { db, schema } from "@/db";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await guardAdmin();
  const { id } = await params;
  const productId = Number.parseInt(id, 10);
  if (!Number.isInteger(productId)) notFound();

  const database = db();
  const rows = await database
    .select()
    .from(schema.products)
    .where(eq(schema.products.id, productId))
    .limit(1);
  const product = rows[0];
  if (!product) notFound();

  const [categories, tags, mediaItems, catLinks, tagLinks] = await Promise.all([
    database
      .select({ id: schema.productCategories.id, title: schema.productCategories.title })
      .from(schema.productCategories)
      .orderBy(schema.productCategories.sortOrder),
    database
      .select({ id: schema.tags.id, name: schema.tags.name })
      .from(schema.tags)
      .orderBy(schema.tags.name),
    database
      .select({ id: schema.media.id, filename: schema.media.filename })
      .from(schema.media)
      .orderBy(schema.media.id)
      .limit(200),
    database
      .select({ categoryId: schema.productCategoryLinks.categoryId })
      .from(schema.productCategoryLinks)
      .where(eq(schema.productCategoryLinks.productId, productId)),
    database
      .select({ tagId: schema.productTags.tagId })
      .from(schema.productTags)
      .where(eq(schema.productTags.productId, productId)),
  ]);

  return (
    <div>
      <h1 className="publication-heading text-2xl text-charcoal mb-6">
        Edit Product
      </h1>
      <ProductForm
        initial={{
          id: product.id,
          name: product.name,
          brand: product.brand,
          description: product.description,
          mediaId: product.mediaId,
          destinationUrl: product.destinationUrl,
          affiliateUrl: product.affiliateUrl,
          merchant: product.merchant,
          status: product.status,
          categoryIds: catLinks.map((l) => l.categoryId),
          tagIds: tagLinks.map((l) => l.tagId),
        }}
        categories={categories}
        tags={tags}
        mediaItems={mediaItems.map((m) => ({
          id: m.id,
          filename: m.filename,
          url: `/api/media/originals-proxy/${m.id}`,
        }))}
      />
    </div>
  );
}
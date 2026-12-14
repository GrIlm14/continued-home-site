import { guardAdmin } from "@/lib/admin-guard";
import { db, schema } from "@/db";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";

async function formData() {
  const database = db();
  const [categories, tags, mediaItems] = await Promise.all([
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
  ]);
  return {
    categories,
    tags,
    mediaItems: mediaItems.map((m) => ({
      id: m.id,
      filename: m.filename,
      url: `/api/media/originals-proxy/${m.id}`,
    })),
  };
}

export default async function NewProductPage() {
  await guardAdmin();
  const data = await formData();
  return (
    <div>
      <h1 className="publication-heading text-2xl text-charcoal mb-6">
        New Product
      </h1>
      <ProductForm categories={data.categories} tags={data.tags} mediaItems={data.mediaItems} />
    </div>
  );
}
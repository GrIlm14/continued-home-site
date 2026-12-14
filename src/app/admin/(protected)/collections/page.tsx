import {desc} from "drizzle-orm";
import {guardAdmin} from "@/lib/admin-guard";
import {db, schema} from "@/db";
import "@/components/status-badge";
import {CollectionsManager} from "@/components/admin/collections-manager";

export const dynamic = "force-dynamic";

export default async function AdminCollectionsPage() {
  await guardAdmin();
  const database = db();

  const [collections, products, mediaItems] = await Promise.all([
    database.select().from(schema.collections).orderBy(desc(schema.collections.updatedAt)),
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

  // Load membership for each collection (manual order).
  const members = await database
    .select()
    .from(schema.collectionProducts)
    .orderBy(schema.collectionProducts.position);

  const items = collections.map((c) => ({
    id: c.id,
    title: c.title,
    slug: c.slug,
    description: c.description,
    imageMediaId: c.imageMediaId,
    featured: c.featured,
    featuredOrder: c.featuredOrder,
    status: c.status,
    scheduledAt: c.scheduledAt?.toISOString() ?? null,
    productIds: members
      .filter((m) => m.collectionId === c.id)
      .map((m) => m.productId),
  }));

  return (
    <div>
      <h1 className="publication-heading text-2xl text-charcoal mb-2">
        Collections
      </h1>
      <p className="text-sm text-muted-foreground mb-6">
        Shoppable curated collections. Feature up to three — the homepage and
        Shop page stay synchronized from this single selection.
      </p>
      <CollectionsManager
        initialCollections={items}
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
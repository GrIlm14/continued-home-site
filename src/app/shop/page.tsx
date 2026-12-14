import type {Metadata} from "next";
import Link from "next/link";
import {eq} from "drizzle-orm";
import {db, schema} from "@/db";
import {
  getFeaturedCollections,
  getProductCategories,
  getShopProducts,
  getSiteSettings,
} from "@/lib/queries";
import { CollectionCard } from "@/components/cards";
import {mediaSrcFor} from "@/lib/media-src";
import {SiteHeader} from "@/components/site-header";
import {SiteFooter} from "@/components/site-footer";
import {ShopControls} from "@/components/shop-controls";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "A thoughtfully curated collection of home favorites, everyday essentials, and pieces worth sharing.",
  alternates: { canonical: "/shop" },
};

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{
    collection?: string;
    category?: string;
    q?: string;
    page?: string;
  }>;
}

/**
 * Shop page order (fixed by the gameplan):
 * 1. Heading + editable intro  2. Continued Favorites  3. Product search
 * 4. Category sidebar  5. Product grid (12 at a time, Load More preserves filters).
 * No prices, no ratings, no sort dropdown, no product detail pages.
 */
export default async function ShopPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const collectionId = Number.parseInt(sp.collection ?? "", 10);
  const categoryId = Number.parseInt(sp.category ?? "", 10);
  const search = sp.q ?? "";
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const limit = 12;

  const [settings, featured, categories, result] = await Promise.all([
    getSiteSettings(),
    getFeaturedCollections(3),
    getProductCategories(),
    getShopProducts({
      collectionId: Number.isInteger(collectionId) ? collectionId : undefined,
      categoryId: Number.isInteger(categoryId) ? categoryId : undefined,
      search,
      offset: (page - 1) * limit,
      limit,
    }),
  ]);

  const favoriteCards = await Promise.all(
    featured.map(async (c) => ({
      collection: c,
      imageUrl: await mediaSrcFor(c.imageMediaId, 640),
    })),
  );

  const productCards = await Promise.all(
    result.rows.map(async (p) => ({
      product: p,
      imageUrl: await mediaSrcFor(p.mediaId, 480),
    })),
  );

  const collectionName =
    Number.isInteger(collectionId) && collectionId > 0
      ? (
          await db()
            .select({ title: schema.collections.title })
            .from(schema.collections)
            .where(eq(schema.collections.id, collectionId))
            .limit(1)
        )[0]?.title ?? null
      : null;

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* 1 — Heading + intro */}
        <header className="editorial-width px-4 py-12 text-center">
          <h1 className="publication-heading text-3xl md:text-4xl text-charcoal">
            Shop
          </h1>
          <p className="mt-4 max-w-xl mx-auto text-sm md:text-base text-muted-foreground leading-relaxed">
            {settings?.shopIntro ??
              "A thoughtfully curated collection of home favorites, everyday essentials, and pieces worth sharing."}
          </p>
          <p className="mt-3 text-[0.7rem] text-muted-foreground">
            Some links are affiliate links — see our{" "}
            <Link href="/affiliate-disclosure" className="underline hover:text-retreat">
              disclosure
            </Link>
            .
          </p>
        </header>

        {/* 2 — Continued Favorites */}
        {favoriteCards.length > 0 && (
          <section className="editorial-width px-4 pb-12" aria-label="Continued Favorites">
            <h2 className="publication-heading text-lg md:text-xl text-charcoal mb-6">
              Continued Favorites
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {favoriteCards.map(({ collection, imageUrl }) => (
                <CollectionCard
                  key={collection.id}
                  collection={collection}
                  imageUrl={imageUrl}
                  onSelect={undefined}
                  href={`/shop?collection=${collection.id}#grid`}
                />
              ))}
            </div>
          </section>
        )}

        {/* 3 + 4 + 5 — Search, sidebar, grid (client controls, server data) */}
        <section id="grid" className="editorial-width px-4 pb-16">
          {collectionName && (
            <div className="mb-6 flex items-center justify-between gap-4 border border-retreat/40 bg-muted/50 rounded-sm px-4 py-3">
              <p className="text-sm text-charcoal">
                Shopping:{" "}
                <span className="font-bold uppercase tracking-[0.06em]">
                  {collectionName}
                </span>
              </p>
              <Link
                href="/shop"
                className="text-xs tracking-[0.1em] uppercase text-retreat hover:text-retreat-deep underline"
              >
                Clear filter
              </Link>
            </div>
          )}
          <ShopControls
            categories={categories.map((c) => ({ id: c.id, title: c.title }))}
            activeCategoryId={Number.isInteger(categoryId) ? categoryId : undefined}
            activeCollectionId={Number.isInteger(collectionId) ? collectionId : undefined}
            initialSearch={search}
            products={productCards}
            total={result.total}
            page={page}
            limit={limit}
          />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
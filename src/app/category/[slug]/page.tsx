import type {Metadata} from "next";

import {notFound} from "next/navigation";
import {eq} from "drizzle-orm";
import {db, schema} from "@/db";
import {
  getArticleBySlug,
  getArticlesByCategory,
  getCategoryBySlug,
  getFeaturedCollections,
} from "@/lib/queries";
import {ArticleCard, CollectionCard} from "@/components/cards";
import {mediaSrcFor} from "@/lib/media-src";
import {SiteHeader} from "@/components/site-header";
import {SiteFooter} from "@/components/site-footer";
import "@/lib/site";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Category landing pages: one shared editorial layout for all categories.
 * 1. Title + intro  2. Independently selected featured content
 * 3. Article grid (3 cols desktop / 2 mobile)  4. Relevant collections
 */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return {};
  return {
    title: category.title,
    description: category.intro ?? undefined,
    alternates: { canonical: `/${category.slug}` },
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  // Gift Guides category keeps the standard editorial layout; gift-guide
  // articles themselves render with the gift-guide presentation.
  const { rows: articles } = await getArticlesByCategory(category.id, {
    excludeId: category.featuredArticleId ?? undefined,
    limit: 12,
  });

  let featuredArticle = null;
  if (category.featuredArticleId) {
    const rows = await db()
      .select({ slug: schema.articles.slug })
      .from(schema.articles)
      .where(eq(schema.articles.id, category.featuredArticleId))
      .limit(1);
    if (rows[0]) featuredArticle = await getArticleBySlug(rows[0].slug);
  }

  const featuredCollection = category.featuredCollectionId
    ? (await getFeaturedCollections(20)).find(
        (c) => c.id === category.featuredCollectionId,
      ) ?? null
    : null;

  const relatedCollections = (await getFeaturedCollections(3)).filter(
    (c) => c.id !== category.featuredCollectionId,
  );

  const heroSrc = await mediaSrcFor(category.imageMediaId, 1600);

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Category title + intro */}
        <header className="editorial-width px-4 py-12 md:py-16 text-center">
          <h1 className="publication-heading text-3xl md:text-4xl text-charcoal">
            {category.title}
          </h1>
          {category.intro && (
            <p className="mt-4 max-w-2xl mx-auto text-sm md:text-base text-muted-foreground leading-relaxed">
              {category.intro}
            </p>
          )}
        </header>

        {heroSrc && (
          <div className="relative w-full aspect-[21/9] max-h-[50vh] overflow-hidden bg-taupe/20">
            <img src={heroSrc} alt="" className="w-full h-full object-cover" />
          </div>
        )}

        {/* Featured article or collection */}
        {(featuredArticle || featuredCollection) && (
          <section className="editorial-width px-4 py-12 border-b border-border" aria-label="Featured">
            {featuredArticle && (
              <div className="max-w-3xl mx-auto">
                <p className="text-center text-[0.65rem] tracking-[0.16em] uppercase text-retreat mb-4">
                  Featured
                </p>
                <ArticleCard
                  article={featuredArticle}
                  size="large"
                  imageUrl={await mediaSrcFor(featuredArticle.heroMediaId, 900)}
                />
              </div>
            )}
            {!featuredArticle && featuredCollection && (
              <div className="max-w-xl mx-auto">
                <p className="text-center text-[0.65rem] tracking-[0.16em] uppercase text-retreat mb-4">
                  Featured Collection
                </p>
                <CollectionCard
                  collection={featuredCollection}
                  imageUrl={await mediaSrcFor(featuredCollection.imageMediaId, 640)}
                  href={`/shop?collection=${featuredCollection.id}`}
                />
              </div>
            )}
          </section>
        )}

        {/* Editorial article grid */}
        <section className="editorial-width px-4 py-12 md:py-16" aria-label="Articles">
          {articles.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 md:gap-8">
              {await Promise.all(
                articles.map(async (a) => (
                  <ArticleCard
                    key={a.id}
                    article={a}
                    imageUrl={await mediaSrcFor(a.heroMediaId, 480)}
                  />
                )),
              )}
            </div>
          ) : (
            <div className="text-center py-12 border border-dashed border-border rounded-sm">
              <p className="text-sm text-muted-foreground italic">
                Stories in {category.title} are on the way.
              </p>
            </div>
          )}
        </section>

        {/* Relevant Continued Favorites */}
        {relatedCollections.length > 0 && (
          <section className="bg-muted/40 py-12 md:py-16" aria-label="Continued Favorites">
            <div className="editorial-width px-4">
              <h2 className="publication-heading text-center text-xl md:text-2xl text-charcoal mb-8">
                Continued Favorites
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {await Promise.all(
                  relatedCollections.map(async (c) => (
                    <CollectionCard
                      key={c.id}
                      collection={c}
                      imageUrl={await mediaSrcFor(c.imageMediaId, 480)}
                      href={`/shop?collection=${c.id}`}
                    />
                  )),
                )}
              </div>
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
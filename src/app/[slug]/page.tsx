import Link from "next/link";
import {notFound, redirect} from "next/navigation";
import type {Metadata} from "next";
import { getArticleBySlug, getMediaById, getRelatedArticles } from "@/lib/queries";
import { ArticleCard } from "@/components/cards";
import {mediaSrcFor} from "@/lib/media-src";
import {BlockRenderer} from "@/components/block-renderer";
import {SiteHeader} from "@/components/site-header";
import {SiteFooter} from "@/components/site-footer";
import {NewsletterSignup} from "@/components/newsletter-signup";
import { SITE_URL } from "@/lib/site";
import {PinSaveButton} from "@/components/pin-save-button";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Article & gift-guide page. Clean, date-free URL (/slug). No byline, no
 * publication date. Affiliate disclosure near the top when affiliate
 * content is present. "More to Shop" then "You May Also Like" at the end.
 */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return {};
  const title = article.seoTitle || article.title;
  const description = article.seoDescription || article.excerpt || undefined;
  const hero = article.heroMediaId ? await getMediaById(article.heroMediaId) : null;
  const ogImage = hero ? `${SITE_URL}/api/media/${hero.s3Key}` : undefined;
  return {
    title,
    description,
    alternates: { canonical: `/${article.slug}` },
    openGraph: {
      title,
      description,
      type: "article",
      url: `${SITE_URL}/${article.slug}`,
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    // Pinterest reads og: metadata + pin image meta below.
    other: {
      "pinterest-rich-pin": "true",
    },
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) {
    // Slug changed on published content → honor the recorded redirect.
    const { eq } = await import("drizzle-orm");
    const { db, schema } = await import("@/db");
    const rows = await db()
      .select({ toPath: schema.redirects.toPath })
      .from(schema.redirects)
      .where(eq(schema.redirects.fromPath, `/${slug}`))
      .limit(1);
    if (rows[0]?.toPath) redirect(rows[0].toPath);
    notFound();
  }

  const heroSrc = await mediaSrcFor(article.heroMediaId, 1600);
  const heroMobile =
    (await mediaSrcFor(article.heroMediaId, 768)) ?? heroSrc;

  // Gift guides use the specialized presentation: section headings come
  // from productSection blocks; no prices are ever displayed.
  const hasAffiliate = article.blocks.some(
    (b) => b.type === "productSection" || b.type === "affiliateButton",
  );

  const related = await getRelatedArticles(article, 3);
  const moreToShop = article.blocks.filter(
    (b) => b.type === "relatedCollections",
  );

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <article itemScope itemType="https://schema.org/Article">
          {/* Featured image */}
          {heroSrc && (
            <div className="relative w-full aspect-[16/9] md:aspect-[21/9] max-h-[70vh] overflow-hidden bg-taupe/20">
              <img
                src={heroSrc}
                alt=""
                className="hidden md:block w-full h-full object-cover"
                style={
                  article.heroMediaId
                    ? { objectPosition: "50% 45%" }
                    : undefined
                }
              />
              <img
                src={heroMobile ?? heroSrc}
                alt=""
                className="md:hidden w-full h-full object-cover"
              />
            </div>
          )}

          <div className="reading-column px-4 py-10 md:py-14">
            {/* Category label above centered title */}
            {article.categoryTitle && (
              <p className="text-center text-[0.7rem] tracking-[0.18em] uppercase text-retreat mb-3">
                <Link
                  href={`/category/${article.categorySlug ?? ""}`}
                  className="hover:text-retreat-deep transition-colors"
                >
                  {article.categoryTitle}
                </Link>
              </p>
            )}
            <h1
              itemProp="headline"
              className="publication-heading text-center text-2xl md:text-4xl text-charcoal leading-tight"
            >
              {article.title}
            </h1>

            {article.excerpt && (
              <p
                itemProp="description"
                className="mt-6 text-center text-base md:text-lg italic text-muted-foreground leading-relaxed"
              >
                {article.excerpt}
              </p>
            )}

            {/* Affiliate disclosure near the beginning when affiliate links exist */}
            {hasAffiliate && (
              <p className="mt-6 text-[0.7rem] text-muted-foreground border-l-2 border-taupe pl-3 leading-relaxed">
                This story contains affiliate links. If you purchase through
                them, Continued Home may earn a commission at no additional
                cost to you.{" "}
                <Link href="/affiliate-disclosure" className="underline hover:text-retreat">
                  Learn more
                </Link>
                .
              </p>
            )}

            {/* Pin action + Pinterest metadata */}
            <div className="mt-6 flex justify-center">
              <PinSaveButton
                title={article.title}
                description={article.excerpt ?? undefined}
                mediaId={article.heroMediaId}
              />
            </div>

            <div className="mt-10 flex flex-col gap-8">
              <BlockRenderer blocks={article.blocks} articleId={article.id} />
            </div>

            {/* More to Shop — curated collections */}
            {moreToShop.length > 0 && (
              <section className="mt-12 border-t border-border pt-8" aria-label="More to Shop">
                <p className="text-[0.65rem] tracking-[0.16em] uppercase text-retreat mb-4">
                  More to Shop
                </p>
                {moreToShop.map((b) =>
                  b.type === "relatedCollections" ? (
                    <BlockRenderer key={b.id} blocks={[b]} articleId={article.id} />
                  ) : null,
                )}
              </section>
            )}

            {/* You May Also Like — auto related articles */}
            {related.length > 0 && (
              <section className="mt-12 border-t border-border pt-8" aria-label="You May Also Like">
                <p className="text-[0.65rem] tracking-[0.16em] uppercase text-retreat mb-6">
                  You May Also Like
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {await Promise.all(
                    related.map(async (a) => (
                      <ArticleCard
                        key={a.id}
                        article={a}
                        imageUrl={await mediaSrcFor(a.heroMediaId, 480)}
                        categoryLabel={a.categoryTitle}
                      />
                    )),
                  )}
                </div>
              </section>
            )}

            {/* Optional newsletter placement */}
            <section className="mt-12 bg-muted/50 border border-border rounded-sm p-6 text-center">
              <p className="publication-heading text-sm text-charcoal mb-3">
                Never Miss a Story
              </p>
              <NewsletterSignup source={`article:${article.id}`} />
            </section>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
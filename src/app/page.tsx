import type { Metadata } from "next";
import Image from "next/image";

import { getFeaturedCollections, getLatestArticles, getNavCategories, getSiteSettings } from "@/lib/queries";
import {ArticleCard, CategoryCard, CollectionCard} from "@/components/cards";
import {mediaSrcFor} from "@/lib/media-src";
import {SiteHeader} from "@/components/site-header";
import {SiteFooter} from "@/components/site-footer";
import {NewsletterSignup} from "@/components/newsletter-signup";
import {SITE_TAGLINE} from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/**
 * Homepage — the front page of a digital magazine.
 * Exact section order: Hero → The Latest → Continue Exploring →
 * Continued Favorites → A Note from Continued Home → Footer.
 */
export default async function HomePage() {
  const [settings, navCategories, latest, featuredCollections] =
    await Promise.all([
      getSiteSettings(),
      getNavCategories(),
      getLatestArticles(undefined, 3),
      getFeaturedCollections(3),
    ]);

  const featuredArticle =
    (settings?.featuredArticleId &&
      latest.find((a) => a.id === settings.featuredArticleId)) ||
    latest[0];
  const smaller = latest.filter((a) => a.id !== featuredArticle?.id).slice(0, 2);

  const heroSrc = await mediaSrcFor(settings?.heroMediaId ?? null, 1920);
  const heroMobileSrc =
    (await mediaSrcFor(settings?.heroMobileMediaId ?? null, 768)) ?? heroSrc;

  const categoryCards = await Promise.all(
    navCategories
      .filter((c) => c.slug !== "shop")
      .slice(0, 6)
      .map(async (c) => ({
        title: c.title,
        href: `/category/${c.slug}`,
        imageUrl: await mediaSrcFor(c.imageMediaId, 640),
      })),
  );

  const favoriteCards = await Promise.all(
    featuredCollections.map(async (c) => ({
      collection: c,
      imageUrl: await mediaSrcFor(c.imageMediaId, 640),
    })),
  );

  const smallerWithImages = await Promise.all(
    smaller.map(async (a) => ({
      article: a,
      imageUrl: await mediaSrcFor(a.heroMediaId, 480),
    })),
  );
  const featuredImageUrl = featuredArticle
    ? await mediaSrcFor(featuredArticle.heroMediaId, 900)
    : null;

  const heroTitles = [
    settings?.heroTitle ?? "Continued Home",
  ];

  return (
    <>
      <SiteHeader showTagline />
      <main className="flex-1">
        {/* 1 — Hero: one full-bleed photograph, centered text, no panel */}
        <section
          className="relative flex items-center justify-center overflow-hidden"
          style={{ height: "min(70vh, 720px)" }}
          aria-label="Continued Home"
        >
          {heroSrc ? (
            <>
              <Image
                src={heroSrc}
                alt=""
                fill
                priority
                sizes="100vw"
                className="hidden md:block object-cover"
                unoptimized
              />
              <Image
                src={heroMobileSrc ?? heroSrc!}
                alt=""
                fill
                priority
                sizes="100vw"
                className="md:hidden object-cover"
                style={
                  settings?.heroMediaId
                    ? { objectPosition: "50% 40%" }
                    : undefined
                }
                unoptimized
              />
              {/* Subtle overlay for contrast only when needed */}
              <div
                className="absolute inset-0 bg-charcoal/25"
                aria-hidden="true"
              />
            </>
          ) : (
            <div className="absolute inset-0 bg-retreat/80" aria-hidden="true" />
          )}
          <div className="relative z-10 text-center text-ivory px-6 max-w-2xl">
            <h1 className="text-3xl md:text-5xl font-bold uppercase tracking-[0.18em] [text-shadow:0_2px_16px_rgba(52,58,54,0.5)]">
              {heroTitles[0]}
            </h1>
            <p className="mt-4 text-sm md:text-base tracking-[0.1em] uppercase [text-shadow:0_1px_10px_rgba(52,58,54,0.5)]">
              {settings?.heroDescription ?? SITE_TAGLINE}
            </p>
            <a
              href="#latest"
              className="inline-block mt-8 px-8 py-3 border border-ivory/80 text-ivory text-xs tracking-[0.18em] uppercase hover:bg-ivory hover:text-charcoal transition-colors"
            >
              {settings?.heroCtaText ?? "Explore"}
            </a>
          </div>
        </section>

        {/* 2 — The Latest */}
        <section id="latest" className="editorial-width px-4 py-14 md:py-20">
          <h2 className="publication-heading text-center text-2xl md:text-3xl text-charcoal mb-10">
            The Latest
          </h2>
          {featuredArticle ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10 items-start">
              <ArticleCard
                article={featuredArticle}
                size="large"
                imageUrl={featuredImageUrl}
                categoryLabel={featuredArticle.categoryTitle}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-8">
                {smallerWithImages.map(({ article: a, imageUrl }) => (
                  <ArticleCard
                    key={a.id}
                    article={a}
                    imageUrl={imageUrl}
                    categoryLabel={a.categoryTitle}
                  />
                ))}
              </div>
            </div>
          ) : (
            <EmptyState text="New stories are on the way. Check back soon." />
          )}
        </section>

        {/* 3 — Continue Exploring */}
        <section className="bg-muted/40 py-14 md:py-20">
          <div className="editorial-width px-4">
            <h2 className="publication-heading text-center text-2xl md:text-3xl text-charcoal mb-10">
              Continue Exploring
            </h2>
            {categoryCards.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                {categoryCards.map((c) => (
                  <CategoryCard key={c.href} {...c} />
                ))}
              </div>
            ) : (
              <EmptyState text="Categories are being prepared." />
            )}
          </div>
        </section>

        {/* 4 — Continued Favorites (synced with Shop) */}
        <section className="editorial-width px-4 py-14 md:py-20">
          <h2 className="publication-heading text-center text-2xl md:text-3xl text-charcoal mb-10">
            Continued Favorites
          </h2>
          {favoriteCards.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              {favoriteCards.map(({ collection, imageUrl }) => (
                <CollectionCard
                  key={collection.id}
                  collection={collection}
                  imageUrl={imageUrl}
                  href={`/shop?collection=${collection.id}`}
                />
              ))}
            </div>
          ) : (
            <EmptyState text="Curated favorites are coming soon." />
          )}
        </section>

        {/* 5 — A Note from Continued Home */}
        <section className="bg-retreat text-ivory py-14 md:py-20">
          <div className="editorial-width px-4 text-center max-w-2xl">
            <h2 className="publication-heading text-xl md:text-2xl mb-4">
              {settings?.noteTitle ?? "A Note from Continued Home"}
            </h2>
            <p className="text-sm md:text-base leading-relaxed mb-8 text-ivory/90">
              {settings?.noteDescription ??
                "Inspiration for home, lifestyle, and everyday living, delivered to your inbox."}
            </p>
            <NewsletterSignup source="homepage" theme="retreat" />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="text-center py-10 border border-dashed border-border rounded-sm">
      <p className="text-sm text-muted-foreground italic">{text}</p>
    </div>
  );
}
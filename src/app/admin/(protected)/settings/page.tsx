import { asc, desc } from "drizzle-orm";
import { guardAdmin } from "@/lib/admin-guard";
import { db, schema } from "@/db";
import { SettingsForm } from "@/components/admin/settings-form";

export const dynamic = "force-dynamic";

/** Website Settings: homepage features, category intros, SEO defaults. */
export default async function AdminSettingsPage() {
  await guardAdmin();
  const database = db();

  const [settingsRows, categories, articles, collections, mediaItems] =
    await Promise.all([
      database.select().from(schema.siteSettings).limit(1),
      database
        .select()
        .from(schema.categories)
        .where(asc(schema.categories.sortOrder)),
      database
        .select({
          id: schema.articles.id,
          title: schema.articles.title,
          status: schema.articles.status,
        })
        .from(schema.articles)
        .orderBy(desc(schema.articles.updatedAt))
        .limit(100),
      database
        .select({
          id: schema.collections.id,
          title: schema.collections.title,
          status: schema.collections.status,
        })
        .from(schema.collections)
        .orderBy(desc(schema.collections.updatedAt))
        .limit(100),
      database
        .select({ id: schema.media.id, filename: schema.media.filename })
        .from(schema.media)
        .orderBy(desc(schema.media.id))
        .limit(100),
    ]);

  const settings = settingsRows[0] ?? null;

  return (
    <div>
      <h1 className="publication-heading text-2xl text-charcoal mb-2">
        Website Settings
      </h1>
      <p className="text-sm text-muted-foreground mb-8">
        Homepage features, category introductions and SEO defaults. Changes
        appear on the public site immediately.
      </p>
      <SettingsForm
        settings={
          settings
            ? {
                heroTitle: settings.heroTitle ?? "",
                heroDescription: settings.heroDescription ?? "",
                heroCtaText: settings.heroCtaText ?? "",
                heroCtaHref: settings.heroCtaHref ?? "",
                heroMediaId: settings.heroMediaId,
                heroMobileMediaId: settings.heroMobileMediaId,
                featuredArticleId: settings.featuredArticleId,
                noteTitle: settings.noteTitle ?? "",
                noteDescription: settings.noteDescription ?? "",
                shopIntro: settings.shopIntro ?? "",
                seoDefaultTitle: settings.seoDefaultTitle ?? "",
                seoDefaultDescription: settings.seoDefaultDescription ?? "",
              }
            : null
        }
        categories={categories.map((c) => ({
          id: c.id,
          slug: c.slug,
          title: c.title,
          intro: c.intro ?? "",
          featuredArticleId: c.featuredArticleId,
          featuredCollectionId: c.featuredCollectionId,
          imageMediaId: c.imageMediaId,
        }))}
        articles={articles}
        collections={collections}
        mediaItems={mediaItems.map((m) => ({
          id: m.id,
          filename: m.filename,
          url: `/api/media/originals-proxy/${m.id}`,
        }))}
      />
    </div>
  );
}
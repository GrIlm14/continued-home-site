"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveSettings, saveCategory } from "@/app/admin/(protected)/settings/actions";
import { MediaPicker } from "@/components/admin/media-picker";

interface SettingsValues {
  heroTitle: string;
  heroDescription: string;
  heroCtaText: string;
  heroCtaHref: string;
  heroMediaId: number | null;
  heroMobileMediaId: number | null;
  featuredArticleId: number | null;
  noteTitle: string;
  noteDescription: string;
  shopIntro: string;
  seoDefaultTitle: string;
  seoDefaultDescription: string;
}

interface CategoryValues {
  id: number;
  slug: string;
  title: string;
  intro: string;
  featuredArticleId: number | null;
  featuredCollectionId: number | null;
  imageMediaId: number | null;
}

const inputCls =
  "w-full px-4 py-2.5 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat";

export function SettingsForm({
  settings,
  categories,
  articles,
  collections,
  mediaItems,
}: {
  settings: SettingsValues | null;
  categories: CategoryValues[];
  articles: { id: number; title: string; status: string }[];
  collections: { id: number; title: string; status: string }[];
  mediaItems: { id: number; filename: string; url: string }[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [heroTitle, setHeroTitle] = useState(settings?.heroTitle ?? "");
  const [heroDescription, setHeroDescription] = useState(
    settings?.heroDescription ?? "",
  );
  const [heroCtaText, setHeroCtaText] = useState(settings?.heroCtaText ?? "");
  const [heroMediaId, setHeroMediaId] = useState<number | null>(
    settings?.heroMediaId ?? null,
  );
  const [heroMobileMediaId, setHeroMobileMediaId] = useState<number | null>(
    settings?.heroMobileMediaId ?? null,
  );
  const [featuredArticleId, setFeaturedArticleId] = useState<string>(
    settings?.featuredArticleId ? String(settings.featuredArticleId) : "",
  );
  const [noteTitle, setNoteTitle] = useState(
    settings?.noteTitle ?? "A Note from Continued Home",
  );
  const [noteDescription, setNoteDescription] = useState(
    settings?.noteDescription ??
      "Inspiration for home, lifestyle, and everyday living, delivered to your inbox.",
  );
  const [shopIntro, setShopIntro] = useState(
    settings?.shopIntro ??
      "A thoughtfully curated collection of home favorites, everyday essentials, and pieces worth sharing.",
  );
  const [seoDefaultTitle, setSeoDefaultTitle] = useState(
    settings?.seoDefaultTitle ?? "",
  );
  const [seoDefaultDescription, setSeoDefaultDescription] = useState(
    settings?.seoDefaultDescription ?? "",
  );

  function onSaveSite(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    const form = new FormData();
    form.set("heroTitle", heroTitle);
    form.set("heroDescription", heroDescription);
    form.set("heroCtaText", heroCtaText);
    if (heroMediaId) form.set("heroMediaId", String(heroMediaId));
    if (heroMobileMediaId)
      form.set("heroMobileMediaId", String(heroMobileMediaId));
    if (featuredArticleId) form.set("featuredArticleId", featuredArticleId);
    form.set("noteTitle", noteTitle);
    form.set("noteDescription", noteDescription);
    form.set("shopIntro", shopIntro);
    form.set("seoDefaultTitle", seoDefaultTitle);
    form.set("seoDefaultDescription", seoDefaultDescription);

    startTransition(async () => {
      const result = await saveSettings(Object.fromEntries(form.entries()));
      if (result.ok) {
        setMessage("Settings saved.");
        router.refresh();
      } else {
        setError(result.error ?? "Save failed.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Homepage */}
      <form
        onSubmit={onSaveSite}
        className="border border-border rounded-sm bg-card p-6 flex flex-col gap-5"
      >
        <h2 className="publication-heading text-sm text-charcoal">
          Homepage & Site-Wide
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="heroTitle" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
              Hero title
            </label>
            <input id="heroTitle" value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} className={inputCls} placeholder="Continued Home" />
          </div>
          <div>
            <label htmlFor="heroCta" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
              Hero CTA text
            </label>
            <input id="heroCta" value={heroCtaText} onChange={(e) => setHeroCtaText(e.target.value)} className={inputCls} placeholder="Explore" />
          </div>
        </div>

        <div>
          <label htmlFor="heroDesc" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
            Hero description
          </label>
          <input id="heroDesc" value={heroDescription} onChange={(e) => setHeroDescription(e.target.value)} className={inputCls} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs tracking-[0.12em] uppercase text-retreat mb-2">Hero image (desktop)</p>
            <MediaPicker selected={heroMediaId} onChange={setHeroMediaId} mediaItems={mediaItems} />
          </div>
          <div>
            <p className="text-xs tracking-[0.12em] uppercase text-retreat mb-2">Hero image (mobile crop)</p>
            <MediaPicker selected={heroMobileMediaId} onChange={setHeroMobileMediaId} mediaItems={mediaItems} />
          </div>
        </div>

        <div>
          <label htmlFor="featuredArticle" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
            Featured article in “The Latest”
          </label>
          <select
            id="featuredArticle"
            value={featuredArticleId}
            onChange={(e) => setFeaturedArticleId(e.target.value)}
            className={inputCls}
          >
            <option value="">Auto (newest published)</option>
            {articles
              .filter((a) => a.status === "published")
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
          </select>
          <p className="mt-1 text-[0.65rem] text-muted-foreground">
            The two smaller cards are always the newest published articles,
            excluding the featured one.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="noteTitle" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
              “A Note from…” title
            </label>
            <input id="noteTitle" value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="shopIntro" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
              Shop intro
            </label>
            <input id="shopIntro" value={shopIntro} onChange={(e) => setShopIntro(e.target.value)} className={inputCls} />
          </div>
        </div>

        <div>
          <label htmlFor="noteDesc" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
            “A Note from…” description
          </label>
          <textarea id="noteDesc" value={noteDescription} onChange={(e) => setNoteDescription(e.target.value)} rows={2} className={`${inputCls} resize-y`} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="seoTitle" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
              Default SEO title
            </label>
            <input id="seoTitle" value={seoDefaultTitle} onChange={(e) => setSeoDefaultTitle(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="seoDesc" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
              Default meta description
            </label>
            <input id="seoDesc" value={seoDefaultDescription} onChange={(e) => setSeoDefaultDescription(e.target.value)} className={inputCls} />
          </div>
        </div>

        {message && <p className="text-sm text-retreat-deep" role="status">{message}</p>}
        {error && <p className="text-sm text-destructive" role="alert">{error}</p>}

        <button
          type="submit"
          disabled={pending}
          className="self-start px-8 py-3 bg-retreat text-ivory text-xs tracking-[0.16em] uppercase rounded-sm hover:bg-retreat-deep transition-colors disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save settings"}
        </button>
      </form>

      {/* Categories */}
      <section className="border border-border rounded-sm bg-card p-6">
        <h2 className="publication-heading text-sm text-charcoal mb-4">
          Category Pages
        </h2>
        <p className="text-xs text-muted-foreground mb-5">
          Edit each category&rsquo;s introduction and featured content. The
          six primary navigation labels are fixed by brand guidelines.
        </p>
        <div className="flex flex-col gap-6">
          {categories.map((c) => (
            <CategoryRow
              key={c.id}
              category={c}
              articles={articles}
              collections={collections}
              mediaItems={mediaItems}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function CategoryRow({
  category,
  articles,
  collections,
  mediaItems,
}: {
  category: CategoryValues;
  articles: { id: number; title: string; status: string }[];
  collections: { id: number; title: string; status: string }[];
  mediaItems: { id: number; filename: string; url: string }[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [intro, setIntro] = useState(category.intro);
  const [featuredArticleId, setFeaturedArticleId] = useState(
    category.featuredArticleId ? String(category.featuredArticleId) : "",
  );
  const [featuredCollectionId, setFeaturedCollectionId] = useState(
    category.featuredCollectionId ? String(category.featuredCollectionId) : "",
  );
  const [imageMediaId, setImageMediaId] = useState<number | null>(
    category.imageMediaId,
  );

  function save() {
    setMessage(null);
    const form = new FormData();
    form.set("id", String(category.id));
    form.set("slug", category.slug);
    form.set("title", category.title);
    form.set("intro", intro);
    if (featuredArticleId) form.set("featuredArticleId", featuredArticleId);
    if (featuredCollectionId)
      form.set("featuredCollectionId", featuredCollectionId);
    if (imageMediaId) form.set("imageMediaId", String(imageMediaId));
    startTransition(async () => {
      const result = await saveCategory(Object.fromEntries(form.entries()));
      if (result.ok) {
        setMessage("Saved.");
        router.refresh();
      }
    });
  }

  return (
    <div className="border border-border rounded-sm p-4 flex flex-col gap-3">
      <p className="text-sm font-bold uppercase tracking-[0.08em] text-charcoal">
        {category.title}{" "}
        <span className="font-normal normal-case tracking-normal text-muted-foreground text-xs">
          /{category.slug}
        </span>
      </p>
      <textarea
        value={intro}
        onChange={(e) => setIntro(e.target.value)}
        rows={2}
        placeholder="Introduction copy shown at the top of this category page"
        className={inputCls + " resize-y"}
        aria-label={`${category.title} introduction`}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <select
          value={featuredArticleId}
          onChange={(e) => setFeaturedArticleId(e.target.value)}
          className={inputCls}
          aria-label={`${category.title} featured article`}
        >
          <option value="">No featured article</option>
          {articles
            .filter((a) => a.status === "published")
            .map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
        </select>
        <select
          value={featuredCollectionId}
          onChange={(e) => setFeaturedCollectionId(e.target.value)}
          className={inputCls}
          aria-label={`${category.title} featured collection`}
        >
          <option value="">No featured collection</option>
          {collections
            .filter((c) => c.status === "published")
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
        </select>
      </div>
      <div>
        <p className="text-xs tracking-[0.12em] uppercase text-retreat mb-2">
          Category image
        </p>
        <MediaPicker
          selected={imageMediaId}
          onChange={setImageMediaId}
          mediaItems={mediaItems}
        />
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={pending}
          className="px-5 py-2 bg-retreat text-ivory text-xs tracking-[0.12em] uppercase rounded-sm hover:bg-retreat-deep transition-colors disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save"}
        </button>
        {message && <span className="text-xs text-retreat-deep">{message}</span>}
      </div>
    </div>
  );
}
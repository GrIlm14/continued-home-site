"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  GripVertical,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { Block, BlockType } from "@/lib/blocks";
import { BLOCK_LABELS, newBlockId } from "@/lib/blocks";
import { saveArticle } from "@/app/admin/(protected)/articles/actions";
import { suggestSlug } from "@/lib/slug";
import { MediaPicker } from "@/components/admin/media-picker";
import { ProductPicker } from "@/components/admin/product-picker";

interface EditorProduct {
  id: number;
  name: string;
  brand: string | null;
}
interface EditorMedia {
  id: number;
  filename: string;
  url: string;
}
interface EditorCategory {
  id: number;
  title: string;
}

const BLOCK_TYPES: BlockType[] = [
  "heading",
  "paragraph",
  "list",
  "image",
  "gallery",
  "sideBySide",
  "productSection",
  "affiliateButton",
  "callout",
  "table",
  "checklist",
  "relatedArticles",
  "relatedCollections",
  "newsletter",
];

function defaultBlock(type: BlockType): Block {
  const id = newBlockId();
  switch (type) {
    case "heading":
      return { id, type, text: "Section Heading", level: "h2" };
    case "paragraph":
      return { id, type, text: "" };
    case "list":
      return { id, type, ordered: false, items: [""] };
    case "image":
      return { id, type, mediaId: 0, wide: false };
    case "gallery":
      return { id, type, mediaIds: [], columns: "2" };
    case "sideBySide":
      return { id, type, leftMediaId: 0, rightMediaId: 0 };
    case "productSection":
      return {
        id,
        type,
        heading: "Shop the Look",
        layout: "grid",
        productIds: [],
      };
    case "affiliateButton":
      return { id, type, label: "Shop Now", productId: 0 };
    case "callout":
      return { id, type, variant: "tip", text: "" };
    case "table":
      return { id, type, headers: ["", ""], rows: [["", ""]] };
    case "checklist":
      return { id, type, items: [""] };
    case "relatedArticles":
      return { id, type };
    case "relatedCollections":
      return { id, type, collectionIds: [] };
    case "newsletter":
      return { id, type };
  }
}

/**
 * Block-based visual editor. The owner never writes Markdown or HTML:
 * every block has friendly fields, blocks reorder by drag or arrows, and
 * desktop/mobile preview toggles the rendering width.
 */
export function ArticleEditor({
  articleId,
  initial,
  categories,
  products,
  mediaItems,
  templates,
}: {
  articleId?: number;
  initial?: {
    title: string;
    slug: string;
    excerpt: string | null;
    kind: "article" | "gift_guide";
    categoryId: number | null;
    status: "draft" | "scheduled" | "published" | "archived";
    blocks: Block[];
    heroMediaId: number | null;
    seoTitle: string | null;
    seoDescription: string | null;
    indexable: boolean;
    scheduledAt: string | null;
  };
  categories: EditorCategory[];
  products: EditorProduct[];
  mediaItems: EditorMedia[];
  templates?: {
    name: string;
    description: string | null;
    kind: "article" | "gift_guide";
    blocks: Block[];
  }[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [blocks, setBlocks] = useState<Block[]>(initial?.blocks ?? []);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [kind, setKind] = useState(initial?.kind ?? "article");
  const [categoryId, setCategoryId] = useState<string>(
    initial?.categoryId ? String(initial.categoryId) : "",
  );
  const [status, setStatus] = useState(initial?.status ?? "draft");
  const [heroMediaId, setHeroMediaId] = useState<number | null>(
    initial?.heroMediaId ?? null,
  );
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(
    initial?.seoDescription ?? "",
  );
  const [indexable, setIndexable] = useState(initial?.indexable ?? true);
  const [scheduledAt, setScheduledAt] = useState(
    initial?.scheduledAt?.slice(0, 16) ?? "",
  );
  const [preview, setPreview] = useState<"desktop" | "mobile">("desktop");
  const [showSeo, setShowSeo] = useState(false);
  const [showPinterest, setShowPinterest] = useState(false);
  const dragIndex = useRef<number | null>(null);

  function onTitleChange(value: string) {
    setTitle(value);
    if (!slugTouched) setSlug(suggestSlug(value));
  }

  function moveBlock(index: number, dir: -1 | 1) {
    const next = [...blocks];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setBlocks(next);
  }

  function onDrop(index: number) {
    const from = dragIndex.current;
    dragIndex.current = null;
    if (from === null || from === index) return;
    const next = [...blocks];
    const [moved] = next.splice(from, 1);
    next.splice(index, 0, moved);
    setBlocks(next);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const form = new FormData();
    form.set("title", title);
    form.set("slug", slug);
    form.set("excerpt", excerpt);
    form.set("kind", kind);
    if (categoryId) form.set("categoryId", categoryId);
    form.set("status", status);
    form.set("blocks", JSON.stringify(blocks));
    if (heroMediaId) form.set("heroMediaId", String(heroMediaId));
    form.set("seoTitle", seoTitle);
    form.set("seoDescription", seoDescription);
    if (indexable) form.set("indexable", "on");
    if (scheduledAt) form.set("scheduledAt", scheduledAt);
    if (articleId) form.set("id", String(articleId));

    startTransition(async () => {
      const result = await saveArticle(Object.fromEntries(form.entries()));
      if (result.ok) {
        router.push("/admin/articles");
        router.refresh();
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      {/* Metadata */}
      <section className="border border-border rounded-sm bg-card p-5 flex flex-col gap-4">
        {/* Templates: optional starting points for new articles */}
        {!articleId && templates && templates.length > 0 && (
          <div>
            <p className="text-xs tracking-[0.12em] uppercase text-retreat mb-2">
              Start from a template (optional)
            </p>
            <div className="flex flex-wrap gap-2">
              {templates.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  title={t.description ?? undefined}
                  onClick={() => {
                    if (
                      blocks.length > 0 &&
                      !confirm(
                        "Replace the current blocks with this template?",
                      )
                    )
                      return;
                    setBlocks(
                      t.blocks.map((b) => ({ ...b, id: newBlockId() })),
                    );
                    setKind(t.kind);
                  }}
                  className="px-3 py-1.5 text-xs border border-border rounded-sm hover:border-retreat hover:text-retreat transition-colors"
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>
        )}
        <div>
          <label htmlFor="title" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
            Title
          </label>
          <input
            id="title"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            required
            className="w-full px-4 py-3 text-lg bg-transparent border border-border rounded-sm outline-none focus:border-retreat focus:ring-1 focus:ring-retreat"
            placeholder="Article title"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="slug" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
              URL slug
            </label>
            <div className="flex items-center gap-1">
              <span className="text-sm text-muted-foreground">/</span>
              <input
                id="slug"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                required
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                className="flex-1 px-3 py-2.5 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat"
              />
            </div>
          </div>
          <div>
            <label htmlFor="kind" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
              Type
            </label>
            <select
              id="kind"
              value={kind}
              onChange={(e) => setKind(e.target.value as never)}
              className="w-full px-3 py-2.5 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat"
            >
              <option value="article">Article</option>
              <option value="gift_guide">Gift guide</option>
            </select>
          </div>
          <div>
            <label htmlFor="category" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
              Category
            </label>
            <select
              id="category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat"
            >
              <option value="">— None —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="excerpt" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
            Excerpt (card + meta description)
          </label>
          <textarea
            id="excerpt"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            rows={2}
            className="w-full px-4 py-3 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat resize-y"
          />
        </div>

        {/* Hero image */}
        <div>
          <p className="text-xs tracking-[0.12em] uppercase text-retreat mb-2">
            Featured image
          </p>
          <MediaPicker
            selected={heroMediaId}
            onChange={setHeroMediaId}
            mediaItems={mediaItems}
          />
        </div>
      </section>

      {/* Blocks */}
      <section className="border border-border rounded-sm bg-card p-5">
        <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
          <h2 className="publication-heading text-sm text-charcoal">
            Content blocks
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreview(preview === "desktop" ? "mobile" : "desktop")}
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.1em] text-retreat hover:text-retreat-deep"
            >
              <Eye className="h-3.5 w-3.5" />
              {preview === "desktop" ? "Desktop" : "Mobile"} preview
            </button>
          </div>
        </div>

        <div
          className={`mx-auto flex flex-col gap-3 transition-all ${
            preview === "mobile" ? "max-w-sm" : "max-w-none"
          }`}
        >
          {blocks.length === 0 && (
            <p className="text-sm text-muted-foreground italic py-6 text-center border border-dashed border-border rounded-sm">
              No blocks yet. Add your first block below.
            </p>
          )}
          {blocks.map((block, i) => (
            <div
              key={block.id}
              draggable
              onDragStart={() => (dragIndex.current = i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(i)}
              className="border border-border rounded-sm bg-ivory/60 p-4 group"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <GripVertical className="h-4 w-4 cursor-grab" aria-hidden="true" />
                  <span className="text-[0.65rem] tracking-[0.12em] uppercase">
                    {BLOCK_LABELS[block.type]}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => moveBlock(i, -1)} aria-label="Move up" className="p-1.5 hover:bg-muted rounded-sm" disabled={i === 0}>
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => moveBlock(i, 1)} aria-label="Move down" className="p-1.5 hover:bg-muted rounded-sm" disabled={i === blocks.length - 1}>
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setBlocks(blocks.filter((b) => b.id !== block.id))}
                    aria-label="Remove block"
                    className="p-1.5 hover:bg-muted rounded-sm text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <BlockFields
                block={block}
                onChange={(next) =>
                  setBlocks(blocks.map((b) => (b.id === next.id ? next : b)))
                }
                products={products}
                mediaItems={mediaItems}
              />
            </div>
          ))}
        </div>

        {/* Add block */}
        <div className="mt-4 flex flex-wrap gap-2">
          {BLOCK_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setBlocks([...blocks, defaultBlock(t)])}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-border rounded-sm hover:border-retreat hover:text-retreat transition-colors"
            >
              <Plus className="h-3 w-3" /> {BLOCK_LABELS[t]}
            </button>
          ))}
        </div>
      </section>

      {/* SEO + Pinterest (collapsible) */}
      <section className="border border-border rounded-sm bg-card">
        <button
          type="button"
          onClick={() => setShowSeo(!showSeo)}
          className="w-full px-5 py-4 text-left publication-heading text-sm text-charcoal"
          aria-expanded={showSeo}
        >
          SEO & Social {showSeo ? "−" : "+"}
        </button>
        {showSeo && (
          <div className="px-5 pb-5 flex flex-col gap-4 border-t border-border pt-4">
            <div>
              <label htmlFor="seoTitle" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
                SEO title
              </label>
              <input
                id="seoTitle"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat"
              />
            </div>
            <div>
              <label htmlFor="seoDescription" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
                Meta description
              </label>
              <textarea
                id="seoDescription"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                rows={2}
                className="w-full px-4 py-2.5 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat resize-y"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-charcoal">
              <input
                type="checkbox"
                checked={indexable}
                onChange={(e) => setIndexable(e.target.checked)}
                className="accent-retreat"
              />
              Allow search engines to index this page
            </label>

            <button
              type="button"
              onClick={() => setShowPinterest(!showPinterest)}
              className="self-start text-xs uppercase tracking-[0.1em] text-retreat hover:text-retreat-deep"
              aria-expanded={showPinterest}
            >
              Pinterest content {showPinterest ? "−" : "+"}
            </button>
            {showPinterest && (
              <p className="text-xs text-muted-foreground leading-relaxed border-l-2 border-taupe pl-3">
                Pin title, description and image are managed per article here
                (pin metadata falls back to the article title, excerpt and
                featured image). Multiple pin variants can be attached from
                the article settings; the “Save to Pinterest” button on the
                public page uses these metadata. No Pinterest API or account
                connection is required.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Publishing */}
      <section className="border border-border rounded-sm bg-card p-5 flex flex-col gap-4">
        <h2 className="publication-heading text-sm text-charcoal">
          Publishing
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="status" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
              Status
            </label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as never)}
              className="w-full px-3 py-2.5 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat"
            >
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          {status === "scheduled" && (
            <div>
              <label htmlFor="scheduledAt" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
                Publish at
              </label>
              <input
                id="scheduledAt"
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat"
              />
            </div>
          )}
        </div>
        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={pending}
            className="px-8 py-3 bg-retreat text-ivory text-xs tracking-[0.16em] uppercase rounded-sm hover:bg-retreat-deep transition-colors disabled:opacity-60"
          >
            {pending ? "Saving…" : articleId ? "Save changes" : "Create article"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/admin/articles")}
            className="px-6 py-3 border border-border text-xs tracking-[0.14em] uppercase rounded-sm hover:border-retreat transition-colors"
          >
            Cancel
          </button>
        </div>
      </section>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Per-block field editors                                             */
/* ------------------------------------------------------------------ */

function BlockFields({
  block,
  onChange,
  products,
  mediaItems,
}: {
  block: Block;
  onChange: (b: Block) => void;
  products: EditorProduct[];
  mediaItems: EditorMedia[];
}) {
  const inputCls =
    "w-full px-3 py-2 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat";

  switch (block.type) {
    case "heading":
      return (
        <div className="flex gap-2">
          <input
            value={block.text}
            onChange={(e) => onChange({ ...block, text: e.target.value })}
            className={inputCls}
            placeholder="Heading text"
          />
          <select
            value={block.level}
            onChange={(e) =>
              onChange({ ...block, level: e.target.value as "h2" | "h3" })
            }
            className={`${inputCls} w-24`}
          >
            <option value="h2">H2</option>
            <option value="h3">H3</option>
          </select>
        </div>
      );
    case "paragraph":
      return (
        <textarea
          value={block.text}
          onChange={(e) => onChange({ ...block, text: e.target.value })}
          rows={3}
          className={`${inputCls} resize-y`}
          placeholder="Write your paragraph…"
        />
      );
    case "list":
      return (
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={block.ordered}
              onChange={(e) => onChange({ ...block, ordered: e.target.checked })}
              className="accent-retreat"
            />
            Numbered list
          </label>
          {block.items.map((item, i) => (
            <div key={i} className="flex gap-2">
              <input
                value={item}
                onChange={(e) => {
                  const items = [...block.items];
                  items[i] = e.target.value;
                  onChange({ ...block, items });
                }}
                className={inputCls}
                placeholder={`Item ${i + 1}`}
              />
              <button
                type="button"
                onClick={() =>
                  onChange({ ...block, items: block.items.filter((_, j) => j !== i) })
                }
                aria-label="Remove item"
                className="p-2 text-muted-foreground hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => onChange({ ...block, items: [...block.items, ""] })}
            className="self-start text-xs text-retreat hover:underline"
          >
            + Add item
          </button>
        </div>
      );
    case "image":
      return (
        <div className="flex flex-col gap-2">
          <MediaPicker
            selected={block.mediaId || null}
            onChange={(id) => onChange({ ...block, mediaId: id ?? 0 })}
            mediaItems={mediaItems}
          />
          <input
            value={block.caption ?? ""}
            onChange={(e) => onChange({ ...block, caption: e.target.value })}
            className={inputCls}
            placeholder="Caption (optional)"
          />
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={block.wide}
              onChange={(e) => onChange({ ...block, wide: e.target.checked })}
              className="accent-retreat"
            />
            Use wider editorial width
          </label>
        </div>
      );
    case "gallery":
      return (
        <div className="flex flex-col gap-2">
          <MultiMediaPicker
            selected={block.mediaIds}
            onChange={(ids) => onChange({ ...block, mediaIds: ids })}
            mediaItems={mediaItems}
          />
          <select
            value={block.columns}
            onChange={(e) =>
              onChange({ ...block, columns: e.target.value as "2" | "3" })
            }
            className={`${inputCls} w-32`}
          >
            <option value="2">2 columns</option>
            <option value="3">3 columns</option>
          </select>
        </div>
      );
    case "sideBySide":
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <MediaPicker
            selected={block.leftMediaId || null}
            onChange={(id) => onChange({ ...block, leftMediaId: id ?? 0 })}
            mediaItems={mediaItems}
            label="Left image"
          />
          <MediaPicker
            selected={block.rightMediaId || null}
            onChange={(id) => onChange({ ...block, rightMediaId: id ?? 0 })}
            mediaItems={mediaItems}
            label="Right image"
          />
        </div>
      );
    case "productSection":
      return (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              value={block.heading}
              onChange={(e) => onChange({ ...block, heading: e.target.value })}
              className={inputCls}
              placeholder="Section heading (e.g. Shop the Look)"
            />
            <select
              value={block.layout}
              onChange={(e) =>
                onChange({ ...block, layout: e.target.value as "editorial" | "grid" })
              }
              className={inputCls}
            >
              <option value="grid">Shopping grid (many side by side)</option>
              <option value="editorial">Editorial layout (large, few)</option>
            </select>
          </div>
          <ProductPicker
            selected={block.productIds}
            onChange={(ids) => onChange({ ...block, productIds: ids })}
            products={products}
          />
        </div>
      );
    case "affiliateButton":
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            value={block.label}
            onChange={(e) => onChange({ ...block, label: e.target.value })}
            className={inputCls}
            placeholder="Button label"
          />
          <ProductPicker
            selected={block.productId ? [block.productId] : []}
            onChange={(ids) =>
              onChange({ ...block, productId: ids[ids.length - 1] ?? 0 })
            }
            products={products}
            single
          />
        </div>
      );
    case "callout":
      return (
        <div className="flex flex-col gap-2">
          <select
            value={block.variant}
            onChange={(e) =>
              onChange({ ...block, variant: e.target.value as "tip" | "quote" })
            }
            className={`${inputCls} w-40`}
          >
            <option value="tip">Tip callout</option>
            <option value="quote">Quote</option>
          </select>
          {block.variant === "quote" && (
            <input
              value={block.title ?? ""}
              onChange={(e) => onChange({ ...block, title: e.target.value })}
              className={inputCls}
              placeholder="Attribution (optional)"
            />
          )}
          <textarea
            value={block.text}
            onChange={(e) => onChange({ ...block, text: e.target.value })}
            rows={2}
            className={`${inputCls} resize-y`}
            placeholder="Callout text"
          />
        </div>
      );
    case "table":
      return (
        <div className="flex flex-col gap-2 text-sm">
          <p className="text-xs text-muted-foreground">
            Headers (comma separated), then rows:
          </p>
          <input
            value={block.headers.join(", ")}
            onChange={(e) =>
              onChange({
                ...block,
                headers: e.target.value.split(",").map((s) => s.trim()),
              })
            }
            className={inputCls}
          />
          {block.rows.map((row, ri) => (
            <div key={ri} className="flex gap-2">
              <input
                value={row.join(", ")}
                onChange={(e) => {
                  const rows = [...block.rows];
                  rows[ri] = e.target.value.split(",").map((s) => s.trim());
                  onChange({ ...block, rows });
                }}
                className={inputCls}
              />
              <button
                type="button"
                onClick={() =>
                  onChange({ ...block, rows: block.rows.filter((_, j) => j !== ri) })
                }
                aria-label="Remove row"
                className="p-2 text-muted-foreground hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              onChange({
                ...block,
                rows: [...block.rows, block.headers.map(() => "")],
              })
            }
            className="self-start text-xs text-retreat hover:underline"
          >
            + Add row
          </button>
        </div>
      );
    case "checklist":
      return (
        <div className="flex flex-col gap-2">
          <input
            value={block.title ?? ""}
            onChange={(e) => onChange({ ...block, title: e.target.value })}
            className={inputCls}
            placeholder="Checklist title (optional)"
          />
          {block.items.map((item, i) => (
            <div key={i} className="flex gap-2">
              <input
                value={item}
                onChange={(e) => {
                  const items = [...block.items];
                  items[i] = e.target.value;
                  onChange({ ...block, items });
                }}
                className={inputCls}
                placeholder={`Item ${i + 1}`}
              />
              <button
                type="button"
                onClick={() =>
                  onChange({ ...block, items: block.items.filter((_, j) => j !== i) })
                }
                aria-label="Remove item"
                className="p-2 text-muted-foreground hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => onChange({ ...block, items: [...block.items, ""] })}
            className="self-start text-xs text-retreat hover:underline"
          >
            + Add item
          </button>
        </div>
      );
    case "relatedArticles":
      return (
        <p className="text-xs text-muted-foreground italic">
          Placement marker — the public page automatically fills this with
          related articles (shared categories and tags).
        </p>
      );
    case "relatedCollections":
      return (
        <p className="text-xs text-muted-foreground text-muted-foreground">
          Links to curated collections on the Shop page (managed via
          Collections in the admin).
        </p>
      );
    case "newsletter":
      return (
        <p className="text-xs text-muted-foreground italic">
          Newsletter signup block — visitors can subscribe from within this
          article.
        </p>
      );
    default:
      return null;
  }
}

function MultiMediaPicker({
  selected,
  onChange,
  mediaItems,
}: {
  selected: number[];
  onChange: (ids: number[]) => void;
  mediaItems: EditorMedia[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {selected.map((id) => {
          const m = mediaItems.find((x) => x.id === id);
          return (
            <span
              key={id}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-muted rounded-sm"
            >
              {m?.filename ?? `#${id}`}
              <button
                type="button"
                onClick={() => onChange(selected.filter((s) => s !== id))}
                aria-label="Remove image"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="text-xs text-retreat hover:underline"
      >
        {selected.length ? "Edit selection" : "+ Select images"}
      </button>
      {open && (
        <div className="mt-2 border border-border rounded-sm p-3 max-h-56 overflow-y-auto grid grid-cols-3 md:grid-cols-5 gap-2">
          {mediaItems.map((m) => {
            const isSel = selected.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() =>
                  onChange(
                    isSel
                      ? selected.filter((s) => s !== m.id)
                      : [...selected, m.id],
                  )
                }
                className={`relative aspect-square rounded-sm overflow-hidden border-2 ${
                  isSel ? "border-retreat" : "border-transparent"
                }`}
                title={m.filename}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.url} alt={m.filename} className="w-full h-full object-cover" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
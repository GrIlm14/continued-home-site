"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Pencil, Plus, X } from "lucide-react";
import { saveCollection } from "@/app/admin/(protected)/collections/actions";
import { MediaPicker } from "@/components/admin/media-picker";
import { ProductPicker } from "@/components/admin/product-picker";
import { StatusBadge } from "@/components/status-badge";

interface CollectionItem {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  imageMediaId: number | null;
  featured: boolean;
  featuredOrder: number;
  status: "draft" | "scheduled" | "published" | "archived";
  scheduledAt: string | null;
  productIds: number[];
}

export function CollectionsManager({
  initialCollections,
  products,
  mediaItems,
}: {
  initialCollections: CollectionItem[];
  products: { id: number; name: string; brand: string | null }[];
  mediaItems: { id: number; filename: string; url: string }[];
}) {
  const router = useRouter();
  const [pending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<CollectionItem | "new" | null>(null);

  function close() {
    setEditing(null);
    setError(null);
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setEditing("new")}
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-retreat text-ivory text-xs tracking-[0.14em] uppercase rounded-sm hover:bg-retreat-deep transition-colors mb-6"
      >
        <Plus className="h-4 w-4" /> New Collection
      </button>

      <ul className="flex flex-col gap-3">
        {initialCollections.map((c) => (
          <li
            key={c.id}
            className="border border-border rounded-sm bg-card p-4 flex items-center justify-between gap-4 flex-wrap"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-charcoal">{c.title}</span>
                <StatusBadge status={c.status} />
                {c.featured && (
                  <span className="text-[0.65rem] uppercase tracking-wide px-2 py-0.5 rounded-sm bg-retreat/15 text-retreat-deep">
                    Featured #{c.featuredOrder}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                /{c.slug} · {c.productIds.length} products
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditing(c)}
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wide text-retreat hover:text-retreat-deep"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit
            </button>
          </li>
        ))}
        {initialCollections.length === 0 && (
          <li className="border border-dashed border-border rounded-sm p-8 text-center text-sm text-muted-foreground italic">
            No collections yet. Create your first shoppable collection.
          </li>
        )}
      </ul>

      {editing && (
        <CollectionDialog
          collection={editing === "new" ? undefined : editing}
          products={products}
          mediaItems={mediaItems}
          error={error}
          pending={pending}
          onClose={close}
          onSave={async (input) => {
            setError(null);
            const result = await saveCollection(input);
            if (result.ok) {
              close();
              router.refresh();
            } else {
              setError(result.error);
            }
          }}
        />
      )}
    </div>
  );
}

function CollectionDialog({
  collection,
  products,
  mediaItems,
  error,
  pending,
  onClose,
  onSave,
}: {
  collection?: CollectionItem;
  products: { id: number; name: string; brand: string | null }[];
  mediaItems: { id: number; filename: string; url: string }[];
  error: string | null;
  pending: boolean;
  onClose: () => void;
  onSave: (input: Record<string, FormDataEntryValue>) => Promise<void>;
}) {
  const [title, setTitle] = useState(collection?.title ?? "");
  const [slug, setSlug] = useState(collection?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(collection));
  const [description, setDescription] = useState(collection?.description ?? "");
  const [imageMediaId, setImageMediaId] = useState<number | null>(
    collection?.imageMediaId ?? null,
  );
  const [featured, setFeatured] = useState(collection?.featured ?? false);
  const [featuredOrder, setFeaturedOrder] = useState(
    collection?.featuredOrder ?? 1,
  );
  const [status, setStatus] = useState<CollectionItem["status"]>(
    collection?.status ?? "draft",
  );
  const [scheduledAt, setScheduledAt] = useState(
    collection?.scheduledAt?.slice(0, 16) ?? "",
  );
  const [productIds, setProductIds] = useState<number[]>(
    collection?.productIds ?? [],
  );

  function moveProduct(index: number, dir: -1 | 1) {
    const next = [...productIds];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setProductIds(next);
  }

  const inputCls =
    "w-full px-4 py-2.5 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat";

  return (
    <div
      className="fixed inset-0 z-50 bg-charcoal/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={collection ? "Edit collection" : "New collection"}
    >
      <form
        className="bg-ivory rounded-sm border border-border w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData();
          if (collection) form.set("id", String(collection.id));
          form.set("title", title);
          form.set("slug", slug);
          form.set("description", description);
          if (imageMediaId) form.set("imageMediaId", String(imageMediaId));
          if (featured) form.set("featured", "true");
          form.set("featuredOrder", String(featuredOrder));
          form.set("status", status);
          if (scheduledAt) form.set("scheduledAt", scheduledAt);
          form.set("productIds", productIds.join(","));
          void onSave(Object.fromEntries(form.entries()));
        }}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="publication-heading text-sm">
            {collection ? "Edit Collection" : "New Collection"}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4 flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="c-title" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
                Title *
              </label>
              <input
                id="c-title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!slugTouched)
                    setSlug(
                      e.target.value
                        .toLowerCase()
                        .replace(/[^a-z0-9\s-]/g, "")
                        .trim()
                        .replace(/\s+/g, "-"),
                    );
                }}
                required
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="c-slug" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
                Slug
              </label>
              <input
                id="c-slug"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                required
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label htmlFor="c-desc" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
              Description
            </label>
            <textarea
              id="c-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className={`${inputCls} resize-y`}
            />
          </div>

          <div>
            <p className="text-xs tracking-[0.12em] uppercase text-retreat mb-2">
              Image
            </p>
            <MediaPicker
              selected={imageMediaId}
              onChange={setImageMediaId}
              mediaItems={mediaItems}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="c-status" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
                Status
              </label>
              <select
                id="c-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as never)}
                className={inputCls}
              >
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            {status === "scheduled" && (
              <div>
                <label htmlFor="c-sched" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
                  Publish at
                </label>
                <input
                  id="c-sched"
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                  className={inputCls}
                />
              </div>
            )}
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 text-sm text-charcoal">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="accent-retreat"
                />
                Featured (homepage + Shop)
              </label>
            </div>
            {featured && (
              <div>
                <label htmlFor="c-order" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
                  Featured order (1–3)
                </label>
                <input
                  id="c-order"
                  type="number"
                  min={1}
                  max={3}
                  value={featuredOrder}
                  onChange={(e) => setFeaturedOrder(Number(e.target.value))}
                  className={inputCls}
                />
              </div>
            )}
          </div>

          <div>
            <p className="text-xs tracking-[0.12em] uppercase text-retreat mb-2">
              Products (manual order)
            </p>
            <ProductPicker
              selected={productIds}
              onChange={setProductIds}
              products={products}
            />
            {productIds.length > 0 && (
              <ul className="mt-3 flex flex-col gap-1">
                {productIds.map((id, i) => {
                  const p = products.find((x) => x.id === id);
                  return (
                    <li
                      key={id}
                      className="flex items-center justify-between gap-2 px-3 py-1.5 text-sm bg-muted/50 rounded-sm"
                    >
                      <span className="truncate text-charcoal">
                        {i + 1}. {p?.name ?? `#${id}`}
                      </span>
                      <span className="flex gap-1 shrink-0">
                        <button type="button" onClick={() => moveProduct(i, -1)} disabled={i === 0} aria-label="Move up" className="p-1 hover:bg-muted rounded-sm disabled:opacity-30">
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => moveProduct(i, 1)} disabled={i === productIds.length - 1} aria-label="Move down" className="p-1 hover:bg-muted rounded-sm disabled:opacity-30">
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ul>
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
              className="px-6 py-2.5 bg-retreat text-ivory text-xs tracking-[0.14em] uppercase rounded-sm hover:bg-retreat-deep transition-colors disabled:opacity-60"
            >
              {pending ? "Saving…" : "Save collection"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 border border-border text-xs tracking-[0.14em] uppercase rounded-sm hover:border-retreat transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
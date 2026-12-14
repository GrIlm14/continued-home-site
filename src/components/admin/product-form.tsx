"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveProduct } from "@/app/admin/(protected)/products/actions";
import { MediaPicker } from "@/components/admin/media-picker";

interface ProductData {
  id?: number;
  name: string;
  brand: string | null;
  description: string | null;
  mediaId: number | null;
  destinationUrl: string | null;
  affiliateUrl: string | null;
  merchant: string | null;
  status: "active" | "needs_review" | "inactive";
  categoryIds: number[];
  tagIds: number[];
}

export function ProductForm({
  initial,
  categories,
  tags,
  mediaItems,
}: {
  initial?: ProductData;
  categories: { id: number; title: string }[];
  tags: { id: number; name: string }[];
  mediaItems: { id: number; filename: string; url: string }[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState(initial?.name ?? "");
  const [brand, setBrand] = useState(initial?.brand ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [mediaId, setMediaId] = useState<number | null>(initial?.mediaId ?? null);
  const [destinationUrl, setDestinationUrl] = useState(initial?.destinationUrl ?? "");
  const [affiliateUrl, setAffiliateUrl] = useState(initial?.affiliateUrl ?? "");
  const [merchant, setMerchant] = useState(initial?.merchant ?? "");
  const [status, setStatus] = useState<ProductData["status"]>(
    initial?.status ?? "active",
  );
  const [categoryIds, setCategoryIds] = useState<number[]>(
    initial?.categoryIds ?? [],
  );
  const [tagIds, setTagIds] = useState<number[]>(initial?.tagIds ?? []);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const form = new FormData();
    if (initial?.id) form.set("id", String(initial.id));
    form.set("name", name);
    form.set("brand", brand);
    form.set("description", description);
    if (mediaId) form.set("mediaId", String(mediaId));
    form.set("destinationUrl", destinationUrl);
    form.set("affiliateUrl", affiliateUrl);
    form.set("merchant", merchant);
    form.set("status", status);
    form.set("categoryIds", categoryIds.join(","));
    form.set("tagIds", tagIds.join(","));

    startTransition(async () => {
      const result = await saveProduct(Object.fromEntries(form.entries()));
      if (result.ok) {
        router.push("/admin/products");
        router.refresh();
      } else {
        setError(result.error);
      }
    });
  }

  const inputCls =
    "w-full px-4 py-2.5 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat";

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5 border border-border rounded-sm bg-card p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="name" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
            Product name *
          </label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value)} required className={inputCls} />
        </div>
        <div>
          <label htmlFor="brand" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
            Brand
          </label>
          <input id="brand" value={brand} onChange={(e) => setBrand(e.target.value)} className={inputCls} />
        </div>
      </div>

      <div>
        <label htmlFor="description" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
          Short description
        </label>
        <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={`${inputCls} resize-y`} />
      </div>

      <div>
        <p className="text-xs tracking-[0.12em] uppercase text-retreat mb-2">Image</p>
        <MediaPicker selected={mediaId} onChange={setMediaId} mediaItems={mediaItems} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="affiliateUrl" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
            Affiliate URL
          </label>
          <input id="affiliateUrl" type="url" value={affiliateUrl} onChange={(e) => setAffiliateUrl(e.target.value)} placeholder="https://…" className={inputCls} />
          <p className="mt-1 text-[0.65rem] text-muted-foreground">
            Shoppers are tracked here first, then sent to this URL.
          </p>
        </div>
        <div>
          <label htmlFor="destinationUrl" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
            Destination URL (fallback)
          </label>
          <input id="destinationUrl" type="url" value={destinationUrl} onChange={(e) => setDestinationUrl(e.target.value)} placeholder="https://…" className={inputCls} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="merchant" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
            Merchant
          </label>
          <input id="merchant" value={merchant} onChange={(e) => setMerchant(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="status" className="block text-xs tracking-[0.12em] uppercase text-retreat mb-1">
            Status
          </label>
          <select id="status" value={status} onChange={(e) => setStatus(e.target.value as never)} className={inputCls}>
            <option value="active">Active</option>
            <option value="needs_review">Needs Review (hidden publicly)</option>
            <option value="inactive">Inactive (hidden, records kept)</option>
          </select>
        </div>
      </div>

      <CheckGroup
        label="Product categories"
        options={categories.map((c) => ({ id: c.id, label: c.title }))}
        selected={categoryIds}
        onChange={setCategoryIds}
      />
      <CheckGroup
        label="Tags (internal organization)"
        options={tags.map((t) => ({ id: t.id, label: t.name }))}
        selected={tagIds}
        onChange={setTagIds}
      />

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
          {pending ? "Saving…" : initial?.id ? "Save product" : "Add product"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="px-6 py-3 border border-border text-xs tracking-[0.14em] uppercase rounded-sm hover:border-retreat transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function CheckGroup({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: { id: number; label: string }[];
  selected: number[];
  onChange: (ids: number[]) => void;
}) {
  return (
    <fieldset>
      <legend className="text-xs tracking-[0.12em] uppercase text-retreat mb-2">
        {label}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const isSel = selected.includes(o.id);
          return (
            <label
              key={o.id}
              className={`px-3 py-1.5 text-xs rounded-sm border cursor-pointer transition-colors ${
                isSel
                  ? "bg-retreat text-ivory border-retreat"
                  : "border-border text-charcoal hover:border-retreat"
              }`}
            >
              <input
                type="checkbox"
                checked={isSel}
                onChange={() =>
                  onChange(
                    isSel
                      ? selected.filter((s) => s !== o.id)
                      : [...selected, o.id],
                  )
                }
                className="sr-only"
              />
              {o.label}
            </label>
          );
        })}
        {options.length === 0 && (
          <span className="text-xs text-muted-foreground italic">
            None configured yet.
          </span>
        )}
      </div>
    </fieldset>
  );
}
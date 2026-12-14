"use client";

import { useState } from "react";
import { X } from "lucide-react";

interface Product {
  id: number;
  name: string;
  brand: string | null;
}

/**
 * Product picker backed by the central Product Library — products are only
 * ever selected from the library, never created ad hoc inside an article.
 */
export function ProductPicker({
  selected,
  onChange,
  products,
  single = false,
}: {
  selected: number[];
  onChange: (ids: number[]) => void;
  products: Product[];
  single?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = query.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          (p.brand ?? "").toLowerCase().includes(query.toLowerCase()),
      )
    : products;

  function toggle(id: number) {
    if (single) {
      onChange(selected.includes(id) ? [] : [id]);
      setOpen(false);
      return;
    }
    onChange(
      selected.includes(id)
        ? selected.filter((s) => s !== id)
        : [...selected, id],
    );
  }

  return (
    <div>
      <div className="flex flex-wrap gap-1.5 mb-2">
        {selected.map((id) => {
          const p = products.find((x) => x.id === id);
          return (
            <span
              key={id}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-retreat/10 text-retreat-deep rounded-sm"
            >
              {p ? `${p.name}${p.brand ? ` · ${p.brand}` : ""}` : `#${id}`}
              <button
                type="button"
                onClick={() => onChange(selected.filter((s) => s !== id))}
                aria-label="Remove product"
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
        {selected.length
          ? "Edit products"
          : single
            ? "+ Choose product"
            : "+ Choose products"}
      </button>
      {open && (
        <div className="mt-2 border border-border rounded-sm">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name or brand…"
            className="w-full px-3 py-2 text-sm bg-transparent border-b border-border outline-none"
            aria-label="Filter products"
          />
          <div className="max-h-56 overflow-y-auto">
            {filtered.map((p) => (
              <label
                key={p.id}
                className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted/60 cursor-pointer"
              >
                <input
                  type={single ? "radio" : "checkbox"}
                  checked={selected.includes(p.id)}
                  onChange={() => toggle(p.id)}
                  className="accent-retreat"
                  name={single ? "product-single" : undefined}
                />
                <span className="text-charcoal">
                  {p.name}
                  {p.brand && (
                    <span className="text-muted-foreground"> · {p.brand}</span>
                  )}
                </span>
              </label>
            ))}
            {filtered.length === 0 && (
              <p className="px-3 py-4 text-xs text-muted-foreground italic">
                No matching products in the library.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
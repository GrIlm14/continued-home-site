"use client";

import {useCallback, useRef, useState} from "react";

import {Search, X} from "lucide-react";
import {ProductCard} from "./cards";

interface ShopProduct {
  id: number;
  name: string;
  brand: string | null;
  description: string | null;
  imageUrl: string | null;
}

/**
 * Shop search + category sidebar + grid with instant filtering (no page
 * reloads, no URL navigation) and Load More that preserves filters.
 */
export function ShopControls({
  categories,
  activeCategoryId,
  activeCollectionId,
  initialSearch,
  products: initialProducts,
  total: initialTotal,
  page: initialPage,
  limit,
}: {
  categories: { id: number; title: string }[];
  activeCategoryId?: number;
  activeCollectionId?: number;
  initialSearch: string;
  products: { product: { id: number; name: string; brand: string | null; description: string | null }; imageUrl: string | null }[];
  total: number;
  page: number;
  limit: number;
}) {
  const [search, setSearch] = useState(initialSearch);
  const [categoryId, setCategoryId] = useState<number | undefined>(
    activeCategoryId,
  );
  const [items, setItems] = useState<ShopProduct[]>(
    initialProducts.map((p) => ({ ...p.product, imageUrl: p.imageUrl })),
  );
  const [, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(initialPage * limit < initialTotal);
  const debounce = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const fetchProducts = useCallback(
    async (opts: {
      categoryId?: number;
      search?: string;
      page?: number;
      append?: boolean;
    }) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (opts.categoryId) params.set("category", String(opts.categoryId));
        if (activeCollectionId)
          params.set("collection", String(activeCollectionId));
        if (opts.search) params.set("q", opts.search);
        params.set("page", String(opts.page ?? 1));
        const res = await fetch(`/api/shop-products?${params.toString()}`);
        if (!res.ok) return;
        const data = await res.json();
        setItems((prev) =>
          opts.append ? [...prev, ...data.products] : data.products,
        );
        setTotal(data.total);
        setHasMore(data.hasMore);
        if (!opts.append) setPage(opts.page ?? 1);
      } finally {
        setLoading(false);
      }
    },
    [activeCollectionId],
  );

  // Reset when the incoming collection changes (server navigation) using
  // React's adjust-state-on-prop-change pattern.
  const [prevKey, setPrevKey] = useState(`${activeCollectionId}:${initialProducts}`);
  const nextKey = `${activeCollectionId}:${initialProducts}`;
  if (prevKey !== nextKey) {
    setPrevKey(nextKey);
    setItems(
      initialProducts.map((p) => ({ ...p.product, imageUrl: p.imageUrl })),
    );
    setTotal(initialTotal);
    setPage(initialPage);
    setHasMore(initialPage * limit < initialTotal);
  }

  function onCategorySelect(id: number | undefined) {
    setCategoryId(id);
    fetchProducts({ categoryId: id, search, page: 1 });
  }

  function onSearchChange(value: string) {
    setSearch(value);
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => {
      fetchProducts({ categoryId, search: value, page: 1 });
    }, 300);
  }

  function onLoadMore() {
    const next = page + 1;
    fetchProducts({ categoryId, search, page: next, append: true });
  }

  function clearAll() {
    setCategoryId(undefined);
    setSearch("");
    fetchProducts({ categoryId: undefined, search: "", page: 1 });
  }

  const filtersActive = categoryId !== undefined || search.trim() !== "";

  return (
    <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-8">
      {/* Sidebar: product categories + search */}
      <aside className="md:sticky md:top-24 self-start">
        <div className="relative mb-5">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search products & brands"
            aria-label="Search products"
            className="w-full pl-9 pr-8 py-2.5 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat focus:ring-1 focus:ring-retreat"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-charcoal"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav aria-label="Product categories">
          <p className="text-[0.65rem] tracking-[0.16em] uppercase text-retreat mb-3 font-bold">
            Categories
          </p>
          <ul className="flex flex-col gap-1">
            <li>
              <button
                type="button"
                onClick={() => onCategorySelect(undefined)}
                className={`w-full text-left text-sm px-3 py-2 rounded-sm transition-colors ${
                  categoryId === undefined
                    ? "bg-retreat text-ivory"
                    : "text-charcoal hover:bg-muted"
                }`}
                aria-pressed={categoryId === undefined}
              >
                All Products
              </button>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => onCategorySelect(c.id)}
                  className={`w-full text-left text-sm px-3 py-2 rounded-sm transition-colors ${
                    categoryId === c.id
                      ? "bg-retreat text-ivory"
                      : "text-charcoal hover:bg-muted"
                  }`}
                  aria-pressed={categoryId === c.id}
                >
                  {c.title}
                </button>
              </li>
            ))}
          </ul>
          {filtersActive && (
            <button
              type="button"
              onClick={clearAll}
              className="mt-4 text-xs tracking-[0.1em] uppercase text-retreat hover:text-retreat-deep underline"
            >
              Clear filters
            </button>
          )}
        </nav>
      </aside>

      {/* Grid */}
      <div>
        {loading && items.length === 0 && (
          <p className="text-sm text-muted-foreground">Loading…</p>
        )}
        {!loading && items.length === 0 && (
          <div className="text-center py-16 border border-dashed border-border rounded-sm">
            <p className="text-sm text-muted-foreground italic">
              Nothing matches those filters yet — try broadening your search.
            </p>
            <button
              type="button"
              onClick={clearAll}
              className="mt-4 text-xs tracking-[0.1em] uppercase text-retreat underline"
            >
              Show all products
            </button>
          </div>
        )}
        <div
          className={`grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 ${
            loading ? "opacity-60 transition-opacity" : "transition-opacity"
          }`}
        >
          {items.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              imageUrl={p.imageUrl}
              context={
                activeCollectionId
                  ? { collectionId: activeCollectionId, placement: "shop" }
                  : { placement: "shop" }
              }
            />
          ))}
        </div>
        {hasMore && (
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={onLoadMore}
              disabled={loading}
              className="px-10 py-3 border border-retreat text-retreat text-xs tracking-[0.16em] uppercase rounded-sm hover:bg-retreat hover:text-ivory transition-colors disabled:opacity-50"
            >
              {loading ? "Loading…" : "Load More"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
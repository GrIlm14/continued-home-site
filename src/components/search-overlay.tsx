"use client";

import {useEffect, useRef, useState} from "react";
import {Search, X} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface Result {
  type: "article" | "product" | "collection";
  title: string;
  description?: string | null;
  href: string;
  imageUrl?: string | null;
}

/**
 * Full-screen search overlay. Queries the server-side /search API which
 * combines articles, products and collections in one index.
 */
export function SearchOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[] | null>(null);
  // Queries shorter than 2 chars always show the idle state, regardless of
  // stale results from a previous query.
  const displayedResults = query.trim().length < 2 ? null : results;
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset the overlay each time it opens (props-change pattern).
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuery("");
      setResults(null);
    }
  }
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const q = query.trim();
    if (q.length < 2) return; // short queries render the idle state (see below)
    const controller = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(q)}`,
          { signal: controller.signal },
        );
        if (res.ok) setResults(await res.json());
      } catch {
        /* aborted */
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [query, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-ivory/98 backdrop-blur flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div className="editorial-width w-full px-4 pt-6 flex items-center gap-4">
        <Search className="h-6 w-6 text-retreat shrink-0" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search articles, products, collections…"
          className="flex-1 bg-transparent text-xl md:text-2xl py-3 outline-none placeholder:text-muted-foreground text-charcoal"
          aria-label="Search query"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search"
          className="p-2 -mr-2 text-charcoal hover:text-retreat"
        >
          <X className="h-7 w-7" />
        </button>
      </div>
      <div className="border-b border-border editorial-width w-full px-4 mt-2" />

      <div className="flex-1 overflow-y-auto">
        <div className="editorial-width px-4 py-6">
          {loading && (
            <p className="text-muted-foreground text-sm tracking-wide">
              Searching…
            </p>
          )}
          {!loading && displayedResults && displayedResults.length === 0 && (
            <p className="text-muted-foreground">
              No results for “{query}”. Try a different search.
            </p>
          )}
          {!loading && displayedResults && displayedResults.length > 0 && (
            <ul className="divide-y divide-border">
              {displayedResults.map((r, i) => (
                <li key={`${r.type}-${r.href}-${i}`}>
                  <Link
                    href={r.href}
                    onClick={onClose}
                    className="flex items-center gap-4 py-4 group hover:bg-muted/50 -mx-2 px-2 rounded transition-colors"
                  >
                    {r.imageUrl ? (
                      <Image
                        src={r.imageUrl}
                        alt=""
                        width={64}
                        height={64}
                        className="h-16 w-16 object-cover rounded-sm bg-taupe/30 shrink-0"
                        unoptimized
                      />
                    ) : (
                      <div className="h-16 w-16 bg-taupe/30 rounded-sm shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-[0.65rem] tracking-[0.14em] uppercase text-retreat">
                        {r.type}
                      </p>
                      <p className="text-lg text-charcoal group-hover:text-retreat transition-colors truncate">
                        {r.title}
                      </p>
                      {r.description && (
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {r.description}
                        </p>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {!loading && !displayedResults && query.trim().length < 2 && (
            <p className="text-muted-foreground text-sm">
              Start typing to search articles, gift guides, products and
              collections.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
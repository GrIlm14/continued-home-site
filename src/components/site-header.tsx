"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { Wordmark } from "./wordmark";
import { PRIMARY_NAV } from "@/lib/site";
import { SearchOverlay } from "./search-overlay";

/**
 * Sticky public header: centered wordmark, centered nav beneath, search.
 * On scroll the header compacts (smaller wordmark, tagline disappears).
 * Mobile: full-screen overlay menu.
 */
export function SiteHeader({
  showTagline = false,
}: {
  showTagline?: boolean;
}) {
  const [compact, setCompact] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll while overlays are open.
  useEffect(() => {
    document.body.style.overflow = menuOpen || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, searchOpen]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 bg-ivory/95 backdrop-blur border-b border-border transition-all ${
          compact ? "py-2" : "py-4 md:py-6"
        }`}
      >
        <div className="editorial-width px-4 flex flex-col items-center gap-2 md:gap-3">
          <div className="flex w-full items-center justify-between md:justify-center relative">
            {/* Mobile menu button */}
            <button
              type="button"
              className="md:hidden p-2 -ml-2 text-charcoal"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu className="h-6 w-6" />
            </button>

            <Wordmark compact={compact} showTagline={showTagline && !compact} />

            {/* Desktop search */}
            <button
              type="button"
              className="absolute right-0 p-2 -mr-2 text-charcoal hover:text-retreat transition-colors"
              aria-label="Search"
              onClick={() => setSearchOpen(true)}
            >
              <Search className="h-5 w-5" />
            </button>
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8" aria-label="Primary">
            {PRIMARY_NAV.map((item) => {
              const href = item.href;
              const active = pathname === href;
              return (
                <Link
                  key={item.slug}
                  href={href}
                  className={`text-xs tracking-[0.14em] uppercase transition-colors hover:text-retreat ${
                    active ? "text-retreat font-bold" : "text-charcoal"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Mobile full-screen menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-ivory flex flex-col md:hidden">
          <div className="flex items-center justify-between p-4">
            <span className="text-sm tracking-[0.2em] uppercase font-bold text-charcoal">
              Menu
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="p-2 -mr-2 text-charcoal"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex-1 flex flex-col items-center justify-center gap-8" aria-label="Mobile">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.slug}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="text-xl tracking-[0.14em] uppercase text-charcoal hover:text-retreat transition-colors"
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen(true);
              }}
              className="text-xl tracking-[0.14em] uppercase text-retreat inline-flex items-center gap-2"
            >
              <Search className="h-5 w-5" /> Search
            </button>
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="text-sm tracking-[0.14em] uppercase text-muted-foreground"
            >
              Home
            </Link>
          </nav>
          <div className="p-6 text-center text-xs text-muted-foreground border-t border-border">
            {SITE_TAGLINE_LONG}
          </div>
        </div>
      )}

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

const SITE_TAGLINE_LONG =
  "Continually inspiring home, lifestyle & everyday living.";
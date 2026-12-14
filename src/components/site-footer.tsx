import Link from "next/link";
import { Wordmark } from "./wordmark";
import { LEGAL_PAGES, PRIMARY_NAV, SITE_TAGLINE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="bg-ivory border-t border-border mt-auto">
      <div className="editorial-width px-4 py-12 flex flex-col items-center gap-6 text-center">
        <Wordmark showDots />
        <p className="text-xs tracking-[0.12em] uppercase text-retreat-deep">
          {SITE_TAGLINE}
        </p>
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2" aria-label="Footer">
          {PRIMARY_NAV.map((item) => {
            const href = item.href;
            return (
              <Link
                key={item.slug}
                href={href}
                className="text-xs tracking-[0.12em] uppercase text-charcoal hover:text-retreat transition-colors"
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2" aria-label="Legal">
          {LEGAL_PAGES.map((page) => (
            <Link
              key={page.href}
              href={page.href}
              className="text-[0.7rem] tracking-[0.1em] uppercase text-muted-foreground hover:text-retreat transition-colors"
            >
              {page.label}
            </Link>
          ))}
        </nav>
        <p className="text-[0.7rem] text-muted-foreground max-w-md">
          As an affiliate partner, Continued Home may earn from qualifying
          purchases made through links on this site, at no additional cost to
          you.
        </p>
      </div>
    </footer>
  );
}
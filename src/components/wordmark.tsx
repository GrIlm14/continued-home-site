import Link from "next/link";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

/**
 * Typographic wordmark: CONTINUED HOME, no icon. The subtle three-dot
 * ellipsis is a separate decorative element beneath the words.
 */
export function Wordmark({
  compact = false,
  showTagline = false,
  showDots = false,
}: {
  compact?: boolean;
  showTagline?: boolean;
  showDots?: boolean;
}) {
  return (
    <Link
      href="/"
      className={`inline-block text-center text-charcoal hover:opacity-80 transition-opacity ${
        compact ? "text-lg tracking-[0.18em]" : "text-2xl md:text-3xl tracking-[0.22em]"
      }`}
      aria-label={`${SITE_NAME} — home`}
    >
      <span className="font-bold uppercase whitespace-nowrap">
        {compact ? "CONTINUED HOME" : "CONTINUED HOME"}
      </span>
      {showDots && !compact && <span className="wordmark-dots" aria-hidden="true" />}
      {showTagline && !compact && (
        <span className="block text-[0.7rem] md:text-xs tracking-[0.14em] uppercase text-retreat-deep mt-2 font-normal">
          {SITE_TAGLINE}
        </span>
      )}
    </Link>
  );
}
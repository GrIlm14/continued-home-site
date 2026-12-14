import Image from "next/image";
import Link from "next/link";
import type { ArticleWithCategory } from "@/lib/queries";

export function ArticleCard({
  article,
  size = "small",
  imageUrl,
  categoryLabel,
}: {
  article: ArticleWithCategory;
  size?: "large" | "small";
  imageUrl?: string | null;
  categoryLabel?: string | null;
}) {
  const href = `/${article.slug}`;
  return (
    <Link
      href={href}
      className="group block fade-up"
      aria-label={article.title}
    >
      <div
        className={`relative overflow-hidden rounded-sm bg-taupe/30 ${
          size === "large" ? "aspect-[4/3]" : "aspect-[4/3]"
        }`}
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            unoptimized
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-xs tracking-widest uppercase">
            Continued Home
          </div>
        )}
      </div>
      {categoryLabel && (
        <p className="mt-3 text-[0.65rem] tracking-[0.16em] uppercase text-retreat">
          {categoryLabel}
        </p>
      )}
      <h3
        className={`mt-1 font-bold uppercase tracking-[0.04em] text-charcoal group-hover:text-retreat transition-colors ${
          size === "large" ? "text-xl md:text-2xl" : "text-base md:text-lg"
        }`}
      >
        {article.title}
      </h3>
      {article.excerpt && (
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed line-clamp-2">
          {article.excerpt}
        </p>
      )}
    </Link>
  );
}

/** Product card: entire card clickable → affiliate destination in new tab. */
export function ProductCard({
  product,
  imageUrl,
  context,
}: {
  product: {
    id: number;
    name: string;
    brand: string | null;
    description: string | null;
  };
  imageUrl?: string | null;
  /** article id / collection id + placement, recorded with the click */
  context?: { articleId?: number; collectionId?: number; placement?: string };
}) {
  const goHref = buildGoHref(product, context);
  return (
    <a
      href={goHref}
      target="_blank"
      rel="sponsored nofollow noopener"
      className="group block rounded-sm overflow-hidden bg-ivory border border-border/60 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
      aria-label={`${product.name}${product.brand ? ` by ${product.brand}` : ""} — shop now`}
    >
      <div className="relative aspect-square bg-ivory">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 33vw"
            className="object-contain p-3"
            unoptimized
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-[0.6rem] tracking-widest uppercase">
            {product.brand ?? "Continued Home"}
          </div>
        )}
      </div>
      <div className="p-3 md:p-4">
        {product.brand && (
          <p className="text-[0.6rem] tracking-[0.16em] uppercase text-retreat">
            {product.brand}
          </p>
        )}
        <p className="mt-1 text-sm md:text-base text-charcoal leading-snug group-hover:text-retreat transition-colors">
          {product.name}
        </p>
        {product.description && (
          <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
            {product.description}
          </p>
        )}
      </div>
    </a>
  );
}

/**
 * Affiliate click URL. /go/[productId] records the click first-party, then
 * redirects (302) to the validated affiliate destination. No confirmation
 * page; open-redirect safe because the destination lives in our database,
 * never in the query string.
 */
export function buildGoHref(
  product: { id: number },
  context?: { articleId?: number; collectionId?: number; placement?: string },
): string {
  const params = new URLSearchParams();
  if (context?.articleId) params.set("a", String(context.articleId));
  if (context?.collectionId) params.set("c", String(context.collectionId));
  if (context?.placement) params.set("p", context.placement);
  const qs = params.toString();
  return `/go/${product.id}${qs ? `?${qs}` : ""}`;
}

export function CollectionCard({
  collection,
  imageUrl,
  onSelect,
  href,
}: {
  collection: { title: string; description: string | null };
  imageUrl?: string | null;
  /** Shop page: filter in place instead of navigating */
  onSelect?: () => void;
  href?: string;
}) {
  const inner = (
    <>
      <div className="relative aspect-[16/10] overflow-hidden rounded-sm bg-taupe/30">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            unoptimized
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-xs tracking-widest uppercase">
            Continued Home
          </div>
        )}
      </div>
      <h3 className="mt-3 text-lg font-bold uppercase tracking-[0.05em] text-charcoal group-hover:text-retreat transition-colors">
        {collection.title}
      </h3>
      {collection.description && (
        <p className="mt-1 text-sm text-muted-foreground leading-relaxed line-clamp-2">
          {collection.description}
        </p>
      )}
    </>
  );

  if (onSelect) {
    return (
      <button
        type="button"
        onClick={onSelect}
        className="group text-left w-full"
        aria-label={`Shop ${collection.title}`}
      >
        {inner}
      </button>
    );
  }
  return (
    <Link href={href ?? "/shop"} className="group block" aria-label={collection.title}>
      {inner}
    </Link>
  );
}

export function CategoryCard({
  title,
  href,
  imageUrl,
}: {
  title: string;
  href: string;
  imageUrl?: string | null;
}) {
  return (
    <Link href={href} className="group block" aria-label={title}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-taupe/30">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt=""
            fill
            sizes="(max-width: 768px) 50vw, 16vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            unoptimized
          />
        ) : (
          <div className="absolute inset-0 bg-retreat/20" />
        )}
        <div className="absolute inset-0 bg-charcoal/10 group-hover:bg-charcoal/0 transition-colors" />
        <span className="absolute inset-x-0 bottom-0 p-4 text-center text-sm md:text-base font-bold uppercase tracking-[0.12em] text-ivory [text-shadow:0_1px_8px_rgba(52,58,54,0.55)]">
          {title}
        </span>
      </div>
    </Link>
  );
}
import Image from "next/image";
import Link from "next/link";
import type {Block} from "@/lib/blocks";
import "@/lib/queries";
import {db, schema} from "@/db";
import {inArray, eq, and, or, sql} from "drizzle-orm";
import {ProductCard} from "./cards";
import {mediaSrcFor} from "@/lib/media-src";
import {NewsletterSignup} from "./newsletter-signup";

/**
 * Public renderer for structured article blocks. Every block type is
 * validated by lib/blocks.ts before it ever reaches here.
 */
export async function BlockRenderer({
  blocks,
  articleId,
}: {
  blocks: Block[];
  articleId: number;
}) {
  return (
    <div className="flex flex-col gap-8">
      {blocks.map((block) => (
        <BlockView key={block.id} block={block} articleId={articleId} />
      ))}
    </div>
  );
}

async function BlockView({
  block,
  articleId,
}: {
  block: Block;
  articleId: number;
}) {
  switch (block.type) {
    case "heading": {
      const Tag = block.level === "h2" ? "h2" : "h3";
      return (
        <Tag className="publication-heading text-xl md:text-2xl text-charcoal mt-4">
          {block.text}
        </Tag>
      );
    }
    case "paragraph":
      return (
        <p className="publication-body text-charcoal">{block.text}</p>
      );
    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag
          className={`publication-body text-charcoal pl-6 flex flex-col gap-2 ${
            block.ordered ? "list-decimal" : "list-disc"
          }`}
        >
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </Tag>
      );
    }
    case "image": {
      const src = await mediaSrcFor(block.mediaId, block.wide ? 1200 : 768);
      if (!src) return null;
      const focal = block.focal ?? { x: 0.5, y: 0.5 };
      return (
        <figure className={block.wide ? "editorial-width w-full" : ""}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-taupe/20">
            <Image
              src={src}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 64rem"
              className="object-cover"
              style={{ objectPosition: `${focal.x * 100}% ${focal.y * 100}%` }}
              unoptimized
            />
          </div>
          {block.caption && (
            <figcaption className="mt-2 text-center text-xs text-muted-foreground italic">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
    }
    case "gallery": {
      const cols = block.columns === "3" ? "md:grid-cols-3" : "md:grid-cols-2";
      const srcs = await Promise.all(
        block.mediaIds.map((id) => mediaSrcFor(id, 640)),
      );
      return (
        <div className={`editorial-width w-full grid grid-cols-1 ${cols} gap-3`}>
          {block.mediaIds.map((id, i) => {
            const src = srcs[i];
            if (!src) return null;
            return (
              <figure key={`${id}-${i}`} className="relative aspect-[4/3] overflow-hidden rounded-sm bg-taupe/20">
                <Image src={src} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" unoptimized />
                {block.captions?.[i] && (
                  <figcaption className="absolute inset-x-0 bottom-0 bg-charcoal/60 text-ivory text-[0.7rem] px-2 py-1">
                    {block.captions[i]}
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>
      );
    }
    case "sideBySide": {
      const [left, right] = await Promise.all([
        mediaSrcFor(block.leftMediaId, 640),
        mediaSrcFor(block.rightMediaId, 640),
      ]);
      if (!left || !right) return null;
      return (
        <div className="editorial-width w-full grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { src: left, caption: block.leftCaption },
            { src: right, caption: block.rightCaption },
          ].map((item, i) => (
            <figure key={i}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-taupe/20">
                <Image src={item.src} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" unoptimized />
              </div>
              {item.caption && (
                <figcaption className="mt-2 text-center text-xs text-muted-foreground italic">
                  {item.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      );
    }
    case "productSection": {
      const database = db();
      const placeholders = block.productIds.map((id) => id);
      const rows = await database
        .select()
        .from(schema.products)
        .where(
          and(
            inArray(schema.products.id, placeholders),
            eq(schema.products.status, "active"),
          ),
        );
      // Preserve the manual order chosen in the editor.
      const ordered = placeholders
        .map((id) => rows.find((r) => r.id === id))
        .filter((r): r is (typeof rows)[number] => !!r);
      if (ordered.length === 0) return null;
      const isGrid = block.layout === "grid";
      const mediaIds = ordered.map((p) => p.mediaId);
      const srcs = await Promise.all(
        mediaIds.map((id) => mediaSrcFor(id, isGrid ? 480 : 768)),
      );
      return (
        <section className={isGrid ? "editorial-width w-full" : ""} aria-label={block.heading}>
          <h2 className="publication-heading text-lg md:text-xl text-charcoal mb-4">
            {block.heading}
          </h2>
          <div
            className={
              isGrid
                ? "grid grid-cols-2 md:grid-cols-3 gap-4"
                : "grid grid-cols-1 md:grid-cols-2 gap-6"
            }
          >
            {ordered.map((p, i) => (
              <ProductCard
                key={p.id}
                product={p}
                imageUrl={srcs[i]}
                context={{ articleId, placement: `block:${block.id}` }}
              />
            ))}
          </div>
        </section>
      );
    }
    case "affiliateButton": {
      const database = db();
      const rows = await database
        .select({ id: schema.products.id, name: schema.products.name })
        .from(schema.products)
        .where(
          and(
            eq(schema.products.id, block.productId),
            eq(schema.products.status, "active"),
          ),
        )
        .limit(1);
      const product = rows[0];
      if (!product) return null;
      return (
        <div className="text-center">
          <a
            href={`/go/${product.id}?a=${articleId}&p=block:${block.id}`}
            target="_blank"
            rel="sponsored nofollow noopener"
            className="inline-block px-8 py-3 bg-retreat text-ivory text-xs tracking-[0.16em] uppercase rounded-sm hover:bg-retreat-deep transition-colors"
          >
            {block.label}
          </a>
        </div>
      );
    }
    case "callout": {
      if (block.variant === "quote") {
        return (
          <blockquote className="border-l-2 border-retreat pl-6 py-2 text-xl italic text-charcoal">
            {block.text}
            {block.title && (
              <footer className="mt-2 text-xs not-italic tracking-[0.12em] uppercase text-muted-foreground">
                — {block.title}
              </footer>
            )}
          </blockquote>
        );
      }
      return (
        <aside className="bg-muted/70 border border-border rounded-sm p-5">
          {block.title && (
            <p className="text-xs tracking-[0.16em] uppercase text-retreat mb-1 font-bold">
              {block.title}
            </p>
          )}
          <p className="text-sm md:text-base text-charcoal leading-relaxed">
            {block.text}
          </p>
        </aside>
      );
    }
    case "table":
      return (
        <div className="editorial-width w-full overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b-2 border-retreat">
                {block.headers.map((h, i) => (
                  <th key={i} className="text-left py-2 pr-4 text-xs tracking-[0.1em] uppercase text-retreat-deep">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, ri) => (
                <tr key={ri} className="border-b border-border">
                  {row.map((cell, ci) => (
                    <td key={ci} className="py-2 pr-4 text-charcoal align-top">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "checklist":
      return (
        <div className="bg-muted/50 border border-border rounded-sm p-5">
          {block.title && (
            <p className="publication-heading text-sm text-charcoal mb-3">
              {block.title}
            </p>
          )}
          <ul className="flex flex-col gap-2">
            {block.items.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm md:text-base text-charcoal">
                <span className="text-retreat mt-0.5" aria-hidden="true">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      );
    case "relatedArticles":
      // Filled by the article page's own related-content logic; the block
      // acts as an explicit placement marker.
      return (
        <div className="border-t border-border pt-6">
          <p className="text-[0.65rem] tracking-[0.16em] uppercase text-retreat mb-3">
            You May Also Like
          </p>
        </div>
      );
    case "relatedCollections": {
      const database = db();
      const rows = await database
        .select()
        .from(schema.collections)
        .where(
          and(
            inArray(schema.collections.id, block.collectionIds),
            or(
              eq(schema.collections.status, "published"),
              and(
                eq(schema.collections.status, "scheduled"),
                sql`coalesce(${schema.collections.scheduledAt}, now()) < now()`,
              ),
            ),
          ),
        );
      if (rows.length === 0) return null;
      return (
        <section aria-label="More to Shop">
          <p className="text-[0.65rem] tracking-[0.16em] uppercase text-retreat mb-3">
            More to Shop
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {rows.map((c) => (
              <Link
                key={c.id}
                href={`/shop?collection=${c.id}`}
                className="group border border-border rounded-sm p-4 hover:border-retreat transition-colors"
              >
                <p className="text-sm font-bold uppercase tracking-[0.06em] text-charcoal group-hover:text-retreat transition-colors">
                  {c.title}
                </p>
                {c.description && (
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                    {c.description}
                  </p>
                )}
              </Link>
            ))}
          </div>
        </section>
      );
    }
    case "newsletter":
      return (
        <section className="bg-muted/60 border border-border rounded-sm p-6 md:p-8 text-center">
          <p className="publication-heading text-base text-charcoal mb-3">
            Stay Inspired
          </p>
          <NewsletterSignup source={`article:${articleId}`} />
        </section>
      );
    default:
      return null;
  }
}
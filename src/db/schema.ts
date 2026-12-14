import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
  serial,
  doublePrecision,
} from "drizzle-orm/pg-core";

/* ------------------------------------------------------------------ */
/* Enums                                                               */
/* ------------------------------------------------------------------ */

export const articleStatusEnum = pgEnum("article_status", [
  "draft",
  "scheduled",
  "published",
  "archived",
]);

export const articleKindEnum = pgEnum("article_kind", [
  "article",
  "gift_guide",
]);

export const productStatusEnum = pgEnum("product_status", [
  "active",
  "needs_review",
  "inactive",
]);

/* ------------------------------------------------------------------ */
/* Admin users (allowlist — Google verifies identity, we authorize)    */
/* ------------------------------------------------------------------ */

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    email: varchar("email", { length: 320 }).notNull(),
    name: varchar("name", { length: 200 }),
    image: text("image"),
    role: varchar("role", { length: 20 }).notNull().default("admin"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email)],
);

/* ------------------------------------------------------------------ */
/* Media library                                                       */
/* ------------------------------------------------------------------ */

export const media = pgTable("media", {
  id: serial("id").primaryKey(),
  // S3 key of the original upload (preserved forever)
  s3Key: varchar("s3_key", { length: 500 }).notNull(),
  filename: varchar("filename", { length: 300 }).notNull(),
  mimeType: varchar("mime_type", { length: 100 }).notNull(),
  width: integer("width"),
  height: integer("height"),
  bytes: integer("bytes"),
  alt: text("alt"),
  caption: text("caption"),
  // Focal point 0..1 for crops (hero, cards, pin images)
  focalX: doublePrecision("focal_x").notNull().default(0.5),
  focalY: doublePrecision("focal_y").notNull().default(0.5),
  // Generated responsive variants: [{width, key, format}] (see lib/media.ts)
  variants: jsonb("variants").$type<
    { width: number; key: string; format: "webp" | "jpeg" }[]
  >(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/* ------------------------------------------------------------------ */
/* Content categories (the six nav categories + internal ones)         */
/* ------------------------------------------------------------------ */

export const categories = pgTable(
  "categories",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    intro: text("intro"),
    // Featured content on the category landing page
    featuredArticleId: integer("featured_article_id"),
    featuredCollectionId: integer("featured_collection_id"),
    imageMediaId: integer("image_media_id"),
    sortOrder: integer("sort_order").notNull().default(0),
    // Visible in primary navigation?
    inNav: boolean("in_nav").notNull().default(false),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("categories_slug_idx").on(t.slug)],
);

/* ------------------------------------------------------------------ */
/* Tags (internal organization, related-content logic)                 */
/* ------------------------------------------------------------------ */

export const tags = pgTable(
  "tags",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull(),
    name: varchar("name", { length: 200 }).notNull(),
  },
  (t) => [uniqueIndex("tags_slug_idx").on(t.slug)],
);

export const articleTags = pgTable(
  "article_tags",
  {
    articleId: integer("article_id").notNull(),
    tagId: integer("tag_id").notNull(),
  },
  (t) => [
    uniqueIndex("article_tags_idx").on(t.articleId, t.tagId),
    index("article_tags_tag_idx").on(t.tagId),
  ],
);

/* ------------------------------------------------------------------ */
/* Articles (structured blocks, never one giant HTML string)           */
/* ------------------------------------------------------------------ */

export const articles = pgTable(
  "articles",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 200 }).notNull(),
    title: varchar("title", { length: 300 }).notNull(),
    excerpt: text("excerpt"),
    kind: articleKindEnum("kind").notNull().default("article"),
    categoryId: integer("category_id"),
    status: articleStatusEnum("status").notNull().default("draft"),
    // Structured block content: array of Block objects (see lib/blocks.ts)
    blocks: jsonb("blocks").notNull().default(sql`'[]'::jsonb`),
    // Hero / featured image
    heroMediaId: integer("hero_media_id"),
    heroFocalX: doublePrecision("hero_focal_x"),
    heroFocalY: doublePrecision("hero_focal_y"),
    // SEO
    seoTitle: varchar("seo_title", { length: 300 }),
    seoDescription: text("seo_description"),
    ogMediaId: integer("og_media_id"),
    indexable: boolean("indexable").notNull().default(true),
    // Publishing
    publishedAt: timestamp("published_at", { withTimezone: true }),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("articles_slug_idx").on(t.slug),
    index("articles_status_published_idx").on(t.status, t.publishedAt),
    index("articles_category_idx").on(t.categoryId),
  ],
);

/* ------------------------------------------------------------------ */
/* Pinterest pins — multiple creative treatments per article           */
/* ------------------------------------------------------------------ */

export const pins = pgTable("pins", {
  id: serial("id").primaryKey(),
  articleId: integer("article_id").notNull(),
  title: varchar("title", { length: 300 }).notNull(),
  description: text("description"),
  mediaId: integer("media_id"),
  keywords: text("keywords"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/* ------------------------------------------------------------------ */
/* Product library                                                     */
/* ------------------------------------------------------------------ */

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 300 }).notNull(),
    brand: varchar("brand", { length: 200 }),
    description: text("description"),
    mediaId: integer("media_id"),
    destinationUrl: text("destination_url"),
    affiliateUrl: text("affiliate_url"),
    merchant: varchar("merchant", { length: 200 }),
    status: productStatusEnum("status").notNull().default("active"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("products_status_idx").on(t.status)],
);

export const productCategories = pgTable(
  "product_categories",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    active: boolean("active").notNull().default(true),
  },
  (t) => [uniqueIndex("product_categories_slug_idx").on(t.slug)],
);

export const productCategoryLinks = pgTable(
  "product_category_links",
  {
    productId: integer("product_id").notNull(),
    categoryId: integer("category_id").notNull(),
  },
  (t) => [
    uniqueIndex("product_category_links_idx").on(t.productId, t.categoryId),
    index("product_category_links_cat_idx").on(t.categoryId),
  ],
);

export const productTags = pgTable(
  "product_tags",
  {
    productId: integer("product_id").notNull(),
    tagId: integer("tag_id").notNull(),
  },
  (t) => [
    uniqueIndex("product_tags_idx").on(t.productId, t.tagId),
    index("product_tags_tag_idx").on(t.tagId),
  ],
);

/* ------------------------------------------------------------------ */
/* Shoppable collections                                               */
/* ------------------------------------------------------------------ */

export const collections = pgTable(
  "collections",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    description: text("description"),
    imageMediaId: integer("image_media_id"),
    // Featured on homepage + Shop "Continued Favorites" (max 3, ordered)
    featured: boolean("featured").notNull().default(false),
    featuredOrder: integer("featured_order").notNull().default(0),
    status: articleStatusEnum("status").notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex("collections_slug_idx").on(t.slug),
    index("collections_featured_idx").on(t.featured, t.featuredOrder),
  ],
);

export const collectionProducts = pgTable(
  "collection_products",
  {
    id: serial("id").primaryKey(),
    collectionId: integer("collection_id").notNull(),
    productId: integer("product_id").notNull(),
    position: integer("position").notNull().default(0),
  },
  (t) => [
    uniqueIndex("collection_products_idx").on(t.collectionId, t.productId),
    index("collection_products_product_idx").on(t.productId),
  ],
);

/* ------------------------------------------------------------------ */
/* Affiliate click tracking                                            */
/* ------------------------------------------------------------------ */

export const affiliateClicks = pgTable(
  "affiliate_clicks",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id").notNull(),
    // Placement context
    articleId: integer("article_id"),
    collectionId: integer("collection_id"),
    placement: varchar("placement", { length: 100 }),
    referrer: varchar("referrer", { length: 500 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("affiliate_clicks_product_idx").on(t.productId),
    index("affiliate_clicks_created_idx").on(t.createdAt),
    index("affiliate_clicks_article_idx").on(t.articleId),
  ],
);

/* ------------------------------------------------------------------ */
/* Newsletter subscribers                                              */
/* ------------------------------------------------------------------ */

export const subscribers = pgTable(
  "subscribers",
  {
    id: serial("id").primaryKey(),
    email: varchar("email", { length: 320 }).notNull(),
    // Consent statement shown at signup, recorded for compliance
    consent: boolean("consent").notNull().default(false),
    source: varchar("source", { length: 100 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("subscribers_email_idx").on(t.email)],
);

/* ------------------------------------------------------------------ */
/* Contact messages                                                    */
/* ------------------------------------------------------------------ */

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  subject: varchar("subject", { length: 300 }),
  body: text("body").notNull(),
  read: boolean("read").notNull().default(false),
  archived: boolean("archived").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/* ------------------------------------------------------------------ */
/* Site settings (single row: homepage hero, note copy, etc.)          */
/* ------------------------------------------------------------------ */

export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().default(1),
  heroTitle: varchar("hero_title", { length: 300 }),
  heroDescription: text("hero_description"),
  heroCtaText: varchar("hero_cta_text", { length: 100 }),
  heroCtaHref: varchar("hero_cta_href", { length: 300 }),
  heroMediaId: integer("hero_media_id"),
  heroMobileMediaId: integer("hero_mobile_media_id"),
  featuredArticleId: integer("featured_article_id"),
  noteTitle: varchar("note_title", { length: 200 }),
  noteDescription: text("note_description"),
  shopIntro: text("shop_intro"),
  seoDefaultTitle: varchar("seo_default_title", { length: 300 }),
  seoDefaultDescription: text("seo_default_description"),
  ogMediaId: integer("og_media_id"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/* ------------------------------------------------------------------ */
/* Slug redirects (when a published URL changes)                       */
/* ------------------------------------------------------------------ */

export const redirects = pgTable(
  "redirects",
  {
    id: serial("id").primaryKey(),
    fromPath: varchar("from_path", { length: 500 }).notNull(),
    toPath: varchar("to_path", { length: 500 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("redirects_from_idx").on(t.fromPath)],
);

/* ------------------------------------------------------------------ */
/* Reusable article templates (gift guide, roundup, how-to, ...)       */
/* ------------------------------------------------------------------ */

export const templates = pgTable("templates", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 120 }).notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  kind: articleKindEnum("kind").notNull().default("article"),
  blocks: jsonb("blocks").notNull().default(sql`'[]'::jsonb`),
});

export type Article = typeof articles.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Collection = typeof collections.$inferSelect;
export type MediaItem = typeof media.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type SiteSettings = typeof siteSettings.$inferSelect;
export type ProductCategory = typeof productCategories.$inferSelect;
export type Tag = typeof tags.$inferSelect;
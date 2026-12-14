import { and, asc, desc, eq, inArray, isNotNull, lt, ne, or, sql, type SQL } from "drizzle-orm";
import { db, schema } from "@/db";
import type {
  Collection,
  MediaItem,
  ProductCategory,
  SiteSettings,
} from "@/db/schema";
import { parseBlocks, type Block } from "./blocks";

const {
  articles,
  categories,
  collections,
  collectionProducts,
  products,
  productCategories,
  productCategoryLinks,
  media,
  siteSettings,
  articleTags,
} = schema;

/** A scheduled article/collection whose time has arrived counts as published. */
function isLive() {
  return or(
    and(
      eq(articles.status, "published"),
      or(isNotNull(articles.publishedAt), sql`true`),
    ),
    and(
      eq(articles.status, "scheduled"),
      lt(sql`coalesce(${articles.scheduledAt}, now())`, sql`now()`),
    ),
  );
}

export interface ArticleWithCategory {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  kind: "article" | "gift_guide";
  categoryId: number | null;
  categoryTitle: string | null;
  categorySlug: string | null;
  heroMediaId: number | null;
  publishedAt: Date | null;
  blocks: Block[];
  seoTitle: string | null;
  seoDescription: string | null;
  indexable: boolean;
  tagIds: number[];
}

export async function getLatestArticles(
  excludeId?: number,
  limit = 3,
): Promise<ArticleWithCategory[]> {
  const database = db();
  const rows = await database
    .select({
      id: articles.id,
      slug: articles.slug,
      title: articles.title,
      excerpt: articles.excerpt,
      kind: articles.kind,
      categoryId: articles.categoryId,
      categoryTitle: categories.title,
      categorySlug: categories.slug,
      heroMediaId: articles.heroMediaId,
      publishedAt: articles.publishedAt,
      blocks: articles.blocks,
      seoTitle: articles.seoTitle,
      seoDescription: articles.seoDescription,
      indexable: articles.indexable,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(
      and(
        isLive(),
        eq(articles.indexable, true),
        excludeId ? ne(articles.id, excludeId) : undefined,
      ),
    )
    .orderBy(desc(articles.publishedAt), desc(articles.id))
    .limit(limit);
  return decorate(rows);
}

export async function getArticleBySlug(
  slug: string,
): Promise<ArticleWithCategory | null> {
  const database = db();
  const rows = await database
    .select({
      id: articles.id,
      slug: articles.slug,
      title: articles.title,
      excerpt: articles.excerpt,
      kind: articles.kind,
      categoryId: articles.categoryId,
      categoryTitle: categories.title,
      categorySlug: categories.slug,
      heroMediaId: articles.heroMediaId,
      publishedAt: articles.publishedAt,
      blocks: articles.blocks,
      seoTitle: articles.seoTitle,
      seoDescription: articles.seoDescription,
      indexable: articles.indexable,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(and(eq(articles.slug, slug), isLive(), eq(articles.indexable, true)))
    .limit(1);
  if (rows.length === 0) return null;
  const [article] = decorate(rows);

  const tagRows = await database
    .select({ tagId: articleTags.tagId })
    .from(articleTags)
    .where(eq(articleTags.articleId, article.id));
  article.tagIds = tagRows.map((r) => r.tagId);
  return article;
}

function decorate<
  T extends Omit<ArticleWithCategory, "blocks" | "tagIds"> & {
    blocks: unknown;
  },
>(rows: T[]): ArticleWithCategory[] {
  return rows.map((r) => ({
    ...(r as unknown as ArticleWithCategory),
    blocks: parseBlocks(r.blocks),
    tagIds: [],
  }));
}

/** Auto related articles: shared category + tags, excluding current. */
export async function getRelatedArticles(
  current: ArticleWithCategory,
  limit = 3,
): Promise<ArticleWithCategory[]> {
  const database = db();
  const conditions: (SQL | undefined)[] = [];
  if (current.categoryId) conditions.push(eq(articles.categoryId, current.categoryId));
  if (current.tagIds.length > 0) {
    const sub = database
      .select({ articleId: articleTags.articleId })
      .from(articleTags)
      .where(inArray(articleTags.tagId, current.tagIds));
    conditions.push(sql`${articles.id} IN (${sub})`);
  }
  if (conditions.length === 0) return [];
  const rows = await database
    .select({
      id: articles.id,
      slug: articles.slug,
      title: articles.title,
      excerpt: articles.excerpt,
      kind: articles.kind,
      categoryId: articles.categoryId,
      categoryTitle: categories.title,
      categorySlug: categories.slug,
      heroMediaId: articles.heroMediaId,
      publishedAt: articles.publishedAt,
      blocks: articles.blocks,
      seoTitle: articles.seoTitle,
      seoDescription: articles.seoDescription,
      indexable: articles.indexable,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(and(isLive(), eq(articles.indexable, true), ne(articles.id, current.id), or(...conditions)))
    .orderBy(desc(articles.publishedAt))
    .limit(limit);
  return decorate(rows);
}

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

export interface CategoryWithNav {
  id: number;
  slug: string;
  title: string;
  intro: string | null;
  featuredArticleId: number | null;
  featuredCollectionId: number | null;
  imageMediaId: number | null;
  inNav: boolean;
  sortOrder: number;
}

export async function getNavCategories(): Promise<CategoryWithNav[]> {
  const database = db();
  return database
    .select()
    .from(categories)
    .where(and(eq(categories.inNav, true), eq(categories.active, true)))
    .orderBy(asc(categories.sortOrder));
}

export async function getCategoryBySlug(
  slug: string,
): Promise<CategoryWithNav | null> {
  const database = db();
  const rows = await database
    .select()
    .from(categories)
    .where(and(eq(categories.slug, slug), eq(categories.active, true)))
    .limit(1);
  return rows[0] ?? null;
}

export async function getArticlesByCategory(
  categoryId: number,
  opts: { excludeId?: number; offset?: number; limit?: number } = {},
): Promise<{ rows: ArticleWithCategory[]; total: number }> {
  const database = db();
  const { excludeId, offset = 0, limit = 9 } = opts;
  const where = and(
    isLive(),
    eq(articles.indexable, true),
    eq(articles.categoryId, categoryId),
    excludeId ? ne(articles.id, excludeId) : undefined,
  );
  const [rows, countRows] = await Promise.all([
    database
      .select({
        id: articles.id,
        slug: articles.slug,
        title: articles.title,
        excerpt: articles.excerpt,
        kind: articles.kind,
        categoryId: articles.categoryId,
        categoryTitle: categories.title,
        categorySlug: categories.slug,
        heroMediaId: articles.heroMediaId,
        publishedAt: articles.publishedAt,
        blocks: articles.blocks,
        seoTitle: articles.seoTitle,
        seoDescription: articles.seoDescription,
        indexable: articles.indexable,
      })
      .from(articles)
      .leftJoin(categories, eq(articles.categoryId, categories.id))
      .where(where)
      .orderBy(desc(articles.publishedAt), desc(articles.id))
      .offset(offset)
      .limit(limit),
    database
      .select({ count: sql<number>`count(*)::int` })
      .from(articles)
      .where(where),
  ]);
  return { rows: decorate(rows), total: countRows[0]?.count ?? 0 };
}

/* ------------------------------------------------------------------ */
/* Products & collections                                              */
/* ------------------------------------------------------------------ */

export interface ProductWithMedia {
  id: number;
  name: string;
  brand: string | null;
  description: string | null;
  mediaId: number | null;
  destinationUrl: string | null;
  affiliateUrl: string | null;
  merchant: string | null;
}

const ACTIVE_PRODUCT = eq(products.status, "active");

/** A scheduled collection whose time has arrived counts as published. */
function collectionIsLive() {
  return or(
    eq(collections.status, "published"),
    and(
      eq(collections.status, "scheduled"),
      lt(sql`coalesce(${collections.scheduledAt}, now())`, sql`now()`),
    ),
  );
}

export async function getFeaturedCollections(
  limit = 3,
): Promise<(Collection & { items: number })[]> {
  const database = db();
  const rows = await database
    .select()
    .from(collections)
    .where(
      and(eq(collections.featured, true), collectionIsLive()),
    )
    .orderBy(asc(collections.featuredOrder), asc(collections.id))
    .limit(limit);
  const withCounts = await Promise.all(
    rows.map(async (c) => {
      const countRows = await database
        .select({ count: sql<number>`count(*)::int` })
        .from(collectionProducts)
        .innerJoin(products, eq(collectionProducts.productId, products.id))
        .where(and(eq(collectionProducts.collectionId, c.id), ACTIVE_PRODUCT));
      return { ...c, items: countRows[0]?.count ?? 0 };
    }),
  );
  return withCounts;
}

export async function getCollectionProducts(
  collectionId: number,
): Promise<ProductWithMedia[]> {
  const database = db();
  const rows = await database
    .select({
      id: products.id,
      name: products.name,
      brand: products.brand,
      description: products.description,
      mediaId: products.mediaId,
      destinationUrl: products.destinationUrl,
      affiliateUrl: products.affiliateUrl,
      merchant: products.merchant,
    })
    .from(collectionProducts)
    .innerJoin(products, eq(collectionProducts.productId, products.id))
    .where(
      and(eq(collectionProducts.collectionId, collectionId), ACTIVE_PRODUCT),
    )
    .orderBy(asc(collectionProducts.position));
  return rows;
}

export async function getShopProducts(opts: {
  categoryId?: number;
  collectionId?: number;
  search?: string;
  offset?: number;
  limit?: number;
}): Promise<{ rows: ProductWithMedia[]; total: number }> {
  const database = db();
  const { categoryId, collectionId, search, offset = 0, limit = 12 } = opts;

  let where: SQL | undefined = ACTIVE_PRODUCT;
  const conditions: (SQL | undefined)[] = [ACTIVE_PRODUCT];
  if (categoryId) {
    const sub = database
      .select({ productId: productCategoryLinks.productId })
      .from(productCategoryLinks)
      .where(eq(productCategoryLinks.categoryId, categoryId));
    conditions.push(sql`${products.id} IN (${sub})`);
  }
  if (collectionId) {
    const sub = database
      .select({ productId: collectionProducts.productId })
      .from(collectionProducts)
      .where(eq(collectionProducts.collectionId, collectionId));
    conditions.push(sql`${products.id} IN (${sub})`);
  }
  if (search && search.trim()) {
    const q = `%${search.trim()}%`;
    conditions.push(
      or(sql`${products.name} ILIKE ${q}`, sql`${products.brand} ILIKE ${q}`)!,
    );
  }
  where = and(...conditions);

  const [rows, countRows] = await Promise.all([
    database
      .select({
        id: products.id,
        name: products.name,
        brand: products.brand,
        description: products.description,
        mediaId: products.mediaId,
        destinationUrl: products.destinationUrl,
        affiliateUrl: products.affiliateUrl,
        merchant: products.merchant,
      })
      .from(products)
      .where(where)
      // Manually controlled featured order: by collection position when a
      // collection is active, otherwise id order. No sort dropdown.
      .orderBy(asc(products.id))
      .offset(offset)
      .limit(limit),
    database.select({ count: sql<number>`count(*)::int` }).from(products).where(where),
  ]);
  return { rows, total: countRows[0]?.count ?? 0 };
}

export async function getProductCategories(): Promise<
  ProductCategory[]
> {
  const database = db();
  return database
    .select()
    .from(productCategories)
    .where(eq(productCategories.active, true))
    .orderBy(asc(productCategories.sortOrder));
}

/* ------------------------------------------------------------------ */
/* Media                                                               */
/* ------------------------------------------------------------------ */

export async function getMediaMap(
  ids: (number | null | undefined)[],
): Promise<Map<number, MediaItem>> {
  const unique = [...new Set(ids.filter((x): x is number => !!x))];
  if (unique.length === 0) return new Map();
  const database = db();
  const rows = await database.select().from(media).where(inArray(media.id, unique));
  return new Map(rows.map((m) => [m.id, m]));
}

export async function getMediaById(
  id: number | null | undefined,
): Promise<MediaItem | null> {
  if (!id) return null;
  const database = db();
  const rows = await database.select().from(media).where(eq(media.id, id)).limit(1);
  return rows[0] ?? null;
}

/* ------------------------------------------------------------------ */
/* Site settings                                                       */
/* ------------------------------------------------------------------ */

export async function getSiteSettings(): Promise<SiteSettings | null> {
  const database = db();
  const rows = await database.select().from(siteSettings).limit(1);
  return rows[0] ?? null;
}

/* ------------------------------------------------------------------ */
/* Search (combined index: articles + products + collections)          */
/* ------------------------------------------------------------------ */

export interface SearchResults {
  articles: ArticleWithCategory[];
  products: ProductWithMedia[];
  collections: (Collection & { items: number })[];
}

export async function searchAll(query: string): Promise<SearchResults> {
  const q = query.trim();
  if (!q) return { articles: [], products: [], collections: [] };
  const database = db();
  const like = `%${q}%`;
  // Simple, dependency-free relevance: title matches first.
  const ts = sql`websearch_to_tsquery('english', ${q})`;

  const [articleRows, productRows, collectionRows] = await Promise.all([
    database
      .select({
        id: articles.id,
        slug: articles.slug,
        title: articles.title,
        excerpt: articles.excerpt,
        kind: articles.kind,
        categoryId: articles.categoryId,
        categoryTitle: categories.title,
        categorySlug: categories.slug,
        heroMediaId: articles.heroMediaId,
        publishedAt: articles.publishedAt,
        blocks: articles.blocks,
        seoTitle: articles.seoTitle,
        seoDescription: articles.seoDescription,
        indexable: articles.indexable,
      })
      .from(articles)
      .leftJoin(categories, eq(articles.categoryId, categories.id))
      .where(
        and(
          isLive(),
          eq(articles.indexable, true),
          or(
            sql`to_tsvector('english', ${articles.title} || ' ' || coalesce(${articles.excerpt}, '')) @@ ${ts}`,
            sql`${articles.title} ILIKE ${like}`,
          )!,
        ),
      )
      .orderBy(
        sql`CASE WHEN ${articles.title} ILIKE ${like} THEN 0 ELSE 1 END`,
        desc(articles.publishedAt),
      )
      .limit(20),
    database
      .select({
        id: products.id,
        name: products.name,
        brand: products.brand,
        description: products.description,
        mediaId: products.mediaId,
        destinationUrl: products.destinationUrl,
        affiliateUrl: products.affiliateUrl,
        merchant: products.merchant,
      })
      .from(products)
      .where(
        and(
          ACTIVE_PRODUCT,
          or(
            sql`${products.name} ILIKE ${like}`,
            sql`${products.brand} ILIKE ${like}`,
          )!,
        ),
      )
      .orderBy(asc(products.id))
      .limit(20),
    database
      .select()
      .from(collections)
      .where(
        and(
          collectionIsLive(),
          or(
            sql`${collections.title} ILIKE ${like}`,
            sql`${collections.description} ILIKE ${like}`,
          )!,
        ),
      )
      .limit(10),
  ]);

  return {
    articles: decorate(articleRows),
    products: productRows,
    collections: collectionRows.map((c) => ({ ...c, items: 0 })),
  };
}

/* ------------------------------------------------------------------ */
/* Sitemap                                                             */
/* ------------------------------------------------------------------ */

export async function getSitemapEntries(): Promise<
  { path: string; lastmod?: Date }[]
> {
  const database = db();
  const articleRows = await database
    .select({ slug: articles.slug, updatedAt: articles.updatedAt })
    .from(articles)
    .where(and(isLive(), eq(articles.indexable, true)));
  const categoryRows = await database
    .select({ slug: categories.slug })
    .from(categories)
    .where(and(eq(categories.inNav, true), eq(categories.active, true)));
  return [
    ...articleRows.map((a) => ({ path: `/${a.slug}`, lastmod: a.updatedAt })),
    ...categoryRows.map((c) => ({ path: `/category/${c.slug}` })),
  ];
}
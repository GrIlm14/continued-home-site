"use server";

import {revalidatePath} from "next/cache";
import "next/navigation";
import {eq} from "drizzle-orm";
import {z} from "zod";
import {db, schema} from "@/db";
import {guardAdmin} from "@/lib/admin-guard";
import {blockSchema} from "@/lib/blocks";

const blockInput = z.array(blockSchema);

const articleForm = z.object({
  id: z.coerce.number().int().positive().optional(),
  title: z.string().min(1).max(300),
  slug: z
    .string()
    .min(1)
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens"),
  excerpt: z.string().max(2000).optional(),
  kind: z.enum(["article", "gift_guide"]),
  categoryId: z.coerce.number().int().positive().optional(),
  status: z.enum(["draft", "scheduled", "published", "archived"]),
  blocks: blockInput,
  heroMediaId: z.coerce.number().int().positive().optional(),
  seoTitle: z.string().max(300).optional(),
  seoDescription: z.string().max(1000).optional(),
  indexable: z.coerce.boolean().default(true),
  scheduledAt: z.string().optional(),
  publishNow: z.string().optional(),
});

export type ArticleFormResult =
  | { ok: true; id: number }
  | { ok: false; error: string };

async function slugAvailable(slug: string, excludeId?: number): Promise<boolean> {
  const rows = await db()
    .select({ id: schema.articles.id })
    .from(schema.articles)
    .where(eq(schema.articles.slug, slug))
    .limit(1);
  if (rows.length === 0) return true;
  return excludeId !== undefined && rows[0].id === excludeId;
}

export async function saveArticle(
  input: Record<string, FormDataEntryValue | FormDataEntryValue[]>,
): Promise<ArticleFormResult> {
  const session = await guardAdmin();
  if (!session) return { ok: false, error: "Not authorized" };

  const parsed = articleForm.safeParse({
    ...input,
    blocks: JSON.parse(String((input as Record<string, unknown>).blocks ?? "[]")),
    indexable: input.indexable === "on" || input.indexable === "true",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const data = parsed.data;

  if (!(await slugAvailable(data.slug, data.id))) {
    return { ok: false, error: `The slug “${data.slug}” is already in use.` };
  }

  const database = db();
  const now = new Date();

  const values = {
    title: data.title,
    slug: data.slug,
    excerpt: data.excerpt || null,
    kind: data.kind,
    categoryId: data.categoryId ?? null,
    status: data.status,
    blocks: data.blocks,
    heroMediaId: data.heroMediaId ?? null,
    seoTitle: data.seoTitle || null,
    seoDescription: data.seoDescription || null,
    indexable: data.indexable,
    scheduledAt:
      data.status === "scheduled" && data.scheduledAt
        ? new Date(data.scheduledAt)
        : null,
    publishedAt:
      data.status === "published"
        ? data.publishNow === "now" || data.id
          ? now
          : now
        : null,
    updatedAt: now,
  };

  let articleId = data.id;

  if (articleId) {
    // Slug change on published content → record a redirect.
    const existing = await database
      .select({ slug: schema.articles.slug, status: schema.articles.status })
      .from(schema.articles)
      .where(eq(schema.articles.id, articleId))
      .limit(1);
    if (
      existing[0] &&
      existing[0].slug !== data.slug &&
      (existing[0].status === "published" || existing[0].status === "scheduled")
    ) {
      await database
        .insert(schema.redirects)
        .values({ fromPath: `/${existing[0].slug}`, toPath: `/${data.slug}` })
        .onConflictDoNothing();
    }
    await database
      .update(schema.articles)
      .set(values)
      .where(eq(schema.articles.id, articleId));
  } else {
    const inserted = await database
      .insert(schema.articles)
      .values(values)
      .returning({ id: schema.articles.id });
    articleId = inserted[0].id;
  }

  revalidatePath("/");
  revalidatePath(`/admin/articles/${articleId}`);
  revalidatePath("/sitemap.xml");
  return { ok: true, id: articleId };
}

export async function setArticleStatus(
  id: number,
  status: "draft" | "scheduled" | "published" | "archived",
): Promise<void> {
  await guardAdmin();
  await db()
    .update(schema.articles)
    .set({
      status,
      updatedAt: new Date(),
      ...(status === "published" ? { publishedAt: new Date() } : {}),
    })
    .where(eq(schema.articles.id, id));
  revalidatePath("/");
  revalidatePath(`/admin/articles/${id}`);
}

export async function deleteArticle(id: number): Promise<void> {
  // Archive rather than delete: records are preserved (gameplan rule).
  await setArticleStatus(id, "archived");
}
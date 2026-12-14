"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { guardAdmin } from "@/lib/admin-guard";
import { db, schema } from "@/db";

const settingsSchema = z.object({
  heroTitle: z.string().max(300).optional(),
  heroDescription: z.string().max(1000).optional(),
  heroCtaText: z.string().max(100).optional(),
  heroCtaHref: z.string().max(300).optional(),
  heroMediaId: z.coerce.number().int().positive().optional(),
  heroMobileMediaId: z.coerce.number().int().positive().optional(),
  featuredArticleId: z.coerce.number().int().positive().optional(),
  noteTitle: z.string().max(200).optional(),
  noteDescription: z.string().max(1000).optional(),
  shopIntro: z.string().max(2000).optional(),
  seoDefaultTitle: z.string().max(300).optional(),
  seoDefaultDescription: z.string().max(1000).optional(),
});

export async function saveSettings(
  input: Record<string, FormDataEntryValue>,
): Promise<{ ok: boolean; error?: string }> {
  await guardAdmin();
  const parsed = settingsSchema.safeParse({
    ...input,
    heroMediaId: input.heroMediaId ? Number(input.heroMediaId) : undefined,
    heroMobileMediaId: input.heroMobileMediaId
      ? Number(input.heroMobileMediaId)
      : undefined,
    featuredArticleId: input.featuredArticleId
      ? Number(input.featuredArticleId)
      : undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const data = parsed.data;

  const database = db();
  const existing = await database.select({ id: schema.siteSettings.id }).from(schema.siteSettings).limit(1);

  const values = {
    heroTitle: data.heroTitle || null,
    heroDescription: data.heroDescription || null,
    heroCtaText: data.heroCtaText || null,
    heroCtaHref: data.heroCtaHref || null,
    heroMediaId: data.heroMediaId ?? null,
    heroMobileMediaId: data.heroMobileMediaId ?? null,
    featuredArticleId: data.featuredArticleId ?? null,
    noteTitle: data.noteTitle || null,
    noteDescription: data.noteDescription || null,
    shopIntro: data.shopIntro || null,
    seoDefaultTitle: data.seoDefaultTitle || null,
    seoDefaultDescription: data.seoDefaultDescription || null,
    updatedAt: new Date(),
  };

  if (existing[0]) {
    await database
      .update(schema.siteSettings)
      .set(values)
      .where(eq(schema.siteSettings.id, existing[0].id));
  } else {
    await database.insert(schema.siteSettings).values(values);
  }

  revalidatePath("/");
  revalidatePath("/shop");
  return { ok: true };
}

const categorySchema = z.object({
  id: z.coerce.number().int().positive(),
  title: z.string().min(1).max(200),
  intro: z.string().max(3000).optional(),
  featuredArticleId: z.coerce.number().int().positive().optional(),
  featuredCollectionId: z.coerce.number().int().positive().optional(),
  imageMediaId: z.coerce.number().int().positive().optional(),
});

export async function saveCategory(
  input: Record<string, FormDataEntryValue>,
): Promise<{ ok: boolean; error?: string }> {
  await guardAdmin();
  const parsed = categorySchema.safeParse({
    ...input,
    featuredArticleId: input.featuredArticleId ? Number(input.featuredArticleId) : undefined,
    featuredCollectionId: input.featuredCollectionId ? Number(input.featuredCollectionId) : undefined,
    imageMediaId: input.imageMediaId ? Number(input.imageMediaId) : undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const data = parsed.data;
  await db()
    .update(schema.categories)
    .set({
      title: data.title,
      intro: data.intro || null,
      featuredArticleId: data.featuredArticleId ?? null,
      featuredCollectionId: data.featuredCollectionId ?? null,
      imageMediaId: data.imageMediaId ?? null,
    })
    .where(eq(schema.categories.id, data.id));
  revalidatePath("/");
  revalidatePath(`/category/${input.slug ?? ""}`);
  return { ok: true };
}
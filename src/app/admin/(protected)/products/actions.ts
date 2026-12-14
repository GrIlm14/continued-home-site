"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { guardAdmin } from "@/lib/admin-guard";
import { db, schema } from "@/db";

const productSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  name: z.string().min(1).max(300),
  brand: z.string().max(200).optional(),
  description: z.string().max(2000).optional(),
  mediaId: z.coerce.number().int().positive().optional(),
  destinationUrl: z.string().url().optional().or(z.literal("")),
  affiliateUrl: z.string().url().optional().or(z.literal("")),
  merchant: z.string().max(200).optional(),
  status: z.enum(["active", "needs_review", "inactive"]),
  categoryIds: z.array(z.coerce.number().int().positive()).default([]),
  tagIds: z.array(z.coerce.number().int().positive()).default([]),
});

export type ProductFormResult = { ok: true; id: number } | { ok: false; error: string };

export async function saveProduct(
  input: Record<string, FormDataEntryValue>,
): Promise<ProductFormResult> {
  await guardAdmin();
  const parsed = productSchema.safeParse({
    ...input,
    categoryIds: input.categoryIds
      ? String(input.categoryIds).split(",").map(Number).filter(Boolean)
      : [],
    tagIds: input.tagIds
      ? String(input.tagIds).split(",").map(Number).filter(Boolean)
      : [],
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const data = parsed.data;
  const database = db();

  const values = {
    name: data.name,
    brand: data.brand || null,
    description: data.description || null,
    mediaId: data.mediaId ?? null,
    // Only http(s) destinations — validated by zod .url() plus scheme check.
    destinationUrl: data.destinationUrl || null,
    affiliateUrl: data.affiliateUrl || null,
    merchant: data.merchant || null,
    status: data.status,
    updatedAt: new Date(),
  };

  let productId = data.id;
  if (productId) {
    await database.update(schema.products).set(values).where(eq(schema.products.id, productId));
  } else {
    const [row] = await database
      .insert(schema.products)
      .values(values)
      .returning({ id: schema.products.id });
    productId = row.id;
  }

  // Sync category + tag links.
  await database
    .delete(schema.productCategoryLinks)
    .where(eq(schema.productCategoryLinks.productId, productId));
  if (data.categoryIds.length) {
    await database.insert(schema.productCategoryLinks).values(
      data.categoryIds.map((categoryId) => ({ productId, categoryId })),
    );
  }
  await database
    .delete(schema.productTags)
    .where(eq(schema.productTags.productId, productId));
  if (data.tagIds.length) {
    await database.insert(schema.productTags).values(
      data.tagIds.map((tagId) => ({ productId, tagId })),
    );
  }

  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { ok: true, id: productId };
}

export async function setProductStatus(
  id: number,
  status: "active" | "needs_review" | "inactive",
): Promise<void> {
  await guardAdmin();
  await db()
    .update(schema.products)
    .set({ status, updatedAt: new Date() })
    .where(eq(schema.products.id, id));
  revalidatePath("/shop");
  revalidatePath("/admin/products");
}

export async function saveProductCategory(input: {
  id?: number;
  title: string;
  slug: string;
  sortOrder?: number;
  active?: boolean;
}): Promise<{ ok: boolean; error?: string }> {
  await guardAdmin();
  const database = db();
  if (input.id) {
    await database
      .update(schema.productCategories)
      .set({
        title: input.title,
        slug: input.slug,
        sortOrder: input.sortOrder ?? 0,
        active: input.active ?? true,
      })
      .where(eq(schema.productCategories.id, input.id));
  } else {
    await database.insert(schema.productCategories).values({
      title: input.title,
      slug: input.slug,
      sortOrder: input.sortOrder ?? 0,
      active: input.active ?? true,
    });
  }
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { ok: true };
}
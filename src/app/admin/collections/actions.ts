"use server";

import {revalidatePath} from "next/cache";
import { eq } from "drizzle-orm";
import {z} from "zod";
import {guardAdmin} from "@/lib/admin-guard";
import {db, schema} from "@/db";

const collectionSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  title: z.string().min(1).max(200),
  slug: z
    .string()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().max(2000).optional(),
  imageMediaId: z.coerce.number().int().positive().optional(),
  featured: z.boolean().default(false),
  featuredOrder: z.coerce.number().int().min(0).max(10).default(0),
  status: z.enum(["draft", "scheduled", "published", "archived"]),
  scheduledAt: z.string().optional(),
  productIds: z.array(z.coerce.number().int().positive()).default([]),
});

export type CollectionFormResult =
  | { ok: true; id: number }
  | { ok: false; error: string };

export async function saveCollection(
  input: Record<string, FormDataEntryValue>,
): Promise<CollectionFormResult> {
  await guardAdmin();
  const parsed = collectionSchema.safeParse({
    ...input,
    productIds: input.productIds
      ? String(input.productIds).split(",").map(Number).filter(Boolean)
      : [],
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const data = parsed.data;
  const database = db();

  // Max three featured collections; enforce ordering uniqueness.
  if (data.featured) {
    const featuredCount = await database
      .select({ id: schema.collections.id })
      .from(schema.collections)
      .where(eq(schema.collections.featured, true));
    const isEditingFeatured =
      data.id && featuredCount.some((c) => c.id === data.id);
    if (!isEditingFeatured && featuredCount.length >= 3) {
      return {
        ok: false,
        error: "Only three collections can be featured at a time. Unfeature one first.",
      };
    }
  }

  const values = {
    title: data.title,
    slug: data.slug,
    description: data.description || null,
    imageMediaId: data.imageMediaId ?? null,
    featured: data.featured,
    featuredOrder: data.featured ? data.featuredOrder : 0,
    status: data.status,
    scheduledAt:
      data.status === "scheduled" && data.scheduledAt
        ? new Date(data.scheduledAt)
        : null,
    publishedAt: data.status === "published" ? new Date() : null,
    updatedAt: new Date(),
  };

  let collectionId = data.id;
  if (collectionId) {
    await database
      .update(schema.collections)
      .set(values)
      .where(eq(schema.collections.id, collectionId));
  } else {
    const [row] = await database
      .insert(schema.collections)
      .values(values)
      .returning({ id: schema.collections.id });
    collectionId = row.id;
  }

  // Sync products with manual order.
  await database
    .delete(schema.collectionProducts)
    .where(eq(schema.collectionProducts.collectionId, collectionId));
  if (data.productIds.length) {
    await database.insert(schema.collectionProducts).values(
      data.productIds.map((productId, position) => ({
        collectionId,
        productId,
        position,
      })),
    );
  }

  revalidatePath("/shop");
  revalidatePath("/");
  revalidatePath("/admin/collections");
  return { ok: true, id: collectionId };
}

export async function reorderCollectionProducts(
  collectionId: number,
  productIds: number[],
): Promise<void> {
  await guardAdmin();
  const database = db();
  const rows = await database
    .select({ id: schema.collectionProducts.id, productId: schema.collectionProducts.productId })
    .from(schema.collectionProducts)
    .where(eq(schema.collectionProducts.collectionId, collectionId));
  for (const [position, productId] of productIds.entries()) {
    const row = rows.find((r) => r.productId === productId);
    if (row) {
      await database
        .update(schema.collectionProducts)
        .set({ position })
        .where(eq(schema.collectionProducts.id, row.id));
    }
  }
  revalidatePath("/shop");
}
"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { guardAdmin } from "@/lib/admin-guard";
import { db, schema } from "@/db";

const metaSchema = z.object({
  alt: z.string().max(500).optional(),
  caption: z.string().max(1000).optional(),
  focalX: z.coerce.number().min(0).max(1),
  focalY: z.coerce.number().min(0).max(1),
});

export async function updateMediaMeta(
  id: number,
  input: { alt?: string; caption?: string; focalX: number; focalY: number },
): Promise<{ ok: boolean; error?: string }> {
  await guardAdmin();
  const parsed = metaSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid input" };
  await db()
    .update(schema.media)
    .set({
      alt: parsed.data.alt || null,
      caption: parsed.data.caption || null,
      focalX: parsed.data.focalX,
      focalY: parsed.data.focalY,
    })
    .where(eq(schema.media.id, id));
  revalidatePath("/admin/media");
  return { ok: true };
}

export async function deleteMedia(_id: number): Promise<{ ok: boolean }> {
  // Records are preserved: we only detach references by keeping the row.
  // Physical deletion of the stored object is intentionally not offered —
  // published pages may still reference the image.
  await guardAdmin();
  return { ok: true };
}
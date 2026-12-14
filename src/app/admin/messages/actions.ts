import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { guardAdmin } from "@/lib/admin-guard";
import { db, schema } from "@/db";

export async function markMessage(
  id: number,
  patch: { read?: boolean; archived?: boolean },
): Promise<void> {
  await guardAdmin();
  await db()
    .update(schema.messages)
    .set(patch)
    .where(eq(schema.messages.id, id));
  revalidatePath("/admin/messages");
}
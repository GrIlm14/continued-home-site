"use server";

import {z} from "zod";
import {db, schema} from "@/db";
import "drizzle-orm";

const schemaInput = z.object({
  email: z.string().email().max(320),
  source: z.string().max(100).optional(),
});

export async function subscribe(
  input: { email: string; source?: string },
): Promise<{ ok: boolean; message?: string }> {
  const parsed = schemaInput.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Please enter a valid email address." };
  }
  const email = parsed.data.email.toLowerCase().trim();
  try {
    const database = db();
    await database
      .insert(schema.subscribers)
      .values({
        email,
        source: parsed.data.source ?? "site",
        consent: true,
      })
      .onConflictDoNothing({ target: schema.subscribers.email });
    return {
      ok: true,
      message: "Thank you — you're on the list for future inspiration.",
    };
  } catch {
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}
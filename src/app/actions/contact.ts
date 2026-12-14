"use server";

import { z } from "zod";
import { db, schema } from "@/db";

const contactSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email().max(320),
  subject: z.string().max(300).optional(),
  message: z.string().min(1).max(5000),
  // Honeypot: humans never see or fill this.
  website: z.string().max(0).optional(),
});

/**
 * Contact form submission. Stored in the database for admin review — no
 * automatic email notifications at launch. Spam protection: honeypot +
 * server-side validation + rate limiting (per-IP, in-memory best effort).
 */
const rateBucket = new Map<string, { count: number; resetAt: number }>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateBucket.get(ip);
  if (!entry || entry.resetAt < now) {
    rateBucket.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return false;
  }
  entry.count += 1;
  // Max 5 submissions per 10 minutes per IP.
  return entry.count > 5;
}

export async function submitContact(
  input: {
    name: string;
    email: string;
    subject?: string;
    message: string;
    website?: string;
  },
  ip: string,
): Promise<{ ok: boolean; message?: string }> {
  // Honeypot tripped: pretend success, store nothing.
  if (input.website) return { ok: true, message: "Thank you for reaching out." };

  if (rateLimited(ip)) {
    return {
      ok: false,
      message: "Too many messages sent. Please try again later.",
    };
  }

  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please fill in all required fields with a valid email.",
    };
  }

  try {
    await db()
      .insert(schema.messages)
      .values({
        name: parsed.data.name,
        email: parsed.data.email,
        subject: parsed.data.subject ?? null,
        body: parsed.data.message,
      });
    return {
      ok: true,
      message:
        "Thank you for your message — we read every note and will reply by email.",
    };
  } catch {
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}
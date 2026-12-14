import { requireAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";

/**
 * Admin guard: every /admin page and mutation must call this. Returns the
 * session or redirects to the login page. No public registration exists.
 */
export async function guardAdmin() {
  const session = await requireAdmin();
  if (!session) redirect("/admin/login");
  return session;
}
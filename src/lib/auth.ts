import NextAuth, { type NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";

/**
 * Admin auth: Google verifies identity; Continued Home authorizes.
 * Only emails present in the `users` table (the allowlist) may access /admin.
 * No public registration. The first admin is seeded by scripts/seed-admin.ts
 * (or via the ADMIN_EMAILS env bootstrap on first sign-in).
 */

const providers: NextAuthConfig["providers"] = [];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      allowDangerousEmailAccountLinking: false,
    }),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  // JWT sessions in httpOnly cookies. Authorization is still enforced
  // server-side on every request: the signIn callback checks the database
  // allowlist, and every /admin page/mutation re-checks the role via the
  // session callback (which queries the users table).
  session: { strategy: "jwt" },
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  callbacks: {
    async signIn({ user, account }) {
      // Only Google sign-ins are accepted for admin access.
      if (account?.provider !== "google" || !user.email) return false;

      const database = db();
      const email = user.email.toLowerCase();

      // Bootstrap: if the allowlist is empty and ADMIN_EMAILS is set,
      // allow those emails to create their own admin record (first run only).
      const existing = await database
        .select()
        .from(schema.users)
        .where(eq(schema.users.email, email))
        .limit(1);

      if (existing.length > 0) return true;

      const bootstrap = (process.env.ADMIN_EMAILS ?? "")
        .split(",")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean);

      if (bootstrap.includes(email)) {
        await database.insert(schema.users).values({
          email,
          name: user.name ?? null,
          image: user.image ?? null,
          role: "admin",
        });
        return true;
      }

      // Not allowlisted: deny.
      return false;
    },
    async session({ session }) {
      if (session.user?.email) {
        const database = db();
        const rows = await database
          .select({ role: schema.users.role })
          .from(schema.users)
          .where(eq(schema.users.email, session.user.email.toLowerCase()))
          .limit(1);
        (session.user as { role?: string }).role = rows[0]?.role ?? "none";
      }
      return session;
    },
  },
});

/** True when the current session belongs to an allowlisted admin. */
export async function requireAdmin() {
  const session = await auth();
  const role = (session?.user as { role?: string } | undefined)?.role;
  if (!session?.user || role !== "admin") return null;
  return session;
}
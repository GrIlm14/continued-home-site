import { auth, signIn } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/wordmark";
import { GoogleIcon } from "@/components/google-icon";

export default async function AdminLoginPage() {
  const session = await auth();
  if (session?.user) redirect("/admin");

  const googleConfigured = Boolean(
    process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET,
  );

  return (
    <div className="w-full max-w-sm text-center">
      <Wordmark showDots />
      <div className="mt-10 border border-border rounded-sm bg-card p-8">
        <h1 className="publication-heading text-lg text-charcoal mb-2">
          Admin Sign In
        </h1>
        <p className="text-sm text-muted-foreground mb-6">
          Sign in with an authorized Google account.
        </p>
        {googleConfigured ? (
          <form
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: "/admin" });
            }}
          >
            <button
              type="submit"
              className="inline-flex items-center gap-3 px-6 py-3 border border-border rounded-sm bg-white text-charcoal text-sm hover:border-retreat transition-colors"
            >
              <GoogleIcon className="h-5 w-5" />
              Continue with Google
            </button>
          </form>
        ) : (
          <p className="text-xs text-muted-foreground">
            Google sign-in is not configured on this deployment yet. Set
            AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET environment variables.
          </p>
        )}
      </div>
      <p className="mt-6 text-[0.7rem] text-muted-foreground">
        Access is limited to allowlisted accounts. There is no public
        registration.
      </p>
    </div>
  );
}
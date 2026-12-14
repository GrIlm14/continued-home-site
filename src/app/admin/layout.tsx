
import {guardAdmin} from "@/lib/admin-guard";
import {signOut} from "@/lib/auth";
import {AdminNav} from "@/components/admin/admin-nav";
import {Wordmark} from "@/components/wordmark";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await guardAdmin();

  return (
    <div className="min-h-screen flex bg-muted/30">
      {/* Sidebar — consistent left navigation */}
      <aside className="w-56 shrink-0 bg-ivory border-r border-border hidden md:flex flex-col">
        <div className="p-5 border-b border-border">
          <Wordmark compact />
        </div>
        <AdminNav />
        <div className="mt-auto p-4 border-t border-border">
          <p className="text-[0.7rem] text-muted-foreground truncate mb-2">
            {session.user?.email}
          </p>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/admin/login" });
            }}
          >
            <button
              type="submit"
              className="text-xs tracking-[0.1em] uppercase text-retreat hover:text-retreat-deep"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile top bar */}
        <div className="md:hidden bg-ivory border-b border-border p-3 flex items-center justify-between">
          <Wordmark compact />
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/admin/login" });
            }}
          >
            <button className="text-xs uppercase tracking-wide text-retreat">
              Sign out
            </button>
          </form>
        </div>
        <AdminNav mobile />
        <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
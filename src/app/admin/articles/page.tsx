import Link from "next/link";
import { and, desc, eq, like, or } from "drizzle-orm";
import {guardAdmin} from "@/lib/admin-guard";
import {db, schema} from "@/db";
import {StatusBadge} from "@/components/status-badge";
import {setArticleStatus} from "./actions";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ status?: string; q?: string }>;
}

/** Articles: create, edit, schedule, publish, archive. */
export default async function AdminArticles({ searchParams }: PageProps) {
  await guardAdmin();
  const sp = await searchParams;

  const conditions = [];
  if (sp.status && ["draft", "scheduled", "published", "archived"].includes(sp.status)) {
    conditions.push(eq(schema.articles.status, sp.status as never));
  }
  if (sp.q) {
    const q = `%${sp.q}%`;
    conditions.push(
      or(like(schema.articles.title, q), like(schema.articles.slug, q))!,
    );
  }

  const rows = await db()
    .select()
    .from(schema.articles)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(schema.articles.updatedAt))
    .limit(200);

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <h1 className="publication-heading text-2xl text-charcoal">Articles</h1>
        <Link
          href="/admin/articles/new"
          className="px-5 py-2.5 bg-retreat text-ivory text-xs tracking-[0.14em] uppercase rounded-sm hover:bg-retreat-deep transition-colors"
        >
          New Article
        </Link>
      </div>

      {/* Status filter */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {["all", "draft", "scheduled", "published", "archived"].map((s) => (
          <Link
            key={s}
            href={s === "all" ? "/admin/articles" : `/admin/articles?status=${s}`}
            className={`px-3 py-1.5 text-xs uppercase tracking-[0.1em] rounded-sm border transition-colors ${
              (sp.status ?? "all") === s
                ? "bg-retreat text-ivory border-retreat"
                : "border-border text-charcoal hover:border-retreat"
            }`}
          >
            {s}
          </Link>
        ))}
      </div>

      <div className="border border-border rounded-sm bg-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="px-4 py-3 text-[0.65rem] tracking-[0.12em] uppercase text-muted-foreground font-normal">
                Title
              </th>
              <th className="px-4 py-3 text-[0.65rem] tracking-[0.12em] uppercase text-muted-foreground font-normal">
                Status
              </th>
              <th className="px-4 py-3 text-[0.65rem] tracking-[0.12em] uppercase text-muted-foreground font-normal">
                Kind
              </th>
              <th className="px-4 py-3 text-[0.65rem] tracking-[0.12em] uppercase text-muted-foreground font-normal">
                Updated
              </th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id} className="border-b border-border/60 last:border-0">
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/articles/${a.id}`}
                    className="text-charcoal hover:text-retreat transition-colors"
                  >
                    {a.title}
                  </Link>
                  <p className="text-[0.7rem] text-muted-foreground">/{a.slug}</p>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={a.status} />
                  {a.status === "scheduled" && a.scheduledAt && (
                    <p className="text-[0.7rem] text-muted-foreground mt-1">
                      {a.scheduledAt.toLocaleString()}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {a.kind === "gift_guide" ? "Gift guide" : "Article"}
                </td>
                <td className="px-4 py-3 text-muted-foreground text-xs">
                  {a.updatedAt.toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  {a.status !== "published" && a.status !== "scheduled" && (
                    <form
                      action={async () => {
                        "use server";
                        await setArticleStatus(a.id, "published");
                      }}
                      className="inline"
                    >
                      <button className="text-xs text-retreat hover:underline mr-3">
                        Publish
                      </button>
                    </form>
                  )}
                  {a.status !== "archived" && (
                    <form
                      action={async () => {
                        "use server";
                        await setArticleStatus(a.id, "archived");
                      }}
                      className="inline"
                    >
                      <button className="text-xs text-muted-foreground hover:underline">
                        Archive
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground italic text-sm">
                  No articles found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
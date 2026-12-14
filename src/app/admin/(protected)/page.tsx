import { guardAdmin } from "@/lib/admin-guard";
import { db, schema } from "@/db";
import { and, desc, gte, sql } from "drizzle-orm";
import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";

export const dynamic = "force-dynamic";

/** Admin Overview: publishing activity + affiliate click metrics. */
export default async function AdminOverview() {
  await guardAdmin();
  const database = db();

  // eslint-disable-next-line react-hooks/purity -- server component; window computed once per request
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000);

  const [
    articleCounts,
    productCounts,
    clickTotal,
    topProducts,
    recentArticles,
    subscriberCount,
    unreadMessages,
  ] = await Promise.all([
    database
      .select({ status: schema.articles.status, count: sql<number>`count(*)::int` })
      .from(schema.articles)
      .groupBy(schema.articles.status),
    database
      .select({ status: schema.products.status, count: sql<number>`count(*)::int` })
      .from(schema.products)
      .groupBy(schema.products.status),
    database
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.affiliateClicks)
      .where(gte(schema.affiliateClicks.createdAt, since)),
    database
      .select({
        name: schema.products.name,
        clicks: sql<number>`count(*)::int`,
      })
      .from(schema.affiliateClicks)
      .innerJoin(
        schema.products,
        sql`${schema.affiliateClicks.productId} = ${schema.products.id}`,
      )
      .where(gte(schema.affiliateClicks.createdAt, since))
      .groupBy(schema.products.name)
      .orderBy(desc(sql`count(*)`))
      .limit(5),
    database
      .select()
      .from(schema.articles)
      .orderBy(desc(schema.articles.updatedAt))
      .limit(6),
    database
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.subscribers),
    database
      .select({ count: sql<number>`count(*)::int` })
      .from(schema.messages)
      .where(
        and(
          sql`${schema.messages.read} = false`,
          sql`${schema.messages.archived} = false`,
        ),
      ),
  ]);

  const byStatus = Object.fromEntries(
    articleCounts.map((r) => [r.status, r.count]),
  );
  const prodByStatus = Object.fromEntries(
    productCounts.map((r) => [r.status, r.count]),
  );

  return (
    <div>
      <h1 className="publication-heading text-2xl text-charcoal mb-8">
        Overview
      </h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <StatCard label="Published articles" value={byStatus.published ?? 0} />
        <StatCard label="Draft / scheduled" value={(byStatus.draft ?? 0) + (byStatus.scheduled ?? 0)} />
        <StatCard label="Active products" value={prodByStatus.active ?? 0} />
        <StatCard
          label="Affiliate clicks (30d)"
          value={clickTotal[0]?.count ?? 0}
        />
        <StatCard label="Subscribers" value={subscriberCount[0]?.count ?? 0} />
        <StatCard
          label="Unread messages"
          value={unreadMessages[0]?.count ?? 0}
          href="/admin/messages"
        />
        <StatCard label="Needs review" value={prodByStatus.needs_review ?? 0} href="/admin/products?status=needs_review" />
        <StatCard label="Archived" value={byStatus.archived ?? 0} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section>
          <h2 className="publication-heading text-sm text-charcoal mb-4">
            Recent content
          </h2>
          <ul className="divide-y divide-border border border-border rounded-sm bg-card">
            {recentArticles.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/admin/articles/${a.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted/50 transition-colors"
                >
                  <span className="text-sm text-charcoal truncate">{a.title}</span>
                  <StatusBadge status={a.status} />
                </Link>
              </li>
            ))}
            {recentArticles.length === 0 && (
              <li className="px-4 py-6 text-sm text-muted-foreground italic">
                No articles yet.{" "}
                <Link href="/admin/articles/new" className="text-retreat underline">
                  Create the first one
                </Link>
                .
              </li>
            )}
          </ul>
        </section>

        <section>
          <h2 className="publication-heading text-sm text-charcoal mb-4">
            Most-clicked products (30d)
          </h2>
          <ul className="divide-y divide-border border border-border rounded-sm bg-card">
            {topProducts.map((p, i) => (
              <li
                key={i}
                className="flex items-center justify-between px-4 py-3"
              >
                <span className="text-sm text-charcoal truncate">{p.name}</span>
                <span className="text-sm text-retreat font-bold">{p.clicks}</span>
              </li>
            ))}
            {topProducts.length === 0 && (
              <li className="px-4 py-6 text-sm text-muted-foreground italic">
                No clicks recorded yet.
              </li>
            )}
          </ul>
          <Link
            href="/admin/reports"
            className="inline-block mt-3 text-xs uppercase tracking-[0.1em] text-retreat hover:text-retreat-deep"
          >
            Full reports →
          </Link>
        </section>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  href,
}: {
  label: string;
  value: number;
  href?: string;
}) {
  const body = (
    <div className="border border-border rounded-sm bg-card p-4 h-full">
      <p className="text-2xl font-bold text-retreat">{value}</p>
      <p className="text-[0.7rem] tracking-[0.1em] uppercase text-muted-foreground mt-1">
        {label}
      </p>
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

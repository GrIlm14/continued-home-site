import {and, desc, gte, lt, sql} from "drizzle-orm";

import {guardAdmin} from "@/lib/admin-guard";
import {db, schema} from "@/db";
import {ExportButton} from "@/components/admin/export-button";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ from?: string; to?: string }>;
}

/**
 * Affiliate Reports: outbound click performance by product, merchant,
 * article and collection, with date-range filtering and CSV export.
 * Clicks measure outbound clicks only — never purchases or commissions.
 */
export default async function AdminReports({ searchParams }: PageProps) {
  await guardAdmin();
  const sp = await searchParams;

  // eslint-disable-next-line react-hooks/purity -- server component; date range computed once per request
  const from = sp.from ? new Date(sp.from) : new Date(Date.now() - 30 * 86400_000);
  const to = sp.to ? new Date(sp.to) : new Date();
  const range = [gte(schema.affiliateClicks.createdAt, from), lt(schema.affiliateClicks.createdAt, new Date(to.getTime() + 86400_000))];

  const database = db();

  const [byProduct, byMerchant, byArticle, byCollection, total, daily] =
    await Promise.all([
      database
        .select({
          name: schema.products.name,
          merchant: schema.products.merchant,
          clicks: sql<number>`count(*)::int`,
        })
        .from(schema.affiliateClicks)
        .innerJoin(
          schema.products,
          sql`${schema.affiliateClicks.productId} = ${schema.products.id}`,
        )
        .where(and(...range))
        .groupBy(schema.products.name, schema.products.merchant)
        .orderBy(desc(sql`count(*)`))
        .limit(25),
      database
        .select({
          merchant: schema.products.merchant,
          clicks: sql<number>`count(*)::int`,
        })
        .from(schema.affiliateClicks)
        .innerJoin(
          schema.products,
          sql`${schema.affiliateClicks.productId} = ${schema.products.id}`,
        )
        .where(and(...range))
        .groupBy(schema.products.merchant)
        .orderBy(desc(sql`count(*)`))
        .limit(25),
      database
        .select({
          title: schema.articles.title,
          clicks: sql<number>`count(*)::int`,
        })
        .from(schema.affiliateClicks)
        .innerJoin(
          schema.articles,
          sql`${schema.affiliateClicks.articleId} = ${schema.articles.id}`,
        )
        .where(and(...range, sql`${schema.affiliateClicks.articleId} IS NOT NULL`))
        .groupBy(schema.articles.title)
        .orderBy(desc(sql`count(*)`))
        .limit(25),
      database
        .select({
          title: schema.collections.title,
          clicks: sql<number>`count(*)::int`,
        })
        .from(schema.affiliateClicks)
        .innerJoin(
          schema.collections,
          sql`${schema.affiliateClicks.collectionId} = ${schema.collections.id}`,
        )
        .where(and(...range, sql`${schema.affiliateClicks.collectionId} IS NOT NULL`))
        .groupBy(schema.collections.title)
        .orderBy(desc(sql`count(*)`))
        .limit(25),
      database
        .select({ count: sql<number>`count(*)::int` })
        .from(schema.affiliateClicks)
        .where(and(...range)),
      database
        .select({
          day: sql<string>`date_trunc('day', ${schema.affiliateClicks.createdAt})::date`,
          clicks: sql<number>`count(*)::int`,
        })
        .from(schema.affiliateClicks)
        .where(and(...range))
        .groupBy(sql`date_trunc('day', ${schema.affiliateClicks.createdAt})::date`)
        .orderBy(sql`date_trunc('day', ${schema.affiliateClicks.createdAt})::date`),
    ]);

  const toCsv = (
    headers: string[],
    rows: (string | number)[][],
  ) =>
    [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="publication-heading text-2xl text-charcoal">
            Affiliate Reports
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {total[0]?.count ?? 0} outbound clicks in range · measures clicks
            only, not purchases or commissions.
          </p>
        </div>
        <ExportButton
          filename="affiliate-clicks.csv"
          mime="text/csv"
          content={toCsv(
            ["product", "merchant", "clicks"],
            byProduct.map((r) => [r.name, r.merchant ?? "", r.clicks]),
          )}
        />
      </div>

      {/* Date range */}
      <form className="flex gap-3 items-end mb-8 flex-wrap" action="/admin/reports">
        <div>
          <label htmlFor="from" className="block text-[0.65rem] tracking-[0.12em] uppercase text-retreat mb-1">
            From
          </label>
          <input
            id="from"
            type="date"
            name="from"
            defaultValue={from.toISOString().slice(0, 10)}
            className="px-3 py-2 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat"
          />
        </div>
        <div>
          <label htmlFor="to" className="block text-[0.65rem] tracking-[0.12em] uppercase text-retreat mb-1">
            To
          </label>
          <input
            id="to"
            type="date"
            name="to"
            defaultValue={to.toISOString().slice(0, 10)}
            className="px-3 py-2 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat"
          />
        </div>
        <button className="px-5 py-2 text-xs uppercase tracking-[0.1em] bg-retreat text-ivory rounded-sm hover:bg-retreat-deep transition-colors">
          Apply
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ReportTable
          title="Most-clicked products"
          headers={["Product", "Merchant", "Clicks"]}
          rows={byProduct.map((r) => [r.name, r.merchant ?? "—", r.clicks])}
        />
        <ReportTable
          title="By merchant"
          headers={["Merchant", "Clicks"]}
          rows={byMerchant.map((r) => [r.merchant ?? "—", r.clicks])}
        />
        <ReportTable
          title="By article"
          headers={["Article", "Clicks"]}
          rows={byArticle.map((r) => [r.title, r.clicks])}
        />
        <ReportTable
          title="By collection"
          headers={["Collection", "Clicks"]}
          rows={byCollection.map((r) => [r.title, r.clicks])}
        />
      </div>

      {/* Daily trend */}
      <section className="mt-10">
        <h2 className="publication-heading text-sm text-charcoal mb-4">
          Daily clicks
        </h2>
        <div className="flex items-end gap-1 h-32 border-b border-border">
          {daily.map((d) => {
            const max = Math.max(...daily.map((x) => x.clicks), 1);
            return (
              <div
                key={String(d.day)}
                className="flex-1 bg-retreat/70 hover:bg-retreat transition-colors rounded-t-sm min-w-[3px]"
                style={{ height: `${Math.max(4, (d.clicks / max) * 100)}%` }}
                title={`${d.day}: ${d.clicks} clicks`}
              />
            );
          })}
          {daily.length === 0 && (
            <p className="text-sm text-muted-foreground italic pb-2">
              No clicks in this range.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

function ReportTable({
  title,
  headers,
  rows,
}: {
  title: string;
  headers: string[];
  rows: (string | number)[][];
}) {
  return (
    <section>
      <h2 className="publication-heading text-sm text-charcoal mb-3">
        {title}
      </h2>
      <div className="border border-border rounded-sm bg-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              {headers.map((h, i) => (
                <th
                  key={i}
                  className={`px-4 py-2.5 text-[0.65rem] tracking-[0.12em] uppercase text-muted-foreground font-normal ${
                    i === headers.length - 1 ? "text-right" : ""
                  }`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={ri} className="border-b border-border/60 last:border-0">
                {r.map((cell, ci) => (
                  <td
                    key={ci}
                    className={`px-4 py-2 ${
                      ci === r.length - 1
                        ? "text-right text-retreat font-bold"
                        : "text-charcoal"
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={headers.length}
                  className="px-4 py-6 text-center text-muted-foreground italic text-xs"
                >
                  No data in this range.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
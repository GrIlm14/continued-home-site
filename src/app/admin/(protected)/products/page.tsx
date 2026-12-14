import Link from "next/link";
import { and, desc, eq, like, or } from "drizzle-orm";
import {guardAdmin} from "@/lib/admin-guard";
import {db, schema} from "@/db";
import {StatusBadge} from "@/components/status-badge";
import {setProductStatus} from "./actions";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ status?: string; q?: string }>;
}

/** Product Library: central reusable product records. */
export default async function AdminProducts({ searchParams }: PageProps) {
  await guardAdmin();
  const sp = await searchParams;

  const conditions = [];
  if (
    sp.status &&
    ["active", "needs_review", "inactive"].includes(sp.status)
  ) {
    conditions.push(eq(schema.products.status, sp.status as never));
  }
  if (sp.q) {
    const q = `%${sp.q}%`;
    conditions.push(
      or(like(schema.products.name, q), like(schema.products.brand, q))!,
    );
  }

  const rows = await db()
    .select()
    .from(schema.products)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(schema.products.id))
    .limit(300);

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="publication-heading text-2xl text-charcoal">
            Product Library
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            One record per product, reused everywhere. Updating a product or
            its affiliate link here updates every public placement.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="px-5 py-2.5 bg-retreat text-ivory text-xs tracking-[0.14em] uppercase rounded-sm hover:bg-retreat-deep transition-colors"
        >
          New Product
        </Link>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap items-center">
        {["all", "active", "needs_review", "inactive"].map((s) => (
          <Link
            key={s}
            href={s === "all" ? "/admin/products" : `/admin/products?status=${s}`}
            className={`px-3 py-1.5 text-xs uppercase tracking-[0.1em] rounded-sm border transition-colors ${
              (sp.status ?? "all") === s
                ? "bg-retreat text-ivory border-retreat"
                : "border-border text-charcoal hover:border-retreat"
            }`}
          >
            {s.replace("_", " ")}
          </Link>
        ))}
        <form className="ml-auto flex gap-2" action="/admin/products">
          <input
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder="Search name or brand…"
            className="px-3 py-1.5 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat"
            aria-label="Search products"
          />
          <button className="px-4 py-1.5 text-xs uppercase tracking-wide border border-border rounded-sm hover:border-retreat">
            Search
          </button>
        </form>
      </div>

      <div className="border border-border rounded-sm bg-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="px-4 py-3 text-[0.65rem] tracking-[0.12em] uppercase text-muted-foreground font-normal">
                Product
              </th>
              <th className="px-4 py-3 text-[0.65rem] tracking-[0.12em] uppercase text-muted-foreground font-normal">
                Merchant
              </th>
              <th className="px-4 py-3 text-[0.65rem] tracking-[0.12em] uppercase text-muted-foreground font-normal">
                Status
              </th>
              <th className="px-4 py-3 text-[0.65rem] tracking-[0.12em] uppercase text-muted-foreground font-normal">
                Links
              </th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b border-border/60 last:border-0">
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/products/${p.id}`}
                    className="text-charcoal hover:text-retreat transition-colors"
                  >
                    {p.name}
                  </Link>
                  {p.brand && (
                    <p className="text-[0.7rem] text-muted-foreground">{p.brand}</p>
                  )}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {p.merchant ?? "—"}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={p.status} />
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {p.affiliateUrl ? (
                    <span className="text-retreat">affiliate ✓</span>
                  ) : p.destinationUrl ? (
                    "direct"
                  ) : (
                    <span className="text-amber-700">missing URL</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  {p.status !== "active" && (
                    <form
                      action={async () => {
                        "use server";
                        await setProductStatus(p.id, "active");
                      }}
                      className="inline"
                    >
                      <button className="text-xs text-retreat hover:underline mr-3">
                        Activate
                      </button>
                    </form>
                  )}
                  {p.status !== "needs_review" && (
                    <form
                      action={async () => {
                        "use server";
                        await setProductStatus(p.id, "needs_review");
                      }}
                      className="inline"
                    >
                      <button className="text-xs text-muted-foreground hover:underline">
                        Needs review
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground italic text-sm">
                  No products yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
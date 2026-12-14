import { desc } from "drizzle-orm";
import {guardAdmin} from "@/lib/admin-guard";
import {db, schema} from "@/db";
import {ExportButton} from "@/components/admin/export-button";

export const dynamic = "force-dynamic";

/** Subscribers: view, search and export. No emails are ever sent. */
export default async function AdminSubscribers() {
  await guardAdmin();
  const rows = await db()
    .select()
    .from(schema.subscribers)
    .orderBy(desc(schema.subscribers.createdAt))
    .limit(1000);

  const csv = rows
    .map((r) =>
      [r.email, r.createdAt.toISOString(), r.source ?? "", r.consent ? "yes" : "no"]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(","),
    )
    .join("\n");

  return (
    <div>
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="publication-heading text-2xl text-charcoal">
            Subscribers
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {rows.length} subscriber{rows.length === 1 ? "" : "s"} · stored in
            the site database · no email sending is enabled at launch.
          </p>
        </div>
        <ExportButton
          filename="subscribers.csv"
          mime="text/csv"
          content={`email,signup_date,source,consent\n${csv}`}
        />
      </div>

      <div className="border border-border rounded-sm bg-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="px-4 py-3 text-[0.65rem] tracking-[0.12em] uppercase text-muted-foreground font-normal">
                Email
              </th>
              <th className="px-4 py-3 text-[0.65rem] tracking-[0.12em] uppercase text-muted-foreground font-normal">
                Signed up
              </th>
              <th className="px-4 py-3 text-[0.65rem] tracking-[0.12em] uppercase text-muted-foreground font-normal">
                Source
              </th>
              <th className="px-4 py-3 text-[0.65rem] tracking-[0.12em] uppercase text-muted-foreground font-normal">
                Consent
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-border/60 last:border-0">
                <td className="px-4 py-2.5 text-charcoal">{r.email}</td>
                <td className="px-4 py-2.5 text-muted-foreground text-xs">
                  {r.createdAt.toLocaleDateString()}
                </td>
                <td className="px-4 py-2.5 text-muted-foreground text-xs">
                  {r.source ?? "—"}
                </td>
                <td className="px-4 py-2.5 text-xs text-muted-foreground">
                  {r.consent ? "✓ recorded" : "—"}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-muted-foreground italic text-sm">
                  No subscribers yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
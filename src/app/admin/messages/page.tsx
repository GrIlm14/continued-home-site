import { and, desc, eq, like, or } from "drizzle-orm";
import {guardAdmin} from "@/lib/admin-guard";
import {db, schema} from "@/db";
import {markMessage} from "./actions";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ filter?: string; q?: string }>;
}

/** Messages: contact-form submissions for admin review. No auto-emails. */
export default async function AdminMessages({ searchParams }: PageProps) {
  await guardAdmin();
  const sp = await searchParams;
  const filter = sp.filter ?? "inbox";

  const conditions = [];
  if (filter === "inbox") conditions.push(eq(schema.messages.archived, false));
  if (filter === "unread")
    conditions.push(
      and(eq(schema.messages.archived, false), eq(schema.messages.read, false))!,
    );
  if (filter === "archived")
    conditions.push(eq(schema.messages.archived, true));
  if (sp.q) {
    const q = `%${sp.q}%`;
    conditions.push(
      or(
        like(schema.messages.name, q),
        like(schema.messages.email, q),
        like(schema.messages.body, q),
      )!,
    );
  }

  const rows = await db()
    .select()
    .from(schema.messages)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(schema.messages.createdAt))
    .limit(300);

  return (
    <div>
      <h1 className="publication-heading text-2xl text-charcoal mb-2">
        Messages
      </h1>
      <p className="text-sm text-muted-foreground mb-6">
        Contact-form submissions. Nothing is emailed automatically — review
        and reply here.
      </p>

      <div className="flex gap-2 mb-6 flex-wrap items-center">
        {["inbox", "unread", "archived", "all"].map((f) => (
          <a
            key={f}
            href={f === "inbox" ? "/admin/messages" : `/admin/messages?filter=${f}`}
            className={`px-3 py-1.5 text-xs uppercase tracking-[0.1em] rounded-sm border transition-colors ${
              filter === f
                ? "bg-retreat text-ivory border-retreat"
                : "border-border text-charcoal hover:border-retreat"
            }`}
          >
            {f}
          </a>
        ))}
        <form className="ml-auto flex gap-2" action="/admin/messages">
          <input
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder="Search messages…"
            className="px-3 py-1.5 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat"
            aria-label="Search messages"
          />
          <button className="px-4 py-1.5 text-xs uppercase tracking-wide border border-border rounded-sm hover:border-retreat">
            Search
          </button>
        </form>
      </div>

      <ul className="flex flex-col gap-3">
        {rows.map((m) => (
          <li
            key={m.id}
            className={`border rounded-sm bg-card p-4 ${
              m.read ? "border-border" : "border-retreat/50"
            }`}
          >
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="min-w-0">
                <p className="text-sm text-charcoal">
                  <span className={!m.read ? "font-bold" : ""}>{m.name}</span>{" "}
                  <a
                    href={`mailto:${m.email}`}
                    className="text-retreat hover:underline"
                  >
                    &lt;{m.email}&gt;
                  </a>
                </p>
                {m.subject && (
                  <p className="text-xs uppercase tracking-[0.1em] text-retreat mt-0.5">
                    {m.subject}
                  </p>
                )}
                <p className="mt-2 text-sm text-charcoal leading-relaxed whitespace-pre-wrap">
                  {m.body}
                </p>
                <p className="mt-2 text-[0.7rem] text-muted-foreground">
                  {m.createdAt.toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                {!m.read && (
                  <form
                    action={async () => {
                      "use server";
                      await markMessage(m.id, { read: true });
                    }}
                  >
                    <button className="px-3 py-1.5 text-xs uppercase tracking-wide border border-border rounded-sm hover:border-retreat">
                      Mark read
                    </button>
                  </form>
                )}
                <form
                  action={async () => {
                    "use server";
                    await markMessage(m.id, { archived: !m.archived });
                  }}
                >
                  <button className="px-3 py-1.5 text-xs uppercase tracking-wide border border-border rounded-sm hover:border-retreat">
                    {m.archived ? "Unarchive" : "Archive"}
                  </button>
                </form>
              </div>
            </div>
          </li>
        ))}
        {rows.length === 0 && (
          <li className="border border-dashed border-border rounded-sm p-8 text-center text-sm text-muted-foreground italic">
            No messages here.
          </li>
        )}
      </ul>
    </div>
  );
}
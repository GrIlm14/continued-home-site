/** Shared status badge (client-safe: no server imports). */
export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    published: "bg-retreat/15 text-retreat-deep",
    draft: "bg-muted text-muted-foreground",
    scheduled: "bg-bluegray/25 text-charcoal",
    archived: "bg-taupe/40 text-muted-foreground",
    active: "bg-retreat/15 text-retreat-deep",
    needs_review: "bg-amber-100 text-amber-800",
    inactive: "bg-muted text-muted-foreground",
  };
  return (
    <span
      className={`text-[0.65rem] tracking-[0.08em] uppercase px-2 py-0.5 rounded-sm ${
        styles[status] ?? "bg-muted text-muted-foreground"
      }`}
    >
      {status.replace("_", " ")}
    </span>
  );
}
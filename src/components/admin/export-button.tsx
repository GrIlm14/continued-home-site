"use client";

import { Download } from "lucide-react";

/** Client-side CSV/JSON export — no server round trip needed. */
export function ExportButton({
  filename,
  mime,
  content,
  label = "Export",
}: {
  filename: string;
  mime: string;
  content: string;
  label?: string;
}) {
  function download() {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <button
      type="button"
      onClick={download}
      className="inline-flex items-center gap-2 px-5 py-2.5 border border-border text-xs tracking-[0.14em] uppercase rounded-sm hover:border-retreat hover:text-retreat transition-colors"
    >
      <Download className="h-4 w-4" /> {label}
    </button>
  );
}
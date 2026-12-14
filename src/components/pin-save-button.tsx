"use client";

import { PinIcon } from "./pin-icon";

/**
 * Subtle "Save to Pinterest" action. No Pinterest API or account
 * integration — this uses Pinterest's official bookmarklet-style save URL,
 * which requires no authorization.
 */
export function PinSaveButton({
  title,
  description,
  mediaId,
}: {
  title: string;
  description?: string;
  mediaId?: number | null;
}) {
  const pageUrl =
    typeof window !== "undefined" ? window.location.href : "";
  const mediaUrlValue =
    mediaId && typeof window !== "undefined"
      ? `${window.location.origin}/api/media/pin/${mediaId}`
      : "";

  const href = `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(
    pageUrl,
  )}&description=${encodeURIComponent(
    `${title}${description ? ` — ${description}` : ""}`,
  )}${mediaUrlValue ? `&media=${encodeURIComponent(mediaUrlValue)}` : ""}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 px-4 py-2 rounded-sm border border-[#e60023]/30 text-[#e60023] text-xs tracking-[0.1em] uppercase hover:bg-[#e60023] hover:text-white transition-colors"
      aria-label={`Save "${title}" to Pinterest`}
    >
      <PinIcon className="h-4 w-4" />
      Save
    </a>
  );
}
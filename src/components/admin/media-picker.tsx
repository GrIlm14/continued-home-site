"use client";

import { useState } from "react";
import { X } from "lucide-react";

interface MediaItem {
  id: number;
  filename: string;
  url: string;
}

/** Single-image picker backed by the Media Library. */
export function MediaPicker({
  selected,
  onChange,
  mediaItems,
  label = "Image",
}: {
  selected: number | null;
  onChange: (id: number | null) => void;
  mediaItems: MediaItem[];
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const current = selected ? mediaItems.find((m) => m.id === selected) : null;

  return (
    <div>
      {current ? (
        <div className="flex items-center gap-3 border border-border rounded-sm p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.url}
            alt=""
            className="h-14 w-14 object-cover rounded-sm bg-taupe/20"
          />
          <span className="text-sm text-charcoal truncate flex-1">
            {current.filename}
          </span>
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label={`Remove ${label}`}
            className="p-1.5 text-muted-foreground hover:text-destructive"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="w-full px-4 py-2.5 text-sm border border-dashed border-border rounded-sm text-muted-foreground hover:border-retreat hover:text-retreat transition-colors"
        >
          {open ? "Close picker" : `+ Choose ${label.toLowerCase()}`}
        </button>
      )}
      {open && (
        <div className="mt-2 border border-border rounded-sm p-3 max-h-56 overflow-y-auto grid grid-cols-3 md:grid-cols-5 gap-2">
          {mediaItems.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                onChange(m.id);
                setOpen(false);
              }}
              className="relative aspect-square rounded-sm overflow-hidden border-2 border-transparent hover:border-retreat transition-colors"
              title={m.filename}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.url}
                alt={m.filename}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
          {mediaItems.length === 0 && (
            <p className="col-span-full text-xs text-muted-foreground italic py-3 text-center">
              Media library is empty — upload images in the Media Library
              first.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
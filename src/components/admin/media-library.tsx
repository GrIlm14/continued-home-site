"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, X } from "lucide-react";
import { updateMediaMeta } from "@/app/admin/(protected)/media/actions";

interface MediaItem {
  id: number;
  filename: string;
  url: string;
  width: number | null;
  height: number | null;
  alt: string | null;
  caption: string | null;
  focalX: number;
  focalY: number;
  createdAt: string;
}

/**
 * Media Library admin: upload, organize, edit alt/caption, and set the
 * focal point (the area that stays visible in crops).
 */
export function MediaLibrary({ initialItems }: { initialItems: MediaItem[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<MediaItem | null>(null);

  // Re-sync local state when server refreshes deliver new library data
  // (React's adjust-state-on-prop-change pattern; no effect needed).
  const [prevInitial, setPrevInitial] = useState(initialItems);
  if (initialItems !== prevInitial) {
    setPrevInitial(initialItems);
    setItems(initialItems);
  }

  const onUpload = useCallback(
    async (files: FileList) => {
      setUploading(true);
      setError(null);
      try {
        for (const file of Array.from(files)) {
          const form = new FormData();
          form.set("file", file);
          const res = await fetch("/api/admin/upload", {
            method: "POST",
            body: form,
          });
          if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            setError(data.error ?? `Upload failed for ${file.name}`);
          }
        }
        router.refresh();
      } finally {
        setUploading(false);
      }
    },
    [router],
  );

  return (
    <div>
      {/* Upload dropzone */}
      <label
        className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-sm p-8 cursor-pointer transition-colors ${
          uploading
            ? "border-retreat bg-retreat/5"
            : "border-border hover:border-retreat hover:bg-muted/40"
        }`}
      >
        <Upload className="h-6 w-6 text-retreat" aria-hidden="true" />
        <span className="text-sm text-charcoal">
          {uploading ? "Uploading…" : "Click to upload images"}
        </span>
        <span className="text-xs text-muted-foreground">
          JPEG, PNG, WebP, AVIF or GIF · up to 25 MB each · multiple files OK
        </span>
        <input
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          disabled={uploading}
          onChange={(e) => {
            if (e.target.files?.length) onUpload(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      {error && (
        <p className="mt-2 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      {/* Grid */}
      <div className="mt-8 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {items.map((m) => (
          <figure key={m.id} className="group">
            <div className="relative aspect-square overflow-hidden rounded-sm bg-taupe/20 border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.url}
                alt={m.alt ?? m.filename}
                loading="lazy"
                className="w-full h-full object-cover"
                style={{ objectPosition: `${m.focalX * 100}% ${m.focalY * 100}%` }}
              />
            </div>
            <figcaption className="mt-1.5">
              <p className="text-xs text-charcoal truncate" title={m.filename}>
                {m.filename}
              </p>
              <div className="flex items-center justify-between">
                <p className="text-[0.65rem] text-muted-foreground">
                  {m.width}×{m.height}
                </p>
                <button
                  type="button"
                  onClick={() => setEditing(m)}
                  className="text-[0.65rem] uppercase tracking-wide text-retreat hover:underline"
                >
                  Edit
                </button>
              </div>
            </figcaption>
          </figure>
        ))}
        {items.length === 0 && (
          <p className="col-span-full text-sm text-muted-foreground italic py-8 text-center">
            No images yet. Upload your first image above — Pinterest collages
            from Canva work great here.
          </p>
        )}
      </div>

      {/* Edit dialog */}
      {editing && (
        <MediaEditDialog
          item={editing}
          onClose={() => setEditing(null)}
          onSaved={(updated) => {
            setItems((prev) =>
              prev.map((m) => (m.id === updated.id ? updated : m)),
            );
            setEditing(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

function MediaEditDialog({
  item,
  onClose,
  onSaved,
}: {
  item: MediaItem;
  onClose: () => void;
  onSaved: (m: MediaItem) => void;
}) {
  const [alt, setAlt] = useState(item.alt ?? "");
  const [caption, setCaption] = useState(item.caption ?? "");
  const [focal, setFocal] = useState({ x: item.focalX, y: item.focalY });
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const result = await updateMediaMeta(item.id, {
      alt,
      caption,
      focalX: focal.x,
      focalY: focal.y,
    });
    setSaving(false);
    if (result.ok) {
      onSaved({ ...item, alt, caption, focalX: focal.x, focalY: focal.y });
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-charcoal/40 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Edit image"
    >
      <div className="bg-ivory rounded-sm border border-border w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="publication-heading text-sm">Edit Image</h2>
          <button type="button" onClick={onClose} aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-4 flex flex-col gap-4">
          <div>
            <p className="text-xs tracking-[0.1em] uppercase text-retreat mb-1">
              Focal point — click the image to choose the important area
            </p>
            <div
              className="relative aspect-video overflow-hidden rounded-sm bg-taupe/20 cursor-crosshair"
              role="button"
              tabIndex={0}
              aria-label="Choose focal point"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setFocal({
                  x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
                  y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
                });
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt=""
                className="w-full h-full object-cover pointer-events-none"
                style={{
                  objectPosition: `${focal.x * 100}% ${focal.y * 100}%`,
                }}
              />
              <div
                className="absolute h-6 w-6 -ml-3 -mt-3 rounded-full border-2 border-ivory bg-retreat pointer-events-none shadow"
                style={{
                  left: `${focal.x * 100}%`,
                  top: `${focal.y * 100}%`,
                }}
              />
            </div>
          </div>
          <div>
            <label htmlFor="alt" className="block text-xs tracking-[0.1em] uppercase text-retreat mb-1">
              Alt text (accessibility + SEO)
            </label>
            <input
              id="alt"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat"
            />
          </div>
          <div>
            <label htmlFor="caption" className="block text-xs tracking-[0.1em] uppercase text-retreat mb-1">
              Caption
            </label>
            <input
              id="caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-transparent border border-border rounded-sm outline-none focus:border-retreat"
            />
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={save}
              disabled={saving}
              className="px-6 py-2.5 bg-retreat text-ivory text-xs tracking-[0.14em] uppercase rounded-sm hover:bg-retreat-deep transition-colors disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 border border-border text-xs tracking-[0.14em] uppercase rounded-sm hover:border-retreat transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
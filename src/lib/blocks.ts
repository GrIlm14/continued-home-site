import { z } from "zod";

/**
 * Structured article content blocks. Articles store an ordered array of
 * these in a jsonb column — never one giant HTML string. The admin visual
 * editor and the public renderer both consume this schema, so an invalid
 * block can never reach the public site.
 */

const focal = z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) });

export const blockSchema = z.discriminatedUnion("type", [
  z.object({
    id: z.string(),
    type: z.literal("heading"),
    text: z.string(),
    level: z.enum(["h2", "h3"]),
  }),
  z.object({
    id: z.string(),
    type: z.literal("paragraph"),
    text: z.string(),
  }),
  z.object({
    id: z.string(),
    type: z.literal("list"),
    ordered: z.boolean().default(false),
    items: z.array(z.string()),
  }),
  z.object({
    id: z.string(),
    type: z.literal("image"),
    mediaId: z.number(),
    caption: z.string().optional(),
    focal: focal.optional(),
    wide: z.boolean().default(false),
  }),
  z.object({
    id: z.string(),
    type: z.literal("gallery"),
    mediaIds: z.array(z.number()).min(1),
    captions: z.array(z.string().optional()).optional(),
    columns: z.enum(["2", "3"]),
  }),
  z.object({
    id: z.string(),
    type: z.literal("sideBySide"),
    leftMediaId: z.number(),
    rightMediaId: z.number(),
    leftCaption: z.string().optional(),
    rightCaption: z.string().optional(),
  }),
  z.object({
    id: z.string(),
    type: z.literal("productSection"),
    heading: z.string(),
    /** editorial = large images, few items; grid = many side by side */
    layout: z.enum(["editorial", "grid"]),
    productIds: z.array(z.number()).min(1),
  }),
  z.object({
    id: z.string(),
    type: z.literal("affiliateButton"),
    label: z.string(),
    productId: z.number(),
  }),
  z.object({
    id: z.string(),
    type: z.literal("callout"),
    variant: z.enum(["tip", "quote"]),
    title: z.string().optional(),
    text: z.string(),
  }),
  z.object({
    id: z.string(),
    type: z.literal("table"),
    headers: z.array(z.string()),
    rows: z.array(z.array(z.string())),
  }),
  z.object({
    id: z.string(),
    type: z.literal("checklist"),
    title: z.string().optional(),
    items: z.array(z.string()),
  }),
  z.object({
    id: z.string(),
    type: z.literal("relatedArticles"),
    /** manual override; otherwise auto related-content fills in */
    articleIds: z.array(z.number()).optional(),
  }),
  z.object({
    id: z.string(),
    type: z.literal("relatedCollections"),
    collectionIds: z.array(z.number()),
  }),
  z.object({
    id: z.string(),
    type: z.literal("newsletter"),
  }),
]);

export type Block = z.infer<typeof blockSchema>;
export type BlockType = Block["type"];

export function parseBlocks(input: unknown): Block[] {
  const arr = z.array(blockSchema);
  const parsed = arr.safeParse(input);
  if (!parsed.success) {
    // Return whatever validated; the admin editor surfaces errors on save.
    const out: Block[] = [];
    if (Array.isArray(input)) {
      for (const item of input) {
        const r = blockSchema.safeParse(item);
        if (r.success) out.push(r.data);
      }
    }
    return out;
  }
  return parsed.data;
}

export const BLOCK_LABELS: Record<BlockType, string> = {
  heading: "Heading",
  paragraph: "Paragraph",
  list: "List",
  image: "Image",
  gallery: "Gallery",
  sideBySide: "Side-by-side images",
  productSection: "Product section",
  affiliateButton: "Affiliate button",
  callout: "Tip / quote callout",
  table: "Table",
  checklist: "Checklist",
  relatedArticles: "Related articles",
  relatedCollections: "Related collections",
  newsletter: "Newsletter signup",
};

export function newBlockId(): string {
  return Math.random().toString(36).slice(2, 10);
}
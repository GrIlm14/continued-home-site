/**
 * Seed script: creates the six navigation categories, starter product
 * categories, reusable article templates and the site settings row.
 * Idempotent — safe to re-run. Does NOT create fake editorial content.
 *
 * Usage: DATABASE_URL=... pnpm tsx scripts/seed.ts
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq } from "drizzle-orm";
import * as schema from "../src/db/schema";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}

const client = postgres(url, { max: 1 });
const db = drizzle(client, { schema });

const NAV_CATEGORIES = [
  { slug: "home-decor", title: "Home & Decor", sortOrder: 1 },
  { slug: "gift-guides", title: "Gift Guides", sortOrder: 2 },
  { slug: "entertaining", title: "Entertaining", sortOrder: 3 },
  { slug: "everyday-living", title: "Everyday Living", sortOrder: 4 },
  { slug: "lifestyle", title: "Lifestyle", sortOrder: 5 },
];

const PRODUCT_CATEGORIES = [
  { slug: "home-decor", title: "Home Decor", sortOrder: 1 },
  { slug: "kitchen", title: "Kitchen", sortOrder: 2 },
  { slug: "furniture", title: "Furniture", sortOrder: 3 },
  { slug: "lighting", title: "Lighting", sortOrder: 4 },
  { slug: "bath", title: "Bath", sortOrder: 5 },
  { slug: "entertaining", title: "Entertaining", sortOrder: 6 },
  { slug: "bedding-textiles", title: "Bedding & Textiles", sortOrder: 7 },
  { slug: "organization", title: "Organization", sortOrder: 8 },
  { slug: "lifestyle", title: "Lifestyle", sortOrder: 9 },
  { slug: "seasonal", title: "Seasonal", sortOrder: 10 },
];

const TEMPLATES = [
  {
    slug: "gift-guide",
    name: "Gift Guide",
    kind: "gift_guide" as const,
    description:
      "Sectioned gift guide: intro, recipient sections with product grids, closing note.",
    blocks: [
      { id: "g1", type: "paragraph", text: "Introductory copy — set the scene and who this guide is for." },
      { id: "g2", type: "heading", text: "Gifts for Her", level: "h2" },
      { id: "g3", type: "productSection", heading: "Our Favorites", layout: "grid", productIds: [] },
      { id: "g4", type: "heading", text: "Gifts for Him", level: "h2" },
      { id: "g5", type: "productSection", heading: "He Will Love These", layout: "grid", productIds: [] },
      { id: "g6", type: "heading", text: "Gifts for the Home", level: "h2" },
      { id: "g7", type: "productSection", heading: "For Their Space", layout: "grid", productIds: [] },
      { id: "g8", type: "callout", variant: "tip", title: "Gift Tip", text: "Add a practical tip — wrapping ideas, timing, or personalization notes." },
    ],
  },
  {
    slug: "product-roundup",
    name: "Product Roundup",
    kind: "article" as const,
    description: "Editorial intro, then a shopping grid of curated picks.",
    blocks: [
      { id: "r1", type: "paragraph", text: "Why these products are worth sharing — the editorial story." },
      { id: "r2", type: "productSection", heading: "Shop the Essentials", layout: "grid", productIds: [] },
      { id: "r3", type: "relatedCollections", collectionIds: [] },
    ],
  },
  {
    slug: "home-inspiration",
    name: "Home Inspiration / Design Guide",
    kind: "article" as const,
    description: "In-led design story with wide images and product moments.",
    blocks: [
      { id: "h1", type: "image", mediaId: 0, wide: true },
      { id: "h2", type: "paragraph", text: "Open with the inspiration — the room, the feeling, the why." },
      { id: "h3", type: "heading", text: "The Details", level: "h2" },
      { id: "h4", type: "paragraph", text: "Walk through the design choices." },
      { id: "h5", type: "productSection", heading: "Shop the Look", layout: "editorial", productIds: [] },
    ],
  },
  {
    slug: "cleaning-organization",
    name: "Cleaning & Organization Guide",
    kind: "article" as const,
    description: "Step-by-step guide with checklists and supply grids.",
    blocks: [
      { id: "c1", type: "paragraph", text: "The problem this guide solves, in plain language." },
      { id: "c2", type: "heading", text: "What You'll Need", level: "h2" },
      { id: "c3", type: "productSection", heading: "Supplies That Earn Their Place", layout: "grid", productIds: [] },
      { id: "c4", type: "heading", text: "The Steps", level: "h2" },
      { id: "c5", type: "list", ordered: true, items: ["Step one", "Step two", "Step three"] },
      { id: "c6", type: "checklist", title: "Quick Checklist", items: ["First thing", "Second thing"] },
    ],
  },
  {
    slug: "how-to",
    name: "How-To / Educational Article",
    kind: "article" as const,
    description: "Teaching format: intro, steps, tips, related reads.",
    blocks: [
      { id: "t1", type: "paragraph", text: "What the reader will learn, and why it matters." },
      { id: "t2", type: "heading", text: "Getting Started", level: "h2" },
      { id: "t3", type: "paragraph", text: "The fundamentals." },
      { id: "t4", type: "callout", variant: "tip", title: "Tip", text: "A helpful aside." },
      { id: "t5", type: "heading", text: "Step by Step", level: "h2" },
      { id: "t6", type: "list", ordered: true, items: ["Step one", "Step two"] },
      { id: "t7", type: "relatedArticles" },
    ],
  },
];

async function main() {
  // Categories
  for (const cat of NAV_CATEGORIES) {
    const existing = await db
      .select({ id: schema.categories.id })
      .from(schema.categories)
      .where(eq(schema.categories.slug, cat.slug))
      .limit(1);
    if (existing.length === 0) {
      await db.insert(schema.categories).values({
        ...cat,
        inNav: true,
        intro: null,
      });
      console.log(`+ category ${cat.slug}`);
    } else {
      console.log(`= category ${cat.slug}`);
    }
  }

  // Product categories
  for (const pc of PRODUCT_CATEGORIES) {
    const existing = await db
      .select({ id: schema.productCategories.id })
      .from(schema.productCategories)
      .where(eq(schema.productCategories.slug, pc.slug))
      .limit(1);
    if (existing.length === 0) {
      await db.insert(schema.productCategories).values(pc);
      console.log(`+ product category ${pc.slug}`);
    }
  }

  // Templates
  for (const t of TEMPLATES) {
    const existing = await db
      .select({ id: schema.templates.id })
      .from(schema.templates)
      .where(eq(schema.templates.slug, t.slug))
      .limit(1);
    if (existing.length === 0) {
      await db.insert(schema.templates).values(t);
      console.log(`+ template ${t.slug}`);
    }
  }

  // Site settings row
  const settings = await db.select({ id: schema.siteSettings.id }).from(schema.siteSettings).limit(1);
  if (settings.length === 0) {
    await db.insert(schema.siteSettings).values({
      id: 1,
      noteTitle: "A Note from Continued Home",
      noteDescription:
        "Inspiration for home, lifestyle, and everyday living, delivered to your inbox.",
      shopIntro:
        "A thoughtfully curated collection of home favorites, everyday essentials, and pieces worth sharing.",
    });
    console.log("+ site settings");
  }

  await client.end();
  console.log("seed complete");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
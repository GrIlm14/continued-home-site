# Continued Home

Editorial lifestyle & shopping publication for [continuedhome.com](https://www.continuedhome.com).
The requirements baseline is [`continued_home_gameplan.md`](./continued_home_gameplan.md) — read it
first; it is the source of truth for product, design and scope decisions.

## Stack & decisions (documented per gameplan §14)

| Area | Choice | Rationale |
| --- | --- | --- |
| Framework | Next.js 16 (App Router) + TypeScript | Gameplan requirement; matches the owner's existing Railway stack |
| Styling | Tailwind CSS v4 + shadcn/ui (Radix base) | Gameplan requirement; brand tokens in `src/app/globals.css` |
| Database | PostgreSQL 18 on Railway | Gameplan requirement |
| ORM | **Drizzle ORM + postgres.js** | Chosen over Prisma: already proven in the owner's live `continued-data-site` project on Railway; SQL-first (needed for the affiliate reporting aggregates and Postgres full-text search); lightweight migrations via `drizzle-kit` that run cleanly in a Railway pre-deploy step; no codegen step or engine binaries. Prisma would add an abstraction layer without benefit for this relational, reporting-heavy schema. |
| Auth | Auth.js v5 (NextAuth) + Google provider | Gameplan proposal; allowlist enforced server-side against the `users` table — Google verifies identity, the site authorizes |
| Images | Railway storage bucket + `sharp` | Buckets are private, so originals + responsive WebP variants are generated on upload and served through the app at `/api/media/[...path]` with immutable cache headers. No external image platform. |
| Search | Postgres (`websearch_to_tsquery` + ILIKE) | Combined index over articles, products and collections with no external search service |
| Analytics | First-party only | Affiliate click events recorded by `/go/[productId]`; no third-party analytics at launch |

## Architecture map

```
src/
  app/
    page.tsx                  # Homepage (fixed section order per gameplan §5)
    [slug]/                   # Article & gift-guide pages (clean, date-free URLs)
    category/[slug]/          # Category landing pages (shared editorial layout)
    shop/                     # Shop page + client-side filtering controls
    contact/ privacy/ terms/ affiliate-disclosure/
    admin/                    # Private dashboard (Google SSO, allowlisted)
    api/
      auth/[...nextauth]/     # Auth.js handlers
      media/[...path]/        # Bucket proxy (private buckets → public delivery)
      media/pin/[mediaId]/    # Stable pin-image URL for Pinterest metadata
      search/                 # Combined search API
      shop-products/          # Shop grid API (instant filtering, Load More)
      admin/upload/           # Media upload → bucket + sharp variants
    go/[productId]/           # Affiliate click gateway: record, then 302
    sitemap.ts robots.ts
  components/                 # Public + admin components (block editor, pickers…)
  db/
    schema.ts                 # All tables (Drizzle)
    index.ts                  # Lazy postgres.js client
  lib/
    auth.ts admin-guard.ts    # Google SSO + server-side allowlist
    blocks.ts                 # Zod-validated structured content blocks
    queries.ts                # Public read queries
    media.ts media-src.ts     # Bucket pipeline + variant resolution
    site.ts slug.ts           # Nav/brand constants, slug helpers
  app/actions/                # Public server actions (subscribe, contact)
scripts/
  seed.ts                     # Idempotent seed: nav categories, product
                              # categories, templates, settings row. No fake
                              # editorial content — ever.
drizzle/                      # Generated SQL migrations
```

### Key invariants

- **Articles store structured blocks** (jsonb, zod-validated) — never one HTML string.
- **Products live only in the central Product Library**; articles/collections reference them by id, so central edits propagate everywhere.
- **No prices, ratings or review counts** anywhere on product surfaces.
- **Affiliate clicks** are recorded before redirect; destinations come from the database only (open-redirect safe); `rel="sponsored nofollow"`.
- **Needs Review / Inactive products** vanish from all public surfaces; records and click history are preserved.
- **No automatic email sending** at launch; subscribers and contact messages are stored for admin review/export.
- **Scheduled publishing** is applied lazily: a `scheduled` row whose time has passed is treated as published by every public query (no cron service needed).
- **Slug changes** on published content record a redirect row; the article route honors it.

## Environment variables

See `.env.example`. Required in production:

- `DATABASE_URL` — Railway Postgres reference (`${{Postgres.DATABASE_URL}}`)
- `BUCKET_ENDPOINT`, `BUCKET_NAME`, `BUCKET_REGION`, `BUCKET_ACCESS_KEY_ID`, `BUCKET_SECRET_ACCESS_KEY` — Railway bucket references
- `AUTH_SECRET` — random 32+ bytes (`openssl rand -base64 32`)
- `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` — Google OAuth client (authorized redirect URI: `https://www.continuedhome.com/api/auth/callback/google`)
- `ADMIN_EMAILS` — comma-separated bootstrap allowlist (first sign-in from these addresses creates the admin record; after that, manage via the `users` table)
- `NEXT_PUBLIC_SITE_URL` — `https://www.continuedhome.com`

## Development

```bash
pnpm install
cp .env.example .env.local   # fill in values; local Postgres on :5433 works
pnpm drizzle-kit migrate     # apply migrations
pnpm tsx scripts/seed.ts     # seed structure (categories, templates, settings)
pnpm dev
```

Checks before deploy:

```bash
pnpm lint && pnpm build
```

## Deployment (Railway)

- Service builds from `main` on GitHub with **pre-deploy command**
  `pnpm drizzle-kit migrate && pnpm tsx scripts/seed.ts` (seed is idempotent and
  structure-only — it never creates editorial content).
- Migrations are additive and documented in `drizzle/`; never run destructive schema changes by hand.
- Custom domain: `www.continuedhome.com` (canonical), redirect from apex.
- One production environment; no staging (per gameplan).

## Data safety

- No automated backups at launch (owner decision). Manual export: `pg_dump "$DATABASE_URL" > dump.sql`; restore: `psql "$DATABASE_URL" < dump.sql`.
- Archiving a product/article deactivates it publicly but preserves the record and its click history.
# Continued Home — agent notes

The product requirements baseline is `continued_home_gameplan.md`; the architecture and
stack decisions are documented in `README.md`. Read both before making changes.

Key rules for this repo:
- Admin pages live under `src/app/admin/(protected)/` — the guard layout there wraps every
  guarded page. Do NOT move `/admin/login` inside the group (it would redirect-loop).
- Server action files must only export async functions; keep pure helpers in `src/lib/`.
- Client components must never import `@/db`, `@/lib/queries` (values) or server actions
  other than through `"use server"` files — the postgres driver breaks the client bundle.
- Media: originals live in the Railway bucket under `originals/`; variants under `variants/`.
  Never delete stored objects (published pages may reference them).
- No fake editorial content in seeds or migrations — structure only.
- Checks before pushing: `pnpm lint && pnpm build`.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

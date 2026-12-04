# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Personal blog website (5km.studio) built with Next.js 16 App Router, React 19, TypeScript, and Tailwind CSS. Uses Sanity CMS for content, Cloudflare D1 (SQLite) + Drizzle ORM for data, Clerk v6 for auth, Cloudflare Workers rate limit bindings for rate limiting, and Resend for email. Deployed on Cloudflare Workers via `@opennextjs/cloudflare` (OpenNext).

## Essential Commands

```bash
pnpm dev          # Start dev server (port 3000, Turbopack by default)
pnpm build        # Production build (Turbopack)
pnpm lint         # ESLint 9 flat config (eslint.config.mjs; simple-import-sort, unused-imports plugins)
pnpm build:cloudflare  # OpenNext build for Cloudflare Workers
pnpm preview      # OpenNext build + local workerd preview
pnpm db:generate  # Generate Drizzle migrations
pnpm db:push      # Apply D1 migrations locally (wrangler d1 migrations apply BLOG_DB --local)
pnpm dev:email    # React Email dev server (port 3333)
```

No test framework is configured. Use `SKIP_ENV_VALIDATION=1` to skip env validation during builds without all env vars set.

## Architecture

### App Router Layout Groups

- `app/(main)/` — Public pages (blog, projects, guestbook, newsletters, about) with shared Header/Footer layout
- `app/(main)/(auth)/` — Clerk sign-in/sign-up pages
- `app/admin/` — Protected dashboard (requires `user.publicMetadata.siteOwner`), manages comments, newsletters, subscribers
- `app/studio/` — Sanity CMS Studio (excluded from middleware matcher)
- `app/api/` — API routes with rate limiting via Cloudflare rate limit bindings (`lib/ratelimit.ts`)

### Path Alias

`~/` maps to project root (configured in tsconfig.json). All internal imports use `~/` prefix (e.g., `~/lib`, `~/components`, `~/db`).

### Content Pipeline

- **Blog posts & projects**: Managed in Sanity CMS, fetched via GROQ queries in `sanity/queries.ts`
- **Post types**: Defined in `sanity/schemas/` (post, project, category, blockContent, settings)
- **Settings singleton**: Site-wide config (projects list, hero photos, resume) stored as Sanity settings document
- **Rich text**: Rendered with `@portabletext/react`, custom components in `components/portable-text/`
- **Markdown import**: Post documents have "导入 Markdown" action in Studio. Conversion pipeline: Markdown → HTML (unified/remark/rehype) → Portable Text (`@portabletext/block-tools`). Supports GFM tables, fenced code blocks, LaTeX math, images. See `sanity/lib/markdownToPortableText.ts` and `sanity/plugins/importMarkdown.tsx`.

### Database Layer

- Schema: `db/schema.ts` — 4 tables: `subscribers`, `newsletters`, `comments`, `guestbook`
- Queries: `db/queries/` — Query functions used by API routes
- DTOs: `db/dto/` — Data transfer objects with Hashids encoding for public IDs
- Connection: `db/index.ts` — Drizzle on Cloudflare D1 (`BLOG_DB` binding, resolved per request via `getCloudflareContext()`); migrations in `db/d1-migrations/`

### Key Patterns

- **Env validation**: `env.mjs` uses Zod schemas, validates server/client env vars separately. Import `env` from `~/env.mjs`.
- **Rate limiting**: `lib/ratelimit.ts` exports `ratelimit` (and `createRateLimit`) backed by Workers `RATE_*` bindings (per-location, not global). Used in all public API routes.
- **Email notifications**: React Email templates in `emails/`, sent via Resend for new comments/guestbook entries.
- **ID obfuscation**: Public-facing IDs use Hashids (`db/dto/`), not raw database IDs.
- **Animations**: Framer Motion used throughout for page transitions and UI interactions.
- **State**: Valtio for client-side global state, @tanstack/react-query v5 (`app/QueryProvider.tsx`) for server state.

### Middleware

`middleware.ts` runs Clerk `clerkMiddleware` with an IP blocklist and a Clerk-skip fast path for stateless public content requests. IP obtained via `getIP()` helper from `~/lib/ip` (`cf-connecting-ip`). Keep the file named `middleware.ts` (Next 16 warns it is deprecated in favor of `proxy.ts`, but Node.js middleware/`proxy` on OpenNext Cloudflare is still experimental and not officially maintained). Public routes are explicitly listed via `createRouteMatcher`; all others require auth.

### ESLint Rules

- `simple-import-sort/imports`: **error** — imports must be auto-sorted
- `unused-imports/no-unused-imports`: **error** — no unused imports allowed
- `@typescript-eslint/consistent-type-imports`: **warn** — use `type` keyword for type-only imports
- `strict: false` in tsconfig

### Deployment

- Deployed on Cloudflare Workers via OpenNext (`wrangler.jsonc`, `open-next.config.ts`): D1 for data, R2 incremental cache with regional cache, Durable Object queue for ISR revalidation, Workers rate limit bindings
- Pushing to `main` auto-deploys (CI runs `scripts/cloudflare-ci.mjs`, which runs lint, applies local D1 migrations, seeds public counters from remote D1, then `build:cloudflare`); never deploy manually
- Do not use `--dangerouslyUseUnsupportedNextVersion`; `@opennextjs/cloudflare` must support the pinned Next version (Next is pinned to 16.4.6: 16.5.0 breaks on workerd, see opennextjs-cloudflare#1530)
- Social media redirects configured in `next.config.mjs`
- RSS feed available at `/feed`, `/rss`, `/rss.xml` (all rewrite to `/feed.xml`)

## Environment Variables

All required vars are in `.env.example`. Key services: Clerk (auth), Cloudflare (D1, R2, rate limit bindings, Workers), Sanity (CMS), Resend (email).

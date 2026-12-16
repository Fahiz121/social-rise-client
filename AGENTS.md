<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project quick reference

- Stack: Next.js 16 App Router (`src/app`), React 19, TypeScript (`strict`), Tailwind CSS v4, shadcn/ui (`base-nova` style via `@base-ui/react`, not Radix), lucide icons. Path alias `@/*` -> `src/*`.
- Routes live in `src/app/{create-event,joined-events,manage-events,upcoming-events}/page.tsx`; shared UI in `src/components`, primitives in `src/components/ui`.
- `cn` is re-exported from `@/lib/utils` (the `cn` npm package), not `clsx`/`tailwind-merge`.
- Tailwind v4 uses CSS-first config in `src/app/globals.css` (no `tailwind.config.*`); the CSS loader is wired in `next.config.ts` via `@tailwindcss/turbopack`. shadcn aliases/config live in `components.json`.
- `next.config.ts` enables `cacheComponents`, `partialPrefetching`, and `reactCompiler`. Prefer server components unless interactivity is needed (`"use client"` is used in `Navbar.tsx`).
- Commands: `npm run dev`, `npm run build`, `npm run start`, `npm run lint` (ESLint 10 flat config). There is no test suite and no typecheck script; use `npx tsc --noEmit`.
- Backend base URL comes from `NEXT_BACKEND_URL` in `.env` (gitignored, defaults to `http://localhost:8000`). Keep server-side fetches using this env var.
- Do not remove or reword the Next.js blocks above; `next dev` regenerates them. Read `node_modules/next/dist/docs/` before using Next.js APIs that may differ in v16 (e.g. generated `LayoutProps<"/">` types).

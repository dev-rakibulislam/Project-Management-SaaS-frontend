# AGENTS.md

- Before making changes, read `plan/` (especially `plan/plan.md` and related docs) for the current assignment requirements and API notes.

## important
- dont use this class "text-muted-foreground"

## Commands (use Bun; `packageManager` is `bun@1.4.4`, `bun.lock` committed)
- `bun dev` — Next.js dev server
- `bun run build` — production build
- `bun run start` — serve production build
- `bun run lint` — Biome check (lint + formatting rules); no ESLint
- `bun run format` — Biome format write (`biome format --write`)
- `bunx tsc --noEmit` — typecheck (no `typecheck` script; strict TS, `@/*` -> `src/*`)

No test runner is configured.

## Project shape
- Next.js 16 App Router (React 19) in `src/app/`; route groups: `(authentication)` (login/register) and `(workspace)` (dashboard shell).
- `src/app/layout.tsx` wires global providers: `QueryProvider` (TanStack Query) + `TooltipProvider` + `sonner` toaster.
- `src/api/*.api.ts` — backend call wrappers; `src/hooks/*.hook.ts` — TanStack Query/Mutation hooks; `src/validation/*.validation.ts` — Zod schemas; `src/lib/` — shared utilities; `src/components/ui/` — shadcn/ui components.

## folder structure
- full web-app will be a layard architecture with reusable component based

## Backend / env
- `NEXT_PUBLIC_BACKEND_BASE_URL` is required. `src/lib/apiClient.ts` builds an `ofetch` client at module load and throws if it is missing (affects dev/build/import). Local value lives in `.env.local`.
- API calls target a separate backend (`credentials: "include"`). Auth endpoints are under `/auth/*` (`/auth/login`, `/auth/register`, `/auth/logout`, `/auth/me`).

## Conventions / gotchas
- Formatting/linting is Biome (`biome.json`): 2-space indent, organize imports on, Next/React recommended domains; generated/build dirs (`.next`, `node_modules`, `dist`, `build`) are ignored.
- Auth flow: `(authentication)/layout.tsx` redirects authenticated users to `/dashboard` via `useGetMe()` (`queryKey: ["user"]`). Login refetches `["user"]` then redirects to a validated internal `callbackUrl` or `/dashboard`.
- Forms use TanStack Form + Zod (`zod` v4) schemas from `src/validation`.
- shadcn config: style `base-lyra`, icons `lucide`, CSS vars in `src/app/globals.css` (`components.json` is the source of truth for aliases).
- `src/lib/utils.ts` exports `cn` from the `cn` package (`export { cn } from "cn"`); follow existing import style in the file you touch (`@/lib/utils` or `cn` both appear).

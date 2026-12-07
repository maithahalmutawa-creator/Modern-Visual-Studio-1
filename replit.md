# [Project name]

_Replace the heading above with the project's name, and this line with one sentence describing what this app does for users._

## Run & Operate

- LUNA's publishable website is the `artifacts/luna-jewelry` web artifact at `/`. The canvas sandbox remains a development-only reference, not the production website.
- Website development: `pnpm --filter @workspace/luna-jewelry run dev` (managed workflow supplies `PORT` and `BASE_PATH`).
- Production build: `pnpm --filter @workspace/luna-jewelry run build`. Artifact environment supplies `PORT=21053` and `BASE_PATH=/`.
- Production start, from repository root: `node artifacts/luna-jewelry/server.mjs`. It listens on `0.0.0.0:$PORT`, serves `dist/public`, and falls back to `index.html` for document routes.
- Production regression checks after building: `pnpm --filter @workspace/luna-jewelry run test:production`.
- Keep the existing Autoscale deployment. Publishing is configured through the web artifact manifest; do not configure a root `.replit` run command or publish the canvas sandbox.
- The production server supports the approved component's `/__mockup/images/` URLs as an alias to its own deployed images; it does not depend on the sandbox server.
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

_Populate as you build — short repo map plus pointers to the source-of-truth file for DB schema, API contracts, theme files, etc._

## Architecture decisions

_Populate as you build — non-obvious choices a reader couldn't infer from the code (3-5 bullets)._

## Product

- The existing LUNA storefront now reads products and authenticates accounts using the user's existing Supabase project, not the workspace database. See `artifacts/luna-jewelry/SUPABASE.md`.
- Supabase browser configuration is supplied through `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Replit Secrets. Never embed a privileged Supabase key in the app.

_Describe the high-level user-facing capabilities of this app once they exist._

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details

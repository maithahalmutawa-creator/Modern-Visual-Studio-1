# Supabase connection

This existing storefront uses the user's existing Supabase project for its
products and email/password authentication. It does not use the workspace's
PostgreSQL database. The canvas remains an unchanged visual reference.

## Configuration

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Replit Secrets
for development and publishing. These are Vite build-time variables, so rebuild
and republish after changing them. Only a publishable key or legacy `anon` key
is supported. Both are public browser configuration; never use a `service_role`
or `sb_secret_...` key in a frontend.

Product access is protected by RLS and least-privilege grants, not by hiding
the publishable key. Both `anon` and `authenticated` can only SELECT products.
There are no browser-write policies or write grants.

## Database changes

The SQL under `supabase/migrations` was applied once to the existing Supabase
project using its MCP integration. Do not run it against Replit's database or
automatically replay it when publishing. Existing catalog IDs are intentionally
preserved so existing local carts and favorites continue to reference them.

## Authentication

The account icon opens registration/login and shows logout after sign-in.
Supabase manages passwords, email confirmation, session persistence, token
refresh, and logout; no local password database or custom auth tokens are used.
The cart and favorites remain available without an account.

Email confirmation is enabled in the existing project and is not bypassed.
Under Supabase **Authentication → URL Configuration**, set the Site URL to
the published website and allow the preview and published homepage URLs as
redirect URLs. Registration requests a confirmation redirect to the current
origin's app homepage. If a redirect is not on Supabase's allowlist, Supabase
uses its configured Site URL instead. After confirmation, visitors can return
to the storefront and log in.

No Supabase management credential is embedded in the app. Updating the
project's email templates, SMTP configuration, or URL allowlist is a separate
Supabase dashboard action.

## Checks

- `pnpm --filter @workspace/luna-jewelry run typecheck`
- Build with the web artifact's managed `PORT` and `BASE_PATH`.
- `pnpm --filter @workspace/luna-jewelry run test:production`
- `pnpm --filter @workspace/luna-jewelry run test:supabase`

The Supabase check verifies exact catalog parity with the original reference,
public reads, blocked public updates/deletes, and availability of email Auth.
It never prints configuration values, signs up users, or modifies products.
Verifying a successful sign-in/logout requires a confirmed test account.

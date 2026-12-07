---
name: Supabase scope
description: User-required hosting boundary for product data and account authentication.
---

Use the user's existing Supabase project for live products and Supabase Auth.
Do not create a replacement website or use Replit's built-in database for this
feature. Preserve the website's branding, colors, layout, shopping features, and
mobile behavior.

**Why:** The user explicitly requested their existing Supabase project and
Supabase Auth rather than a new website or Replit database.

**How to apply:** Use the Supabase MCP connection to inspect and manage that
existing project. Keep account UI additions consistent with the current design
and leave the canvas design reference intact.

## Authentication testing

Keep email confirmation enabled and use a controlled, deliverable temporary
mailbox when testing registration without a user-supplied account. Clean up
the disposable mailbox and only the exact Supabase test user after testing.

**Why:** This project's Supabase Auth rejected reserved `example.com` test
addresses. A disposable inbox allowed the real confirmation, login, session,
and logout flow to be exercised without the user's credentials or a security
bypass.

**How to apply:** Verify email delivery and consume the actual confirmation
link. Do not pre-confirm users in SQL or inject browser sessions to claim the
registration flow passed. Never record generated passwords or email tokens.

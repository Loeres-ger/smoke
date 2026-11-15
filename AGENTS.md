# AGENTS.md

## Project Context

Smoke is a React + Vite app with a Supabase backend (database, auth, storage,
Edge Functions). It was migrated away from Base44; do not reintroduce Base44
packages or APIs.

Start with `README.md` for setup and deployment.

## Key Files

- `src/`: frontend application source.
- `src/api/client.js`: the one backend client (`api.entities`, `api.auth`,
  `api.functions.invoke`, `api.integrations.Core` uploads). Use it instead of
  calling supabase-js directly from components.
- `supabase/migrations/`: database schema and Row Level Security policies.
  Schema changes always go in a new migration file, never by editing an
  applied one.
- `supabase/functions/<name>/handler.js`: Edge Function logic
  (`export default async function(req)`); `index.ts` only wires it up.
- `supabase/functions/_shared/`: code shared by functions. `entities.js` is
  also imported by the frontend client.
- `.env.local`: local-only values (`VITE_SUPABASE_URL`,
  `VITE_SUPABASE_ANON_KEY`); never commit it.

## Working Notes

- Tables are the snake_case form of the entity name
  (`api.entities.VendingMachine` → `public.vending_machine`; `User` →
  `public.users`).
- Every table has `id`, `created_date`, `updated_date`, `created_by_id`,
  `created_by`; a trigger fills them, so clients cannot fake ownership.
- Inside functions, `api.entities` runs as the caller (RLS applies) and
  `api.asServiceRole.entities` bypasses RLS: check permissions yourself first.
- Run `npm run lint` and `npm run build` before finishing code changes.

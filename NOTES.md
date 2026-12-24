12/23/26
## Finished:
- Stage 0: intialize the project, test deploy and connected to database

## Next step
- Stage 1: create the subjects table, then work out grants and RLS policies so the app can read and write it

## Decisions:
- Stack: Next.js (App Router, TypeScript, Tailwind) + Supabase + Vercel
- Supabase settings: Data API on, automatic RLS on, automatic grants off
- Why NEXT_PUBLIC_ is fine for the anon key and not for a secret key

Update 1: 12/23/26
## Status
- Stage 0: done 
- Stage 1: partly done
  - Done: subjects table, access setup with grants and RLS policies
  - On hold: connect app, create/list, rename/delete, error handling, until sign-in works
- Stage 2: starting (email sign-in first)

## Next step
Stage 2.1: check the Email provider settings in Supabase (is "Confirm email" on?),
then install the Supabase packages for Next.js.

## Decisions
- Stack: Next.js (App Router, TypeScript, Tailwind) + Supabase + Vercel.
- Supabase project settings: Data API on, automatic RLS on, automatic grants off.
- Env variable names start with NEXT_PUBLIC_ because the browser needs them.
  The public key is only safe because RLS limits what it can do. A secret/service_role
  key must never go in a NEXT_PUBLIC_ variable.
- subjects table: bigint identity id, nullable user_id referencing auth.users
  (on delete cascade), name not null with a non-blank check, created_at defaults to now().
  I included user_id now to avoid a later alter table.
- Access plan: no temporary open-access policy. I'm building sign-in before the
  subjects UI and using signed-in-only grants and policies from the start.
- subjects policies: select, insert, update, delete, each limited to the owner
  (auth.uid() = user_id). user_id gets default auth.uid().
- Grants: only `authenticated`, nothing for `anon`.
  The dashboard shows an "API DISABLED"-style badge anyway; I'll verify with a
  real signed-in request in Stage 2.

## Things to remember
- After changing Data API exposure in settings, re-check grants on every table.
  Toggling it granted access to anon before.
- The SQL Editor bypasses RLS, so a successful insert there proves nothing about the app.
- Env var naming: Supabase docs now say "publishable key" but mine is ANON_KEY.
  Keep the name identical in .env.local and in Vercel.

## Open questions
- Rows with a null user_id: they won't match the policy, so delete any test rows
  made in the SQL Editor.
- ID style: subjects use bigint. Use bigint for every table (documents.subject_id etc.)
  to stay consistent.
- Email confirmation: on or off? (decide in 2.1)
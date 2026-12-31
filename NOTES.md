12/23/26

## Finished:

- Stage 0: intialize the project, test deploy and connected to database

## Next step

- Stage 1: create the subjects table, then work out grants and RLS policies so the app can read and write it

## Decisions:

- Stack: Next.js (App Router, TypeScript, Tailwind) + Supabase + Vercel
- Supabase settings: Data API on, automatic RLS on, automatic grants off
- Why NEXT*PUBLIC* is fine for the anon key and not for a secret key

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
- Env variable names start with NEXT*PUBLIC* because the browser needs them.
  The public key is only safe because RLS limits what it can do. A secret/service*role
  key must never go in a NEXT_PUBLIC* variable.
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

Update 2: 12/25/26

## Status

- Stage 0: done
- Stage 2: done (email/password sign-up, sign-in, sign-out, protected pages)
- Stage 1: partly done
  - Done: subjects table, grants and RLS, create, list, delete at /subjects, rename
  - Left: error handling

## Next step

Stage 1: write updateSubject in app/subjects/actions.ts and add a rename form
to each subject. Test that the new name stays after a refresh.

## Decisions

- Email confirmation: off for testing.
- Subject changes go through Server Actions, then revalidatePath('/subjects').
- The subject list loads inside <Suspense> and calls connection() first.

## Things to remember

- Cache Components is on: anything that depends on the current request or user
  needs to be inside <Suspense>.
- The URL is /subjects (with the s), matching the app/subjects folder.
- Server Action order: get input, check it, connect, check user, change data,
  check error, revalidate.

Update 3: 12/29/26

## Status

- Stage 0: done
- Stage 1: done (subjects create, list, rename, delete, error handling)
- Stage 2: done
- Stage 3: partly done (documents)
  - Done: documents table, grants and RLS, subject page at /subjects/[id] listing notes,
    paste-a-note form
  - Left: delete, edit

## Next step

Stage 3.5: write deleteDocument in app/subjects/[id]/actions.ts and add a delete
button with a confirm step to each note. Test that the note stays gone after a refresh.

## Decisions

- documents table: bigint identity id, subject_id referencing subjects (on delete
  cascade), user_id not null with default auth.uid(), title not null with a non-blank
  check, content, drive_file_id, drive_modified_at, created_at.
- unique (subject_id, drive_file_id) stops importing the same Drive file twice into
  a subject.
- documents policies: each limited to the owner. Insert and update also check that
  the subject belongs to the user.
- Grants: only `authenticated`, nothing for `anon`.
- Each subject has its own page at /subjects/[id] for its notes.

## Things to remember

- Deleting a subject also deletes its documents.
- With Cache Components, the subject page needed `await io()` (from next/cache)
  before creating the Supabase client, to fix the "current time" prerender error.
- After adding a new route, run `npx next typegen` (or `npm run dev`) so PageProps
  knows about it.
- A query error means the query failed; null data means nothing was found.

Update 4: 12/29/26

## Status

- Stage 0: done
- Stage 1: done (subjects create, list, rename, delete, error handling)
- Stage 2: done
- Stage 3: done (documents create, list, edit, delete)
  - Done: documents table, grants and RLS, subject page at /subjects/[id] listing notes,
    paste-a-note form, delete button, edit form
  - Left: nothing required (delete has no confirm step yet)

## Next step

Start quiz generation: choose an AI provider, put the API key in `.env.local` without
the `NEXT_PUBLIC_` prefix, and write a server action that generates questions from one
note.

## Decisions

- documents table: bigint identity id, subject_id referencing subjects (on delete
  cascade), user_id not null with default auth.uid(), title not null with a non-blank
  check, content, drive_file_id, drive_modified_at, created_at.
- unique (subject_id, drive_file_id) stops importing the same Drive file twice into
  a subject.
- documents policies: each limited to the owner. Insert and update also check that
  the subject belongs to the user.
- Grants: only `authenticated`, nothing for `anon`.
- Each subject has its own page at /subjects/[id] for its notes.
- Edit is a `<details>` form under each note, not a separate page.

## Things to remember

- Deleting a subject also deletes its documents.
- With Cache Components, the subject page needed `await io()` (from next/cache)
  before creating the Supabase client, to fix the "current time" prerender error.
- After adding a new route, run `npx next typegen` (or `npm run dev`) so PageProps
  knows about it.
- A query error means the query failed; null data means nothing was found.
- Each form sends only the inputs inside its own `<form>` tags.
- Input names must match `formData.get(...)` exactly (`id`, `subject_id`).

Update 4: 12/30/2026

## Status

- Quiz generation works: the "Generate quiz" button saves 1 quiz and 5 questions.
- Added lib/parseQuiz.ts (validation) and lib/generateQuiz.ts (AI call and shuffle).
- Created quizzes and questions tables with grants and RLS.
- createQuiz is in app/subjects/[id]/action.ts.

## Next step

- Confirm the test route is deleted and the commit is pushed.
- Test "Generate quiz" on the Vercel deployment.
- Show saved quizzes under each note.

## Decisions

- AI provider: OpenRouter (couldn't create a Groq account).
- Model: nvidia/nemotron-3.5-super-vl:free, with openrouter/free as backup.
- Notes under 200 characters can't generate a quiz.

## Things to remember

- Never log a full error object from an AI SDK: it can include the API key.
- Free models are rate limited (429 errors).
- Keys stay in .env.local and Vercel, without NEXT*PUBLIC*.

- Was the exposed OpenRouter key deleted? If unsure, check today.
- How does the free model provider use submitted notes?
- How should the page show loading and errors during generation?

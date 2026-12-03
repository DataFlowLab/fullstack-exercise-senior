# Workspace Notes

A small multi-tenant app: **workspaces** contain **projects**, and projects contain **notes**. Members of a workspace are `owner`, `editor` or `viewer`. A project can be summarised by an LLM through a provider interface (a mock provider is included, so no API key is needed).

Stack: Next.js (App Router) + TypeScript, Supabase running locally in Docker (Postgres, Auth, RLS), Zod, Vitest.

## How to run

Requirements: Node.js 20.9+ (22 or 24 recommended), npm, and Docker running.

```bash
npm install
npm run db:up      # starts local Supabase in Docker (first run pulls images: a few minutes)
npm run db:reset   # applies migrations and loads the seed data
npm run build
npm start          # http://localhost:3000  (set PORT to change it)
```

For development, `npm run dev` instead of `build` + `start`.

`.env` already holds the local Supabase URL and the public **demo** keys that every local Supabase stack uses. If your stack prints different values (`npm run db:status`), put them in `.env.local`. Never commit real keys.

Local services (ports are set in `supabase/config.toml`):

| Service | URL |
|---|---|
| API (PostgREST, Auth) | http://127.0.0.1:55341 |
| Postgres | postgresql://postgres:postgres@127.0.0.1:55342/postgres |
| Studio | http://127.0.0.1:55343 |
| Mail (Mailpit) | http://127.0.0.1:55344 |

`npm run db:down` stops the stack.

## Seed data

Every account uses the password `Password123!`.

| Email | Acme (workspace A) | Globex (workspace B) |
|---|---|---|
| `owner_a@test.local` | owner | |
| `editor_a@test.local` | editor | |
| `viewer_a@test.local` | viewer | |
| `owner_b@test.local` | | owner |
| `multi@test.local` | editor | viewer |

Each workspace has two projects with two or three notes each.

## How to run the tests

```bash
npm test
```

## Command contract

These commands must keep working: `npm run db:up`, `npm run db:reset`, `npm test`, `npm run build`, `npm start`.

## API

All routes return JSON. Sign in first; the session is kept in a cookie.

| Method | Path | Body | Success |
|---|---|---|---|
| POST | `/api/auth/sign-in` | `{email, password}` | `200 {user}` and session cookie |
| POST | `/api/auth/sign-out` | | `200` |
| GET | `/api/w/:ws/projects` | | `200 {projects}` |
| POST | `/api/w/:ws/projects` | `{name, description?}` | `201 {project}` |
| PATCH | `/api/w/:ws/projects/:id` | `{name?, description?}` | `200 {project}` |
| GET | `/api/w/:ws/projects/:id/notes` | | `200 {notes}` |
| POST | `/api/w/:ws/projects/:id/notes` | `{body}` | `201 {note}` |
| PATCH | `/api/w/:ws/notes/:id` | `{body}` | `200 {note}` |
| POST | `/api/w/:ws/invite` | `{email, role}` | `200 {member}` |
| POST | `/api/w/:ws/projects/:id/summarize` | | `200 {summary}` |
| DELETE | `/api/w/:ws/members/:userId` | | `204` |
| PATCH | `/api/w/:ws/members/:userId` | `{role}` | not implemented yet |

Errors are JSON: `{"error": "<code>"}`. A missing resource is `404 {"error":"not_found"}`.

Pages: `/` (your workspaces), `/w/[ws]` (projects, members, activity), `/w/[ws]/p/[id]` (notes and summary), `/sign-in`.

## Summaries

`lib/summary/` holds the `SummaryProvider` interface (`summarize(prompt) → unknown`) and `MockSummaryProvider`, a deterministic stand-in for a model so that no API key is needed. The provider is chosen with `SUMMARY_PROVIDER` (only `mock` ships with the starter). The mock can simulate different model behaviours, selected globally with `MOCK_SUMMARY_SCENARIO` or per request with the `x-mock-scenario` header; the options are listed in `lib/summary/mock.ts`.

## Project layout

```
app/                 pages and API route handlers
components/          client components
lib/                 auth, workspace access, queries, validation, summaries
supabase/migrations  schema, RLS policies and RPCs
supabase/seed.sql    local seed data
tests/               Vitest tests
```

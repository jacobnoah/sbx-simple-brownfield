# Taskboard web

A Next.js (App Router, TypeScript) UI for the Taskboard API. It lists tasks grouped by list, filters by list, and creates tasks from a form.

## Run

1. Start the API from the repo root: `dotnet run --project src/Taskboard.Api`.
2. Copy `.env.example` to `.env.local` and set `API_URL` to the API address (the API's launch setting uses `http://localhost:5090`).
3. In `web/`: `npm install`, then `npm run dev`. Next reads the port from the `PORT` environment variable, or pass `-- -p <port>`.

`API_URL` is the only setting. The browser calls `/api/*` on the Next server, and `next.config.ts` rewrites those calls to `API_URL`. The API needs no CORS setup. Restart `npm run dev` after changing `API_URL`.

## Check

`npm run typecheck` and `npm run build`.

## Layout

- `app/` page, layout, styles
- `components/` `Board` (loading, empty, error states and list filter), `TaskList`, `TaskForm`
- `lib/api.ts` typed client with problem+json parsing; `lib/format.ts` labels and due dates

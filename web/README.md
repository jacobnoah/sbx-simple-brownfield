# Taskboard web

A Next.js board for the Taskboard API. It shows every task in one column per
status and has a form that creates tasks through `POST /api/tasks`.

All API calls run on the Next.js server, in server components and one server
action, so the browser never calls the API directly. The API address comes only
from the `API_URL` environment variable.

```sh
npm install
API_URL=http://localhost:5090 npm run dev -- --port 3000
```

| Script          | What it does                                  |
| --------------- | --------------------------------------------- |
| `npm run dev`   | Development server. Pass `-- --port <port>`.  |
| `npm run build` | Production build.                             |
| `npm run lint`  | ESLint with the Next.js rules.                |
| `npm test`      | Unit tests for `lib/`, on the Node test runner. |

See the repository README for running the API and the web app together.

# Testing and Verification Record

**Date:** 2026-12-20  
**Environment:** Windows, Node.js `v24.22.3`, npm `11.19.1`

Run the following from the project root:

```bash
npm test
npm run build
```

## Executed Automated Tests

### Backend (`npm test`) — PASSED (15/15)
Command: `npm test` (runs `node --test` inside `server/`)  
Result: **15 passed, 0 failed, 0 skipped** (duration: `3064.78ms` on the final run after `npm audit fix --prefix server`).

Tests executed:
- `GET /api/health` returns a healthy response (`health.test.js`)
- Unknown routes return JSON 404 (`health.test.js`)
- `GET /api/health` returns valid ISO timestamp and healthy status (`taskApi.test.js`)
- Malformed JSON body returns `400` instead of `500` (`taskApi.test.js`)
- Invalid task ObjectId returns `400` for `GET`, `PUT`, `PATCH /status`, and `DELETE` (`taskApi.test.js`)
- `PATCH /api/tasks/:id/status` rejects missing or invalid status with `400` (`taskApi.test.js`)
- `GET /api/tasks` rejects invalid filters and operator injection (`?status[$ne]=Completed`) with `400` (`taskApi.test.js`)
- `escapeRegex` escapes special regular expression characters (`taskApi.test.js`)
- `getUtcStartOfToday` returns midnight UTC for the given date (`taskApi.test.js`)
- `normalizeTags` trims, splits strings, removes empties, and deduplicates case-insensitively (`taskApi.test.js`)
- `pickTaskFields` strips disallowed fields and normalizes values (`taskApi.test.js`)
- `buildTaskFilter` builds safe case-insensitive regex filter for search (`taskApi.test.js`)
- `POST /api/tasks` rejects non-object JSON payload with `400` (`taskApi.test.js`)
- `PUT /api/tasks/:id` rejects empty or disallowed-only payload with `400` (`taskApi.test.js`)
- `errorHandler` formats `ValidationError`, `CastError`, duplicate key (`11000`), and payload too large (`413`) (`taskApi.test.js`)

### Server Startup Guard — VERIFIED
- `node server/server.js` (without `server/.env`) exited with code `1` and printed: `Startup failed: MONGODB_URI is missing. Add it to server/.env.`
- `connectDB()` with placeholder URI (`<username>/<password>/<cluster>`) threw a descriptive error refusing placeholder credentials.

### Frontend Build (`npm run build`) — BLOCKED BY HOST POLICY
Command: `npm run build` (runs `vite build` inside `client/`)  
Result: **FAILED with `ERR_DLOPEN_FAILED`** — not a code error.

Error observed:
```text
Error: An Application Control policy has blocked this file.
\\?\C:\Users\LENOVO\Downloads\TaskFlow\client\node_modules\@rollup\rollup-win32-x64-msvc\rollup.win32-x64-msvc.node
```

Additional frontend verification performed:
- Bundled `client/src/main.jsx` (including all React components, CSS, and dependencies) using the installed `esbuild` binary (`0.25.12`) into a scratch directory outside the repo: **succeeded with 0 errors** (`client-check.js` 2.3mb, `client-check.css` 20.1kb, 2693ms).
- Re-run `npm run build` on a machine or CI environment where Windows Application Control allows Rollup's native `.node` binary before final submission.

### Dependency Audit Summary
- Root (`npm install`): 25 packages installed, **0 vulnerabilities**.
- Client (`npm install --prefix client`): 131 packages installed, **0 vulnerabilities**.
  - Note: `npm` emitted a deprecation warning for `recharts@2.15.4` (v3 available) and an `allowScripts` notice for `esbuild@0.25.12`.
- Server (`npm install --prefix server` + `npm audit fix --prefix server`): 144 packages audited after non-breaking fix.
  - Resolved the 2 moderate `minimatch` advisories (via `nodemon`).
  - **2 critical advisories remain** on `mongodb` transitive dependency inside `mongoose@8.x` (`GHSA-qmhq-mh7j-xr7c`, `GHSA-77w5-j825-v4qm`, `GHSA-c5cf-gf4q-92vj`). Fixing them requires `npm audit fix --force` (upgrading to `mongoose@9.13.6`, a breaking major change), which was intentionally **not** forced without a live MongoDB database to verify compatibility.

## Not Tested (No Live MongoDB Connection Available)
No `server/.env` or MongoDB credentials were provided, and no local `mongod` binary was found on `PATH`. Therefore, the following **were NOT tested** and must be verified manually once MongoDB is configured:
- Backend startup connecting to a real MongoDB instance.
- Create, read, update, status-update, and delete operations persisted in MongoDB.
- Live search, filters, priority sorting aggregation, dueDate sorting aggregation, pagination, and dashboard statistics against MongoDB.
- End-to-end frontend-to-backend flows in a browser.
- Responsive layout screenshots at desktop and mobile widths.

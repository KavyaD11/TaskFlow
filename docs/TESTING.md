# Testing and Verification Record

**Date:** 2026-12-20  
**Environment:** Windows, Node.js `v24.22.3`, npm `11.19.1`

Run the following from the project root:

```bash
npm test
npm run build
```

## Executed Automated Tests

### Automated tests (`npm test`)
The latest run passed **25 server tests and 3 client tests**. The root command runs both Node.js test suites. Database integration tests start a disposable `mongodb-memory-server` instance and never use `MONGODB_URI`; they stop the instance and disconnect Mongoose after the suite. The first run may download a MongoDB binary.

Server tests cover database-disconnected and connected health readiness, create/read/update/status-update/delete persistence, combined filters and search, priority and due-date sorting, pagination metadata, dashboard statistics, JSON errors, input validation, CORS allowlisting, Helmet response headers, and safe production origin configuration. Client tests cover UTC due-date boundaries and invalid or missing values. If the memory server cannot obtain a binary due to network restrictions, configure its documented binary cache in the test environment rather than pointing tests at a developer or production database.

Tests executed:
- `GET /api/health` returns `503` while MongoDB is disconnected and `200` when the test database responds (`health.test.js`, `taskApi.test.js`, `taskIntegration.test.js`)
- Task CRUD persists through the API and MongoDB (`taskIntegration.test.js`)
- Combined status, priority, category, and escaped search filters return matching records (`taskIntegration.test.js`)
- Priority and due-date sort order, pagination, and dashboard stats are verified against MongoDB (`taskIntegration.test.js`)
- Unknown routes return JSON 404 (`health.test.js`)
- Malformed JSON body returns `400` instead of `500` (`taskApi.test.js`)
- Invalid task ObjectId returns `400` for `GET`, `PUT`, `PATCH /status`, and `DELETE` (`taskApi.test.js`)
- `PATCH /api/tasks/:id/status` rejects missing or invalid status with `400` (`taskApi.test.js`)
- `GET /api/tasks` rejects invalid filters and operator injection (`?status[$ne]=Completed`) with `400` (`taskApi.test.js`)
- `GET /api/tasks` rejects invalid sort, page, and limit values (`taskApi.test.js`)
- Allowed/disallowed origins and Helmet headers are checked (`taskApi.test.js`)
- Production `CLIENT_URL` requirement and origin-only format are checked (`taskApi.test.js`)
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

### Frontend Build (`npm run build`) — PASSED
The latest production build completed with Vite `6.4.6` and transformed 2,361 modules. The generated JavaScript bundle is **650.32 kB minified**, above Vite's 500 kB advisory threshold; this is a non-fatal chunk-size warning, not a build failure. `client/dist/` is ignored by Git.

### Dependency Audit Summary
- Root (`npm install`): 25 packages installed, **0 vulnerabilities**.
- Client (`npm install --prefix client`): 131 packages installed, **0 vulnerabilities**.
  - Note: `npm` emitted a deprecation warning for `recharts@2.15.4` (v3 available) and an `allowScripts` notice for `esbuild@0.25.12`.
- Server (`npm install --prefix server` + `npm audit fix --prefix server` + `mongodb-memory-server` dev dependency): 193 packages audited after the test dependency was added.
  - Resolved the 2 moderate `minimatch` advisories (via `nodemon`).
  - The latest `npm audit --prefix server` reported **2 critical package-level vulnerability entries** involving the transitive `mongodb@6.20.0` dependency used by `mongoose@8.24.15`. The report lists three driver advisories: `GHSA-qmhq-mh7j-xr7c` (critical), `GHSA-77w5-j825-v4qm` (high), and `GHSA-c5cf-gf4q-92vj` (moderate). These are not three critical advisories.
  - npm suggested upgrading to `mongoose@9.13.6`, a breaking major-version change. No forced upgrade or override was applied. Review the Mongoose 9 migration notes and run the database integration suite plus deployment-specific MongoDB checks before upgrading. The `timeoutMS` and OIDC-specific advisories are conditional on those options being used; review runtime configuration before assessing applicability.

## Not Tested
- Backend startup against a real MongoDB instance and deployment-specific credentials/network settings.
- End-to-end frontend-to-backend flows in a browser.
- Responsive layout screenshots at desktop and mobile widths.
- Keyboard interaction in a real browser; automated tests do not currently exercise dialog focus trapping.

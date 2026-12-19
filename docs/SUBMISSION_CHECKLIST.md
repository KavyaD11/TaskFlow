# Frigga Cloud Labs Submission Checklist

- [ ] MongoDB configured with a private connection string in `server/.env`.
- [ ] Frontend starts and works in a browser against the live backend.
- [ ] Backend starts and connects to MongoDB.
- [ ] CRUD operations verified against MongoDB.
- [ ] Search, filters, sorting, pagination, and statistics verified against MongoDB.
- [x] Invalid input, malformed JSON, invalid IDs, operator injection, and error handler formatting verified via automated tests (`server/test/taskApi.test.js`).
- [x] `npm test` executed; actual result recorded in `docs/TESTING.md` (15/15 passed, no DB connection).
- [ ] `npm run build` (`vite build`) completed cleanly (currently blocked on this Windows host by Application Control on `rollup.win32-x64-msvc.node`; `esbuild` bundle sanity check passed — see `docs/TESTING.md`).
- [ ] Evaluate upgrading `mongoose` 8 → 9 once MongoDB is connected (see `npm audit` note in `docs/TESTING.md`).
- [ ] README reviewed and personalized with your name/details.
- [ ] Real application screenshots added to `docs/screenshots/`.
- [ ] 3–5 actual Code0 activities documented in `docs/CODE0_USAGE.md`.
- [x] No credentials committed (`server/.env`, `client/.env`, `.env*` ignored in `.gitignore`).
- [ ] Public GitHub repository created and checked.
- [ ] Demo link included if available.

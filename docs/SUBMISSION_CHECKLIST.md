# Frigga Cloud Labs Submission Checklist

- [ ] MongoDB configured with a private connection string in `server/.env`.
- [ ] Frontend starts and works in a browser against the live backend.
- [ ] Backend starts and connects to MongoDB.
- [ ] CRUD operations manually verified against the configured live MongoDB instance.
- [ ] Search, filters, sorting, pagination, and statistics manually verified against the configured live MongoDB instance.
- [x] Isolated database-backed API integration tests cover CRUD, filters, sorting, pagination, statistics, and database health using `mongodb-memory-server`.
- [x] Invalid input, malformed JSON, invalid IDs, operator injection, and error handler formatting verified via automated tests (`server/test/taskApi.test.js`).
- [x] `npm test` passed: 25 server tests and 3 client tests; detailed results are in `docs/TESTING.md`.
- [x] `npm run build` passed; Vite reported a non-fatal 650.32 kB JavaScript chunk-size advisory (see `docs/TESTING.md`).
- [ ] Evaluate upgrading `mongoose` 8 → 9 once MongoDB is connected (see `npm audit` note in `docs/TESTING.md`).
- [ ] README reviewed and personalized with your name/details.
- [ ] Real application screenshots added to `docs/screenshots/`.
- [x] Three actual Code0 activities documented in `docs/CODE0_USAGE.md`.
- [x] No credentials committed; environment files are ignored while `.env.example` templates remain trackable.
- [ ] Public GitHub repository created and checked.
- [ ] Demo link included if available.

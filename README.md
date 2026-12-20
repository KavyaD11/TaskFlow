# TaskFlow — Smart Task Manager

**Plan smarter. Stay organized. Get things done.**

TaskFlow is a single-user task management application built with the MERN stack. It helps students and professionals organize work, track deadlines, prioritize tasks and review their progress.

## Features

- Dashboard with task totals, completed, in-progress and overdue counts.
- Create, read, update and delete tasks (with quick complete toggle and click-to-cycle status pill).
- Task title, description, category, priority, status, due date and tags (displayed on task cards, validated up to 10 tags / 24 characters each).
- Debounced search across title, description and tags (case-insensitive partial match).
- Filter by status, priority and category, with synchronized sidebar navigation.
- Sort by creation date (newest/oldest), due date (undated tasks last) and priority (`High` → `Medium` → `Low`).
- Server-backed pagination (20 tasks per page in the dashboard UI).
- Productivity progress visualization (donut chart with empty-state handling).
- Notifications popover showing overdue/in-progress summary and a Help & Tips modal.
- Responsive desktop, tablet and mobile layout with keyboard-accessible dialogs (`Escape` to close, focus managed and restored).
- API validation, mass-assignment protection, JSON error handling and loading/empty states.

## Technology

- MongoDB and Mongoose
- Express.js and Node.js
- React.js and Vite
- Axios, Lucide React, Recharts and date-fns
- Node.js built-in test runner, Supertest and `mongodb-memory-server` for isolated API integration tests

## Architecture

```text
TaskFlow/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── components/     # Reusable UI components (TaskCard, TaskModal)
│       ├── hooks/          # Shared dialog focus management
│       ├── services/       # Axios API client
│       ├── utils/          # UTC due-date helpers
│       ├── App.jsx         # Main dashboard and workflows
│       └── styles.css
├── server/                 # Express backend
│   ├── config/             # Database connection
│   ├── controllers/        # Task and database-health handlers, validation helpers
│   ├── middleware/         # Security and error handling
│   ├── models/             # Mongoose schemas and shared constants
│   ├── routes/             # REST endpoints
│   ├── test/               # API unit and database integration tests
│   ├── testHelpers/        # Isolated in-memory database lifecycle
│   ├── utils/              # Async handler wrapper
│   └── server.js
├── docs/
└── .env.example
```

## Prerequisites

- Node.js 22.12+ or 24+
- npm
- MongoDB Atlas account or a local MongoDB server
- Git

## Installation

1. Clone or download this repository.
2. Install root tooling:

   ```bash
   npm install
   ```

3. Install application dependencies:

   ```bash
   npm run install:all
   ```

4. Create `server/.env` using `server/.env.example`:

   ```env
   MONGODB_URI=your_mongodb_connection_string
   PORT=5000
   HOST=127.0.0.1
   CLIENT_URL=http://localhost:5173
   NODE_ENV=development
   ```

   Optionally, copy `client/.env.example` to `client/.env` if your API runs at a different URL than `http://localhost:5000/api`.

5. Start the backend and frontend in separate terminals (or run `npm run dev` from the root):

   ```bash
   npm run dev --prefix server
   ```

   ```bash
   npm run dev --prefix client
   ```

6. Open http://localhost:5173.

The backend connects to MongoDB before it starts listening. If `MONGODB_URI` is missing, still contains placeholder values, or the database is unreachable, the server exits with a clear startup error.

## API

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API health check |
| GET | `/tasks` | List tasks; supports `search`, `status`, `priority`, `category`, `sort`, `page`, `limit` |
| GET | `/tasks/stats` | Dashboard statistics |
| POST | `/tasks` | Create task |
| GET | `/tasks/:id` | Get one task |
| PUT | `/tasks/:id` | Update task |
| PATCH | `/tasks/:id/status` | Update status |
| DELETE | `/tasks/:id` | Delete task |

See [`docs/API.md`](docs/API.md) for full query parameter, validation and error details.

## Testing

Run the complete test suite:

```bash
npm test
```

This runs the server and client tests. The automated tests verify API validation, database-backed CRUD/query behavior against an isolated in-memory MongoDB, security headers and CORS behavior, and UTC due-date calculations. They do not use your configured application database. See [`docs/TESTING.md`](docs/TESTING.md) for coverage and environment notes.

Build the frontend:

```bash
npm run build
```

## Environment and security

- Never commit environment files such as `server/.env`, `server/.env.production` or `client/.env`; `.gitignore` excludes these while keeping `.env.example` templates trackable.
- Use your own MongoDB credentials.
- Restrict MongoDB Atlas network access appropriately.
- The API allows only configured browser origins and applies Helmet security headers. CORS is not authentication.
- The server binds to `127.0.0.1` by default. Set `HOST=0.0.0.0` only when your container or hosting environment requires network access, and configure `CLIENT_URL` to the exact frontend origin. Production requires an explicit `CLIENT_URL`.
- This first version is a single-user task manager and does not implement authentication or multi-user access control. Do not expose private task data publicly until authentication and per-user authorization are implemented.

## Screenshots / demo

Add screenshots of your own running application to `docs/screenshots/` and embed them here before submission. Do not use mock screenshots as evidence of a running application.

## AI development experience — Code0

Frigga's assessment specifically requires Code0 usage. Record 3–5 genuine activities in [`docs/CODE0_USAGE.md`](docs/CODE0_USAGE.md). Include the actual prompt, Code0 response summary, what you independently verified and the outcome. Do not claim an activity was completed unless you performed it using Code0.

## Known limitations

- No authentication or multi-user roles.
- No recurring tasks or push notifications.
- Analytics are based on current task records.
- Integration tests use `mongodb-memory-server` and may download a MongoDB binary on the first run; they do not require your own MongoDB connection string.
- `npm audit --prefix server` reports transitive MongoDB driver advisories through `mongoose@8.x`; the currently suggested upgrade to Mongoose 9 is a breaking major change and has not been applied (see `docs/TESTING.md`).

## License

Created as a practical software development assessment project.

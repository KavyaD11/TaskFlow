# TaskFlow — Smart Task Manager

**Plan smarter. Stay organized. Get things done.**

TaskFlow is a single-user task management application built using the MERN stack. It helps students and professionals organize their work, manage priorities, track deadlines, and monitor task progress through an interactive dashboard.

## 1. Problem Statement

Managing multiple tasks, priorities, and deadlines can become difficult without a structured system. TaskFlow provides a centralized workspace where users can create, organize, update, and track tasks while monitoring their overall progress.

## 2. Features

### Task Management
- Create, view, edit, and delete tasks.
- Update task status using quick status controls.
- Add task titles, descriptions, categories, priorities, due dates, and tags.
- Validate task tags, allowing up to 10 tags per task and 24 characters per tag.

### Search, Filtering, and Sorting
- Debounced, case-insensitive search across task titles, descriptions, and tags.
- Filter tasks by status, priority, and category.
- Synchronized sidebar navigation and task filters.
- Sort tasks by creation date, due date, and priority.
- Server-backed pagination, with 20 tasks per page in the dashboard.

### Dashboard and Productivity Tracking
- View total, completed, in-progress, and overdue task counts.
- Visualize task progress using a donut chart.
- View overdue and in-progress task summaries through the notifications popover.
- Handle empty states when no tasks are available.

### User Interface
- Responsive desktop, tablet, and mobile layouts.
- Loading, error, and empty states.
- Help and Tips dialog.
- Keyboard support for dialog dismissal using Escape.

### Backend and Data Management
- RESTful API endpoints.
- MongoDB persistence using Mongoose.
- Request validation and mass-assignment protection.
- Centralized JSON error handling.
- Database-aware health reporting.
- Security headers and configurable CORS.

## 3. Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 18, Vite, JavaScript |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| API Communication | Axios, REST APIs |
| Charts | Recharts |
| Icons | Lucide React |
| Date Handling | date-fns |
| Testing | Node.js built-in test runner, Supertest, mongodb-memory-server |
| Development Tools | Visual Studio Code, Code0, Git, GitHub |

## 4. Application Architecture

TaskFlow follows a client-server architecture.

The React frontend communicates with the Express backend through REST APIs. The backend handles incoming requests, validates data, executes application logic, and interacts with MongoDB through Mongoose.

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
```text
                       TASKFLOW
                          |
              +-----------+-----------+
              |                       |
           FRONTEND                 BACKEND
              |                       |
         React + Vite              Node.js
              |                       |
            Axios                 Express.js
              |                       |
              +------ REST API -------+
                                      |
                                  Controllers
                                      |
                                   Mongoose
                                      |
                                   MongoDB
```

### Project Structure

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
│
├── docs/
│   ├── API.md
│   ├── TESTING.md
│   ├── CODE0_USAGE.md
│   └── SUBMISSION_CHECKLIST.md
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 5. Prerequisites

Install the following before running the application:

- Node.js 22.12+ or 24+
- npm
- MongoDB Atlas account or a local MongoDB server
- Git

## 6. Installation and Setup

### Step 1: Clone the repository

```bash
git clone https://github.com/KavyaD11/TaskFlow.git
cd TaskFlow
```

### Step 2: Install dependencies

Install root development dependencies:

```bash
npm install
```

   ```env
   MONGODB_URI=your_mongodb_connection_string
   PORT=5000
   HOST=127.0.0.1
   CLIENT_URL=http://localhost:5173
   NODE_ENV=development
   ```
Install frontend and backend dependencies:

```bash
npm run install:all
```

### Step 3: Configure environment variables

Create `server/.env` using `server/.env.example`.

Configure the following variables:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

The frontend uses the default backend API URL unless configured otherwise. If a different API URL is required, configure it using the variable documented in `client/.env.example`.

Never commit real database credentials or production secrets.

### Step 4: Start the backend

```bash
npm run dev --prefix server
```

### Step 5: Start the frontend

Open another terminal:

Run the complete test suite:
```bash
npm run dev --prefix client
```

Alternatively, use the root development command:

```bash
npm run dev
```

### Step 6: Open the application

Visit:

http://localhost:5173

The backend establishes its MongoDB connection before starting to listen for requests. If the database connection is missing or unavailable, startup fails with an error.

## 7. API Endpoints

Base URL:

```text
http://localhost:5000/api
```

This runs the server and client tests. The automated tests verify API validation, database-backed CRUD/query behavior against an isolated in-memory MongoDB, security headers and CORS behavior, and UTC due-date calculations. They do not use your configured application database. See [`docs/TESTING.md`](docs/TESTING.md) for coverage and environment notes.

Run the complete automated test suite from the project root:

```bash
npm test
```

Build the frontend for production:

```bash
npm run build
```

### Latest Recorded Verification

| Test Suite | Passed |
|---|---:|
| Backend tests | 25 |
| Frontend tests | 3 |
| **Total** | **28** |

The latest recorded verification completed with 28 passing tests and no test failures. The frontend production build also completed successfully.

### Testing Coverage

The automated tests cover:

- API health reporting.
- Task creation, retrieval, updating, and deletion.
- Input validation and error handling.
- Search and combined filters.
- Sorting and pagination.
- Dashboard statistics.
- Database health reporting.
- MongoDB persistence using a disposable in-memory database.
- Frontend utility behaviour.

The database integration tests use `mongodb-memory-server` and do not require access to the application's configured production database.

See [`docs/TESTING.md`](docs/TESTING.md) for detailed test instructions and results.

## 9. Screenshots and Demo

Screenshots should be captured from the actual running application and stored in `docs/screenshots/`.

Suggested screenshots:

- Main dashboard.
- Task creation and editing.
- Task cards and status management.
- Search and filtering.
- Productivity chart and task statistics.

**Live Demo:** Not yet published.

**GitHub Repository:** https://github.com/KavyaD11/TaskFlow

## 10. AI-Assisted Development Experience — Code0

Code0, used through Visual Studio Code, assisted with codebase analysis, implementation improvements, debugging, testing, and release verification.

The following activities describe the areas in which Code0 contributed to TaskFlow development. The detailed activity record is maintained in [`docs/CODE0_USAGE.md`](docs/CODE0_USAGE.md).

### Activity 1: Codebase Analysis and Architecture Review

- **Task:** Understand the existing application structure and identify areas for improvement.
- **Code0 Assistance:** Analysed frontend components, backend routes, database models, and existing workflows.
- **Independent Verification:** Reviewed the relevant source files and checked the identified API routes and components.
- **Outcome:** Established a clearer understanding of the existing architecture and identified improvement areas.

### Activity 2: Frontend Usability and Correctness

- **Task:** Improve category filtering, due-date handling, and dialog behaviour.
- **Code0 Assistance:** Assisted with responsive category filtering, consistent UTC date handling, and dialog focus management.
- **Independent Verification:** Inspected the affected frontend code and ran the available client tests.
- **Outcome:** Improved frontend correctness and usability.

### Activity 3: Database Health and Integration Testing

- **Task:** Improve database health reporting and verify backend persistence.
- **Code0 Assistance:** Assisted with database-aware health reporting and integration tests using a disposable MongoDB instance.
- **Independent Verification:** Reviewed the test setup and executed the test suite covering CRUD operations, filters, sorting, pagination, and statistics.
- **Outcome:** Added automated database-backed integration coverage.

### Activity 4: Backend Security and Configuration

- **Task:** Improve backend security configuration and request validation.
- **Code0 Assistance:** Assisted with security headers, explicit-origin CORS configuration, production environment requirements, and query parameter validation.
- **Independent Verification:** Reviewed the middleware and configuration changes and ran the backend tests.
- **Outcome:** Improved backend configuration and request handling.

### Activity 5: Release Verification

- **Task:** Verify the application before submission.
- **Code0 Assistance:** Assisted with production build verification, automated testing, and frontend/backend integration review.
- **Independent Verification:** Examined build output, test results, Git changes, and outstanding dependency advisories.
- **Outcome:** Verified a successful production build and 28 passing automated tests in the latest recorded run.

## 11. Security and Known Limitations

- TaskFlow is currently a single-user application.
- Authentication and multi-user access control are not implemented.
- Tasks do not have individual user ownership.
- Recurring tasks and push notifications are not supported.
- Analytics are based on the current task records.
- Browser-level end-to-end and accessibility testing can be expanded.
- The frontend production build reports a large JavaScript chunk warning.
- The dependency audit identified MongoDB driver advisories in the current Mongoose 8 dependency tree. These remain subject to a separately tested dependency migration.

Security configuration includes HTTP security headers, explicit-origin CORS configuration, request validation, and environment-based production settings.

- Never commit environment files such as `server/.env`, `server/.env.production` or `client/.env`; `.gitignore` excludes these while keeping `.env.example` templates trackable.
- Use your own MongoDB credentials.
- Restrict MongoDB Atlas network access appropriately.
- The API allows only configured browser origins and applies Helmet security headers. CORS is not authentication.
- The server binds to `127.0.0.1` by default. Set `HOST=0.0.0.0` only when your container or hosting environment requires network access, and configure `CLIENT_URL` to the exact frontend origin. Production requires an explicit `CLIENT_URL`.
- This first version is a single-user task manager and does not implement authentication or multi-user access control. Do not expose private task data publicly until authentication and per-user authorization are implemented.
## 12. Future Improvements

Potential enhancements include:

- User authentication and individual task ownership.
- Recurring tasks and reminders.
- More detailed productivity analytics.
- Expanded browser-level and accessibility testing.
- Frontend bundle optimization.

## 13. Author

**Kavya Dhawale**

GitHub: [KavyaD11](https://github.com/KavyaD11)

- No authentication or multi-user roles.
- No recurring tasks or push notifications.
- Analytics are based on current task records.
- Integration tests use `mongodb-memory-server` and may download a MongoDB binary on the first run; they do not require your own MongoDB connection string.
- `npm audit --prefix server` reports transitive MongoDB driver advisories through `mongoose@8.x`; the currently suggested upgrade to Mongoose 9 is a breaking major change and has not been applied (see `docs/TESTING.md`).
Project: **TaskFlow — Smart Task Manager**

---

*Developed as part of the Software Developer Intern (MERN Stack) practical assignment for Frigga Cloud Labs.*

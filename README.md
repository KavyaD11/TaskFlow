# TaskFlow — Smart Task Manager

**Plan smarter. Stay organized. Get things done.**

TaskFlow is a single-user task management application built with the MERN stack. It helps students and professionals organize work, track deadlines, prioritize tasks, and review their progress through an interactive dashboard.

## Features

- Dashboard with task totals, completed, in-progress, and overdue counts.
- Create, read, update, and delete tasks, with quick status updates.
- Task title, description, category, priority, status, due date, and tags.
- Tag validation with up to 10 tags per task and 24 characters per tag.
- Debounced search across title, description, and tags.
- Filter by status, priority, and category, with synchronized sidebar navigation.
- Sort by creation date, due date, and priority.
- Server-backed pagination (20 tasks per page in the dashboard UI).
- Productivity progress visualization using a donut chart.
- Notifications popover showing overdue and in-progress summaries.
- Help and Tips dialog.
- Responsive desktop, tablet, and mobile layouts.
- API validation, mass-assignment protection, JSON error handling, and loading and empty states.
- Database-aware health reporting.
- Keyboard support for dialogs, including Escape to close.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 18, Vite, JavaScript |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| API Communication | Axios, REST APIs |
| Visualization | Recharts |
| Icons | Lucide React |
| Date Handling | date-fns |
| Testing | Node.js built-in test runner, Supertest, mongodb-memory-server |
| Development Tools | Visual Studio Code, Code0, Git, GitHub |

## Architecture

TaskFlow follows a client-server architecture. The React frontend communicates with the Express backend through REST APIs. The backend handles request validation, business logic, and database operations using Mongoose.

```text
                    TASKFLOW
                       |
             +---------+---------+
             |                   |
          FRONTEND             BACKEND
             |                   |
       React + Vite           Node.js
             |                   |
           Axios             Express.js
             |                   |
             +---- REST API -----+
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
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── TaskCard.jsx
│   │   │   └── TaskModal.jsx
│   │   ├── hooks/
│   │   │   └── useDialogFocus.js
│   │   ├── services/
│   │   ├── utils/
│   │   │   └── dueDate.js
│   │   ├── App.jsx
│   │   └── styles.css
│   └── test/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── test/
│   ├── testHelpers/
│   ├── app.js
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

## Prerequisites

- Node.js 20.19+ or 22.12+
- npm
- MongoDB Atlas account or a local MongoDB server
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/KavyaD11/TaskFlow.git
cd TaskFlow
```

### 2. Install dependencies

Install root tooling:

```bash
npm install
```

Install frontend and backend dependencies:

```bash
npm run install:all
```

### 3. Configure environment variables

Create `server/.env` using `server/.env.example`.

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Optionally, copy `client/.env.example` to `client/.env` if your API runs at a different URL from the default.

Never commit real database credentials or production secrets.

### 4. Start the backend

```bash
npm run dev --prefix server
```

### 5. Start the frontend

Open another terminal:

```bash
npm run dev --prefix client
```

Alternatively, use the root development script if configured:

```bash
npm run dev
```

### 6. Open the application

Visit:

http://localhost:5173

The backend connects to MongoDB before it starts listening. If the database connection is missing, invalid, or unavailable, the server exits with a startup error.

## API Endpoints

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Server and database health |
| GET | `/tasks` | List tasks with filtering, search, sorting, and pagination |
| GET | `/tasks/stats` | Dashboard statistics |
| POST | `/tasks` | Create a task |
| GET | `/tasks/:id` | Retrieve a specific task |
| PUT | `/tasks/:id` | Update a task |
| PATCH | `/tasks/:id/status` | Update task status |
| DELETE | `/tasks/:id` | Delete a task |

See [`docs/API.md`](docs/API.md) for query parameters, validation rules, and error responses.

## Testing and Verification

Run the complete automated test suite from the project root:

```bash
npm test
```

The test suite includes frontend and backend tests.

### Automated Test Results

Latest recorded verification:

| Test Suite | Passed |
|---|---:|
| Server tests | 25 |
| Client tests | 3 |
| **Total** | **28** |

All 28 tests passed in the recorded verification run.

### Backend Integration Testing

The backend integration tests use `mongodb-memory-server` to create a disposable MongoDB instance.

Coverage includes:

- Task creation and persistence.
- Task retrieval, updating, and deletion.
- Search and combined filters.
- Priority and due-date sorting.
- Pagination.
- Dashboard statistics.
- Database health reporting.

The integration test database is separate from the configured production or development MongoDB database.

### Production Build

Build the frontend:

```bash
npm run build
```

The latest recorded frontend production build completed successfully.

For detailed results and testing instructions, see [`docs/TESTING.md`](docs/TESTING.md).

## Environment and Security

- Real environment files and database credentials must not be committed.
- MongoDB Atlas network access should be configured appropriately.
- Security headers are configured through Helmet.
- CORS uses explicit origin configuration.
- API request validation helps prevent invalid input and mass assignment.
- Production configuration requires an explicitly configured client origin.
- TaskFlow is currently a single-user application and does not implement authentication or individual user ownership.

## Screenshots and Demo

Add screenshots captured from the actual running application in `docs/screenshots/`.

Suggested screenshots:

1. Main dashboard.
2. Task creation and editing modal.
3. Task cards and status management.
4. Search, filters, and sorting.
5. Productivity chart and task statistics.

**Live Demo:** Add deployed application URL here.

**GitHub Repository:** [KavyaD11/TaskFlow](https://github.com/KavyaD11/TaskFlow)

## AI-Assisted Development Experience — Code0

Code0 was used as an AI development assistant during the development and improvement of TaskFlow.

It supported codebase analysis, implementation improvements, debugging, testing, and release verification.

The following activities document the main areas of assistance:

### Activity 1: Codebase Analysis and Architecture Review

- **Task:** Understand the existing application structure and identify improvement opportunities.
- **Code0 Assistance:** Analysed frontend components, backend routes, database models, and existing workflows.
- **Independent Verification:** Reviewed the actual project structure and checked the identified API routes and components.
- **Outcome:** Established an understanding of the application architecture and identified areas for improvement.

### Activity 2: Frontend Usability and Correctness

- **Task:** Improve category filtering, due-date consistency, and dialog accessibility.
- **Code0 Assistance:** Helped implement responsive category filtering, UTC date handling, and dialog focus management.
- **Independent Verification:** Reviewed the modified components and ran the available frontend tests.
- **Outcome:** Improved frontend correctness and accessibility behaviour.

### Activity 3: Database Health and Integration Testing

- **Task:** Improve database health reporting and verify persistence.
- **Code0 Assistance:** Helped implement database-aware health reporting and MongoDB integration tests using a disposable in-memory database.
- **Independent Verification:** Ran the test suite and reviewed CRUD, filtering, sorting, pagination, and statistics test cases.
- **Outcome:** Added automated database-backed integration coverage.

### Activity 4: Backend Security and Configuration

- **Task:** Improve backend security configuration and request validation.
- **Code0 Assistance:** Helped configure security headers, CORS validation, production environment requirements, and stricter query parameter validation.
- **Independent Verification:** Inspected the configuration and middleware and executed the server tests.
- **Outcome:** Improved backend request handling and security configuration.

### Activity 5: Release Verification

- **Task:** Verify the application before submission.
- **Code0 Assistance:** Ran the frontend production build, complete automated test suite, and source-level frontend/backend integration checks.
- **Independent Verification:** Reviewed build output, test results, Git changes, and remaining dependency advisories.
- **Outcome:** Verified a successful production build and 28 passing automated tests, while identifying outstanding manual testing and security-review items.

See [`docs/CODE0_USAGE.md`](docs/CODE0_USAGE.md) for the detailed activity record.

## Known Limitations and Future Improvements

- Authentication and multi-user roles are not implemented.
- Tasks are not separated by user ownership.
- Recurring tasks and push notifications are not supported.
- Analytics are based on current task records.
- Browser-level end-to-end and accessibility testing can be expanded.
- Frontend bundle code-splitting can be explored to reduce the production JavaScript chunk size.
- The dependency audit identified MongoDB driver advisories in the current Mongoose dependency tree. A compatible remediation requires separate dependency migration and testing.

## License

Created as a practical software development assessment project for Frigga Cloud Labs.

**Developed by Kavya Dhawale**

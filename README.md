# TaskFlow — Smart Task Manager

**Plan smarter. Stay organized. Get things done.**

TaskFlow is a MERN-stack task management application that helps students and professionals organize tasks, manage priorities, track deadlines, and monitor productivity through an interactive dashboard.

## Live Application

- **Frontend:** https://taskflow-1-p9ia.onrender.com
- **Backend API:** https://taskflow-rf6k.onrender.com
- **API Health Check:** https://taskflow-rf6k.onrender.com/api/health
- **GitHub Repository:** https://github.com/KavyaD11/TaskFlow

## 1. Problem Statement

Managing multiple tasks, priorities, and deadlines can become difficult without a structured system. TaskFlow provides a centralized workspace to create, organize, update, and track tasks while monitoring overall progress.

## 2. Features

### Task Management
- Create, view, edit, and delete tasks.
- Update task status using quick status controls.
- Add titles, descriptions, categories, priorities, due dates, and tags.
- Validate task tags, allowing up to 10 tags per task and 24 characters per tag.

### Search, Filtering, and Sorting
- Debounced, case-insensitive search across titles, descriptions, and tags.
- Filter tasks by status, priority, and category.
- Sort by creation date, due date, and priority.
- Server-backed pagination with 20 tasks per page.

### Dashboard and Productivity Tracking
- View total, completed, in-progress, and overdue task counts.
- Visualize task progress using a donut chart.
- View overdue and in-progress summaries through notifications.
- Handle empty states when no tasks are available.

### User Interface
- Responsive desktop, tablet, and mobile layouts.
- Loading, error, and empty states.
- Help and Tips dialog.
- Keyboard-accessible dialogs with Escape dismissal and focus management.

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
| Testing | Node.js Test Runner, Supertest, mongodb-memory-server |
| Development Tools | VS Code, Code0, Git, GitHub |
| Deployment | Render |

## 4. Application Architecture

TaskFlow follows a client-server architecture.

The React frontend communicates with the Express backend through REST APIs. The backend validates incoming requests, executes application logic, and interacts with MongoDB through Mongoose.

```text
                    TASKFLOW
                       |
           +-----------+-----------+
           |                       |
        FRONTEND                 BACKEND
           |                       |
       React + Vite             Node.js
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

## 5. Project Structure

```text
TaskFlow/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── hooks/          # Shared dialog focus management
│       ├── services/       # Axios API client
│       ├── utils/          # Date utilities
│       ├── App.jsx
│       └── styles.css
│
├── server/                 # Express backend
│   ├── config/             # Database configuration
│   ├── controllers/        # Request handlers
│   ├── middleware/         # Security and error handling
│   ├── models/             # Mongoose schemas
│   ├── routes/              # API routes
│   ├── test/               # Backend tests
│   ├── testHelpers/        # Test database helpers
│   └── server.js
│
├── docs/
│   ├── API.md
│   ├── ARCHITECTURE.md
│   ├── TESTING.md
│   ├── CODE0_USAGE.md
│   └── SUBMISSION_CHECKLIST.md
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## 6. Installation and Local Setup

### Prerequisites

- Node.js 22.12+ or 24+
- npm
- MongoDB Atlas account or local MongoDB installation
- Git

### Step 1: Clone the repository

```bash
git clone https://github.com/KavyaD11/TaskFlow.git
cd TaskFlow
```

### Step 2: Install dependencies

```bash
npm install
npm run install:all
```

### Step 3: Configure environment variables

Create `server/.env` using `server/.env.example`.

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
HOST=127.0.0.1
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

For the frontend, create `client/.env` if you need to configure a custom API URL:

```env
VITE_API_URL=http://localhost:5000/api
```

Never commit real database credentials or production secrets.

### Step 4: Run the application

From the project root:

```bash
npm run dev
```

Alternatively, start the backend and frontend in separate terminals:

```bash
npm run dev --prefix server
```

```bash
npm run dev --prefix client
```

### Step 5: Open the application

Visit:

http://localhost:5173

## 7. API Overview

**Production API Base URL:**

```text
https://taskflow-rf6k.onrender.com/api
```

**Health Check:**

```text
GET /api/health
```

The API supports task creation, retrieval, updating, deletion, status updates, filtering, searching, sorting, and dashboard statistics.

See [`docs/API.md`](docs/API.md) for API documentation.

## 8. Testing and Verification

Run the complete automated test suite:

```bash
npm test
```

Build the frontend for production:

```bash
npm run build
```

### Latest Recorded Test Results

| Test Suite | Passed |
|---|---:|
| Backend tests | 25 |
| Frontend tests | 3 |
| **Total** | **28** |

The automated tests cover:

- API health reporting.
- Task creation, retrieval, updating, and deletion.
- Input validation and error handling.
- Search and combined filters.
- Sorting and pagination.
- Dashboard statistics.
- Database health reporting.
- MongoDB persistence using an isolated in-memory database.
- Frontend utility behaviour.

The frontend production build completed successfully.

See [`docs/TESTING.md`](docs/TESTING.md) for detailed testing instructions.

## 9. Deployment

TaskFlow is deployed using Render.

| Component | Deployment |
|---|---|
| Frontend | Render Static Site |
| Backend | Render Web Service |
| Database | MongoDB Atlas |

**Live Frontend:** https://taskflow-1-p9ia.onrender.com

**Backend API:** https://taskflow-rf6k.onrender.com

The frontend uses the `VITE_API_URL` environment variable to communicate with the deployed backend. The backend uses `CLIENT_URL` to configure the allowed frontend origin.

## 10. AI-Assisted Development Experience — Code0

Code0, used through Visual Studio Code, assisted with codebase analysis, implementation improvements, debugging, testing, and release verification.

The following activities document the use of Code0 during development:

### Activity 1: Codebase Analysis and Architecture Review
- **Task:** Understand the existing application structure and identify improvement areas.
- **Code0 Assistance:** Analysed frontend components, backend routes, database models, and workflows.
- **Independent Verification:** Reviewed the relevant source files and checked the identified API routes and components.
- **Outcome:** Established a clearer understanding of the application architecture.

### Activity 2: Frontend Usability and Correctness
- **Task:** Improve category filtering, due-date handling, and dialog behaviour.
- **Code0 Assistance:** Assisted with responsive category filtering, consistent UTC date handling, and dialog focus management.
- **Independent Verification:** Inspected the affected frontend code and ran client tests.
- **Outcome:** Improved frontend correctness and usability.

### Activity 3: Database Health and Integration Testing
- **Task:** Improve database health reporting and verify backend persistence.
- **Code0 Assistance:** Assisted with database-aware health reporting and integration tests using an isolated MongoDB instance.
- **Independent Verification:** Reviewed the test setup and executed tests covering CRUD operations, filters, sorting, pagination, and statistics.
- **Outcome:** Added automated database-backed integration coverage.

### Activity 4: Backend Security and Configuration
- **Task:** Improve backend security configuration and request validation.
- **Code0 Assistance:** Assisted with security headers, explicit-origin CORS configuration, production environment requirements, and query parameter validation.
- **Independent Verification:** Reviewed middleware and configuration changes and ran backend tests.
- **Outcome:** Improved backend configuration and request handling.

### Activity 5: Release Verification
- **Task:** Verify the application before submission.
- **Code0 Assistance:** Assisted with production build verification, automated testing, and frontend/backend integration review.
- **Independent Verification:** Examined build output, test results, Git changes, and outstanding dependency advisories.
- **Outcome:** Verified a successful production build and 28 passing automated tests in the latest recorded run.

For more details, see [`docs/CODE0_USAGE.md`](docs/CODE0_USAGE.md).

## 11. Security and Known Limitations

- TaskFlow is currently a single-user application.
- Authentication and multi-user access control are not implemented.
- Tasks do not have individual user ownership.
- Recurring tasks and push notifications are not supported.
- Analytics are based on current task records.
- Browser-level end-to-end and accessibility testing can be expanded.
- The frontend production build reports a large JavaScript chunk warning.
- The current Mongoose 8 dependency tree has MongoDB driver advisories that require a separately tested dependency migration.

Security configuration includes HTTP security headers, explicit-origin CORS, request validation, and environment-based production settings.

**Important:** Do not expose private task data publicly until authentication and per-user authorization are implemented. Keep environment files and production credentials out of Git.

## 12. Future Improvements

- User authentication and individual task ownership.
- Recurring tasks and reminders.
- More detailed productivity analytics.
- Expanded browser-level and accessibility testing.
- Frontend bundle optimization.

## AI Development Experience – Code0

I used the Code0 VS Code extension during the development of TaskFlow to assist with implementation, debugging, testing, and code quality improvements.

### Code0 Development Activities

| Activity | How Code0 Helped | Independent Verification & Outcome |
|---|---|---|
| Frontend improvements | Assisted with responsive category filtering, date handling, and dialog accessibility. | Verified frontend behaviour through application testing. |
| Backend API improvements | Assisted with API validation, error handling, and health-check implementation. | Reviewed API responses and tested backend endpoints. |
| MongoDB integration | Assisted with database integration and CRUD operations. | Ran MongoDB integration tests to verify data persistence and operations. |
| Security improvements | Assisted with Helmet configuration, CORS restrictions, and query validation. | Reviewed the configuration and verified security-related tests. |
| Testing and debugging | Assisted with identifying issues and improving test coverage. | Ran the test suite successfully: 28 tests passed, and verified the production build. |

### My Learning and Verification

Code0 served as a development assistant throughout the project. I independently reviewed the suggested changes, checked implementation details, tested application workflows, and verified the final build. I made sure I understood the implemented functionality rather than relying blindly on AI-generated code.

## 13. Author

**Kavya Dhawale**

GitHub: [KavyaD11](https://github.com/KavyaD11)

Project: **TaskFlow — Smart Task Manager**

---

*Developed as part of the Software Developer Intern (MERN Stack) practical assignment for Frigga Cloud Labs.*

# API Reference

All endpoints are prefixed with `/api`.

## Health
- `GET /health` — returns service status (`success`, `message`, ISO `timestamp`).

## Tasks
- `GET /tasks` — list tasks with optional query parameters:
  - `search` — case-insensitive partial match across `title`, `description`, and `tags` (regex-escaped).
  - `status` — exact filter (`Todo`, `In Progress`, `Completed`).
  - `priority` — exact filter (`Low`, `Medium`, `High`).
  - `category` — exact filter (`Work`, `Study`, `Personal`, `Other`).
  - `sort` — `newest` (default), `oldest`, `dueDate` (earliest first, tasks without a due date last), `priority` (`High` → `Medium` → `Low`).
  - `page` — positive integer (default `1`).
  - `limit` — integer clamped to `1..100` (default `100`; the frontend requests `20` per page).
  - Response includes `pagination: { total, page, limit, totalPages }`.
- `POST /tasks` — create a task. Only allowed fields are accepted (`title`, `description`, `category`, `priority`, `status`, `dueDate`, `tags`).
- `GET /tasks/:id` — retrieve one task. Invalid ObjectIds return `400`.
- `PUT /tasks/:id` — update allowed task fields. Empty or disallowed-only payloads return `400`.
- `PATCH /tasks/:id/status` — update status only. Missing or invalid status returns `400`.
- `DELETE /tasks/:id` — delete a task.
- `GET /tasks/stats` — aggregate dashboard statistics (`total`, `completed`, `todo`, `inProgress`, `overdue`, `completionRate`). `overdue` counts non-completed tasks with a non-null `dueDate` strictly before `00:00:00 UTC` of the current day (tasks due today are not counted as overdue).

## Validation and enum values
- Valid statuses: `Todo`, `In Progress`, `Completed`.
- Valid priorities: `Low`, `Medium`, `High`.
- Valid categories: `Work`, `Study`, `Personal`, `Other`.
- `title`: required, trimmed, 2–100 characters.
- `description`: optional, trimmed, max 1000 characters.
- `tags`: optional array of strings (or comma-separated string), trimmed, deduplicated case-insensitively, max 10 tags, each max 24 characters.

## Error format
Responses use JSON with a `success` boolean and an explanatory `message`.
- `400` — validation error (includes `errors` array when Mongoose validation fails), malformed JSON, invalid ObjectId, invalid query filters, or empty update payload.
- `404` — route or task not found.
- `409` — duplicate key conflict.
- `413` — request payload exceeds 1 MB.
- `500` — unexpected server error (generic message in `production`).

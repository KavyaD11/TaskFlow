# API Reference

All endpoints are prefixed with `/api`.

## Health
- `GET /health` — pings MongoDB and returns service readiness (`success`, `message`, ISO `timestamp`). Returns `200` only when MongoDB responds; returns `503` with a generic unavailable message when disconnected or unreachable.

## Tasks
- `GET /tasks` — list tasks with optional query parameters:
  - `search` — case-insensitive partial match across `title`, `description`, and `tags` (regex-escaped).
  - `status` — exact filter (`Todo`, `In Progress`, `Completed`).
  - `priority` — exact filter (`Low`, `Medium`, `High`).
  - `category` — exact filter (`Work`, `Study`, `Personal`, `Other`).
  - `sort` — `newest` (default), `oldest`, `dueDate` (earliest first, tasks without a due date last), `priority` (`High` → `Medium` → `Low`).
  - `page` — positive integer (default `1`).
  - `limit` — positive integer clamped to a maximum of `100` (default `100`; the frontend requests `20` per page).
  - Response includes `pagination: { total, page, limit, totalPages }`.
  - Invalid, repeated, zero, negative, fractional, or unsafe `sort`, `page`, or `limit` values return `400`; values above the limit maximum are clamped to `100`.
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

## Deployment and security notes
- The API applies Helmet security headers, limits JSON request bodies to 1 MB, and allows browser origins listed in the comma-separated `CLIENT_URL` setting. `CLIENT_URL` must contain origin URLs only (scheme and host, optional port), not paths or wildcards. Production startup requires an explicit `CLIENT_URL`.
- The server binds to `127.0.0.1` by default. Set `HOST=0.0.0.0` only when a container or deployment environment needs external network access; set `CLIENT_URL` to the exact frontend origin.
- Task endpoints do not authenticate callers or enforce user ownership. CORS is not authorization. Do not expose private task data to the public internet until authentication and per-user access control are implemented.

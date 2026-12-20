import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../app.js";
import {
  buildTaskFilter,
  escapeRegex,
  getUtcStartOfToday,
  normalizeTags,
  parseTaskListOptions,
  pickTaskFields
} from "../controllers/taskController.js";
import { errorHandler } from "../middleware/errorHandler.js";
import { getAllowedOrigins } from "../app.js";

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
}

test("GET /api/health returns 503 when database connectivity is unavailable", async () => {
  const response = await request(app).get("/api/health");
  assert.equal(response.status, 503);
  assert.equal(response.body.success, false);
  assert.ok(!Number.isNaN(Date.parse(response.body.timestamp)));
});

test("Malformed JSON body returns 400 instead of 500", async () => {
  const response = await request(app)
    .post("/api/tasks")
    .set("Content-Type", "application/json")
    .send("{invalid-json");
  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
  assert.match(response.body.message, /invalid json/i);
});

test("Invalid task ObjectId returns 400 for GET, PUT, PATCH status, and DELETE", async () => {
  const invalidId = "not-a-valid-id";
  const responses = await Promise.all([
    request(app).get(`/api/tasks/${invalidId}`),
    request(app).put(`/api/tasks/${invalidId}`).send({ title: "Updated" }),
    request(app).patch(`/api/tasks/${invalidId}/status`).send({ status: "Completed" }),
    request(app).delete(`/api/tasks/${invalidId}`)
  ]);

  for (const res of responses) {
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /invalid task id/i);
  }
});

test("PATCH /api/tasks/:id/status rejects missing or invalid status with 400", async () => {
  const validShapeId = "507f1f77bcf86cd799439011";
  const missing = await request(app).patch(`/api/tasks/${validShapeId}/status`).send({});
  assert.equal(missing.status, 400);
  assert.equal(missing.body.success, false);
  assert.match(missing.body.message, /invalid status/i);

  const invalid = await request(app)
    .patch(`/api/tasks/${validShapeId}/status`)
    .send({ status: "Archived" });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.success, false);
});

test("GET /api/tasks rejects invalid filters and operator injection with 400", async () => {
  const invalidStatus = await request(app).get("/api/tasks?status=Unknown");
  assert.equal(invalidStatus.status, 400);
  assert.equal(invalidStatus.body.success, false);

  const invalidPriority = await request(app).get("/api/tasks?priority=Urgent");
  assert.equal(invalidPriority.status, 400);
  assert.equal(invalidPriority.body.success, false);

  const invalidCategory = await request(app).get("/api/tasks?category=Finance");
  assert.equal(invalidCategory.status, 400);
  assert.equal(invalidCategory.body.success, false);

  const injectionAttempt = await request(app).get("/api/tasks?status[$ne]=Completed");
  assert.equal(injectionAttempt.status, 400);
  assert.equal(injectionAttempt.body.success, false);
});

test("GET /api/tasks rejects invalid sort, page, and limit values", async () => {
  const responses = await Promise.all([
    request(app).get("/api/tasks?sort=unknown"),
    request(app).get("/api/tasks?sort=newest&sort=oldest"),
    request(app).get("/api/tasks?page=0"),
    request(app).get("/api/tasks?page=1.5"),
    request(app).get("/api/tasks?limit=0"),
    request(app).get("/api/tasks?limit=1abc")
  ]);
  for (const response of responses) {
    assert.equal(response.status, 400);
    assert.equal(response.body.success, false);
  }
});

test("task list options keep valid defaults and clamp limit to 100", () => {
  assert.deepEqual(parseTaskListOptions({}), {
    sort: "newest",
    page: 1,
    limit: 100,
    skip: 0
  });
  assert.deepEqual(parseTaskListOptions({ sort: "priority", page: "3", limit: "150" }), {
    sort: "priority",
    page: 3,
    limit: 100,
    skip: 200
  });
  assert.throws(() => parseTaskListOptions({ page: "9007199254740991" }), /too large/i);
});

test("CORS only allows configured origins and Helmet adds security headers", async () => {
  const allowed = await request(app)
    .get("/api/health")
    .set("Origin", "http://localhost:5173");
  assert.equal(allowed.headers["access-control-allow-origin"], "http://localhost:5173");
  assert.equal(allowed.headers["x-content-type-options"], "nosniff");

  const rejected = await request(app)
    .get("/api/health")
    .set("Origin", "https://untrusted.example");
  assert.equal(rejected.headers["access-control-allow-origin"], undefined);
});

test("CLIENT_URL requires explicit valid production origins", () => {
  assert.throws(
    () => getAllowedOrigins({ clientUrl: "", nodeEnv: "production" }),
    /CLIENT_URL must be configured/i
  );
  assert.deepEqual(
    getAllowedOrigins({ clientUrl: "https://tasks.example, http://localhost:5173/" }),
    ["https://tasks.example", "http://localhost:5173"]
  );
  assert.throws(
    () => getAllowedOrigins({ clientUrl: "https://tasks.example/path" }),
    /origin URLs only/i
  );
});

test("escapeRegex escapes special regular expression characters", () => {
  assert.equal(escapeRegex("a+b*(c)?[d].^$\\"), "a\\+b\\*\\(c\\)\\?\\[d\\]\\.\\^\\$\\\\");
});

test("getUtcStartOfToday returns midnight UTC for the given date", () => {
  const sample = new Date("2026-12-20T18:45:30.500Z");
  const start = getUtcStartOfToday(sample);
  assert.equal(start.toISOString(), "2026-12-20T00:00:00.000Z");
});

test("normalizeTags trims, splits strings, removes empties, and deduplicates case-insensitively", () => {
  assert.deepEqual(normalizeTags(" Work, ,study, work , API "), ["Work", "study", "API"]);
  assert.deepEqual(normalizeTags(["  alpha ", "ALPHA", "", "beta"]), ["alpha", "beta"]);
  assert.throws(() => normalizeTags(123), /array of strings/i);
  assert.throws(() => normalizeTags(["ok", 42]), /each tag must be a string/i);
});

test("pickTaskFields strips disallowed fields and normalizes values", () => {
  const result = pickTaskFields({
    _id: "injected-id",
    createdAt: "2000-01-01",
    $unset: { title: 1 },
    title: "  Write docs  ",
    description: "  Details  ",
    category: "Study",
    priority: "High",
    status: "In Progress",
    dueDate: "",
    tags: "docs, release, Docs"
  });

  assert.deepEqual(result, {
    title: "Write docs",
    description: "Details",
    category: "Study",
    priority: "High",
    status: "In Progress",
    dueDate: null,
    tags: ["docs", "release"]
  });
  assert.throws(() => pickTaskFields({ _id: "x" }, { partial: true }), /no valid task fields/i);
  assert.throws(() => pickTaskFields(["array"]), /json object/i);
});

test("buildTaskFilter builds safe case-insensitive regex filter for search", () => {
  const filter = buildTaskFilter({
    status: "Todo",
    priority: "High",
    category: "Work",
    search: "  report (v2)  "
  });
  assert.equal(filter.status, "Todo");
  assert.equal(filter.priority, "High");
  assert.equal(filter.category, "Work");
  assert.equal(filter.$or.length, 3);
  assert.ok(filter.$or[0].title.test("Final Report (v2)"));
  assert.ok(!filter.$or[0].title.test("Final Report v2"));
});

test("POST /api/tasks rejects non-object JSON payload with 400", async () => {
  const response = await request(app).post("/api/tasks").send(["not", "an", "object"]);
  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test("PUT /api/tasks/:id rejects empty or disallowed-only payload with 400", async () => {
  const validShapeId = "507f1f77bcf86cd799439011";
  const response = await request(app)
    .put(`/api/tasks/${validShapeId}`)
    .send({ _id: "hacked", __v: 9 });
  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
  assert.match(response.body.message, /no valid task fields/i);
});

test("errorHandler formats ValidationError, CastError, duplicate key, and payload too large", () => {
  const valRes = createMockRes();
  errorHandler(
    { name: "ValidationError", errors: { title: { message: "Title is required." } } },
    {},
    valRes,
    () => {}
  );
  assert.equal(valRes.statusCode, 400);
  assert.deepEqual(valRes.body.errors, ["Title is required."]);

  const castRes = createMockRes();
  errorHandler({ name: "CastError", path: "dueDate" }, {}, castRes, () => {});
  assert.equal(castRes.statusCode, 400);
  assert.match(castRes.body.message, /dueDate/);

  const dupRes = createMockRes();
  errorHandler({ code: 11000 }, {}, dupRes, () => {});
  assert.equal(dupRes.statusCode, 409);

  const largeRes = createMockRes();
  errorHandler({ type: "entity.too.large" }, {}, largeRes, () => {});
  assert.equal(largeRes.statusCode, 413);
});

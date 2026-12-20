import test, { after, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import mongoose from "mongoose";
import app from "../app.js";
import Task from "../models/Task.js";
import { connectTestDatabase, disconnectTestDatabase } from "../testHelpers/database.js";

let mongoServer;

before(async () => {
  mongoServer = await connectTestDatabase();
});

after(async () => {
  await disconnectTestDatabase(mongoServer);
});

beforeEach(async () => {
  await Task.deleteMany({});
});

test("health reports connected MongoDB and CRUD persists task changes", async () => {
  const health = await request(app).get("/api/health");
  assert.equal(health.status, 200);
  assert.equal(health.body.success, true);

  const created = await request(app).post("/api/tasks").send({
    title: "Integration task",
    description: "Created through the API",
    category: "Work",
    priority: "High",
    tags: ["api", "tests"]
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.title, "Integration task");

  const taskId = created.body.data._id;
  const fetched = await request(app).get(`/api/tasks/${taskId}`);
  assert.equal(fetched.status, 200);
  assert.equal(fetched.body.data.description, "Created through the API");

  const updated = await request(app).put(`/api/tasks/${taskId}`).send({
    title: "Updated integration task",
    description: "Updated through the API"
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.title, "Updated integration task");

  const statusUpdated = await request(app)
    .patch(`/api/tasks/${taskId}/status`)
    .send({ status: "Completed" });
  assert.equal(statusUpdated.status, 200);
  assert.equal(statusUpdated.body.data.status, "Completed");
  assert.equal(await Task.countDocuments(), 1);

  const deleted = await request(app).delete(`/api/tasks/${taskId}`);
  assert.equal(deleted.status, 200);
  assert.equal(await Task.countDocuments(), 0);
  assert.equal((await request(app).get(`/api/tasks/${taskId}`)).status, 404);
});

test("task filters combine status, priority, category, and escaped search", async () => {
  await Task.create([
    {
      title: "Quarterly report (final)",
      description: "Finance work",
      status: "Todo",
      priority: "High",
      category: "Work",
      tags: ["review"]
    },
    {
      title: "Quarterly report draft",
      status: "In Progress",
      priority: "High",
      category: "Work"
    },
    {
      title: "Other project",
      status: "Todo",
      priority: "High",
      category: "Study"
    }
  ]);

  const response = await request(app)
    .get("/api/tasks")
    .query({ status: "Todo", priority: "High", category: "Work", search: "(final)" });

  assert.equal(response.status, 200);
  assert.equal(response.body.pagination.total, 1);
  assert.deepEqual(response.body.data.map((task) => task.title), ["Quarterly report (final)"]);
});

test("priority and due-date sorting use the documented order", async () => {
  await Task.create([
    { title: "Low priority", priority: "Low", dueDate: "2030-01-01" },
    { title: "High priority", priority: "High", dueDate: "2030-01-03" },
    { title: "Medium priority", priority: "Medium", dueDate: "2030-01-02" },
    { title: "No due date", priority: "Low", dueDate: null }
  ]);

  const byPriority = await request(app).get("/api/tasks?sort=priority");
  assert.equal(byPriority.status, 200);
  assert.deepEqual(byPriority.body.data.map((task) => task.priority), ["High", "Medium", "Low", "Low"]);

  const byDueDate = await request(app).get("/api/tasks?sort=dueDate");
  assert.equal(byDueDate.status, 200);
  assert.deepEqual(byDueDate.body.data.map((task) => task.title), [
    "Low priority",
    "Medium priority",
    "High priority",
    "No due date"
  ]);
});

test("pagination returns the requested slice and total metadata", async () => {
  await Task.create(
    Array.from({ length: 5 }, (_, index) => ({
      title: `Page task ${index + 1}`,
      priority: "Medium"
    }))
  );

  const response = await request(app).get("/api/tasks?sort=oldest&page=2&limit=2");
  assert.equal(response.status, 200);
  assert.equal(response.body.pagination.total, 5);
  assert.equal(response.body.pagination.page, 2);
  assert.equal(response.body.pagination.limit, 2);
  assert.equal(response.body.pagination.totalPages, 3);
  assert.equal(response.body.data.length, 2);
});

test("statistics aggregate status counts, completion rate, and overdue tasks", async () => {
  const yesterday = new Date();
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  await Task.create([
    { title: "Completed", status: "Completed", dueDate: yesterday },
    { title: "Overdue", status: "Todo", dueDate: yesterday },
    { title: "Underway", status: "In Progress" },
    { title: "Due today", status: "Todo", dueDate: new Date() }
  ]);

  const response = await request(app).get("/api/tasks/stats");
  assert.equal(response.status, 200);
  assert.deepEqual(response.body.data, {
    total: 4,
    completed: 1,
    todo: 2,
    inProgress: 1,
    overdue: 1,
    completionRate: 25
  });
});

test("integration suite uses an ephemeral database rather than configured MongoDB", () => {
  assert.match(mongoose.connection.host, /127\.0\.0\.1|localhost/);
  assert.match(mongoose.connection.name, /^taskflow-test/);
});

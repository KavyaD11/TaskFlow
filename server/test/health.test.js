import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../app.js";

test("GET /api/health reports unavailable when MongoDB is disconnected", async () => {
  const response = await request(app).get("/api/health");
  assert.equal(response.status, 503);
  assert.equal(response.body.success, false);
  assert.match(response.body.message, /unavailable/i);
  assert.ok(!Number.isNaN(Date.parse(response.body.timestamp)));
});

test("unknown routes return JSON 404", async () => {
  const response = await request(app).get("/api/does-not-exist");
  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
});

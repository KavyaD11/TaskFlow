import test from "node:test";
import assert from "node:assert/strict";
import { getDueDateStatus } from "../src/utils/dueDate.js";

test("due-date status compares UTC calendar days around midnight", () => {
  const now = new Date("2026-12-20T00:15:00.000Z");

  assert.deepEqual(getDueDateStatus("2026-12-19", now), {
    isDueToday: false,
    isOverdue: true
  });
  assert.deepEqual(getDueDateStatus("2026-12-20", now), {
    isDueToday: true,
    isOverdue: false
  });
  assert.deepEqual(getDueDateStatus("2026-12-21", now), {
    isDueToday: false,
    isOverdue: false
  });
});

test("due-date status uses the UTC date of Date values", () => {
  const now = new Date("2026-12-20T00:15:00.000Z");
  assert.deepEqual(getDueDateStatus(new Date("2026-12-19T23:59:00.000Z"), now), {
    isDueToday: false,
    isOverdue: true
  });
  assert.deepEqual(getDueDateStatus("2026-12-20T00:30:00+02:00", now), {
    isDueToday: false,
    isOverdue: true
  });
});

test("invalid and missing due dates are not overdue", () => {
  const now = new Date("2026-12-20T00:15:00.000Z");
  assert.deepEqual(getDueDateStatus("", now), { isDueToday: false, isOverdue: false });
  assert.deepEqual(getDueDateStatus("invalid-date", now), { isDueToday: false, isOverdue: false });
});

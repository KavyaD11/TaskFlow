import mongoose from "mongoose";
import Task, {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES
} from "../models/Task.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const ALLOWED_SORTS = new Set(["newest", "oldest", "dueDate", "priority"]);
const ALLOWED_FIELDS = ["title", "description", "category", "priority", "status", "dueDate", "tags"];

function createHttpError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function getUtcStartOfToday(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export function normalizeTags(rawTags) {
  const list = Array.isArray(rawTags)
    ? rawTags
    : typeof rawTags === "string"
      ? rawTags.split(",")
      : null;

  if (list === null) {
    throw createHttpError(400, "Tags must be an array of strings or a comma-separated string.");
  }

  const seen = new Set();
  const normalized = [];
  for (const item of list) {
    if (typeof item !== "string") {
      throw createHttpError(400, "Each tag must be a string.");
    }
    const trimmed = item.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      normalized.push(trimmed);
    }
  }
  return normalized;
}

export function pickTaskFields(body, { partial = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw createHttpError(400, "Request body must be a JSON object.");
  }

  const picked = {};
  for (const field of ALLOWED_FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(body, field)) continue;
    const value = body[field];

    if (field === "dueDate") {
      if (value === "" || value === null) {
        picked.dueDate = null;
      } else {
        picked.dueDate = value;
      }
      continue;
    }

    if (field === "tags") {
      picked.tags = normalizeTags(value);
      continue;
    }

    if (typeof value === "string" && (field === "title" || field === "description")) {
      picked[field] = value.trim();
      continue;
    }

    picked[field] = value;
  }

  if (partial && Object.keys(picked).length === 0) {
    throw createHttpError(400, "No valid task fields provided for update.");
  }

  return picked;
}

export function buildTaskFilter(query = {}) {
  const { status, priority, category, search } = query;
  const filter = {};

  if (status !== undefined && status !== "") {
    if (typeof status !== "string" || !TASK_STATUSES.includes(status)) {
      throw createHttpError(400, `Invalid status filter. Allowed values: ${TASK_STATUSES.join(", ")}.`);
    }
    filter.status = status;
  }

  if (priority !== undefined && priority !== "") {
    if (typeof priority !== "string" || !TASK_PRIORITIES.includes(priority)) {
      throw createHttpError(400, `Invalid priority filter. Allowed values: ${TASK_PRIORITIES.join(", ")}.`);
    }
    filter.priority = priority;
  }

  if (category !== undefined && category !== "") {
    if (typeof category !== "string" || !TASK_CATEGORIES.includes(category)) {
      throw createHttpError(400, `Invalid category filter. Allowed values: ${TASK_CATEGORIES.join(", ")}.`);
    }
    filter.category = category;
  }

  if (search !== undefined && search !== "") {
    if (typeof search !== "string") {
      throw createHttpError(400, "Search query must be a string.");
    }
    const trimmed = search.trim();
    if (trimmed) {
      const regex = new RegExp(escapeRegex(trimmed), "i");
      filter.$or = [
        { title: regex },
        { description: regex },
        { tags: regex }
      ];
    }
  }

  return filter;
}

function parsePositiveInteger(value, name) {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    throw createHttpError(400, `${name} must be a positive integer.`);
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) {
    throw createHttpError(400, `${name} must be a safe positive integer.`);
  }
  return parsed;
}

export function parseTaskListOptions(query = {}) {
  const sort = query.sort === undefined ? "newest" : query.sort;
  if (typeof sort !== "string" || !ALLOWED_SORTS.has(sort)) {
    throw createHttpError(400, `Invalid sort. Allowed values: ${[...ALLOWED_SORTS].join(", ")}.`);
  }

  const page = parsePositiveInteger(query.page === undefined ? "1" : query.page, "page");
  const limit = parsePositiveInteger(query.limit === undefined ? "100" : query.limit, "limit");
  const safeLimit = Math.min(limit, 100);
  const skip = (page - 1) * safeLimit;
  if (!Number.isSafeInteger(skip)) {
    throw createHttpError(400, "page is too large.");
  }

  return { sort, page, limit: safeLimit, skip };
}

export const getTasks = asyncHandler(async (req, res) => {
  const filter = buildTaskFilter(req.query);
  const { sort, page, limit, skip } = parseTaskListOptions(req.query);

  let tasks;
  let total;

  if (sort === "priority") {
    const [result] = await Task.aggregate([
      { $match: filter },
      {
        $addFields: {
          priorityRank: {
            $switch: {
              branches: [
                { case: { $eq: ["$priority", "High"] }, then: 3 },
                { case: { $eq: ["$priority", "Medium"] }, then: 2 },
                { case: { $eq: ["$priority", "Low"] }, then: 1 }
              ],
              default: 0
            }
          }
        }
      },
      { $sort: { priorityRank: -1, createdAt: -1 } },
      {
        $facet: {
          data: [
            { $skip: skip },
            { $limit: limit },
            { $project: { priorityRank: 0 } }
          ],
          meta: [{ $count: "total" }]
        }
      }
    ]);
    tasks = result?.data || [];
    total = result?.meta?.[0]?.total || 0;
  } else if (sort === "dueDate") {
    const [result] = await Task.aggregate([
      { $match: filter },
      {
        $addFields: {
          missingDueDate: {
            $cond: [{ $ifNull: ["$dueDate", false] }, 0, 1]
          }
        }
      },
      { $sort: { missingDueDate: 1, dueDate: 1, createdAt: -1 } },
      {
        $facet: {
          data: [
            { $skip: skip },
            { $limit: limit },
            { $project: { missingDueDate: 0 } }
          ],
          meta: [{ $count: "total" }]
        }
      }
    ]);
    tasks = result?.data || [];
    total = result?.meta?.[0]?.total || 0;
  } else {
    const sortSpec = sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };
    [tasks, total] = await Promise.all([
      Task.find(filter).sort(sortSpec).skip(skip).limit(limit),
      Task.countDocuments(filter)
    ]);
  }

  res.json({
    success: true,
    data: tasks,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  });
});

export const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ success: false, message: "Task not found." });
  res.json({ success: true, data: task });
});

export const createTask = asyncHandler(async (req, res) => {
  const payload = pickTaskFields(req.body);
  const task = await Task.create(payload);
  res.status(201).json({ success: true, data: task, message: "Task created." });
});

export const updateTask = asyncHandler(async (req, res) => {
  const payload = pickTaskFields(req.body, { partial: true });
  const task = await Task.findByIdAndUpdate(req.params.id, { $set: payload }, {
    new: true,
    runValidators: true
  });
  if (!task) return res.status(404).json({ success: false, message: "Task not found." });
  res.json({ success: true, data: task, message: "Task updated." });
});

export const updateTaskStatus = asyncHandler(async (req, res) => {
  const status = req.body?.status;
  if (typeof status !== "string" || !TASK_STATUSES.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Invalid status. Allowed values: ${TASK_STATUSES.join(", ")}.`
    });
  }
  const task = await Task.findByIdAndUpdate(
    req.params.id,
    { $set: { status } },
    { new: true, runValidators: true }
  );
  if (!task) return res.status(404).json({ success: false, message: "Task not found." });
  res.json({ success: true, data: task, message: "Task status updated." });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return res.status(404).json({ success: false, message: "Task not found." });
  res.json({ success: true, message: "Task deleted." });
});

export const getStats = asyncHandler(async (_req, res) => {
  const startOfToday = getUtcStartOfToday();
  const [total, grouped, overdue] = await Promise.all([
    Task.countDocuments(),
    Task.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Task.countDocuments({
      status: { $ne: "Completed" },
      dueDate: { $ne: null, $lt: startOfToday }
    })
  ]);
  const counts = Object.fromEntries(grouped.map((item) => [item._id, item.count]));
  const completed = counts.Completed || 0;
  res.json({
    success: true,
    data: {
      total,
      completed,
      todo: counts.Todo || 0,
      inProgress: counts["In Progress"] || 0,
      overdue,
      completionRate: total ? Math.round((completed / total) * 100) : 0
    }
  });
});

export function validateObjectId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid task ID." });
  }
  next();
}

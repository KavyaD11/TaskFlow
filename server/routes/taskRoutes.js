import { Router } from "express";
import {
  getTasks, getTask, createTask, updateTask, updateTaskStatus,
  deleteTask, getStats, validateObjectId
} from "../controllers/taskController.js";

const router = Router();
router.get("/", getTasks);
router.get("/stats", getStats);
router.post("/", createTask);
router.get("/:id", validateObjectId, getTask);
router.put("/:id", validateObjectId, updateTask);
router.patch("/:id/status", validateObjectId, updateTaskStatus);
router.delete("/:id", validateObjectId, deleteTask);
export default router;

import express from "express";
import cors from "cors";
import taskRoutes from "./routes/taskRoutes.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

function getAllowedOrigins() {
  const raw = process.env.CLIENT_URL || "http://localhost:5173";
  return raw
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

const app = express();
const allowedOrigins = getAllowedOrigins();

app.use(cors({
  origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins
}));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => res.json({
  success: true,
  message: "TaskFlow API is healthy.",
  timestamp: new Date().toISOString()
}));

app.use("/api/tasks", taskRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;

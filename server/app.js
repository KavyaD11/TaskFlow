import express from "express";
import cors from "cors";
import helmet from "helmet";
import { getHealth } from "./controllers/healthController.js";
import taskRoutes from "./routes/taskRoutes.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

export function getAllowedOrigins({ clientUrl = process.env.CLIENT_URL, nodeEnv = process.env.NODE_ENV } = {}) {
  if (!clientUrl) {
    if (nodeEnv === "production") {
      throw new Error("CLIENT_URL must be configured in production.");
    }
    return ["http://localhost:5173"];
  }

  const origins = clientUrl.split(",").map((origin) => origin.trim()).filter(Boolean);
  if (!origins.length) {
    throw new Error("CLIENT_URL must contain at least one valid origin.");
  }

  return origins.map((origin) => {
    let parsed;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error(`Invalid CLIENT_URL origin: ${origin}`);
    }
    if (
      !["http:", "https:"].includes(parsed.protocol) ||
      parsed.username ||
      parsed.password ||
      parsed.pathname !== "/" ||
      parsed.search ||
      parsed.hash
    ) {
      throw new Error(`CLIENT_URL must contain origin URLs only: ${origin}`);
    }
    return parsed.origin;
  });
}

const app = express();
const allowedOrigins = getAllowedOrigins();

app.use(helmet());
app.use(cors({
  origin: (origin, callback) => callback(null, !origin || allowedOrigins.includes(origin))
}));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", getHealth);

app.use("/api/tasks", taskRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;

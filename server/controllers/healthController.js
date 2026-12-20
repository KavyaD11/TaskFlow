import mongoose from "mongoose";

export async function getHealth(_req, res) {
  const timestamp = new Date().toISOString();
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    return res.status(503).json({
      success: false,
      message: "TaskFlow API is unavailable.",
      timestamp
    });
  }

  try {
    await mongoose.connection.db.admin().ping();
    return res.json({
      success: true,
      message: "TaskFlow API is healthy.",
      timestamp
    });
  } catch {
    return res.status(503).json({
      success: false,
      message: "TaskFlow API is unavailable.",
      timestamp
    });
  }
}

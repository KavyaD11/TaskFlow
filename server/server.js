import "dotenv/config";
import app from "./app.js";
import { connectDB, disconnectDB } from "./config/db.js";

const PORT = process.env.PORT || 5000;
let server;

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down TaskFlow API...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
  process.exit(0);
}

try {
  await connectDB();
  server = app.listen(PORT, () => console.log(`TaskFlow API running at http://localhost:${PORT}`));
  process.on("SIGINT", () => { void shutdown("SIGINT"); });
  process.on("SIGTERM", () => { void shutdown("SIGTERM"); });
} catch (error) {
  console.error(`Startup failed: ${error.message}`);
  process.exit(1);
}

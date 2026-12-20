import "dotenv/config";
import app from "./app.js";
import { connectDB, disconnectDB } from "./config/db.js";

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || "127.0.0.1";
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
  server = app.listen(PORT, HOST, () => console.log(`TaskFlow API running at http://${HOST}:${PORT}`));
  process.on("SIGINT", () => { void shutdown("SIGINT"); });
  process.on("SIGTERM", () => { void shutdown("SIGTERM"); });
} catch (error) {
  console.error(`Startup failed: ${error.message}`);
  process.exit(1);
}

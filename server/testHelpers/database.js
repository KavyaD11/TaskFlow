import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

export async function connectTestDatabase() {
  const server = await MongoMemoryServer.create();
  try {
    await mongoose.connect(server.getUri("taskflow-test"));
    return server;
  } catch (error) {
    await server.stop();
    throw error;
  }
}

export async function disconnectTestDatabase(server) {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  } finally {
    await server?.stop();
  }
}

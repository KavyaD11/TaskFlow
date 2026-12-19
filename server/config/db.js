import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI is missing. Add it to server/.env.");
  }
  if (uri.includes("<username>") || uri.includes("<password>") || uri.includes("<cluster>")) {
    throw new Error(
      "MONGODB_URI still contains placeholder values. Replace it in server/.env with your own MongoDB connection string."
    );
  }
  await mongoose.connect(uri);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

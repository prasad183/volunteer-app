import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";

import authRoutes from "../routes/authRoutes.js";
import shiftsRouter from "./routes/shifts.routes.js";
import taskReviewRoutes from "./routes/taskReviews.routes.js";

dotenv.config();

const app = express();
const REQUIRED_PORT = 5000;

// Logging & CORS configuration (development friendly)
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(
  cors({
    origin: "*", // In production, specify your frontend URL
    credentials: true
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get("/health", (req, res) => {
  res.send("OK");
});

if (!process.env.MONGO_URI) {
  console.error("❌ MONGO_URI is not set in environment variables");
  console.error("Please create a .env file with MONGO_URI");
  process.exit(1);
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
    console.error("⚠️  Server will continue but database operations will fail");
    console.error("💡 Make sure MongoDB is running or use MongoDB Atlas");
  });

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/shifts", shiftsRouter);
app.use("/api/task-reviews", taskReviewRoutes);

// Error handling middleware
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(500).json({
    success: false,
    message: err.message || "Internal server error"
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

const server = app.listen(REQUIRED_PORT, "0.0.0.0", () => {
  process.env.PORT = String(REQUIRED_PORT);
  console.log(`🚀 Server running on port ${REQUIRED_PORT}`);
  console.log("🌐 Server accessible at http://localhost:5000");
  console.log("🌐 Server accessible at http://127.0.0.1:5000");
  console.log("🌐 Server accessible at http://10.0.2.2:5000 (Android emulator)");
  if (!process.env.JWT_SECRET) {
    console.warn("⚠️  WARNING: JWT_SECRET is not set!");
  }
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`❌ Port ${REQUIRED_PORT} is already in use. Cannot start backend.`);
    console.error("🔧 Fix: stop the process using the port, then rerun `npm run dev`.");
    console.error("   Windows:  netstat -ano | findstr :5000");
    console.error("             taskkill /PID <PID> /F");
    process.exit(1);
    return;
  }

  console.error("❌ Failed to start server:", err);
  process.exit(1);
});

export default app;


import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/database"; // Import funkcji
import { performanceMiddleware } from "./middleware/performance";
import postRoutes from "./routes/posts";
import userRoutes from "./routes/users";
import experienceRoutes from "./routes/experiences";
import chatRoutes from "./routes/chats";
import connectionRoutes from "./routes/connections";
import metricsRoutes from "./routes/metrics";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(performanceMiddleware); // Add performance monitoring

// Routes
app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);
app.use("/api/experiences", experienceRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/connections", connectionRoutes);
app.use("/api/metrics", metricsRoutes); // Performance metrics endpoint

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "Server is running!" });
});

// Start server only after database connection is established
const startServer = async () => {
  try {
    // Wait for database connection
    await connectDB();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

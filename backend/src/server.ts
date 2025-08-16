import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createServer } from "http";
import connectDB from "./config/database"; // Import funkcji
import { performanceMiddleware } from "./middleware/performance";
import { initializeSocket } from "./socket/socketServer";
import postRoutes from "./routes/posts";
import userRoutes from "./routes/users";
import experienceRoutes from "./routes/experiences";
import chatRoutes from "./routes/chats";
import connectionRoutes from "./routes/connections";
import metricsRoutes from "./routes/metrics";
import profileViewRoutes from "./routes/profileViews";
import jobRoutes from "./routes/jobs";

dotenv.config();

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Increase limit for image uploads
app.use(express.urlencoded({ limit: '10mb', extended: true })); // Also handle form data
app.use(performanceMiddleware); // Add performance monitoring

// Routes
app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);
app.use("/api/experiences", experienceRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/connections", connectionRoutes);
app.use("/api/metrics", metricsRoutes); // Performance metrics endpoint
app.use("/api/profile-views", profileViewRoutes); // Profile views tracking
app.use("/api/jobs", jobRoutes); // Job postings

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "Server is running!" });
});

// Start server only after database connection is established
const startServer = async () => {
  try {
    // Wait for database connection
    await connectDB();
    
    // Initialize Socket.IO
    const io = initializeSocket(httpServer);
    console.log("🔌 WebSocket server initialized");
    
    // Make io available to routes
    app.set('io', io);
    
    httpServer.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🔗 WebSockets available at ws://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

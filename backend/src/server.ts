import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/database"; // Import funkcji
import postRoutes from "./routes/posts";
import userRoutes from "./routes/users";
import experienceRoutes from "./routes/experiences";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Połączenie z bazą danych
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);
app.use("/api/experiences", experienceRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "Server is running!" });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

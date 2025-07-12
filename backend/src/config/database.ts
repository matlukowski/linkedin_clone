// src/config/database.ts
import mongoose from "mongoose";

const connectDB = async (): Promise<void> => {
  try {
    // Opcje połączenia
    const options = {
      serverSelectionTimeoutMS: 5000, // Timeout po 5 sekundach
      socketTimeoutMS: 45000, // Timeout socketu
      maxPoolSize: 10, // Maksymalna liczba połączeń w puli
    };

    const conn = await mongoose.connect(process.env.MONGODB_URI!, options);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

    // Event listeners
    mongoose.connection.on("connected", () => {
      console.log("Mongoose connected to MongoDB");
    });

    mongoose.connection.on("error", (err) => {
      console.error("Mongoose connection error:", err);
    });

    mongoose.connection.on("disconnected", () => {
      console.log("Mongoose disconnected from MongoDB");
    });
  } catch (error) {
    console.error("❌ Database connection error:", error);
    console.error("Sprawdź czy:");
    console.error("1. URL MongoDB jest poprawny");
    console.error("2. Masz dostęp do internetu");
    console.error("3. Hasło w URL jest prawidłowo zakodowane");
    process.exit(1);
  }
};

export default connectDB;

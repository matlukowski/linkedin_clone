// src/config/database.ts
import mongoose from "mongoose";

// Rozszerz interfejs globalny dla cache'owania
declare global {
  var mongoose: {
    conn: mongoose.Connection | null;
    promise: Promise<mongoose.Connection> | null;
  };
}

// Inicjalizuj cache globalnie (ważne dla środowisk jak Vercel)
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

const connectDB = async (): Promise<mongoose.Connection> => {
  // Sprawdź zmienne środowiskowe
  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    throw new Error(
      "❌ MONGODB_URI nie jest zdefiniowane w zmiennych środowiskowych"
    );
  }

  // Jeśli mamy już aktywne połączenie, zwróć je
  if (cached.conn) {
    console.log("♻️ Używam istniejącego połączenia MongoDB");
    return cached.conn;
  }

  // Jeśli nie ma aktywnego połączenia, ale jest obietnica, czekaj na nią
  if (!cached.promise) {
    console.log("🔄 Nawiązuję nowe połączenie z MongoDB...");

    // Opcje połączenia - OPTIMIZED dla lepszej wydajności
    const options = {
      serverSelectionTimeoutMS: 10000, // Zwiększony timeout do 10 sekund
      socketTimeoutMS: 60000, // Zwiększony timeout socketu do 60 sekund
      connectTimeoutMS: 30000, // Timeout nawiązywania połączenia
      maxPoolSize: 10, // Zmniejszona liczba połączeń w puli
      minPoolSize: 2, // Minimum połączeń zawsze dostępnych
      maxIdleTimeMS: 30000, // Maksymalny czas nieaktywności połączenia
      bufferCommands: false, // Wyłącz buforowanie komend
      compressors: ['snappy', 'zlib'] as ("snappy" | "zlib" | "none" | "zstd")[],
      readPreference: 'primary' as const, // Zawsze czytaj z primary dla spójności
      retryWrites: true, // Automatyczne ponowienie zapisu
      retryReads: true, // Automatyczne ponowienie odczytu
      writeConcern: { w: 'majority' as const, j: true, wtimeout: 10000 }, // Bezpieczny zapis z timeout
    };

    cached.promise = mongoose
      .connect(MONGODB_URI, options)
      .then((mongoose) => {
        console.log(`✅ MongoDB Connected: ${mongoose.connection.host}`);
        return mongoose.connection;
      })
      .catch((error) => {
        console.error("❌ Database connection error:", error);
        console.error("Sprawdź czy:");
        console.error("1. URL MongoDB jest poprawny");
        console.error("2. Masz dostęp do internetu");
        console.error("3. Hasło w URL jest prawidłowo zakodowane");
        console.error("4. Baza danych jest dostępna");

        // Wyczyść cache w przypadku błędu
        cached.promise = null;
        throw error;
      });

    // Event listeners - dodaj je tylko raz
    if (mongoose.connection.readyState === 0) {
      mongoose.connection.on("connected", () => {
        console.log("🔗 Mongoose connected to MongoDB");
      });

      mongoose.connection.on("error", (err) => {
        console.error("❌ Mongoose connection error:", err);
        // Wyczyść cache w przypadku błędu
        cached.conn = null;
        cached.promise = null;
      });

      mongoose.connection.on("disconnected", () => {
        console.log("🔌 Mongoose disconnected from MongoDB");
        // Wyczyść cache po rozłączeniu
        cached.conn = null;
        cached.promise = null;
      });

      // Dodatkowe event listenery dla lepszego debugowania
      mongoose.connection.on("reconnected", () => {
        console.log("🔄 Mongoose reconnected to MongoDB");
      });

      mongoose.connection.on("reconnectFailed", () => {
        console.error("💥 Mongoose reconnect failed");
      });
    }
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    throw error;
  }
};

// Dodatkowa funkcja do sprawdzania stanu połączenia
export const getConnectionStatus = (): string => {
  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };

  return (
    states[mongoose.connection.readyState as keyof typeof states] || "unknown"
  );
};

// Funkcja do zamykania połączenia (przydatne w testach)
export const closeConnection = async (): Promise<void> => {
  if (cached.conn) {
    await mongoose.connection.close();
    cached.conn = null;
    cached.promise = null;
    console.log("🔒 MongoDB connection closed");
  }
};

// Funkcja do testowania połączenia
export const testConnection = async (): Promise<boolean> => {
  try {
    const conn = await connectDB();
    const isConnected = conn.readyState === 1;
    console.log(`🧪 Test połączenia: ${isConnected ? "SUKCES" : "BŁĄD"}`);
    return isConnected;
  } catch (error) {
    console.error("🧪 Test połączenia NIEUDANY:", error);
    return false;
  }
};

export default connectDB;

// backend/src/middleware/auth.ts
import { Request, Response, NextFunction } from "express";
import { clerkClient } from "@clerk/clerk-sdk-node";
import User, { IUser } from "../models/Users";

// Rozszerzenie typu Request o userId
declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Pobierz token z nagłówka Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ error: "No authorization header" });
    }

    const token = authHeader.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ error: "No token provided" });
    }

    // Zweryfikuj token u Clerk
    const session = await clerkClient.verifyToken(token);

    // Dodaj userId do request
    req.userId = session.sub;

    // Przejdź do następnej funkcji
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

// Opcjonalnie: middleware dla różnych ról
export const requireAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await requireAuth(req, res, async () => {
    try {
      const user = await User.findOne({ clerkId: req.userId });

      if (!user || user.role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
      }

      next();
    } catch (error) {
      return res.status(500).json({ error: "Error checking user role" });
    }
  });
};

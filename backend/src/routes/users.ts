import express from "express";
import multer from "multer";
import User from "../models/Users";
import { getCachedUser, invalidateUserCache } from "../utils/userCache";
import { createRateLimiter } from "../middleware/rateLimiter";

const router = express.Router();

// Extend Express Request type to include multer file
declare global {
  namespace Express {
    interface Request {
      file?: Express.Multer.File;
    }
  }
}

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// POST / create users

router.post("/", async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json(error);
  }
});

// GET / get user by Clerk ID - CACHED & RATE LIMITED

router.get("/:clerkId", createRateLimiter(20, 60000), async (req, res) => {
  try {
    const user = await getCachedUser(req.params.clerkId);
    if (!user) return res.status(404).json({ error: "user not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error });
  }
});

// PUT - update user

import { Request, Response } from "express";

router.put(
  "/:clerkId",
  async (
    req: Request<{ clerkId: string }>,
    res: Response
  ) => {
  try {
    const user = await User.findOneAndUpdate(
      { clerkId: req.params.clerkId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ error: "User not found" });
    
    // Invalidate cache after update
    invalidateUserCache(req.params.clerkId);
    
    res.json(user);
  } catch (error) {
    res.status(400).json({ error });
  }
});

// POST /:clerkId/photo - upload profile photo
router.post(
  "/:clerkId/photo",
  (req: any, res: any, next: any) => {
  upload.single('photo')(req, res, (err: any) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    next();
  });
}, async (
  req: Request<{ clerkId: string }>,
  res: Response
) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Convert buffer to base64 for storage
    const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
    
    const user = await User.findOneAndUpdate(
      { clerkId: req.params.clerkId },
      { imageUrl: base64Image },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Invalidate cache after photo upload
    invalidateUserCache(req.params.clerkId);

    res.json({ message: "Photo uploaded successfully", user });
  } catch (error) {
    console.error("Photo upload error:", error);
    res.status(500).json({ error: "Failed to upload photo" });
  }
});

// DELETE /:clerkId/photo - delete profile photo
router.delete("/:clerkId/photo", async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { clerkId: req.params.clerkId },
      { imageUrl: "" },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Invalidate cache after photo deletion
    invalidateUserCache(req.params.clerkId);

    res.json({ message: "Photo deleted successfully", user });
  } catch (error) {
    console.error("Photo delete error:", error);
    res.status(500).json({ error: "Failed to delete photo" });
  }
});

export default router;

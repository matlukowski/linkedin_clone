import express from "express";
import { Experience } from "../models/Experience";
import { requireAuth } from "../middleware/auth";

const router = express.Router();

// Get all experiences for a user - OPTIMIZED
router.get("/", requireAuth, async (req, res) => {
  try {
    const experiences = await Experience.find({ userId: req.userId })
      .select('title company description startDate endDate location skills userId createdAt updatedAt')
      .sort({ createdAt: -1 })
      .lean(); // Use lean() for better performance

    res.json({
      success: true,
      data: experiences,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch experiences",
    });
  }
});

// Create new experience
router.post("/", requireAuth, async (req, res) => {
  try {
    const experience = new Experience({
      ...req.body,
      userId: req.userId,
    });

    const savedExperience = await experience.save();

    res.status(201).json({
      success: true,
      data: savedExperience,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: "Failed to create experience",
    });
  }
});

// Update experience - OPTIMIZED
router.put("/:id", requireAuth, async (req, res) => {
  try {
    const experience = await Experience.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { 
        new: true, 
        lean: true,
        runValidators: true,
        select: 'title company description startDate endDate location skills userId createdAt updatedAt'
      }
    );

    if (!experience) {
      return res.status(404).json({
        success: false,
        error: "Experience not found",
      });
    }

    res.json({
      success: true,
      data: experience,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: "Failed to update experience",
    });
  }
});

// Delete experience
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const experience = await Experience.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!experience) {
      return res.status(404).json({
        success: false,
        error: "Experience not found",
      });
    }

    res.json({
      success: true,
      message: "Experience deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: "Failed to delete experience",
    });
  }
});

export default router;

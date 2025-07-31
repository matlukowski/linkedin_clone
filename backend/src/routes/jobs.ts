import express from "express";
import Job, { IJob } from "../models/Job";
import { requireAuth } from "../middleware/auth";
import { getCachedUser } from "../utils/userCache";

const router = express.Router();

// Get all jobs with filters and pagination - OPTIMIZED
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const skip = (page - 1) * limit;

    // Filters
    const filters: any = { isActive: true };
    
    if (req.query.employmentType) {
      filters.employmentType = req.query.employmentType;
    }
    
    if (req.query.workplaceType) {
      filters.workplaceType = req.query.workplaceType;
    }
    
    if (req.query.experienceLevel) {
      filters.experienceLevel = req.query.experienceLevel;
    }
    
    if (req.query.location) {
      filters.location = { $regex: req.query.location, $options: 'i' };
    }
    
    if (req.query.skills) {
      const skills = (req.query.skills as string).split(',').map(s => s.trim());
      filters.skills = { $in: skills };
    }

    // Text search
    if (req.query.search) {
      filters.$text = { $search: req.query.search as string };
    }

    const [jobs, totalJobs] = await Promise.all([
      Job.find(filters)
        .select('title company location employmentType workplaceType description salary skills experienceLevel authorId createdAt applications')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Job.countDocuments(filters)
    ]);

    const totalPages = Math.ceil(totalJobs / limit);

    // Format jobs for frontend
    const formattedJobs = jobs.map(job => ({
      _id: job._id,
      title: job.title,
      company: job.company,
      location: job.location,
      employmentType: job.employmentType,
      workplaceType: job.workplaceType,
      description: job.description.length > 200 
        ? job.description.substring(0, 200) + '...' 
        : job.description,
      salary: job.salary,
      skills: job.skills,
      experienceLevel: job.experienceLevel,
      authorId: job.authorId,
      applicationsCount: job.applications ? job.applications.length : 0,
      createdAt: job.createdAt
    }));

    res.json({
      success: true,
      data: {
        jobs: formattedJobs,
        pagination: {
          currentPage: page,
          totalPages,
          totalJobs,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        }
      }
    });
  } catch (error) {
    console.error("Error fetching jobs:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch jobs"
    });
  }
});

// Get user's job postings - REQUIRES AUTH (must be before /:id route)
router.get("/my/postings", requireAuth, async (req, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        error: "User ID not found"
      });
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);
    const skip = (page - 1) * limit;

    const [jobs, totalJobs] = await Promise.all([
      Job.find({ authorId: req.userId })
        .select('title company location employmentType workplaceType isActive applications createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Job.countDocuments({ authorId: req.userId })
    ]);

    const totalPages = Math.ceil(totalJobs / limit);

    const formattedJobs = jobs.map(job => ({
      ...job,
      applicationsCount: job.applications ? job.applications.length : 0
    }));

    res.json({
      success: true,
      data: {
        jobs: formattedJobs,
        pagination: {
          currentPage: page,
          totalPages,
          totalJobs,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        }
      }
    });
  } catch (error) {
    console.error("Error fetching user jobs:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch your job postings"
    });
  }
});

// Get single job by ID with full details
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .select('-applications') // Don't expose applicant IDs for privacy
      .lean();

    if (!job) {
      return res.status(404).json({
        success: false,
        error: "Job not found"
      });
    }

    // Get author details
    const author = await getCachedUser(job.authorId);

    const jobWithAuthor = {
      ...job,
      applicationsCount: job.applications ? job.applications.length : 0,
      author: author ? {
        name: `${author.firstName || ''} ${author.lastName || ''}`.trim() || 'Unknown User',
        avatar: author.imageUrl,
        role: author.role
      } : null
    };

    res.json({
      success: true,
      data: jobWithAuthor
    });
  } catch (error) {
    console.error("Error fetching job:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch job"
    });
  }
});

// Create new job posting - REQUIRES AUTH
router.post("/", requireAuth, async (req, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        error: "User ID not found"
      });
    }

    const {
      title,
      company,
      location,
      employmentType,
      workplaceType,
      description,
      requirements,
      responsibilities,
      salary,
      skills,
      experienceLevel,
      expiresAt
    } = req.body;

    // Validation
    if (!title || !company || !location || !employmentType || !workplaceType || !description || !experienceLevel) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields"
      });
    }

    const job = new Job({
      title: title.trim(),
      company: company.trim(),
      location: location.trim(),
      employmentType,
      workplaceType,
      description: description.trim(),
      requirements: requirements || [],
      responsibilities: responsibilities || [],
      salary,
      skills: skills || [],
      experienceLevel,
      authorId: req.userId,
      expiresAt: expiresAt ? new Date(expiresAt) : undefined
    });

    const savedJob = await job.save();

    res.status(201).json({
      success: true,
      data: savedJob
    });
  } catch (error) {
    console.error("Error creating job:", error);
    res.status(400).json({
      success: false,
      error: "Failed to create job posting"
    });
  }
});

// Update job posting - REQUIRES AUTH & OWNERSHIP
router.put("/:id", requireAuth, async (req, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        error: "User ID not found"
      });
    }

    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, authorId: req.userId },
      { ...req.body, updatedAt: new Date() },
      { new: true, lean: true, runValidators: true }
    );

    if (!job) {
      return res.status(404).json({
        success: false,
        error: "Job not found or you don't have permission to edit it"
      });
    }

    res.json({
      success: true,
      data: job
    });
  } catch (error) {
    console.error("Error updating job:", error);
    res.status(400).json({
      success: false,
      error: "Failed to update job"
    });
  }
});

// Delete job posting - REQUIRES AUTH & OWNERSHIP
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        error: "User ID not found"
      });
    }

    const job = await Job.findOneAndDelete({
      _id: req.params.id,
      authorId: req.userId
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        error: "Job not found or you don't have permission to delete it"
      });
    }

    res.json({
      success: true,
      message: "Job deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting job:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete job"
    });
  }
});

// Apply to job - REQUIRES AUTH
router.post("/:id/apply", requireAuth, async (req, res) => {
  try {
    const jobId = req.params.id;
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: "User ID not found"
      });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        error: "Job not found"
      });
    }

    // Check if user already applied
    if (job.applications.includes(userId)) {
      return res.status(400).json({
        success: false,
        error: "You have already applied to this job"
      });
    }

    // Check if user is trying to apply to their own job
    if (job.authorId === userId) {
      return res.status(400).json({
        success: false,
        error: "You cannot apply to your own job posting"
      });
    }

    job.applications.push(userId);
    await job.save();

    res.json({
      success: true,
      message: "Application submitted successfully",
      applicationsCount: job.applications.length
    });
  } catch (error) {
    console.error("Error applying to job:", error);
    res.status(500).json({
      success: false,
      error: "Failed to submit application"
    });
  }
});

export default router;
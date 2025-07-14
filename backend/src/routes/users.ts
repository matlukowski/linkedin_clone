import express from "express";
import User from "../models/Users";

const router = express.Router();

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

// GET / get user by Clerk ID

router.get("/:clerkId", async (req, res) => {
  try {
    const user = await User.findOne({ clerkId: req.params.clerkId });
    if (!user) return res.status(404).json({ error: "user not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error });
  }
});

// PUT - update user

router.put("/:clerkId", async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { clerkId: req.params.clerkId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(400).json({ error });
  }
});

export default router;

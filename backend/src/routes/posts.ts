import { Router } from "express";
import Post from "../models/Post";

const router = Router();

//download all posts

router.get("/", async (req, res) => {
  const posts = await Post.find().sort({ createdAt: -1 });
  res.json(posts);
});

//create new posts

router.post("/", async (req, res) => {
  try {
    const { content } = req.body;
    const newPost = new Post({ content });
    await newPost.save();
    res.status(201).json(newPost);
  } catch (error) {
    res.status(500).json({ error: "Błąd podczas zapisywania posta" });
  }
});

export default router;

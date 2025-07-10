import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

//Middleware

app.use(cors());
app.use(express.json());

//Test route
app.get("/api/test", (req, res) => {
  res.json({ message: "Backend działa!" });
});

//get all posts
app.get("/api/posts", (req, res) => {
  res.json({
    posts: [
      {
        _id: "1",
        title: "Post 1",
        content: "Content 1",
        createdAt: new Date(),
        updatedAt: new Date(),
        author: {
          _id: "1",
          name: "John Doe",
        },
        comments: [
          {
            _id: "1",
            content: "Comment 1",
            createdAt: new Date(),
          },
        ],
      },
    ],
  });
});

app.listen(PORT, () => {
  console.log(`server działa na porcie ${PORT}`);
});

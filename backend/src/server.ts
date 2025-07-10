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

app.listen(PORT, () => {
  console.log(`server działa na porcie ${PORT}`);
});

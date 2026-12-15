import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "The AI Schoolhouse API is running",
  });
});

export default router;
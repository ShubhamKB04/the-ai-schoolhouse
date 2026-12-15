import express from "express";
import protect from "../middleware/authMiddleware.js";
import { aiLimiter } from "../middleware/rateLimitMiddleware.js";
import {
  generateQuiz,
  submitQuiz,
  getQuizResults,
  getQuizResultById,
} from "../controllers/quizController.js";

const router = express.Router();

router.post("/generate", protect, aiLimiter, generateQuiz);
router.post("/submit", protect, submitQuiz);
router.get("/results", protect, getQuizResults);
router.get("/results/:resultId", protect, getQuizResultById);

export default router;
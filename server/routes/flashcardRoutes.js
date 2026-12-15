import express from "express";
import protect from "../middleware/authMiddleware.js";
import { aiLimiter } from "../middleware/rateLimitMiddleware.js";
import {
  generateFlashcards,
  getFlashcardsByBook,
  updateFlashcardLearned,
} from "../controllers/flashcardController.js";

const router = express.Router();

router.post("/generate", protect, aiLimiter, generateFlashcards);
router.get("/:bookId", protect, getFlashcardsByBook);
router.patch("/:id/learned", protect, updateFlashcardLearned);

export default router;
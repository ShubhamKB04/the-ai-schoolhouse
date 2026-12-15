import express from "express";
import protect from "../middleware/authMiddleware.js";
import { aiLimiter } from "../middleware/rateLimitMiddleware.js";
import { askQuestion, getChatHistory } from "../controllers/chatController.js";

const router = express.Router();

router.post("/ask", protect, aiLimiter, askQuestion);
router.get("/:bookId/history", protect, getChatHistory);

export default router;
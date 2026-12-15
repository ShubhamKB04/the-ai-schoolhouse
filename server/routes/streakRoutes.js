import express from "express";
import protect from "../middleware/authMiddleware.js";
import { getStreak, updateStreak } from "../controllers/streakController.js";

const router = express.Router();

router.use(protect);

router.get("/", getStreak);
router.patch("/update", updateStreak);

export default router;
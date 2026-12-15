import express from "express";
import {
  forgotPassword,
  resetPassword,
  changePassword,
} from "../controllers/passwordController.js";
import protect from "../middleware/authMiddleware.js";
import { authLimiter } from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

router.post("/forgot-password", authLimiter, forgotPassword);
router.post("/reset-password/:token", authLimiter, resetPassword);
router.post("/change-password", protect, changePassword);

export default router;
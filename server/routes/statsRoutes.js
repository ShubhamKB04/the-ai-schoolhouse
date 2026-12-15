import express from "express";
import protect from "../middleware/authMiddleware.js";
import { getStudyStats } from "../controllers/statsController.js";

const router = express.Router();

router.use(protect);

router.get("/", getStudyStats);

export default router;
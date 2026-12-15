import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  downloadNotesPdf,
  downloadStudyMaterialPdf,
  downloadQuizResultPdf,
} from "../controllers/pdfController.js";

const router = express.Router();

router.get("/notes/:bookId", protect, downloadNotesPdf);
router.get("/summary/:bookId", protect, downloadStudyMaterialPdf);
router.get("/result/:resultId", protect, downloadQuizResultPdf);

export default router;
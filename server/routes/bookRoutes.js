import express from "express";
import protect from "../middleware/authMiddleware.js";
import uploadTextbook from "../middleware/uploadMiddleware.js";
import { aiLimiter, deleteLimiter } from "../middleware/rateLimitMiddleware.js";
import {
  uploadBook,
  getBook,
  getBooks,
  generateStudyMaterial,
  generateNotes,
  getNotes,
  deleteBook,
} from "../controllers/bookController.js";

const router = express.Router();

const handleTextbookUpload = (req, res, next) => {
  uploadTextbook.single("textbook")(req, res, (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "File size must be 10 MB or less.",
        });
      }

      if (err.message === "Only PDF, DOCX, and TXT files are allowed.") {
        return res.status(400).json({
          success: false,
          message: err.message,
        });
      }

      return next(err);
    }

    next();
  });
};

router.post("/upload", protect, handleTextbookUpload, uploadBook);
router.get("/", protect, getBooks);
router.get("/:bookId", protect, getBook);
router.post("/:bookId/generate-study-material", protect, aiLimiter, generateStudyMaterial);

// --- Phase 11.3 Part 1A: AI Notes ---
router.post("/:bookId/generate-notes", protect, aiLimiter, generateNotes);
router.get("/:bookId/notes", protect, getNotes);
// --- End Phase 11.3 Part 1A ---

router.delete("/:bookId", protect, deleteLimiter, deleteBook);

export default router;
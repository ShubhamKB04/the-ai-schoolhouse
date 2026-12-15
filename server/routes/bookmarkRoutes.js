import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  createBookmark,
  deleteBookmark,
  getBookmarks,
} from "../controllers/bookmarkController.js";

const router = express.Router();

router.use(protect);

router.post("/", createBookmark);
router.delete("/:bookmarkId", deleteBookmark);
router.get("/", getBookmarks);

export default router;
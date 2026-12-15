import express from "express";
import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";
import {
  getAdminDashboard,
  getUsers,
  getUserById,
  deleteUser,
  getBooks,
  getBookById,
  deleteBookAdmin,
  getAnalytics,
  getAiUsage,
  getReports,
} from "../controllers/adminController.js";

const router = express.Router();

// Every route below requires: valid JWT (protect) + admin role (adminOnly).
router.use(protect, adminOnly);

router.get("/dashboard", getAdminDashboard);

router.get("/users", getUsers);
router.get("/users/:userId", getUserById);
router.delete("/users/:userId", deleteUser);

router.get("/books", getBooks);
router.get("/books/:bookId", getBookById);
router.delete("/books/:bookId", deleteBookAdmin);

router.get("/analytics", getAnalytics);
router.get("/ai-usage", getAiUsage);
router.get("/reports", getReports);

export default router;
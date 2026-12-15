import mongoose from "mongoose";
import fs from "fs/promises";
import User from "../models/User.js";
import Book from "../models/Book.js";
import Chat from "../models/Chat.js";
import Quiz from "../models/Quiz.js";
import QuizResult from "../models/QuizResult.js";
import Flashcard from "../models/Flashcard.js";
import Bookmark from "../models/Bookmark.js";
import StudyStreak from "../models/StudyStreak.js";

const safeUnlink = async (filePath) => {
  try {
    await fs.unlink(filePath);
  } catch (cleanupError) {
    if (process.env.NODE_ENV === "development") {
      console.error("File cleanup failed:", cleanupError.message);
    }
  }
};

const parsePagination = (req) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

// emailVerified is not stored on the User schema in this project — always null.
const buildSafeUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
  emailVerified: null,
});

const buildAdminBookResponse = (book) => {
  const owner =
    book.user && typeof book.user === "object" && book.user.name !== undefined
      ? { _id: book.user._id, name: book.user.name, email: book.user.email }
      : { _id: book.user };

  return {
    _id: book._id,
    title: book.title,
    originalFileName: book.originalName,
    fileType: book.fileType,
    mimeType: book.mimeType,
    fileSize: book.fileSize,
    processingStatus: book.status,
    totalWords: book.totalWords,
    totalChunks: book.totalChunks,
    totalCharacters: book.totalCharacters,
    studyMaterialStatus: book.studyMaterialStatus,
    notesStatus: book.notesStatus,
    processedAt: book.processedAt,
    owner,
    createdAt: book.createdAt,
    updatedAt: book.updatedAt,
  };
};

// @desc    Basic secure admin dashboard placeholder
// @route   GET /api/admin/dashboard
// @access  Private/Admin
export const getAdminDashboard = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      message: "Admin dashboard",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List students/admins with safe fields + basic activity counts
// @route   GET /api/admin/users?page=&limit=&role=&search=
// @access  Private/Admin
export const getUsers = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req);

    const roleFilter = ["student", "admin"].includes(req.query.role) ? req.query.role : null;
    const searchTerm = typeof req.query.search === "string" ? req.query.search.trim() : "";

    const match = {};
    if (roleFilter) match.role = roleFilter;
    if (searchTerm) {
      const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      match.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
      ];
    }

    const [total, users] = await Promise.all([
      User.countDocuments(match),
      User.aggregate([
        { $match: match },
        { $sort: { createdAt: -1 } },
        { $skip: skip },
        { $limit: limit },
        {
          $lookup: {
            from: "books",
            localField: "_id",
            foreignField: "user",
            as: "books",
          },
        },
        {
          $lookup: {
            from: "quizresults",
            localField: "_id",
            foreignField: "userId",
            as: "quizResults",
          },
        },
        {
          $project: {
            name: 1,
            email: 1,
            role: 1,
            createdAt: 1,
            bookCount: { $size: "$books" },
            quizAttempts: { $size: "$quizResults" },
            averageQuizScore: {
              $cond: [
                { $gt: [{ $size: "$quizResults" }, 0] },
                { $avg: "$quizResults.percentage" },
                null,
              ],
            },
          },
        },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      users: users.map((u) => ({
        ...buildSafeUserResponse(u),
        bookCount: u.bookCount,
        quizAttempts: u.quizAttempts,
        averageQuizScore:
          typeof u.averageQuizScore === "number" ? Number(u.averageQuizScore.toFixed(2)) : null,
      })),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
      notTracked: [{ field: "emailVerified", reason: "No emailVerified field exists on the User schema." }],
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get one user's safe profile + detailed activity
// @route   GET /api/admin/users/:userId
// @access  Private/Admin
export const getUserById = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    const user = await User.findById(userId).select("name email role createdAt updatedAt");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    const [bookCount, quizStats, recentQuizResults, streak] = await Promise.all([
      Book.countDocuments({ user: user._id }),
      QuizResult.aggregate([
        { $match: { userId: user._id } },
        { $group: { _id: null, count: { $sum: 1 }, avgScore: { $avg: "$percentage" } } },
      ]),
      QuizResult.find({ userId: user._id })
        .select("percentage difficulty createdAt")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      StudyStreak.findOne({ userId: user._id })
        .select("currentStreak longestStreak lastStudyDate")
        .lean(),
    ]);

    const quizAttempts = quizStats[0]?.count || 0;
    const averageQuizScore = quizStats[0] ? Number(quizStats[0].avgScore.toFixed(2)) : null;

    return res.status(200).json({
      success: true,
      user: {
        ...buildSafeUserResponse(user),
        updatedAt: user.updatedAt,
        stats: {
          bookCount,
          quizAttempts,
          averageQuizScore,
          recentQuizResults: recentQuizResults.map((r) => ({
            percentage: r.percentage,
            difficulty: r.difficulty,
            submittedAt: r.createdAt,
          })),
          studyStreak: streak
            ? {
                currentStreak: streak.currentStreak,
                longestStreak: streak.longestStreak,
                lastStudyDate: streak.lastStudyDate,
              }
            : null,
        },
      },
      notTracked: [{ field: "emailVerified", reason: "No emailVerified field exists on the User schema." }],
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a student and all associated data
// @route   DELETE /api/admin/users/:userId
// @access  Private/Admin
export const deleteUser = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: "Invalid user id." });
    }

    if (userId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own admin account.",
      });
    }

    const targetUser = await User.findById(userId);

    if (!targetUser) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    if (targetUser.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Deleting other admin accounts is not supported.",
      });
    }

    const books = await Book.find({ user: targetUser._id }).select("filePath").lean();

    await Promise.all([
      Chat.deleteMany({ userId: targetUser._id }),
      Quiz.deleteMany({ userId: targetUser._id }),
      QuizResult.deleteMany({ userId: targetUser._id }),
      Flashcard.deleteMany({ userId: targetUser._id }),
      Bookmark.deleteMany({ userId: targetUser._id }),
      StudyStreak.deleteMany({ userId: targetUser._id }),
      Book.deleteMany({ user: targetUser._id }),
    ]);

    await Promise.all(books.map((b) => (b.filePath ? safeUnlink(b.filePath) : Promise.resolve())));

    await User.deleteOne({ _id: targetUser._id });

    return res.status(200).json({
      success: true,
      message: "User and all associated data deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List all uploaded books (safe fields only)
// @route   GET /api/admin/books?page=&limit=&status=
// @access  Private/Admin
export const getBooks = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req);

    const statusFilter = ["uploaded", "processing", "completed", "failed"].includes(req.query.status)
      ? req.query.status
      : null;

    const match = {};
    if (statusFilter) match.status = statusFilter;

     // --- Phase 11.6 Part 2 addition: title/originalName search, same escape pattern as getUsers ---
    if (searchTerm) {
      const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      match.$or = [
        { title: { $regex: escaped, $options: "i" } },
        { originalName: { $regex: escaped, $options: "i" } },
      ];
    }
    // --- End addition ---

    const [total, books] = await Promise.all([
      Book.countDocuments(match),
      Book.find(match)
        .select(
          "title originalName fileType mimeType fileSize status totalWords totalChunks studyMaterialStatus notesStatus processedAt createdAt updatedAt user"
        )
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      books: books.map(buildAdminBookResponse),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get one book's safe metadata
// @route   GET /api/admin/books/:bookId
// @access  Private/Admin
export const getBookById = async (req, res, next) => {
  try {
    const { bookId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(404).json({ success: false, message: "Textbook not found." });
    }

    const book = await Book.findById(bookId)
      .select(
        "title originalName fileType mimeType fileSize status totalWords totalChunks totalCharacters studyMaterialStatus notesStatus processedAt createdAt updatedAt user"
      )
      .populate("user", "name email")
      .lean();

    if (!book) {
      return res.status(404).json({ success: false, message: "Textbook not found." });
    }

    return res.status(200).json({
      success: true,
      book: buildAdminBookResponse(book),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete any book + its dependent records + its file
// @route   DELETE /api/admin/books/:bookId
// @access  Private/Admin
export const deleteBookAdmin = async (req, res, next) => {
  try {
    const { bookId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({ success: false, message: "Invalid textbook id." });
    }

    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({ success: false, message: "Textbook not found." });
    }

    await Promise.all([
      Chat.deleteMany({ bookId: book._id }),
      Quiz.deleteMany({ bookId: book._id }),
      QuizResult.deleteMany({ bookId: book._id }),
      Flashcard.deleteMany({ bookId: book._id }),
      Bookmark.deleteMany({ bookId: book._id }),
    ]);

    if (book.filePath) {
      await safeUnlink(book.filePath);
    }

    await Book.deleteOne({ _id: book._id });

    return res.status(200).json({
      success: true,
      message: "Textbook deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Platform-wide aggregate analytics
// @route   GET /api/admin/analytics
// @access  Private/Admin
export const getAnalytics = async (req, res, next) => {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const [
      totalStudents,
      totalBooks,
      totalQuizzes,
      totalQuizAttempts,
      totalFlashcards,
      totalBookmarks,
      activeStudents,
      avgScoreResult,
      booksOverTime,
      quizActivityOverTime,
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      Book.countDocuments(),
      Quiz.countDocuments(),
      QuizResult.countDocuments(),
      Flashcard.countDocuments(),
      Bookmark.countDocuments(),
      StudyStreak.countDocuments({ lastStudyDate: { $gte: sevenDaysAgo } }),
      QuizResult.aggregate([{ $group: { _id: null, avgScore: { $avg: "$percentage" } } }]),
      Book.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      QuizResult.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      analytics: {
        totalStudents,
        totalBooks,
        totalQuizzes,
        totalQuizAttempts,
        totalFlashcards,
        totalBookmarks,
        activeStudents,
        activeStudentsWindow: "Students with StudyStreak.lastStudyDate in the last 7 days",
        averageQuizScore: avgScoreResult[0] ? Number(avgScoreResult[0].avgScore.toFixed(2)) : null,
        booksUploadedOverTime: booksOverTime.map((d) => ({ date: d._id, count: d.count })),
        quizActivityOverTime: quizActivityOverTime.map((d) => ({ date: d._id, count: d.count })),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    AI feature usage counters
// @route   GET /api/admin/ai-usage
// @access  Private/Admin
export const getAiUsage = async (req, res, next) => {
  try {
    const [chatQuestions, quizGenerations, flashcardGenerations, studyMaterialGenerations, notesGenerations] =
      await Promise.all([
        Chat.countDocuments(),
        Quiz.countDocuments(),
        Flashcard.countDocuments(),
        Book.countDocuments({ studyMaterialStatus: "completed" }),
        Book.countDocuments({ notesStatus: "completed" }),
      ]);

    return res.status(200).json({
      success: true,
      aiUsage: {
        chatQuestions,
        quizGenerations,
        flashcardGenerations,
        studyMaterialGenerations,
        notesGenerations,
        voiceUsage: null,
      },
      notTracked: [
        {
          metric: "voiceUsage",
          reason:
            "No voice-usage model/counter exists in the current project (Phase 11.2 stores generated audio but not a usage count). Add a persisted counter or log entry to enable this metric in a future phase.",
        },
      ],
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Chart-ready platform reports (last 30 days)
// @route   GET /api/admin/reports
// @access  Private/Admin
export const getReports = async (req, res, next) => {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const dailyGroup = (dateField = "createdAt") => [
      { $match: { [dateField]: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: `$${dateField}` } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ];

    const [userGrowth, bookUploads, quizActivity, chatActivity, avgQuizPerformance] = await Promise.all([
      User.aggregate(dailyGroup()),
      Book.aggregate(dailyGroup()),
      QuizResult.aggregate(dailyGroup()),
      Chat.aggregate(dailyGroup()),
      QuizResult.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            avgScore: { $avg: "$percentage" },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const toSeries = (rows) => rows.map((r) => ({ date: r._id, count: r.count }));

    return res.status(200).json({
      success: true,
      reports: {
        userGrowth: toSeries(userGrowth),
        bookUploads: toSeries(bookUploads),
        quizActivity: toSeries(quizActivity),
        aiActivity: {
          chatQuestions: toSeries(chatActivity),
        },
        averageQuizPerformance: avgQuizPerformance.map((r) => ({
          date: r._id,
          averageScore: Number(r.avgScore.toFixed(2)),
        })),
      },
      notTracked: [
        {
          metric: "voice activity report",
          reason: "No voice usage model exists in the current project.",
        },
      ],
    });
  } catch (error) {
    next(error);
  }
};
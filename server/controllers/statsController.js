import Flashcard from "../models/Flashcard.js";
import Bookmark from "../models/Bookmark.js";
import Book from "../models/Book.js";
import StudyStreak from "../models/StudyStreak.js";
import QuizResult from "../models/QuizResult.js";

// @desc    Get aggregated study statistics for the logged-in student
// @route   GET /api/stats
// @access  Private
export const getStudyStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      totalFlashcards,
      learnedFlashcards,
      totalBookmarks,
      booksCompleted,
      streak,
      quizAgg,
    ] = await Promise.all([
      Flashcard.countDocuments({ userId }),
      Flashcard.countDocuments({ userId, learned: true }),
      Bookmark.countDocuments({ userId }),
      Book.countDocuments({ user: userId, status: "completed" }),
      StudyStreak.findOne({ userId }),
      QuizResult.aggregate([
        { $match: { userId } },
        { $group: { _id: null, avgPercentage: { $avg: "$percentage" } } },
      ]),
    ]);

    const averageQuizScore =
      quizAgg.length > 0 && typeof quizAgg[0].avgPercentage === "number"
        ? Math.round(quizAgg[0].avgPercentage)
        : 0;

    return res.status(200).json({
      success: true,
      stats: {
        totalFlashcards,
        learnedFlashcards,
        totalBookmarks,
        booksCompleted,
        currentStreak: streak ? streak.currentStreak : 0,
        longestStreak: streak ? streak.longestStreak : 0,
        averageQuizScore, // in percentage (0-100)
      },
    });
  } catch (error) {
    next(error);
  }
};
import {
  getStudentBooks,
  getRecentChats,
  getQuizHistoryForDashboard,
  getDashboardStats,
  getWeakTopics,
} from "../services/dashboardService.js";

// @desc    Get the authenticated student's complete dashboard data
// @route   GET /api/dashboard
// @access  Private
export const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [stats, books, recentChats, quizHistory, weakTopics] = await Promise.all([
      getDashboardStats(userId),
      getStudentBooks(userId),
      getRecentChats(userId),
      getQuizHistoryForDashboard(userId),
      getWeakTopics(userId),
    ]);

    return res.status(200).json({
      success: true,
      dashboard: {
        stats,
        books,
        recentChats,
        quizHistory,
        weakTopics,
      },
    });
  } catch (error) {
    next(error);
  }
};

export default { getDashboard };
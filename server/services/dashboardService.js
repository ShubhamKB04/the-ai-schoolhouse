import mongoose from "mongoose";
import Book from "../models/Book.js";
import Chat from "../models/Chat.js";
import QuizResult from "../models/QuizResult.js";

const RECENT_CHATS_LIMIT = 5;
const QUIZ_HISTORY_LIMIT = 10;
const WEAK_TOPICS_LIMIT = 5;
const DASHBOARD_BOOKS_LIMIT = 50;
const CHAT_PREVIEW_LENGTH = 160;

const truncate = (text, maxLength) => {
  if (typeof text !== "string") return "";
  return text.length > maxLength ? `${text.slice(0, maxLength).trim()}...` : text;
};

const buildDashboardBook = (book) => ({
  bookId: book._id.toString(),
  title: book.title,
  originalFileName: book.originalName,
  fileType: book.fileType,
  fileSize: book.fileSize,
  processingStatus: book.status,
  totalWords: book.totalWords,
  totalChunks: book.totalChunks,
  uploadedAt: book.createdAt,
  processedAt: book.processedAt,
  studyMaterialStatus: book.studyMaterialStatus,
});

/**
 * Returns the authenticated student's uploaded books using only safe fields.
 * Never selects extractedText or textChunks.
 */
export const getStudentBooks = async (userId) => {
  const books = await Book.find({ user: userId })
    .select(
      "title originalName fileType fileSize status totalWords totalChunks processedAt studyMaterialStatus createdAt"
    )
    .sort({ createdAt: -1 })
    .limit(DASHBOARD_BOOKS_LIMIT)
    .lean();

  return books.map(buildDashboardBook);
};

/**
 * Returns the student's most recent chats with a truncated preview only.
 */
export const getRecentChats = async (userId) => {
  const chats = await Chat.find({ userId })
    .select("bookId question answer createdAt")
    .sort({ createdAt: -1 })
    .limit(RECENT_CHATS_LIMIT)
    .populate("bookId", "title")
    .lean();

  return chats
    .filter((chat) => chat.bookId)
    .map((chat) => ({
      bookId: chat.bookId._id.toString(),
      bookTitle: chat.bookId.title,
      question: truncate(chat.question, CHAT_PREVIEW_LENGTH),
      answerPreview: truncate(chat.answer, CHAT_PREVIEW_LENGTH),
      createdAt: chat.createdAt,
    }));
};

/**
 * Returns a bounded, dashboard-friendly slice of quiz history.
 */
export const getQuizHistoryForDashboard = async (userId) => {
  const results = await QuizResult.find({ userId })
    .select("bookId difficulty score totalQuestions percentage createdAt")
    .sort({ createdAt: -1 })
    .limit(QUIZ_HISTORY_LIMIT)
    .populate("bookId", "title")
    .lean();

  return results
    .filter((r) => r.bookId)
    .map((r) => ({
      resultId: r._id.toString(),
      bookId: r.bookId._id.toString(),
      bookTitle: r.bookId.title,
      difficulty: r.difficulty,
      score: r.score,
      totalQuestions: r.totalQuestions,
      percentage: r.percentage,
      submittedAt: r.createdAt,
    }));
};

/**
 * Calculates dashboard statistics entirely on the backend using efficient
 * count/aggregate queries. Never trusts stats supplied by the frontend.
 */
export const getDashboardStats = async (userId) => {
  const objectId = new mongoose.Types.ObjectId(userId);

  const [totalBooks, totalChats, statsAgg] = await Promise.all([
    Book.countDocuments({ user: userId }),
    Chat.countDocuments({ userId }),
    QuizResult.aggregate([
      { $match: { userId: objectId } },
      {
        $group: {
          _id: null,
          totalQuizzes: { $sum: 1 },
          averageScore: { $avg: "$percentage" },
          bestScore: { $max: "$percentage" },
        },
      },
    ]),
  ]);

  const stats = statsAgg[0] || { totalQuizzes: 0, averageScore: 0, bestScore: 0 };

  return {
    totalBooks,
    totalChats,
    totalQuizzes: stats.totalQuizzes || 0,
    averageScore: Math.round((stats.averageScore || 0) * 10) / 10,
    bestScore: Math.round(stats.bestScore || 0),
  };
};

/**
 * Calculates weak topics purely from stored QuizResult.questionResults data.
 * Never makes a new AI request. Old records without a topic field are
 * safely excluded rather than causing errors.
 */
export const getWeakTopics = async (userId) => {
  const objectId = new mongoose.Types.ObjectId(userId);

  const topics = await QuizResult.aggregate([
    { $match: { userId: objectId } },
    { $unwind: "$questionResults" },
    {
      $match: {
        "questionResults.topic": { $exists: true, $nin: [null, ""] },
      },
    },
    {
      $group: {
        _id: "$questionResults.topic",
        attempts: { $sum: 1 },
        incorrectAnswers: {
          $sum: { $cond: [{ $eq: ["$questionResults.isCorrect", false] }, 1, 0] },
        },
      },
    },
    { $match: { incorrectAnswers: { $gt: 0 } } },
    {
      $project: {
        _id: 0,
        topic: "$_id",
        attempts: 1,
        incorrectAnswers: 1,
        accuracy: {
          $round: [
            {
              $multiply: [
                {
                  $divide: [
                    { $subtract: ["$attempts", "$incorrectAnswers"] },
                    "$attempts",
                  ],
                },
                100,
              ],
            },
            0,
          ],
        },
      },
    },
    { $sort: { accuracy: 1, incorrectAnswers: -1 } },
    { $limit: WEAK_TOPICS_LIMIT },
  ]);

  return topics;
};

export default {
  getStudentBooks,
  getRecentChats,
  getQuizHistoryForDashboard,
  getDashboardStats,
  getWeakTopics,
};
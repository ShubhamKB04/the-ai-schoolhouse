// import mongoose from "mongoose";
// import Book from "../models/Book.js";
// import Quiz from "../models/Quiz.js";
// import QuizResult from "../models/QuizResult.js";
// import {
//   generateQuizQuestions,
//   sanitizeQuizForClient,
//   gradeQuizSubmission,
//   generateFeedback,
// } from "../services/quizService.js";

// const ALLOWED_QUESTION_COUNTS = [5, 10, 15, 20];
// const ALLOWED_DIFFICULTIES = ["easy", "medium", "hard"];
// const RESULTS_LIST_LIMIT = 20;

// // @desc    Generate a new MCQ quiz from an owned, processed textbook
// // @route   POST /api/quiz/generate
// // @access  Private
// export const generateQuiz = async (req, res, next) => {
//   try {
//     const { bookId, numberOfQuestions, difficulty } = req.body;

//     if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
//       return res.status(400).json({
//         success: false,
//         message: "A valid bookId is required.",
//       });
//     }

//     if (!ALLOWED_DIFFICULTIES.includes(difficulty)) {
//       return res.status(400).json({
//         success: false,
//         message: "Difficulty must be easy, medium, or hard.",
//       });
//     }

//     const parsedCount = Number(numberOfQuestions);
//     if (!ALLOWED_QUESTION_COUNTS.includes(parsedCount)) {
//       return res.status(400).json({
//         success: false,
//         message: "Number of questions must be 5, 10, 15, or 20.",
//       });
//     }

//     const book = await Book.findById(bookId);

//     if (!book) {
//       return res.status(404).json({
//         success: false,
//         message: "Textbook not found.",
//       });
//     }

//     if (book.user.toString() !== req.user._id.toString()) {
//       return res.status(403).json({
//         success: false,
//         message: "You are not authorized to generate a quiz for this textbook.",
//       });
//     }

//     if (book.status !== "completed") {
//       return res.status(400).json({
//         success: false,
//         message: "This textbook has not finished processing yet.",
//       });
//     }

//     if (!Array.isArray(book.textChunks) || book.textChunks.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: "Textbook content is unavailable for this book.",
//       });
//     }

//     let questions;
//     try {
//       questions = await generateQuizQuestions(book.textChunks, parsedCount, difficulty);
//     } catch (aiError) {
//       const statusCode = aiError.statusCode || 500;
//       return res.status(statusCode).json({
//         success: false,
//         message: aiError.message || "Quiz generation failed. Please try again.",
//       });
//     }

//     let quiz;
//     try {
//       quiz = await Quiz.create({
//         bookId: book._id,
//         userId: req.user._id,
//         difficulty,
//         numberOfQuestions: parsedCount,
//         questions,
//         generationStatus: "completed",
//       });
//     } catch (dbError) {
//       return next(dbError);
//     }

//     return res.status(200).json({
//       success: true,
//       quiz: sanitizeQuizForClient(quiz),
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Grade a quiz submission on the backend and save the result
// // @route   POST /api/quiz/submit
// // @access  Private
// export const submitQuiz = async (req, res, next) => {
//   try {
//     const { quizId, answers } = req.body;

//     if (!quizId || !mongoose.Types.ObjectId.isValid(quizId)) {
//       return res.status(400).json({
//         success: false,
//         message: "A valid quizId is required.",
//       });
//     }

//     if (!Array.isArray(answers)) {
//       return res.status(400).json({
//         success: false,
//         message: "Answers must be provided as an array.",
//       });
//     }

//     const seenQuestionIds = new Set();
//     for (const ans of answers) {
//       if (
//         !ans ||
//         typeof ans.questionId !== "string" ||
//         typeof ans.selectedOptionId !== "string"
//       ) {
//         return res.status(400).json({
//           success: false,
//           message: "Each answer must include a questionId and selectedOptionId.",
//         });
//       }
//       if (seenQuestionIds.has(ans.questionId)) {
//         return res.status(400).json({
//           success: false,
//           message: "Duplicate question answers are not allowed.",
//         });
//       }
//       seenQuestionIds.add(ans.questionId);
//     }

//     const quiz = await Quiz.findById(quizId);

//     if (!quiz) {
//       return res.status(404).json({
//         success: false,
//         message: "Quiz not found.",
//       });
//     }

//     if (quiz.userId.toString() !== req.user._id.toString()) {
//       return res.status(403).json({
//         success: false,
//         message: "You are not authorized to submit this quiz.",
//       });
//     }

//     if (quiz.isSubmitted) {
//       return res.status(409).json({
//         success: false,
//         message: "This quiz has already been submitted. Please generate a new quiz to retake it.",
//       });
//     }

//     const validQuestionIds = new Set(quiz.questions.map((q) => q.questionId));
//     const hasUnknownQuestion = answers.some((ans) => !validQuestionIds.has(ans.questionId));
//     if (hasUnknownQuestion) {
//       return res.status(400).json({
//         success: false,
//         message: "Submitted answers do not match this quiz.",
//       });
//     }

//     const grading = gradeQuizSubmission(quiz, answers);
//     const feedback = generateFeedback(grading.percentage);

//     let result;
//     try {
//       result = await QuizResult.create({
//         quizId: quiz._id,
//         bookId: quiz.bookId,
//         userId: req.user._id,
//         selectedAnswers: answers.map((a) => ({
//           questionId: a.questionId,
//           selectedOptionId: a.selectedOptionId.trim().toUpperCase(),
//         })),
//         score: grading.score,
//         totalQuestions: grading.totalQuestions,
//         correctAnswers: grading.correctAnswers,
//         incorrectAnswers: grading.incorrectAnswers,
//         percentage: grading.percentage,
//         difficulty: quiz.difficulty,
//         feedback,
//         questionResults: grading.questionResults,
//       });
//     } catch (dbError) {
//       if (dbError.code === 11000) {
//         return res.status(409).json({
//           success: false,
//           message: "This quiz has already been submitted.",
//         });
//       }
//       return next(dbError);
//     }

//     quiz.isSubmitted = true;
//     await quiz.save();

//     return res.status(200).json({
//       success: true,
//       result: {
//         resultId: result._id.toString(),
//         score: result.score,
//         totalQuestions: result.totalQuestions,
//         correctAnswers: result.correctAnswers,
//         incorrectAnswers: result.incorrectAnswers,
//         percentage: result.percentage,
//         feedback: result.feedback,
//         questionResults: result.questionResults,
//       },
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    List the authenticated user's quiz results, newest first
// // @route   GET /api/quiz/results
// // @access  Private
// export const getQuizResults = async (req, res, next) => {
//   try {
//     const results = await QuizResult.find({ userId: req.user._id })
//       .sort({ createdAt: -1 })
//       .limit(RESULTS_LIST_LIMIT)
//       .populate("bookId", "title")
//       .lean();

//     const formatted = results.map((r) => ({
//       resultId: r._id.toString(),
//       quizId: r.quizId.toString(),
//       bookId: r.bookId?._id ? r.bookId._id.toString() : r.bookId.toString(),
//       bookTitle: r.bookId?.title || "",
//       difficulty: r.difficulty,
//       score: r.score,
//       totalQuestions: r.totalQuestions,
//       correctAnswers: r.correctAnswers,
//       incorrectAnswers: r.incorrectAnswers,
//       percentage: r.percentage,
//       submittedAt: r.submittedAt,
//     }));

//     return res.status(200).json({
//       success: true,
//       results: formatted,
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Get full graded detail for a single quiz result (includes answers)
// // @route   GET /api/quiz/results/:resultId
// // @access  Private
// export const getQuizResultById = async (req, res, next) => {
//   try {
//     const { resultId } = req.params;

//     if (!mongoose.Types.ObjectId.isValid(resultId)) {
//       return res.status(404).json({
//         success: false,
//         message: "Result not found.",
//       });
//     }

//     const result = await QuizResult.findById(resultId).populate("bookId", "title").lean();

//     if (!result) {
//       return res.status(404).json({
//         success: false,
//         message: "Result not found.",
//       });
//     }

//     if (result.userId.toString() !== req.user._id.toString()) {
//       return res.status(403).json({
//         success: false,
//         message: "You are not authorized to view this result.",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       result: {
//         resultId: result._id.toString(),
//         quizId: result.quizId.toString(),
//         bookId: result.bookId?._id ? result.bookId._id.toString() : result.bookId.toString(),
//         bookTitle: result.bookId?.title || "",
//         difficulty: result.difficulty,
//         score: result.score,
//         totalQuestions: result.totalQuestions,
//         correctAnswers: result.correctAnswers,
//         incorrectAnswers: result.incorrectAnswers,
//         percentage: result.percentage,
//         feedback: result.feedback,
//         questionResults: result.questionResults,
//         submittedAt: result.submittedAt,
//       },
//     });
//   } catch (error) {
//     next(error);
//   }
// };







import mongoose from "mongoose";
import Book from "../models/Book.js";
import Quiz from "../models/Quiz.js";
import QuizResult from "../models/QuizResult.js";
import {
  generateQuizQuestions,
  sanitizeQuizForClient,
  gradeQuizSubmission,
  generateFeedback,
} from "../services/quizService.js";
import { getUserPersonalization } from "../prompts/personalizationHelper.js";

const ALLOWED_QUESTION_COUNTS = [5, 10, 15, 20];
const ALLOWED_DIFFICULTIES = ["easy", "medium", "hard"];
const RESULTS_LIST_LIMIT = 20;

// @desc    Generate a new MCQ quiz from an owned, processed textbook
// @route   POST /api/quiz/generate
// @access  Private
export const generateQuiz = async (req, res, next) => {
  try {
    const { bookId, numberOfQuestions, difficulty } = req.body;

    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        message: "A valid bookId is required.",
      });
    }

    if (!ALLOWED_DIFFICULTIES.includes(difficulty)) {
      return res.status(400).json({
        success: false,
        message: "Difficulty must be easy, medium, or hard.",
      });
    }

    const parsedCount = Number(numberOfQuestions);
    if (!ALLOWED_QUESTION_COUNTS.includes(parsedCount)) {
      return res.status(400).json({
        success: false,
        message: "Number of questions must be 5, 10, 15, or 20.",
      });
    }

    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Textbook not found.",
      });
    }

    if (book.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to generate a quiz for this textbook.",
      });
    }

    if (book.status !== "completed") {
      return res.status(400).json({
        success: false,
        message: "This textbook has not finished processing yet.",
      });
    }

    if (!Array.isArray(book.textChunks) || book.textChunks.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Textbook content is unavailable for this book.",
      });
    }

    // --- Phase 11.4 Part 1B: inject teacher personality + language ---
    const personalization = await getUserPersonalization(req.user._id);
    // --- End Phase 11.4 Part 1B ---

    let questions;
    try {
      questions = await generateQuizQuestions(
        book.textChunks,
        parsedCount,
        difficulty,
        personalization
      );
    } catch (aiError) {
      const statusCode = aiError.statusCode || 500;
      return res.status(statusCode).json({
        success: false,
        message: aiError.message || "Quiz generation failed. Please try again.",
      });
    }

    let quiz;
    try {
      quiz = await Quiz.create({
        bookId: book._id,
        userId: req.user._id,
        difficulty,
        numberOfQuestions: parsedCount,
        questions,
        generationStatus: "completed",
      });
    } catch (dbError) {
      return next(dbError);
    }

    return res.status(200).json({
      success: true,
      quiz: sanitizeQuizForClient(quiz),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Grade a quiz submission on the backend and save the result
// @route   POST /api/quiz/submit
// @access  Private
export const submitQuiz = async (req, res, next) => {
  try {
    const { quizId, answers } = req.body;

    if (!quizId || !mongoose.Types.ObjectId.isValid(quizId)) {
      return res.status(400).json({
        success: false,
        message: "A valid quizId is required.",
      });
    }

    if (!Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: "Answers must be provided as an array.",
      });
    }

    const seenQuestionIds = new Set();
    for (const ans of answers) {
      if (
        !ans ||
        typeof ans.questionId !== "string" ||
        typeof ans.selectedOptionId !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "Each answer must include a questionId and selectedOptionId.",
        });
      }
      if (seenQuestionIds.has(ans.questionId)) {
        return res.status(400).json({
          success: false,
          message: "Duplicate question answers are not allowed.",
        });
      }
      seenQuestionIds.add(ans.questionId);
    }

    const quiz = await Quiz.findById(quizId);

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: "Quiz not found.",
      });
    }

    if (quiz.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to submit this quiz.",
      });
    }

    if (quiz.isSubmitted) {
      return res.status(409).json({
        success: false,
        message: "This quiz has already been submitted. Please generate a new quiz to retake it.",
      });
    }

    const validQuestionIds = new Set(quiz.questions.map((q) => q.questionId));
    const hasUnknownQuestion = answers.some((ans) => !validQuestionIds.has(ans.questionId));
    if (hasUnknownQuestion) {
      return res.status(400).json({
        success: false,
        message: "Submitted answers do not match this quiz.",
      });
    }

    const grading = gradeQuizSubmission(quiz, answers);
    const feedback = generateFeedback(grading.percentage);

    let result;
    try {
      result = await QuizResult.create({
        quizId: quiz._id,
        bookId: quiz.bookId,
        userId: req.user._id,
        selectedAnswers: answers.map((a) => ({
          questionId: a.questionId,
          selectedOptionId: a.selectedOptionId.trim().toUpperCase(),
        })),
        score: grading.score,
        totalQuestions: grading.totalQuestions,
        correctAnswers: grading.correctAnswers,
        incorrectAnswers: grading.incorrectAnswers,
        percentage: grading.percentage,
        difficulty: quiz.difficulty,
        feedback,
        questionResults: grading.questionResults,
      });
    } catch (dbError) {
      if (dbError.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "This quiz has already been submitted.",
        });
      }
      return next(dbError);
    }

    quiz.isSubmitted = true;
    await quiz.save();

    return res.status(200).json({
      success: true,
      result: {
        resultId: result._id.toString(),
        score: result.score,
        totalQuestions: result.totalQuestions,
        correctAnswers: result.correctAnswers,
        incorrectAnswers: result.incorrectAnswers,
        percentage: result.percentage,
        feedback: result.feedback,
        questionResults: result.questionResults,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List the authenticated user's quiz results, newest first
// @route   GET /api/quiz/results
// @access  Private
export const getQuizResults = async (req, res, next) => {
  try {
    const results = await QuizResult.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(RESULTS_LIST_LIMIT)
      .populate("bookId", "title")
      .lean();

    const formatted = results.map((r) => ({
      resultId: r._id.toString(),
      quizId: r.quizId.toString(),
      bookId: r.bookId?._id ? r.bookId._id.toString() : r.bookId.toString(),
      bookTitle: r.bookId?.title || "",
      difficulty: r.difficulty,
      score: r.score,
      totalQuestions: r.totalQuestions,
      correctAnswers: r.correctAnswers,
      incorrectAnswers: r.incorrectAnswers,
      percentage: r.percentage,
      submittedAt: r.submittedAt,
    }));

    return res.status(200).json({
      success: true,
      results: formatted,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get full graded detail for a single quiz result (includes answers)
// @route   GET /api/quiz/results/:resultId
// @access  Private
export const getQuizResultById = async (req, res, next) => {
  try {
    const { resultId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(resultId)) {
      return res.status(404).json({
        success: false,
        message: "Result not found.",
      });
    }

    const result = await QuizResult.findById(resultId).populate("bookId", "title").lean();

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Result not found.",
      });
    }

    if (result.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view this result.",
      });
    }

    return res.status(200).json({
      success: true,
      result: {
        resultId: result._id.toString(),
        quizId: result.quizId.toString(),
        bookId: result.bookId?._id ? result.bookId._id.toString() : result.bookId.toString(),
        bookTitle: result.bookId?.title || "",
        difficulty: result.difficulty,
        score: result.score,
        totalQuestions: result.totalQuestions,
        correctAnswers: result.correctAnswers,
        incorrectAnswers: result.incorrectAnswers,
        percentage: result.percentage,
        feedback: result.feedback,
        questionResults: result.questionResults,
        submittedAt: result.submittedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};
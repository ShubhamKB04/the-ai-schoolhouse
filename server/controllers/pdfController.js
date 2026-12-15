import mongoose from "mongoose";
import Book from "../models/Book.js";
import QuizResult from "../models/QuizResult.js";
import {
  generateNotesPdf,
  generateStudyMaterialPdf,
  generateQuizResultPdf,
  cleanupTempPdf,
} from "../services/pdfService.js";

// Streams a generated PDF file to the client, then ALWAYS deletes the temp
// file afterwards — whether the download succeeded or failed.
const streamAndCleanup = (res, next, filePath, downloadFileName) => {
  res.download(filePath, downloadFileName, (err) => {
    cleanupTempPdf(filePath);

    if (err && !res.headersSent) {
      next(err);
    }
  });
};

// @desc    Download AI Notes as PDF
// @route   GET /api/pdf/notes/:bookId
// @access  Private
export const downloadNotesPdf = async (req, res, next) => {
  try {
    const { bookId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(404).json({ success: false, message: "Textbook not found." });
    }

    const book = await Book.findById(bookId).select("title user notes notesStatus");

    if (!book) {
      return res.status(404).json({ success: false, message: "Textbook not found." });
    }

    if (book.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access notes for this textbook.",
      });
    }

    if (book.notesStatus !== "completed") {
      return res.status(400).json({
        success: false,
        message: "Notes have not been generated for this textbook yet.",
      });
    }

    const { filePath, downloadFileName } = await generateNotesPdf({
      title: book.title,
      notes: book.notes,
    });

    streamAndCleanup(res, next, filePath, downloadFileName);
  } catch (error) {
    next(error);
  }
};

// @desc    Download Study Material ("Study Summary") as PDF
// @route   GET /api/pdf/summary/:bookId
// @access  Private
export const downloadStudyMaterialPdf = async (req, res, next) => {
  try {
    const { bookId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(404).json({ success: false, message: "Textbook not found." });
    }

    const book = await Book.findById(bookId).select(
      "title user studyMaterial studyMaterialStatus"
    );

    if (!book) {
      return res.status(404).json({ success: false, message: "Textbook not found." });
    }

    if (book.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access study material for this textbook.",
      });
    }

    if (book.studyMaterialStatus !== "completed") {
      return res.status(400).json({
        success: false,
        message: "Study material has not been generated for this textbook yet.",
      });
    }

    const { filePath, downloadFileName } = await generateStudyMaterialPdf({
      title: book.title,
      studyMaterial: book.studyMaterial,
    });

    streamAndCleanup(res, next, filePath, downloadFileName);
  } catch (error) {
    next(error);
  }
};

// @desc    Download a Quiz Result as PDF
// @route   GET /api/pdf/result/:resultId
// @access  Private
export const downloadQuizResultPdf = async (req, res, next) => {
  try {
    const { resultId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(resultId)) {
      return res.status(404).json({ success: false, message: "Quiz result not found." });
    }

    const quizResult = await QuizResult.findById(resultId);

    if (!quizResult) {
      return res.status(404).json({ success: false, message: "Quiz result not found." });
    }

    if (quizResult.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this quiz result.",
      });
    }

    // Book title is cosmetic only — ownership was already verified via
    // quizResult.userId above, so a missing/renamed book is not an error.
    const book = await Book.findById(quizResult.bookId).select("title");
    const bookTitle = book ? book.title : "Textbook";

    const { filePath, downloadFileName } = await generateQuizResultPdf({
      bookTitle,
      quizResult,
    });

    streamAndCleanup(res, next, filePath, downloadFileName);
  } catch (error) {
    next(error);
  }
};
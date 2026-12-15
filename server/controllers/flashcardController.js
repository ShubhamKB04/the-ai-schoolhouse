// import mongoose from "mongoose";
// import Book from "../models/Book.js";
// import Flashcard from "../models/Flashcard.js";
// import { generateFlashcardsFromChunks } from "../services/flashcardService.js";

// const ALLOWED_COUNTS = [5, 10, 15, 20];

// const sanitizeFlashcardForClient = (card) => ({
//   id: card._id.toString(),
//   bookId: card.bookId.toString(),
//   question: card.question,
//   answer: card.answer,
//   topic: card.topic,
//   difficulty: card.difficulty,
//   learned: card.learned,
//   createdAt: card.createdAt,
// });

// // @desc    Generate AI flashcards from an owned, processed textbook
// // @route   POST /api/flashcards/generate
// // @access  Private
// export const generateFlashcards = async (req, res, next) => {
//   try {
//     const { bookId, count } = req.body;

//     if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
//       return res.status(400).json({
//         success: false,
//         message: "A valid bookId is required.",
//       });
//     }

//     const parsedCount = Number(count);
//     if (!ALLOWED_COUNTS.includes(parsedCount)) {
//       return res.status(400).json({
//         success: false,
//         message: "Count must be 5, 10, 15, or 20.",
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
//         message: "You are not authorized to generate flashcards for this textbook.",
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

//     let generated;
//     try {
//       generated = await generateFlashcardsFromChunks(book.textChunks, parsedCount);
//     } catch (aiError) {
//       const statusCode = aiError.statusCode || 500;
//       return res.status(statusCode).json({
//         success: false,
//         message: aiError.message || "Flashcard generation failed. Please try again.",
//       });
//     }

//     let createdCards;
//     try {
//       const docs = generated.map((card) => ({
//         ...card,
//         bookId: book._id,
//         userId: req.user._id,
//       }));
//       createdCards = await Flashcard.insertMany(docs);
//     } catch (dbError) {
//       return next(dbError);
//     }

//     return res.status(200).json({
//       success: true,
//       flashcards: createdCards.map(sanitizeFlashcardForClient),
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Get all flashcards for an owned textbook
// // @route   GET /api/flashcards/:bookId
// // @access  Private
// export const getFlashcardsByBook = async (req, res, next) => {
//   try {
//     const { bookId } = req.params;

//     if (!mongoose.Types.ObjectId.isValid(bookId)) {
//       return res.status(400).json({
//         success: false,
//         message: "A valid bookId is required.",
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
//         message: "You are not authorized to view flashcards for this textbook.",
//       });
//     }

//     const cards = await Flashcard.find({
//       bookId: book._id,
//       userId: req.user._id,
//     }).sort({ createdAt: -1 });

//     return res.status(200).json({
//       success: true,
//       flashcards: cards.map(sanitizeFlashcardForClient),
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Mark a flashcard as learned / not learned
// // @route   PATCH /api/flashcards/:id/learned
// // @access  Private
// export const updateFlashcardLearned = async (req, res, next) => {
//   try {
//     const { id } = req.params;
//     const { learned } = req.body;

//     if (!mongoose.Types.ObjectId.isValid(id)) {
//       return res.status(400).json({
//         success: false,
//         message: "A valid flashcard id is required.",
//       });
//     }

//     if (typeof learned !== "boolean") {
//       return res.status(400).json({
//         success: false,
//         message: "learned must be a boolean value.",
//       });
//     }

//     const card = await Flashcard.findById(id);

//     if (!card) {
//       return res.status(404).json({
//         success: false,
//         message: "Flashcard not found.",
//       });
//     }

//     if (card.userId.toString() !== req.user._id.toString()) {
//       return res.status(403).json({
//         success: false,
//         message: "You are not authorized to update this flashcard.",
//       });
//     }

//     card.learned = learned;
//     await card.save();

//     return res.status(200).json({
//       success: true,
//       flashcard: sanitizeFlashcardForClient(card),
//     });
//   } catch (error) {
//     next(error);
//   }
// };






import mongoose from "mongoose";
import Book from "../models/Book.js";
import Flashcard from "../models/Flashcard.js";
import { generateFlashcardsFromChunks } from "../services/flashcardService.js";
import { getUserPersonalization } from "../prompts/personalizationHelper.js";

const ALLOWED_COUNTS = [5, 10, 15, 20];

const sanitizeFlashcardForClient = (card) => ({
  id: card._id.toString(),
  bookId: card.bookId.toString(),
  question: card.question,
  answer: card.answer,
  topic: card.topic,
  difficulty: card.difficulty,
  learned: card.learned,
  createdAt: card.createdAt,
});

// @desc    Generate AI flashcards from an owned, processed textbook
// @route   POST /api/flashcards/generate
// @access  Private
export const generateFlashcards = async (req, res, next) => {
  try {
    const { bookId, count } = req.body;

    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        message: "A valid bookId is required.",
      });
    }

    const parsedCount = Number(count);
    if (!ALLOWED_COUNTS.includes(parsedCount)) {
      return res.status(400).json({
        success: false,
        message: "Count must be 5, 10, 15, or 20.",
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
        message: "You are not authorized to generate flashcards for this textbook.",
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

    let generated;
    try {
      generated = await generateFlashcardsFromChunks(book.textChunks, parsedCount, personalization);
    } catch (aiError) {
      const statusCode = aiError.statusCode || 500;
      return res.status(statusCode).json({
        success: false,
        message: aiError.message || "Flashcard generation failed. Please try again.",
      });
    }

    let createdCards;
    try {
      const docs = generated.map((card) => ({
        ...card,
        bookId: book._id,
        userId: req.user._id,
      }));
      createdCards = await Flashcard.insertMany(docs);
    } catch (dbError) {
      return next(dbError);
    }

    return res.status(200).json({
      success: true,
      flashcards: createdCards.map(sanitizeFlashcardForClient),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all flashcards for an owned textbook
// @route   GET /api/flashcards/:bookId
// @access  Private
export const getFlashcardsByBook = async (req, res, next) => {
  try {
    const { bookId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        message: "A valid bookId is required.",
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
        message: "You are not authorized to view flashcards for this textbook.",
      });
    }

    const cards = await Flashcard.find({
      bookId: book._id,
      userId: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      flashcards: cards.map(sanitizeFlashcardForClient),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark a flashcard as learned / not learned
// @route   PATCH /api/flashcards/:id/learned
// @access  Private
export const updateFlashcardLearned = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { learned } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "A valid flashcard id is required.",
      });
    }

    if (typeof learned !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "learned must be a boolean value.",
      });
    }

    const card = await Flashcard.findById(id);

    if (!card) {
      return res.status(404).json({
        success: false,
        message: "Flashcard not found.",
      });
    }

    if (card.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this flashcard.",
      });
    }

    card.learned = learned;
    await card.save();

    return res.status(200).json({
      success: true,
      flashcard: sanitizeFlashcardForClient(card),
    });
  } catch (error) {
    next(error);
  }
};
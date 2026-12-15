// import mongoose from "mongoose";
// import Book from "../models/Book.js";
// import Chat from "../models/Chat.js";
// import { answerQuestionFromChunks } from "../services/aiService.js";
// import { FALLBACK_ANSWER } from "../prompts/questionPrompt.js";

// const MAX_QUESTION_LENGTH = 1000;
// const CHAT_HISTORY_LIMIT = 50;

// const MIN_KEYWORD_LENGTH = 3;
// const MAX_CHUNKS_TO_SELECT = 5;
// const MAX_CONTEXT_CHARACTERS = 12000;

// const STOP_WORDS = new Set([
//   "a", "an", "the", "is", "are", "was", "were", "be", "been", "being", "am",
//   "do", "does", "did", "doing", "have", "has", "had", "having",
//   "i", "you", "he", "she", "it", "we", "they", "me", "him", "her", "us", "them",
//   "my", "your", "his", "its", "our", "their", "this", "that", "these", "those",
//   "and", "or", "but", "if", "then", "else", "so", "because", "as", "of", "at",
//   "by", "for", "with", "about", "against", "between", "into", "through",
//   "during", "before", "after", "above", "below", "to", "from", "up", "down",
//   "in", "out", "on", "off", "over", "under", "again", "further", "once",
//   "here", "there", "when", "where", "why", "how", "all", "any", "both", "each",
//   "few", "more", "most", "other", "some", "such", "no", "nor", "not", "only",
//   "own", "same", "than", "too", "very", "can", "will", "just", "should", "now",
//   "what", "which", "who", "whom", "could", "would", "shall", "may", "might",
//   "please", "tell", "explain", "describe", "define", "give",
// ]);

// /**
//  * Extracts unique, meaningful keywords from a student's question.
//  */
// const extractKeywords = (question) => {
//   const normalized = question
//     .toLowerCase()
//     .replace(/[^a-z0-9\s]/g, " ")
//     .replace(/\s+/g, " ")
//     .trim();

//   const words = normalized.split(" ").filter(Boolean);

//   const keywords = words.filter(
//     (word) => word.length >= MIN_KEYWORD_LENGTH && !STOP_WORDS.has(word)
//   );

//   return [...new Set(keywords)];
// };

// const scoreChunk = (chunkText, keywords) => {
//   const lowerChunk = chunkText.toLowerCase();
//   let score = 0;

//   for (const keyword of keywords) {
//     const occurrences = lowerChunk.split(keyword).length - 1;
//     score += occurrences;
//   }

//   return score;
// };

// /**
//  * Simple keyword-based relevance search over a book's textChunks.
//  * Returns only the top matching chunks (no vector DB / embeddings),
//  * preserving their original order and capped at a max total length.
//  *
//  * Exported so voiceController.js can reuse this exact selection logic
//  * for voice-asked questions — no duplicate implementation.
//  */
// export const selectRelevantChunks = (textChunks, question) => {
//   const keywords = extractKeywords(question);

//   if (keywords.length === 0) {
//     return [];
//   }

//   const candidates = textChunks
//     .map((chunk, index) => ({
//       index,
//       text: typeof chunk === "string" ? chunk.trim() : "",
//     }))
//     .filter((item) => item.text.length > 0);

//   const scored = candidates.map((item) => ({
//     ...item,
//     score: scoreChunk(item.text, keywords),
//   }));

//   const topMatches = scored
//     .filter((item) => item.score > 0)
//     .sort((a, b) => b.score - a.score)
//     .slice(0, MAX_CHUNKS_TO_SELECT)
//     // Preserve original chunk order for a coherent reading context.
//     .sort((a, b) => a.index - b.index);

//   const selected = [];
//   let totalLength = 0;

//   for (const item of topMatches) {
//     if (totalLength >= MAX_CONTEXT_CHARACTERS) break;
//     const remaining = MAX_CONTEXT_CHARACTERS - totalLength;
//     const text = item.text.length > remaining ? item.text.slice(0, remaining) : item.text;
//     selected.push(text);
//     totalLength += text.length;
//   }

//   return selected;
// };

// const buildSafeChatEntry = (chat) => ({
//   question: chat.question,
//   answer: chat.answer,
//   createdAt: chat.createdAt,
// });

// // @desc    Ask Mr. AI a question about an uploaded textbook
// // @route   POST /api/chat/ask
// // @access  Private
// export const askQuestion = async (req, res, next) => {
//   try {
//     const { bookId, question } = req.body;

//     if (!bookId) {
//       return res.status(400).json({
//         success: false,
//         message: "bookId is required.",
//       });
//     }

//     if (!mongoose.Types.ObjectId.isValid(bookId)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid bookId.",
//       });
//     }

//     if (typeof question !== "string" || !question.trim()) {
//       return res.status(400).json({
//         success: false,
//         message: "Please enter a question.",
//       });
//     }

//     const trimmedQuestion = question.trim();

//     if (trimmedQuestion.length > MAX_QUESTION_LENGTH) {
//       return res.status(400).json({
//         success: false,
//         message: `Question must be ${MAX_QUESTION_LENGTH} characters or less.`,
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
//         message: "You are not authorized to ask questions about this textbook.",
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

//     const relevantChunks = selectRelevantChunks(book.textChunks, trimmedQuestion);

//     let answer;

//     try {
//       answer =
//         relevantChunks.length === 0
//           ? FALLBACK_ANSWER
//           : await answerQuestionFromChunks(relevantChunks, trimmedQuestion);
//     } catch (aiError) {
//       const statusCode = aiError.statusCode || 500;
//       return res.status(statusCode).json({
//         success: false,
//         message: aiError.message || "Mr. AI could not answer right now. Please try again.",
//       });
//     }

//     let chat;

//     try {
//       chat = await Chat.create({
//         bookId: book._id,
//         userId: req.user._id,
//         question: trimmedQuestion,
//         answer,
//       });
//     } catch (dbError) {
//       return next(dbError);
//     }

//     return res.status(200).json({
//       success: true,
//       message: buildSafeChatEntry(chat),
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Get a student's chat history for a textbook (oldest -> newest)
// // @route   GET /api/chat/:bookId/history
// // @access  Private
// export const getChatHistory = async (req, res, next) => {
//   try {
//     const { bookId } = req.params;

//     if (!mongoose.Types.ObjectId.isValid(bookId)) {
//       return res.status(404).json({
//         success: false,
//         message: "Textbook not found.",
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
//         message: "You are not authorized to view this chat history.",
//       });
//     }

//     // Fetch the latest N records first, then present them oldest -> newest.
//     const latestChats = await Chat.find({ bookId: book._id, userId: req.user._id })
//       .sort({ createdAt: -1 })
//       .limit(CHAT_HISTORY_LIMIT)
//       .lean();

//     const chronological = latestChats.reverse();

//     return res.status(200).json({
//       success: true,
//       messages: chronological.map(buildSafeChatEntry),
//     });
//   } catch (error) {
//     next(error);
//   }
// };





import mongoose from "mongoose";
import Book from "../models/Book.js";
import Chat from "../models/Chat.js";
import { answerQuestionFromChunks } from "../services/aiService.js";
import { FALLBACK_ANSWER } from "../prompts/questionPrompt.js";
import { getUserPersonalization } from "../prompts/personalizationHelper.js";

const MAX_QUESTION_LENGTH = 1000;
const CHAT_HISTORY_LIMIT = 50;

const MIN_KEYWORD_LENGTH = 3;
const MAX_CHUNKS_TO_SELECT = 5;
const MAX_CONTEXT_CHARACTERS = 12000;

const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being", "am",
  "do", "does", "did", "doing", "have", "has", "had", "having",
  "i", "you", "he", "she", "it", "we", "they", "me", "him", "her", "us", "them",
  "my", "your", "his", "its", "our", "their", "this", "that", "these", "those",
  "and", "or", "but", "if", "then", "else", "so", "because", "as", "of", "at",
  "by", "for", "with", "about", "against", "between", "into", "through",
  "during", "before", "after", "above", "below", "to", "from", "up", "down",
  "in", "out", "on", "off", "over", "under", "again", "further", "once",
  "here", "there", "when", "where", "why", "how", "all", "any", "both", "each",
  "few", "more", "most", "other", "some", "such", "no", "nor", "not", "only",
  "own", "same", "than", "too", "very", "can", "will", "just", "should", "now",
  "what", "which", "who", "whom", "could", "would", "shall", "may", "might",
  "please", "tell", "explain", "describe", "define", "give",
]);

/**
 * Extracts unique, meaningful keywords from a student's question.
 */
const extractKeywords = (question) => {
  const normalized = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const words = normalized.split(" ").filter(Boolean);

  const keywords = words.filter(
    (word) => word.length >= MIN_KEYWORD_LENGTH && !STOP_WORDS.has(word)
  );

  return [...new Set(keywords)];
};

const scoreChunk = (chunkText, keywords) => {
  const lowerChunk = chunkText.toLowerCase();
  let score = 0;

  for (const keyword of keywords) {
    const occurrences = lowerChunk.split(keyword).length - 1;
    score += occurrences;
  }

  return score;
};

/**
 * Simple keyword-based relevance search over a book's textChunks.
 * Returns only the top matching chunks (no vector DB / embeddings),
 * preserving their original order and capped at a max total length.
 *
 * Exported so voiceController.js can reuse this exact selection logic
 * for voice-asked questions — no duplicate implementation.
 */
export const selectRelevantChunks = (textChunks, question) => {
  const keywords = extractKeywords(question);

  if (keywords.length === 0) {
    return [];
  }

  const candidates = textChunks
    .map((chunk, index) => ({
      index,
      text: typeof chunk === "string" ? chunk.trim() : "",
    }))
    .filter((item) => item.text.length > 0);

  const scored = candidates.map((item) => ({
    ...item,
    score: scoreChunk(item.text, keywords),
  }));

  const topMatches = scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_CHUNKS_TO_SELECT)
    .sort((a, b) => a.index - b.index);

  const selected = [];
  let totalLength = 0;

  for (const item of topMatches) {
    if (totalLength >= MAX_CONTEXT_CHARACTERS) break;
    const remaining = MAX_CONTEXT_CHARACTERS - totalLength;
    const text = item.text.length > remaining ? item.text.slice(0, remaining) : item.text;
    selected.push(text);
    totalLength += text.length;
  }

  return selected;
};

const buildSafeChatEntry = (chat) => ({
  question: chat.question,
  answer: chat.answer,
  createdAt: chat.createdAt,
});

// @desc    Ask Mr. AI a question about an uploaded textbook
// @route   POST /api/chat/ask
// @access  Private
export const askQuestion = async (req, res, next) => {
  try {
    const { bookId, question } = req.body;

    if (!bookId) {
      return res.status(400).json({
        success: false,
        message: "bookId is required.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bookId.",
      });
    }

    if (typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a question.",
      });
    }

    const trimmedQuestion = question.trim();

    if (trimmedQuestion.length > MAX_QUESTION_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Question must be ${MAX_QUESTION_LENGTH} characters or less.`,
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
        message: "You are not authorized to ask questions about this textbook.",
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

    const relevantChunks = selectRelevantChunks(book.textChunks, trimmedQuestion);

    // --- Phase 11.4 Part 1B: inject teacher personality + language ---
    const personalization = await getUserPersonalization(req.user._id);
    // --- End Phase 11.4 Part 1B ---

    let answer;

    try {
      answer =
        relevantChunks.length === 0
          ? FALLBACK_ANSWER
          : await answerQuestionFromChunks(relevantChunks, trimmedQuestion, personalization);
    } catch (aiError) {
      const statusCode = aiError.statusCode || 500;
      return res.status(statusCode).json({
        success: false,
        message: aiError.message || "Mr. AI could not answer right now. Please try again.",
      });
    }

    let chat;

    try {
      chat = await Chat.create({
        bookId: book._id,
        userId: req.user._id,
        question: trimmedQuestion,
        answer,
      });
    } catch (dbError) {
      return next(dbError);
    }

    return res.status(200).json({
      success: true,
      message: buildSafeChatEntry(chat),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a student's chat history for a textbook (oldest -> newest)
// @route   GET /api/chat/:bookId/history
// @access  Private
export const getChatHistory = async (req, res, next) => {
  try {
    const { bookId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(404).json({
        success: false,
        message: "Textbook not found.",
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
        message: "You are not authorized to view this chat history.",
      });
    }

    const latestChats = await Chat.find({ bookId: book._id, userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(CHAT_HISTORY_LIMIT)
      .lean();

    const chronological = latestChats.reverse();

    return res.status(200).json({
      success: true,
      messages: chronological.map(buildSafeChatEntry),
    });
  } catch (error) {
    next(error);
  }
};
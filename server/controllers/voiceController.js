import mongoose from "mongoose";
import path from "path";
import fs from "fs";
import Book from "../models/Book.js";
import Chat from "../models/Chat.js";
import { FALLBACK_ANSWER } from "../prompts/questionPrompt.js";
import { answerQuestionFromChunks } from "../services/aiService.js";
import { selectRelevantChunks } from "./chatController.js";
import {
  generateAndSaveAudio,
  transcribeSpeech,
  getAudioFilePath,
} from "../services/voiceService.js";

const MAX_QUIZ_QUESTIONS = 20;
const MAX_QUESTION_CHARS = 500;
const MAX_ASKED_QUESTION_LENGTH = 1000;

const findOwnedBook = async (bookId, userId) => {
  if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
    const error = new Error("A valid bookId is required.");
    error.statusCode = 400;
    throw error;
  }

  const book = await Book.findById(bookId);

  if (!book) {
    const error = new Error("Textbook not found.");
    error.statusCode = 404;
    throw error;
  }

  if (book.user.toString() !== userId.toString()) {
    const error = new Error("You are not authorized to access this textbook.");
    error.statusCode = 403;
    throw error;
  }

  return book;
};

// @desc    Convert arbitrary study text (chat answer, flashcard, etc.)
//          into speech, scoped to a textbook the student owns.
// @route   POST /api/voice/speak
// @access  Private
export const speakText = async (req, res, next) => {
  try {
    const { bookId, text, voice } = req.body;

    await findOwnedBook(bookId, req.user._id);

    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Text is required to generate speech.",
      });
    }

    const { filename } = await generateAndSaveAudio(text, req.user._id, voice);

    return res.status(200).json({
      success: true,
      audio: { url: `/api/voice/audio/${filename}` },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Convert a textbook's AI-generated study summary into speech.
// @route   POST /api/voice/summary
// @access  Private
export const speakSummary = async (req, res, next) => {
  try {
    const { bookId, voice } = req.body;

    const book = await findOwnedBook(bookId, req.user._id);

    if (book.studyMaterialStatus !== "completed" || !book.studyMaterial?.summary) {
      return res.status(400).json({
        success: false,
        message: "Study material has not been generated for this textbook yet.",
      });
    }

    const { filename } = await generateAndSaveAudio(
      book.studyMaterial.summary,
      req.user._id,
      voice
    );

    return res.status(200).json({
      success: true,
      audio: { url: `/api/voice/audio/${filename}` },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Convert a set of quiz questions (text supplied by the client,
//          already loaded for the active quiz session) into speech,
//          read out in order.
// @route   POST /api/voice/quiz
// @access  Private
export const speakQuiz = async (req, res, next) => {
  try {
    const { bookId, questions, voice } = req.body;

    await findOwnedBook(bookId, req.user._id);

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one question is required.",
      });
    }

    if (questions.length > MAX_QUIZ_QUESTIONS) {
      return res.status(400).json({
        success: false,
        message: `A maximum of ${MAX_QUIZ_QUESTIONS} questions can be read aloud at once.`,
      });
    }

    let cleanedQuestions;
    try {
      cleanedQuestions = questions.map((q, index) => {
        const text = typeof q === "string" ? q.trim() : "";
        if (!text) {
          const error = new Error(`Question ${index + 1} is empty.`);
          error.statusCode = 400;
          throw error;
        }
        return text.slice(0, MAX_QUESTION_CHARS);
      });
    } catch (validationError) {
      return next(validationError);
    }

    const combinedText = cleanedQuestions
      .map((q, index) => `Question ${index + 1}. ${q}`)
      .join(" ... ");

    const { filename } = await generateAndSaveAudio(combinedText, req.user._id, voice);

    return res.status(200).json({
      success: true,
      audio: { url: `/api/voice/audio/${filename}` },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Transcribe a recorded audio clip into plain text, without
//          asking Mr. AI anything. Useful for letting the student
//          preview/edit what was heard before sending it as a question.
// @route   POST /api/voice/transcribe
// @access  Private
export const transcribeSpeechHandler = async (req, res, next) => {
  try {
    const { bookId } = req.body;

    await findOwnedBook(bookId, req.user._id);

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "An audio file is required.",
      });
    }

    const transcript = await transcribeSpeech(req.file.buffer, req.file.mimetype);

    return res.status(200).json({
      success: true,
      transcript,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Full voice Q&A flow: speak a question (audio upload) OR send
//          already-transcribed text, get Mr. AI's answer, and receive
//          that answer back as both text and speech — in one call.
// @route   POST /api/voice/ask
// @access  Private
export const askVoiceQuestion = async (req, res, next) => {
  try {
    const { bookId, voice } = req.body;

    const book = await findOwnedBook(bookId, req.user._id);

    let question;

    if (req.file) {
      question = await transcribeSpeech(req.file.buffer, req.file.mimetype);
    } else if (typeof req.body.question === "string" && req.body.question.trim()) {
      question = req.body.question.trim();
    } else {
      return res.status(400).json({
        success: false,
        message: "An audio file or a question is required.",
      });
    }

    if (question.length > MAX_ASKED_QUESTION_LENGTH) {
      question = question.slice(0, MAX_ASKED_QUESTION_LENGTH);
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

    const relevantChunks = selectRelevantChunks(book.textChunks, question);

    let answer;
    try {
      answer =
        relevantChunks.length === 0
          ? FALLBACK_ANSWER
          : await answerQuestionFromChunks(relevantChunks, question);
    } catch (aiError) {
      const statusCode = aiError.statusCode || 500;
      return res.status(statusCode).json({
        success: false,
        message: aiError.message || "Mr. AI could not answer right now. Please try again.",
      });
    }

    try {
      await Chat.create({
        bookId: book._id,
        userId: req.user._id,
        question,
        answer,
      });
    } catch (dbError) {
      return next(dbError);
    }

    const { filename } = await generateAndSaveAudio(answer, req.user._id, voice);

    return res.status(200).json({
      success: true,
      question,
      answer,
      audio: { url: `/api/voice/audio/${filename}` },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Stream a previously generated audio file back to its owner.
//          The filename is prefixed with the owning user's id, so any
//          mismatch is rejected before the filesystem is even touched.
// @route   GET /api/voice/audio/:filename
// @access  Private
export const getAudio = async (req, res, next) => {
  try {
    const { filename } = req.params;

    const isValidFilename = /^[a-f0-9]{24}_[a-f0-9-]{36}\.wav$/i.test(filename);

    if (!isValidFilename || !filename.startsWith(`${req.user._id}_`)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this audio file.",
      });
    }

    const filePath = getAudioFilePath(filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "This audio file has expired or does not exist.",
      });
    }

    res.setHeader("Content-Type", "audio/wav");
    res.setHeader("Content-Disposition", `inline; filename="${path.basename(filename)}"`);

    const stream = fs.createReadStream(filePath);
    stream.on("error", (error) => next(error));
    stream.pipe(res);
  } catch (error) {
    next(error);
  }
};
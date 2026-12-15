// import path from "path";
// import fs from "fs/promises";
// import mongoose from "mongoose";
// import Book from "../models/Book.js";
// import Chat from "../models/Chat.js";
// import Quiz from "../models/Quiz.js";
// import QuizResult from "../models/QuizResult.js";
// import { processUploadedBook } from "../services/bookService.js";
// import { generateStudyMaterialFromChunks } from "../services/aiService.js";
// import { generateNotesFromChunks } from "../services/notesService.js";

// const FILE_TYPE_MAP = {
//   ".pdf": "pdf",
//   ".docx": "docx",
//   ".txt": "txt",
// };

// const GENERATION_SAFE_STATUS_CODES = [400, 403, 404, 429, 502];

// const safeUnlink = async (filePath) => {
//   try {
//     await fs.unlink(filePath);
//   } catch (cleanupError) {
//     if (process.env.NODE_ENV === "development") {
//       console.error("File cleanup failed:", cleanupError.message);
//     }
//   }
// };

// const buildBookResponse = (book) => ({
//   _id: book._id,
//   title: book.title,
//   originalFileName: book.originalName,
//   fileType: book.fileType,
//   mimeType: book.mimeType,
//   fileSize: book.fileSize,
//   processingStatus: book.status,
//   totalCharacters: book.totalCharacters,
//   totalWords: book.totalWords,
//   totalChunks: book.totalChunks,
//   processedAt: book.processedAt,
//   createdAt: book.createdAt,
//   updatedAt: book.updatedAt,
// });


// const buildFullBookResponse = (book) => ({
//   _id: book._id,
//   title: book.title,
//   originalFileName: book.originalName,
//   fileType: book.fileType,
//   mimeType: book.mimeType,
//   fileSize: book.fileSize,
//   processingStatus: book.status,
//   totalCharacters: book.totalCharacters,
//   totalWords: book.totalWords,
//   totalChunks: book.totalChunks,
//   studyMaterial: book.studyMaterial,
//   studyMaterialStatus: book.studyMaterialStatus,
//   studyMaterialError: book.studyMaterialError,
//   studyMaterialGeneratedAt: book.studyMaterialGeneratedAt,
//   createdAt: book.createdAt,
//   updatedAt: book.updatedAt,
// });

// const buildDashboardBookResponse = (book) => ({
//   bookId: book._id.toString(),
//   title: book.title,
//   originalFileName: book.originalName,
//   fileType: book.fileType,
//   fileSize: book.fileSize,
//   processingStatus: book.status,
//   totalWords: book.totalWords,
//   totalChunks: book.totalChunks,
//   uploadedAt: book.createdAt,
//   processedAt: book.processedAt,
//   studyMaterialStatus: book.studyMaterialStatus,
// });

// // --- Phase 11.3 Part 1A: AI Notes ---
// // Never includes textChunks / extractedText — notes-only safe response.
// const buildNotesResponse = (book) => ({
//   bookId: book._id,
//   title: book.title,
//   notesStatus: book.notesStatus,
//   notesError: book.notesError,
//   notesGeneratedAt: book.notesGeneratedAt,
//   notes: book.notes,
// });
// // --- End Phase 11.3 Part 1A ---

// export const uploadBook = async (req, res, next) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({
//         success: false,
//         message: "Please select a textbook file.",
//       });
//     }

//     const ext = path.extname(req.file.originalname).toLowerCase();
//     const fileType = FILE_TYPE_MAP[ext];

//     if (!fileType) {
//       await safeUnlink(req.file.path);
//       return res.status(400).json({
//         success: false,
//         message: "Only PDF, DOCX, and TXT files are allowed.",
//       });
//     }

//     const submittedTitle = req.body.title?.trim();
//     const fallbackTitle = path.basename(req.file.originalname, ext);
//     const title = submittedTitle ? submittedTitle : fallbackTitle;

//     let book;

//     try {
//       book = await Book.create({
//         user: req.user._id,
//         title,
//         originalName: req.file.originalname,
//         storedName: req.file.filename,
//         filePath: req.file.path,
//         fileType,
//         mimeType: req.file.mimetype,
//         fileSize: req.file.size,
//       });
//     } catch (dbError) {
//       await safeUnlink(req.file.path);
//       throw dbError;
//     }

//     try {
//       book = await processUploadedBook(book._id, req.user._id);
//     } catch (processingError) {
//       // Book record + uploaded file are intentionally kept (status: failed).
//       const statusCode = processingError.statusCode || 400;

//       return res.status(statusCode).json({
//         success: false,
//         message: processingError.message || "The textbook could not be processed.",
//       });
//     }

//     return res.status(201).json({
//       success: true,
//       message: "Textbook uploaded and processed successfully.",
//       book: buildBookResponse(book),
//     });
//   } catch (error) {
//     next(error);
//   }
// };


// // @desc    Get all textbooks uploaded by the authenticated student (safe fields only)
// // @route   GET /api/books
// // @access  Private
// export const getBooks = async (req, res, next) => {
//   try {
//     const books = await Book.find({ user: req.user._id })
//       .select(
//         "title originalName fileType fileSize status totalWords totalChunks processedAt studyMaterialStatus createdAt"
//       )
//       .sort({ createdAt: -1 })
//       .lean();

//     return res.status(200).json({
//       success: true,
//       books: books.map(buildDashboardBookResponse),
//     });
//   } catch (error) {
//     next(error);
//   }
// };


// // @desc    Get a single textbook (safe fields only)
// // @route   GET /api/books/:bookId
// // @access  Private
// export const getBook = async (req, res, next) => {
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
//         message: "You are not authorized to view this textbook.",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       book: buildFullBookResponse(book),
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Generate (or regenerate) AI study material for a textbook
// // @route   POST /api/books/:bookId/generate-study-material
// // @access  Private
// export const generateStudyMaterial = async (req, res, next) => {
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
//         message: "You are not authorized to generate study material for this textbook.",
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
//         message: "This textbook has no processed content to generate study material from.",
//       });
//     }

//     if (book.studyMaterialStatus === "generating") {
//       return res.status(409).json({
//         success: false,
//         message: "Study material generation is already in progress.",
//       });
//     }

//     // Old completed study material is intentionally NOT cleared here —
//     // it stays valid until a new generation actually succeeds.
//     book.studyMaterialStatus = "generating";
//     book.studyMaterialError = "";
//     await book.save();

//     let newStudyMaterial;

//     try {
//       newStudyMaterial = await generateStudyMaterialFromChunks(book.textChunks);
//     } catch (generationError) {
//       book.studyMaterialStatus = "failed";
//       book.studyMaterialError =
//         generationError && generationError.message
//           ? generationError.message
//           : "Study material could not be generated. Please try again.";
//       // Previous valid studyMaterial (if any) is preserved — untouched.
//       await book.save();

//       const statusCode = GENERATION_SAFE_STATUS_CODES.includes(generationError.statusCode)
//         ? generationError.statusCode
//         : 500;

//       return res.status(statusCode).json({
//         success: false,
//         message: book.studyMaterialError,
//       });
//     }

//     book.studyMaterial = newStudyMaterial;
//     book.studyMaterialStatus = "completed";
//     book.studyMaterialError = "";
//     book.studyMaterialGeneratedAt = new Date();
//     await book.save();

//     return res.status(200).json({
//       success: true,
//       message: "Study material generated successfully.",
//       studyMaterialStatus: book.studyMaterialStatus,
//       studyMaterial: book.studyMaterial,
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // --- Phase 11.3 Part 1A: AI Notes ---

// // @desc    Generate (or regenerate) AI notes for a textbook
// // @route   POST /api/books/:bookId/generate-notes
// // @access  Private
// export const generateNotes = async (req, res, next) => {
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
//         message: "You are not authorized to generate notes for this textbook.",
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
//         message: "This textbook has no processed content to generate notes from.",
//       });
//     }

//     if (book.notesStatus === "generating") {
//       return res.status(409).json({
//         success: false,
//         message: "Notes generation is already in progress.",
//       });
//     }

//     // Old completed notes are intentionally NOT cleared here — they stay
//     // valid until a new generation actually succeeds (same pattern as
//     // studyMaterial regeneration).
//     book.notesStatus = "generating";
//     book.notesError = "";
//     await book.save();

//     let newNotes;

//     try {
//       newNotes = await generateNotesFromChunks(book.textChunks);
//     } catch (generationError) {
//       book.notesStatus = "failed";
//       book.notesError =
//         generationError && generationError.message
//           ? generationError.message
//           : "Notes could not be generated. Please try again.";
//       // Previous valid notes (if any) are preserved — untouched.
//       await book.save();

//       const statusCode = GENERATION_SAFE_STATUS_CODES.includes(generationError.statusCode)
//         ? generationError.statusCode
//         : 500;

//       return res.status(statusCode).json({
//         success: false,
//         message: book.notesError,
//       });
//     }

//     book.notes = newNotes;
//     book.notesStatus = "completed";
//     book.notesError = "";
//     book.notesGeneratedAt = new Date();
//     await book.save();

//     return res.status(200).json({
//       success: true,
//       message: "Notes generated successfully.",
//       ...buildNotesResponse(book),
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Get previously generated AI notes for a textbook (safe fields only)
// // @route   GET /api/books/:bookId/notes
// // @access  Private
// export const getNotes = async (req, res, next) => {
//   try {
//     const { bookId } = req.params;

//     if (!mongoose.Types.ObjectId.isValid(bookId)) {
//       return res.status(404).json({
//         success: false,
//         message: "Textbook not found.",
//       });
//     }

//     const book = await Book.findById(bookId).select(
//       "title user notes notesStatus notesError notesGeneratedAt"
//     );

//     if (!book) {
//       return res.status(404).json({
//         success: false,
//         message: "Textbook not found.",
//       });
//     }

//     if (book.user.toString() !== req.user._id.toString()) {
//       return res.status(403).json({
//         success: false,
//         message: "You are not authorized to view notes for this textbook.",
//       });
//     }

//     return res.status(200).json({
//       success: true,
//       ...buildNotesResponse(book),
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // --- End Phase 11.3 Part 1A ---

// // @desc    Delete a textbook and all associated chat, quiz, and result records
// // @route   DELETE /api/books/:bookId
// // @access  Private
// export const deleteBook = async (req, res, next) => {
//   try {
//     const { bookId } = req.params;

//     if (!mongoose.Types.ObjectId.isValid(bookId)) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid textbook id.",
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
//         message: "You are not authorized to delete this textbook.",
//       });
//     }

//     // Clean up dependent records first. The Book record is removed last so
//     // a failure here leaves the book visible for a safe retry instead of
//     // silently orphaning chat/quiz/result data.
//     await Promise.all([
//       Chat.deleteMany({ bookId: book._id, userId: req.user._id }),
//       Quiz.deleteMany({ bookId: book._id, userId: req.user._id }),
//       QuizResult.deleteMany({ bookId: book._id, userId: req.user._id }),
//     ]);

//     // Use the stored, verified file path — never build one from request input.
//     // If the physical file is already missing, safeUnlink no-ops safely.
//     if (book.filePath) {
//       await safeUnlink(book.filePath);
//     }

//     await Book.deleteOne({ _id: book._id, user: req.user._id });

//     return res.status(200).json({
//       success: true,
//       message: "Textbook deleted successfully.",
//     });
//   } catch (error) {
//     next(error);
//   }
// };





import path from "path";
import fs from "fs/promises";
import mongoose from "mongoose";
import Book from "../models/Book.js";
import Chat from "../models/Chat.js";
import Quiz from "../models/Quiz.js";
import QuizResult from "../models/QuizResult.js";
import { processUploadedBook } from "../services/bookService.js";
import { generateStudyMaterialFromChunks } from "../services/aiService.js";
import { generateNotesFromChunks } from "../services/notesService.js";
import { getUserPersonalization } from "../prompts/personalizationHelper.js";

const FILE_TYPE_MAP = {
  ".pdf": "pdf",
  ".docx": "docx",
  ".txt": "txt",
};

const GENERATION_SAFE_STATUS_CODES = [400, 403, 404, 429, 502];

const safeUnlink = async (filePath) => {
  try {
    await fs.unlink(filePath);
  } catch (cleanupError) {
    if (process.env.NODE_ENV === "development") {
      console.error("File cleanup failed:", cleanupError.message);
    }
  }
};

const buildBookResponse = (book) => ({
  _id: book._id,
  title: book.title,
  originalFileName: book.originalName,
  fileType: book.fileType,
  mimeType: book.mimeType,
  fileSize: book.fileSize,
  processingStatus: book.status,
  totalCharacters: book.totalCharacters,
  totalWords: book.totalWords,
  totalChunks: book.totalChunks,
  processedAt: book.processedAt,
  createdAt: book.createdAt,
  updatedAt: book.updatedAt,
});


const buildFullBookResponse = (book) => ({
  _id: book._id,
  title: book.title,
  originalFileName: book.originalName,
  fileType: book.fileType,
  mimeType: book.mimeType,
  fileSize: book.fileSize,
  processingStatus: book.status,
  totalCharacters: book.totalCharacters,
  totalWords: book.totalWords,
  totalChunks: book.totalChunks,
  studyMaterial: book.studyMaterial,
  studyMaterialStatus: book.studyMaterialStatus,
  studyMaterialError: book.studyMaterialError,
  studyMaterialGeneratedAt: book.studyMaterialGeneratedAt,
  createdAt: book.createdAt,
  updatedAt: book.updatedAt,
});

const buildDashboardBookResponse = (book) => ({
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

const buildNotesResponse = (book) => ({
  bookId: book._id,
  title: book.title,
  notesStatus: book.notesStatus,
  notesError: book.notesError,
  notesGeneratedAt: book.notesGeneratedAt,
  notes: book.notes,
});

export const uploadBook = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a textbook file.",
      });
    }

    const ext = path.extname(req.file.originalname).toLowerCase();
    const fileType = FILE_TYPE_MAP[ext];

    if (!fileType) {
      await safeUnlink(req.file.path);
      return res.status(400).json({
        success: false,
        message: "Only PDF, DOCX, and TXT files are allowed.",
      });
    }

    const submittedTitle = req.body.title?.trim();
    const fallbackTitle = path.basename(req.file.originalname, ext);
    const title = submittedTitle ? submittedTitle : fallbackTitle;

    let book;

    try {
      book = await Book.create({
        user: req.user._id,
        title,
        originalName: req.file.originalname,
        storedName: req.file.filename,
        filePath: req.file.path,
        fileType,
        mimeType: req.file.mimetype,
        fileSize: req.file.size,
      });
    } catch (dbError) {
      await safeUnlink(req.file.path);
      throw dbError;
    }

    try {
      book = await processUploadedBook(book._id, req.user._id);
    } catch (processingError) {
      const statusCode = processingError.statusCode || 400;

      return res.status(statusCode).json({
        success: false,
        message: processingError.message || "The textbook could not be processed.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Textbook uploaded and processed successfully.",
      book: buildBookResponse(book),
    });
  } catch (error) {
    next(error);
  }
};


// @desc    Get all textbooks uploaded by the authenticated student (safe fields only)
// @route   GET /api/books
// @access  Private
export const getBooks = async (req, res, next) => {
  try {
    const books = await Book.find({ user: req.user._id })
      .select(
        "title originalName fileType fileSize status totalWords totalChunks processedAt studyMaterialStatus createdAt"
      )
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      books: books.map(buildDashboardBookResponse),
    });
  } catch (error) {
    next(error);
  }
};


// @desc    Get a single textbook (safe fields only)
// @route   GET /api/books/:bookId
// @access  Private
export const getBook = async (req, res, next) => {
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
        message: "You are not authorized to view this textbook.",
      });
    }

    return res.status(200).json({
      success: true,
      book: buildFullBookResponse(book),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate (or regenerate) AI study material for a textbook
// @route   POST /api/books/:bookId/generate-study-material
// @access  Private
export const generateStudyMaterial = async (req, res, next) => {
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
        message: "You are not authorized to generate study material for this textbook.",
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
        message: "This textbook has no processed content to generate study material from.",
      });
    }

    if (book.studyMaterialStatus === "generating") {
      return res.status(409).json({
        success: false,
        message: "Study material generation is already in progress.",
      });
    }

    book.studyMaterialStatus = "generating";
    book.studyMaterialError = "";
    await book.save();

    // --- Phase 11.4 Part 1B: inject teacher personality + language ---
    const personalization = await getUserPersonalization(req.user._id);
    // --- End Phase 11.4 Part 1B ---

    let newStudyMaterial;

    try {
      newStudyMaterial = await generateStudyMaterialFromChunks(book.textChunks, personalization);
    } catch (generationError) {
      book.studyMaterialStatus = "failed";
      book.studyMaterialError =
        generationError && generationError.message
          ? generationError.message
          : "Study material could not be generated. Please try again.";
      await book.save();

      const statusCode = GENERATION_SAFE_STATUS_CODES.includes(generationError.statusCode)
        ? generationError.statusCode
        : 500;

      return res.status(statusCode).json({
        success: false,
        message: book.studyMaterialError,
      });
    }

    book.studyMaterial = newStudyMaterial;
    book.studyMaterialStatus = "completed";
    book.studyMaterialError = "";
    book.studyMaterialGeneratedAt = new Date();
    await book.save();

    return res.status(200).json({
      success: true,
      message: "Study material generated successfully.",
      studyMaterialStatus: book.studyMaterialStatus,
      studyMaterial: book.studyMaterial,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate (or regenerate) AI notes for a textbook
// @route   POST /api/books/:bookId/generate-notes
// @access  Private
export const generateNotes = async (req, res, next) => {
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
        message: "You are not authorized to generate notes for this textbook.",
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
        message: "This textbook has no processed content to generate notes from.",
      });
    }

    if (book.notesStatus === "generating") {
      return res.status(409).json({
        success: false,
        message: "Notes generation is already in progress.",
      });
    }

    book.notesStatus = "generating";
    book.notesError = "";
    await book.save();

    // --- Phase 11.4 Part 1B: inject teacher personality + language ---
    const personalization = await getUserPersonalization(req.user._id);
    // --- End Phase 11.4 Part 1B ---

    let newNotes;

    try {
      newNotes = await generateNotesFromChunks(book.textChunks, personalization);
    } catch (generationError) {
      book.notesStatus = "failed";
      book.notesError =
        generationError && generationError.message
          ? generationError.message
          : "Notes could not be generated. Please try again.";
      await book.save();

      const statusCode = GENERATION_SAFE_STATUS_CODES.includes(generationError.statusCode)
        ? generationError.statusCode
        : 500;

      return res.status(statusCode).json({
        success: false,
        message: book.notesError,
      });
    }

    book.notes = newNotes;
    book.notesStatus = "completed";
    book.notesError = "";
    book.notesGeneratedAt = new Date();
    await book.save();

    return res.status(200).json({
      success: true,
      message: "Notes generated successfully.",
      ...buildNotesResponse(book),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get previously generated AI notes for a textbook (safe fields only)
// @route   GET /api/books/:bookId/notes
// @access  Private
export const getNotes = async (req, res, next) => {
  try {
    const { bookId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(404).json({
        success: false,
        message: "Textbook not found.",
      });
    }

    const book = await Book.findById(bookId).select(
      "title user notes notesStatus notesError notesGeneratedAt"
    );

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Textbook not found.",
      });
    }

    if (book.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view notes for this textbook.",
      });
    }

    return res.status(200).json({
      success: true,
      ...buildNotesResponse(book),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a textbook and all associated chat, quiz, and result records
// @route   DELETE /api/books/:bookId
// @access  Private
export const deleteBook = async (req, res, next) => {
  try {
    const { bookId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid textbook id.",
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
        message: "You are not authorized to delete this textbook.",
      });
    }

    await Promise.all([
      Chat.deleteMany({ bookId: book._id, userId: req.user._id }),
      Quiz.deleteMany({ bookId: book._id, userId: req.user._id }),
      QuizResult.deleteMany({ bookId: book._id, userId: req.user._id }),
    ]);

    if (book.filePath) {
      await safeUnlink(book.filePath);
    }

    await Book.deleteOne({ _id: book._id, user: req.user._id });

    return res.status(200).json({
      success: true,
      message: "Textbook deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};
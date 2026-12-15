import Book from "../models/Book.js";
import extractText from "../utils/extractText.js";
import splitText from "../utils/splitText.js";

// Safe maximum size for cleaned text before it is stored in MongoDB.
const MAX_EXTRACTED_TEXT_SIZE = 9 * 1024 * 1024; // ~9 MB

const normalizeLineEndings = (text) =>
  text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

const removeBOM = (text) => {
  if (text && text.charCodeAt(0) === 0xfeff) {
    return text.slice(1);
  }
  return text;
};

// Null bytes + unsafe control characters (keeps \n and \t, which are
// normalized separately below).
// eslint-disable-next-line no-control-regex
const CONTROL_CHAR_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const cleanExtractedText = (rawText) => {
  let text = removeBOM(rawText);
  text = normalizeLineEndings(text);
  text = text.replace(CONTROL_CHAR_REGEX, "");
  text = text.replace(/\t/g, " ");

  text = text
    .split("\n")
    .map((line) => line.replace(/ {2,}/g, " ").replace(/[ \t]+$/g, ""))
    .join("\n");

  // Collapse 3+ blank lines down to a single paragraph break.
  text = text.replace(/\n{3,}/g, "\n\n");

  return text.trim();
};

const countWords = (text) => {
  const matches = text.match(/\S+/g);
  return matches ? matches.length : 0;
};

const KNOWN_SAFE_MESSAGES = [
  "No readable text was found in the uploaded textbook.",
  "The extracted textbook text is too large to store safely.",
  "The PDF textbook is password-protected and cannot be processed.",
  "The PDF textbook could not be parsed. It may be corrupted or unreadable.",
  "The PDF textbook appears to be empty.",
  "The DOCX textbook could not be parsed. It may be corrupted or unreadable.",
  "The textbook file could not be read.",
  "The textbook file could not be located.",
  "The textbook file type does not match its contents.",
  "Unsupported textbook file type.",
];

const toSafeMessage = (error, fallback) => {
  if (error && KNOWN_SAFE_MESSAGES.includes(error.message)) {
    return error.message;
  }
  return fallback;
};

const ALLOWED_FAILURE_STATUS_CODES = [400, 403, 404, 413];

/**
 * Processes an already-uploaded Book: extracts, cleans, chunks, and saves.
 * Only the uploader (userId) may process their own book.
 */
export const processUploadedBook = async (bookId, userId) => {
  const book = await Book.findById(bookId);

  if (!book) {
    const error = new Error("Textbook not found.");
    error.statusCode = 404;
    throw error;
  }

  if (book.user.toString() !== userId.toString()) {
    const error = new Error("You are not authorized to process this textbook.");
    error.statusCode = 403;
    throw error;
  }

  book.status = "processing";
  book.processingError = "";
  await book.save();

  try {
    const rawText = await extractText({
      filePath: book.filePath,
      fileType: book.fileType,
      mimeType: book.mimeType,
    });

    const cleanedText = cleanExtractedText(rawText || "");

    if (!cleanedText || cleanedText.length === 0) {
      throw new Error("No readable text was found in the uploaded textbook.");
    }

    const byteSize = Buffer.byteLength(cleanedText, "utf8");

    if (byteSize > MAX_EXTRACTED_TEXT_SIZE) {
      const sizeError = new Error(
        "The extracted textbook text is too large to store safely."
      );
      sizeError.statusCode = 413;
      throw sizeError;
    }

    const textChunks = splitText(cleanedText);

    book.extractedText = cleanedText;
    book.textChunks = textChunks;
    book.totalCharacters = cleanedText.length;
    book.totalWords = countWords(cleanedText);
    book.totalChunks = textChunks.length;
    book.status = "completed";
    book.processingError = "";
    book.processedAt = new Date();

    await book.save();

    return book;
  } catch (error) {
    book.extractedText = "";
    book.textChunks = [];
    book.totalCharacters = 0;
    book.totalWords = 0;
    book.totalChunks = 0;
    book.status = "failed";
    book.processingError = toSafeMessage(
      error,
      "The textbook could not be processed. Please try uploading again."
    );
    book.processedAt = null;

    await book.save();

    const safeError = new Error(book.processingError);
    safeError.statusCode = ALLOWED_FAILURE_STATUS_CODES.includes(error.statusCode)
      ? error.statusCode
      : 400;
    throw safeError;
  }
};

export default { processUploadedBook };
import path from "path";
import fs from "fs/promises";
import { fileURLToPath } from "url";
import extractPdfText from "./extractPdf.js";
import extractDocxText from "./extractDocx.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// server/uploads — the only directory files are ever allowed to be read from.
const UPLOAD_DIR = path.resolve(__dirname, "..", "uploads");

const EXTENSION_TYPE_MAP = {
  ".pdf": "pdf",
  ".docx": "docx",
  ".txt": "txt",
};

const MIME_TYPE_MAP = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain",
};

const removeBOM = (text) => {
  if (text && text.charCodeAt(0) === 0xfeff) {
    return text.slice(1);
  }
  return text;
};

const extractTxtText = async (filePath) => {
  let raw;

  try {
    raw = await fs.readFile(filePath, "utf8");
  } catch (error) {
    throw new Error("The textbook file could not be read.");
  }

  if (typeof raw !== "string") {
    throw new Error("The textbook file could not be read.");
  }

  return removeBOM(raw);
};

/**
 * Resolves the given file path safely, confirming it lives inside
 * server/uploads and actually exists. Prevents path traversal.
 */
const resolveSafeFilePath = async (filePath) => {
  if (!filePath || typeof filePath !== "string") {
    const error = new Error("The textbook file could not be located.");
    error.statusCode = 404;
    throw error;
  }

  const resolvedPath = path.resolve(filePath);
  const relative = path.relative(UPLOAD_DIR, resolvedPath);
  const isInsideUploadDir =
    relative !== "" && !relative.startsWith("..") && !path.isAbsolute(relative);

  if (!isInsideUploadDir) {
    const error = new Error("The textbook file could not be located.");
    error.statusCode = 404;
    throw error;
  }

  try {
    await fs.access(resolvedPath);
  } catch (error) {
    const notFoundError = new Error("The textbook file could not be located.");
    notFoundError.statusCode = 404;
    throw notFoundError;
  }

  return resolvedPath;
};

/**
 * Main dispatcher. Validates the book's file metadata, confirms the file
 * path is safe, and calls the correct extractor. Always returns a plain
 * JavaScript string.
 */
const extractText = async ({ filePath, fileType, mimeType }) => {
  if (!fileType || !MIME_TYPE_MAP[fileType]) {
    throw new Error("Unsupported textbook file type.");
  }

  const safeFilePath = await resolveSafeFilePath(filePath);

  const ext = path.extname(safeFilePath).toLowerCase();
  const extType = EXTENSION_TYPE_MAP[ext];

  if (!extType || extType !== fileType) {
    throw new Error("The textbook file type does not match its contents.");
  }

  if (
    mimeType &&
    mimeType !== MIME_TYPE_MAP[fileType] &&
    mimeType !== "application/octet-stream"
  ) {
    throw new Error("The textbook file type does not match its contents.");
  }

  let rawText;

  switch (fileType) {
    case "pdf":
      rawText = await extractPdfText(safeFilePath);
      break;
    case "docx":
      rawText = await extractDocxText(safeFilePath);
      break;
    case "txt":
      rawText = await extractTxtText(safeFilePath);
      break;
    default:
      throw new Error("Unsupported textbook file type.");
  }

  if (typeof rawText !== "string") {
    throw new Error("No readable text was found in the uploaded textbook.");
  }

  return rawText;
};

export default extractText;
import fs from "fs/promises";
import { PDFParse } from "pdf-parse";

/**
 * Extracts plain text from a PDF file.
 * Returns a plain JavaScript string. No images, no metadata, no OCR.
 */
const extractPdfText = async (filePath) => {
  let buffer;

  try {
    buffer = await fs.readFile(filePath);
  } catch (error) {
    throw new Error("The PDF textbook could not be read.");
  }

  if (!buffer || buffer.length === 0) {
    throw new Error("The PDF textbook appears to be empty.");
  }

  let parser;

  try {
    parser = new PDFParse({ data: buffer });
    const result = await parser.getText();

    if (!result || typeof result.text !== "string") {
      throw new Error("The PDF textbook could not be parsed.");
    }

    return result.text;
  } catch (error) {
    const message = (error && error.message ? error.message : "").toLowerCase();

    if (message.includes("password") || message.includes("encrypt")) {
      throw new Error(
        "The PDF textbook is password-protected and cannot be processed."
      );
    }

    throw new Error(
      "The PDF textbook could not be parsed. It may be corrupted or unreadable."
    );
  } finally {
    if (parser) {
      try {
        await parser.destroy();
      } catch (cleanupError) {
        // Cleanup failure is non-fatal; nothing to do here.
      }
    }
  }
};

export default extractPdfText;
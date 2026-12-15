import mammoth from "mammoth";

/**
 * Extracts plain text from a DOCX file.
 * Returns a plain JavaScript string. No images, no formatting.
 */
const extractDocxText = async (filePath) => {
  try {
    const result = await mammoth.extractRawText({ path: filePath });

    if (!result || typeof result.value !== "string") {
      throw new Error("The DOCX textbook could not be parsed.");
    }

    return result.value;
  } catch (error) {
    throw new Error(
      "The DOCX textbook could not be parsed. It may be corrupted or unreadable."
    );
  }
};

export default extractDocxText;
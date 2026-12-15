// import { callGemini, safeParseJson } from "./aiService.js";
// import { buildFlashcardPrompt } from "../prompts/flashcardPrompt.js";

// // Safety caps — never send the full textbook to the AI in one request.
// const MAX_CHUNKS_FOR_FLASHCARDS = 12;
// const MAX_TOTAL_CHARS = 18000;

// const ALLOWED_DIFFICULTIES = ["easy", "medium", "hard"];

// /**
//  * Picks an even spread of chunks across the whole textbook (not just the
//  * opening pages) while respecting a hard cap on how many chunks are sent
//  * to the AI. This is our "relevant chunk selection" for Part 1A — there is
//  * no semantic search yet, so spread sampling is used as a safe proxy.
//  */
// const selectRelevantChunks = (textChunks, maxChunks) => {
//   const valid = textChunks.filter(
//     (chunk) => typeof chunk === "string" && chunk.trim().length > 0
//   );

//   if (valid.length <= maxChunks) {
//     return valid;
//   }

//   const step = valid.length / maxChunks;
//   const selected = [];
//   for (let i = 0; i < maxChunks; i += 1) {
//     const index = Math.min(valid.length - 1, Math.floor(i * step));
//     selected.push(valid[index]);
//   }
//   return selected;
// };

// const buildCombinedText = (chunks, maxTotalChars) => {
//   let combined = "";
//   for (const chunk of chunks) {
//     if (combined.length + chunk.length > maxTotalChars) {
//       const remaining = maxTotalChars - combined.length;
//       if (remaining > 200) {
//         combined += `\n\n${chunk.slice(0, remaining)}`;
//       }
//       break;
//     }
//     combined += `\n\n${chunk}`;
//   }
//   return combined.trim();
// };

// const asTrimmedString = (value) => (typeof value === "string" ? value.trim() : "");

// const sanitizeFlashcards = (raw, count) => {
//   if (!raw || !Array.isArray(raw.flashcards)) {
//     return [];
//   }

//   const seen = new Set();
//   const sanitized = [];

//   for (const item of raw.flashcards) {
//     if (!item || typeof item !== "object") continue;

//     const question = asTrimmedString(item.question);
//     const answer = asTrimmedString(item.answer);
//     const topic = asTrimmedString(item.topic) || "General";
//     const difficultyRaw = asTrimmedString(item.difficulty).toLowerCase();
//     const difficulty = ALLOWED_DIFFICULTIES.includes(difficultyRaw)
//       ? difficultyRaw
//       : "medium";

//     if (!question || !answer) continue;

//     const key = question.toLowerCase();
//     if (seen.has(key)) continue;
//     seen.add(key);

//     sanitized.push({ question, answer, topic, difficulty });

//     if (sanitized.length >= count) break;
//   }

//   return sanitized;
// };

// /**
//  * Generates flashcards from a book's textChunks. Selects a spread of
//  * chunks (never the whole textbook) and makes ONE Gemini request for
//  * the requested count of flashcards.
//  */
// export const generateFlashcardsFromChunks = async (textChunks, count) => {
//   if (!Array.isArray(textChunks) || textChunks.length === 0) {
//     const error = new Error("This textbook has no processed content to study.");
//     error.statusCode = 400;
//     throw error;
//   }

//   const selectedChunks = selectRelevantChunks(textChunks, MAX_CHUNKS_FOR_FLASHCARDS);
//   const combinedText = buildCombinedText(selectedChunks, MAX_TOTAL_CHARS);

//   if (!combinedText) {
//     const error = new Error(
//       "This textbook has no usable content to generate flashcards from."
//     );
//     error.statusCode = 400;
//     throw error;
//   }

//   const prompt = buildFlashcardPrompt(combinedText, count);
//   const rawText = await callGemini(prompt);
//   const parsed = safeParseJson(rawText);
//   const flashcards = sanitizeFlashcards(parsed, count);

//   if (flashcards.length === 0) {
//     const error = new Error(
//       "The AI provider could not generate usable flashcards from this textbook."
//     );
//     error.statusCode = 502;
//     throw error;
//   }

//   return flashcards;
// };

// export default { generateFlashcardsFromChunks };







import { callGemini, safeParseJson } from "./aiService.js";
import { buildFlashcardPrompt } from "../prompts/flashcardPrompt.js";

// Safety caps — never send the full textbook to the AI in one request.
const MAX_CHUNKS_FOR_FLASHCARDS = 12;
const MAX_TOTAL_CHARS = 18000;

const ALLOWED_DIFFICULTIES = ["easy", "medium", "hard"];

/**
 * Picks an even spread of chunks across the whole textbook (not just the
 * opening pages) while respecting a hard cap on how many chunks are sent
 * to the AI. This is our "relevant chunk selection" for Part 1A — there is
 * no semantic search yet, so spread sampling is used as a safe proxy.
 */
const selectRelevantChunks = (textChunks, maxChunks) => {
  const valid = textChunks.filter(
    (chunk) => typeof chunk === "string" && chunk.trim().length > 0
  );

  if (valid.length <= maxChunks) {
    return valid;
  }

  const step = valid.length / maxChunks;
  const selected = [];
  for (let i = 0; i < maxChunks; i += 1) {
    const index = Math.min(valid.length - 1, Math.floor(i * step));
    selected.push(valid[index]);
  }
  return selected;
};

const buildCombinedText = (chunks, maxTotalChars) => {
  let combined = "";
  for (const chunk of chunks) {
    if (combined.length + chunk.length > maxTotalChars) {
      const remaining = maxTotalChars - combined.length;
      if (remaining > 200) {
        combined += `\n\n${chunk.slice(0, remaining)}`;
      }
      break;
    }
    combined += `\n\n${chunk}`;
  }
  return combined.trim();
};

const asTrimmedString = (value) => (typeof value === "string" ? value.trim() : "");

const sanitizeFlashcards = (raw, count) => {
  if (!raw || !Array.isArray(raw.flashcards)) {
    return [];
  }

  const seen = new Set();
  const sanitized = [];

  for (const item of raw.flashcards) {
    if (!item || typeof item !== "object") continue;

    const question = asTrimmedString(item.question);
    const answer = asTrimmedString(item.answer);
    const topic = asTrimmedString(item.topic) || "General";
    const difficultyRaw = asTrimmedString(item.difficulty).toLowerCase();
    const difficulty = ALLOWED_DIFFICULTIES.includes(difficultyRaw)
      ? difficultyRaw
      : "medium";

    if (!question || !answer) continue;

    const key = question.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    sanitized.push({ question, answer, topic, difficulty });

    if (sanitized.length >= count) break;
  }

  return sanitized;
};

/**
 * Generates flashcards from a book's textChunks. Selects a spread of
 * chunks (never the whole textbook) and makes ONE Gemini request for
 * the requested count of flashcards.
 *
 * `personalization` ({ teacherPersonality, preferredLanguage }) is optional
 * — passed through to the prompt. Omitting it falls back to friendly/english.
 */
export const generateFlashcardsFromChunks = async (textChunks, count, personalization) => {
  if (!Array.isArray(textChunks) || textChunks.length === 0) {
    const error = new Error("This textbook has no processed content to study.");
    error.statusCode = 400;
    throw error;
  }

  const selectedChunks = selectRelevantChunks(textChunks, MAX_CHUNKS_FOR_FLASHCARDS);
  const combinedText = buildCombinedText(selectedChunks, MAX_TOTAL_CHARS);

  if (!combinedText) {
    const error = new Error(
      "This textbook has no usable content to generate flashcards from."
    );
    error.statusCode = 400;
    throw error;
  }

  const prompt = buildFlashcardPrompt(combinedText, count, personalization);
  const rawText = await callGemini(prompt);
  const parsed = safeParseJson(rawText);
  const flashcards = sanitizeFlashcards(parsed, count);

  if (flashcards.length === 0) {
    const error = new Error(
      "The AI provider could not generate usable flashcards from this textbook."
    );
    error.statusCode = 502;
    throw error;
  }

  return flashcards;
};

export default { generateFlashcardsFromChunks };
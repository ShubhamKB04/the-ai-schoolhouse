// import { callGemini, safeParseJson } from "./aiService.js";

// // Safety caps — never send the full textbook to the AI in one request.
// // Notes need broader coverage than flashcards, so caps are higher than
// // flashcardService's, but the sampling strategy (even spread across the
// // whole book) is identical — this IS the "Study Material chunk pipeline"
// // reused here.
// const MAX_CHUNKS_FOR_NOTES = 20;
// const MAX_TOTAL_CHARS = 24000;

// /**
//  * Picks an even spread of chunks across the whole textbook (not just the
//  * opening pages) while respecting a hard cap on how many chunks are sent
//  * to the AI. Same strategy as flashcardService.js / the study material
//  * pipeline — kept local here so this service has no cross-service coupling.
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

// const buildNotesPrompt = (combinedText) => `
// You are an expert academic note-maker helping a student revise a textbook chapter.

// Read the following textbook content carefully and generate structured revision notes.

// TEXTBOOK CONTENT:
// """
// ${combinedText}
// """

// Return ONLY a valid JSON object (no markdown, no code fences, no extra text) in exactly this shape:

// {
//   "shortNotes": "A concise 150-250 word paragraph summarizing the core content in simple language.",
//   "importantPoints": ["short important point 1", "short important point 2", "..."],
//   "definitions": [{ "term": "Term name", "definition": "Clear one-2 line definition" }],
//   "formulaList": [{ "name": "Formula name", "formula": "The formula itself", "description": "What it is used for" }],
//   "keyConcepts": [{ "title": "Concept title", "explanation": "2-3 line explanation" }],
//   "examRevisionNotes": ["quick exam-focused revision line 1", "quick exam-focused revision line 2", "..."]
// }

// RULES:
// - "importantPoints": 6 to 12 items, each one short sentence.
// - "definitions": include ALL key terms found in the content. If none exist, return an empty array.
// - "formulaList": ONLY include this if the content contains actual formulas/equations (Math, Physics, Chemistry, Finance, etc). If the content has no formulas, return an empty array — do NOT invent formulas.
// - "keyConcepts": 3 to 8 items covering the most important ideas.
// - "examRevisionNotes": 5 to 10 short, high-yield bullet lines a student can revise in the last 10 minutes before an exam.
// - Do not include any text outside the JSON object.
// `.trim();

// const sanitizeStringArray = (arr, { min = 0, dedupe = true } = {}) => {
//   if (!Array.isArray(arr)) return [];

//   const seen = new Set();
//   const result = [];

//   for (const item of arr) {
//     const value = asTrimmedString(item);
//     if (!value) continue;

//     if (dedupe) {
//       const key = value.toLowerCase();
//       if (seen.has(key)) continue;
//       seen.add(key);
//     }

//     result.push(value);
//   }

//   return result.length >= min ? result : result;
// };

// const sanitizeDefinitions = (arr) => {
//   if (!Array.isArray(arr)) return [];

//   const seen = new Set();
//   const result = [];

//   for (const item of arr) {
//     if (!item || typeof item !== "object") continue;

//     const term = asTrimmedString(item.term);
//     const definition = asTrimmedString(item.definition);
//     if (!term || !definition) continue;

//     const key = term.toLowerCase();
//     if (seen.has(key)) continue;
//     seen.add(key);

//     result.push({ term, definition });
//   }

//   return result;
// };

// const sanitizeFormulaList = (arr) => {
//   if (!Array.isArray(arr)) return [];

//   const result = [];

//   for (const item of arr) {
//     if (!item || typeof item !== "object") continue;

//     const name = asTrimmedString(item.name);
//     const formula = asTrimmedString(item.formula);
//     const description = asTrimmedString(item.description);

//     if (!name || !formula) continue;

//     result.push({ name, formula, description });
//   }

//   return result;
// };

// const sanitizeKeyConcepts = (arr) => {
//   if (!Array.isArray(arr)) return [];

//   const result = [];

//   for (const item of arr) {
//     if (!item || typeof item !== "object") continue;

//     const title = asTrimmedString(item.title);
//     const explanation = asTrimmedString(item.explanation);
//     if (!title || !explanation) continue;

//     result.push({ title, explanation });
//   }

//   return result;
// };

// const sanitizeNotes = (raw) => {
//   if (!raw || typeof raw !== "object") {
//     return null;
//   }

//   const shortNotes = asTrimmedString(raw.shortNotes);
//   const importantPoints = sanitizeStringArray(raw.importantPoints);
//   const definitions = sanitizeDefinitions(raw.definitions);
//   const formulaList = sanitizeFormulaList(raw.formulaList);
//   const keyConcepts = sanitizeKeyConcepts(raw.keyConcepts);
//   const examRevisionNotes = sanitizeStringArray(raw.examRevisionNotes);

//   // A usable notes object needs at least the core narrative content —
//   // formulaList is allowed to be empty (not every chapter has formulas).
//   const hasCoreContent =
//     shortNotes.length > 0 ||
//     importantPoints.length > 0 ||
//     keyConcepts.length > 0;

//   if (!hasCoreContent) {
//     return null;
//   }

//   return {
//     shortNotes,
//     importantPoints,
//     definitions,
//     formulaList,
//     keyConcepts,
//     examRevisionNotes,
//   };
// };

// /**
//  * Generates structured AI notes from a book's textChunks. Selects a spread
//  * of chunks (never the whole textbook) and makes ONE Gemini request.
//  * Mirrors the Study Material generation pipeline's call shape:
//  *   generateNotesFromChunks(book.textChunks) -> notes object
//  */
// export const generateNotesFromChunks = async (textChunks) => {
//   if (!Array.isArray(textChunks) || textChunks.length === 0) {
//     const error = new Error("This textbook has no processed content to generate notes from.");
//     error.statusCode = 400;
//     throw error;
//   }

//   const selectedChunks = selectRelevantChunks(textChunks, MAX_CHUNKS_FOR_NOTES);
//   const combinedText = buildCombinedText(selectedChunks, MAX_TOTAL_CHARS);

//   if (!combinedText) {
//     const error = new Error(
//       "This textbook has no usable content to generate notes from."
//     );
//     error.statusCode = 400;
//     throw error;
//   }

//   const prompt = buildNotesPrompt(combinedText);
//   const rawText = await callGemini(prompt);
//   const parsed = safeParseJson(rawText);
//   const notes = sanitizeNotes(parsed);

//   if (!notes) {
//     const error = new Error(
//       "The AI provider could not generate usable notes from this textbook."
//     );
//     error.statusCode = 502;
//     throw error;
//   }

//   return notes;
// };

// export default { generateNotesFromChunks };







import { callGemini, safeParseJson } from "./aiService.js";
import { buildPersonalizationBlock } from "../prompts/personalizationHelper.js";

// Safety caps — never send the full textbook to the AI in one request.
// Notes need broader coverage than flashcards, so caps are higher than
// flashcardService.js's, but the sampling strategy (even spread across the
// whole book) is identical — this IS the "Study Material chunk pipeline"
// reused here.
const MAX_CHUNKS_FOR_NOTES = 20;
const MAX_TOTAL_CHARS = 24000;

/**
 * Picks an even spread of chunks across the whole textbook (not just the
 * opening pages) while respecting a hard cap on how many chunks are sent
 * to the AI. Same strategy as flashcardService.js / the study material
 * pipeline — kept local here so this service has no cross-service coupling.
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

const buildNotesPrompt = (combinedText, personalization) => `
${buildPersonalizationBlock(personalization)}
You are an expert academic note-maker helping a student revise a textbook chapter.

Read the following textbook content carefully and generate structured revision notes.

TEXTBOOK CONTENT:
"""
${combinedText}
"""

Return ONLY a valid JSON object (no markdown, no code fences, no extra text) in exactly this shape:

{
  "shortNotes": "A concise 150-250 word paragraph summarizing the core content in simple language.",
  "importantPoints": ["short important point 1", "short important point 2", "..."],
  "definitions": [{ "term": "Term name", "definition": "Clear one-2 line definition" }],
  "formulaList": [{ "name": "Formula name", "formula": "The formula itself", "description": "What it is used for" }],
  "keyConcepts": [{ "title": "Concept title", "explanation": "2-3 line explanation" }],
  "examRevisionNotes": ["quick exam-focused revision line 1", "quick exam-focused revision line 2", "..."]
}

RULES:
- "importantPoints": 6 to 12 items, each one short sentence.
- "definitions": include ALL key terms found in the content. If none exist, return an empty array.
- "formulaList": ONLY include this if the content contains actual formulas/equations (Math, Physics, Chemistry, Finance, etc). If the content has no formulas, return an empty array — do NOT invent formulas.
- "keyConcepts": 3 to 8 items covering the most important ideas.
- "examRevisionNotes": 5 to 10 short, high-yield bullet lines a student can revise in the last 10 minutes before an exam.
- Do not include any text outside the JSON object.
`.trim();

const sanitizeStringArray = (arr, { min = 0, dedupe = true } = {}) => {
  if (!Array.isArray(arr)) return [];

  const seen = new Set();
  const result = [];

  for (const item of arr) {
    const value = asTrimmedString(item);
    if (!value) continue;

    if (dedupe) {
      const key = value.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
    }

    result.push(value);
  }

  return result.length >= min ? result : result;
};

const sanitizeDefinitions = (arr) => {
  if (!Array.isArray(arr)) return [];

  const seen = new Set();
  const result = [];

  for (const item of arr) {
    if (!item || typeof item !== "object") continue;

    const term = asTrimmedString(item.term);
    const definition = asTrimmedString(item.definition);
    if (!term || !definition) continue;

    const key = term.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    result.push({ term, definition });
  }

  return result;
};

const sanitizeFormulaList = (arr) => {
  if (!Array.isArray(arr)) return [];

  const result = [];

  for (const item of arr) {
    if (!item || typeof item !== "object") continue;

    const name = asTrimmedString(item.name);
    const formula = asTrimmedString(item.formula);
    const description = asTrimmedString(item.description);

    if (!name || !formula) continue;

    result.push({ name, formula, description });
  }

  return result;
};

const sanitizeKeyConcepts = (arr) => {
  if (!Array.isArray(arr)) return [];

  const result = [];

  for (const item of arr) {
    if (!item || typeof item !== "object") continue;

    const title = asTrimmedString(item.title);
    const explanation = asTrimmedString(item.explanation);
    if (!title || !explanation) continue;

    result.push({ title, explanation });
  }

  return result;
};

const sanitizeNotes = (raw) => {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const shortNotes = asTrimmedString(raw.shortNotes);
  const importantPoints = sanitizeStringArray(raw.importantPoints);
  const definitions = sanitizeDefinitions(raw.definitions);
  const formulaList = sanitizeFormulaList(raw.formulaList);
  const keyConcepts = sanitizeKeyConcepts(raw.keyConcepts);
  const examRevisionNotes = sanitizeStringArray(raw.examRevisionNotes);

  // A usable notes object needs at least the core narrative content —
  // formulaList is allowed to be empty (not every chapter has formulas).
  const hasCoreContent =
    shortNotes.length > 0 ||
    importantPoints.length > 0 ||
    keyConcepts.length > 0;

  if (!hasCoreContent) {
    return null;
  }

  return {
    shortNotes,
    importantPoints,
    definitions,
    formulaList,
    keyConcepts,
    examRevisionNotes,
  };
};

/**
 * Generates structured AI notes from a book's textChunks. Selects a spread
 * of chunks (never the whole textbook) and makes ONE Gemini request.
 *
 * `personalization` ({ teacherPersonality, preferredLanguage }) is optional
 * — passed through to the prompt. Omitting it falls back to friendly/english.
 */
export const generateNotesFromChunks = async (textChunks, personalization) => {
  if (!Array.isArray(textChunks) || textChunks.length === 0) {
    const error = new Error("This textbook has no processed content to generate notes from.");
    error.statusCode = 400;
    throw error;
  }

  const selectedChunks = selectRelevantChunks(textChunks, MAX_CHUNKS_FOR_NOTES);
  const combinedText = buildCombinedText(selectedChunks, MAX_TOTAL_CHARS);

  if (!combinedText) {
    const error = new Error(
      "This textbook has no usable content to generate notes from."
    );
    error.statusCode = 400;
    throw error;
  }

  const prompt = buildNotesPrompt(combinedText, personalization);
  const rawText = await callGemini(prompt);
  const parsed = safeParseJson(rawText);
  const notes = sanitizeNotes(parsed);

  if (!notes) {
    const error = new Error(
      "The AI provider could not generate usable notes from this textbook."
    );
    error.statusCode = 502;
    throw error;
  }

  return notes;
};

export default { generateNotesFromChunks };
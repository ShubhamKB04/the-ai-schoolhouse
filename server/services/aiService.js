// import { getAIClient, GEMINI_MODEL } from "../config/ai.js";
// import { buildChunkPrompt, buildConsolidationPrompt } from "../prompts/summaryPrompt.js";
// import { buildQuestionPrompt, FALLBACK_ANSWER } from "../prompts/questionPrompt.js";


// // Never send more than this many chunks through the AI — fail safely instead.
// const MAX_CHUNKS_TO_PROCESS = 60;
// const CHUNK_DELAY_MS = 300;

// const MAX_KEY_CONCEPTS = 30;
// const MAX_DEFINITIONS = 30;
// const MAX_EXAM_POINTS = 40;
// const MAX_FLASHCARDS = 40;
// const MAX_SUMMARY_LENGTH = 3000;
// const MAX_EXPLANATION_LENGTH = 3000;

// const MAX_ANSWER_WORDS = 700;

// const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

//  export const stripCodeFences = (text) => {
//   if (typeof text !== "string") return "";
//   return text.replace(/```json/gi, "").replace(/```/g, "").trim();
// };


// // Only strips a fence that wraps the ENTIRE answer — preserves legitimate
// // code blocks that may appear inside a chat answer.
// const stripWrappingCodeFence = (text) => {
//   if (typeof text !== "string") return "";
//   const trimmed = text.trim();
//   const wrappedMatch = trimmed.match(/^```(?:markdown)?\n([\s\S]*)\n```$/i);
//   return wrappedMatch ? wrappedMatch[1].trim() : trimmed;
// };

// const enforceWordLimit = (text, maxWords) => {
//   const words = text.trim().split(/\s+/);
//   if (words.length <= maxWords) return text.trim();
//   return `${words.slice(0, maxWords).join(" ")}...`;
// };

//    export const safeParseJson = (text) => {
//   const cleaned = stripCodeFences(text);
//   try {
//     const parsed = JSON.parse(cleaned);
//     return parsed && typeof parsed === "object" ? parsed : null;
//   } catch (error) {
//     return null;
//   }
// };

// const emptyPartial = () => ({
//   summary: "",
//   chapterOverview: "",
//   simpleExplanation: "",
//   keyConcepts: [],
//   importantDefinitions: [],
//   examPoints: [],
//   flashcards: [],
// });

// const asTrimmedString = (value) => (typeof value === "string" ? value.trim() : "");

// /**
//  * Validates and cleans a raw AI JSON object into a safe, predictable shape.
//  * Never trusts AI output directly.
//  */
// const sanitizePartial = (raw) => {
//   if (!raw || typeof raw !== "object") return null;

//   const partial = emptyPartial();

//   partial.summary = asTrimmedString(raw.summary);
//   partial.chapterOverview = asTrimmedString(raw.chapterOverview);
//   partial.simpleExplanation = asTrimmedString(raw.simpleExplanation);

//   if (Array.isArray(raw.keyConcepts)) {
//     partial.keyConcepts = raw.keyConcepts
//       .filter((item) => item && typeof item === "object")
//       .map((item) => ({
//         title: asTrimmedString(item.title),
//         explanation: asTrimmedString(item.explanation),
//       }))
//       .filter((item) => item.title && item.explanation);
//   }

//   if (Array.isArray(raw.importantDefinitions)) {
//     partial.importantDefinitions = raw.importantDefinitions
//       .filter((item) => item && typeof item === "object")
//       .map((item) => ({
//         term: asTrimmedString(item.term),
//         definition: asTrimmedString(item.definition),
//       }))
//       .filter((item) => item.term && item.definition);
//   }

//   if (Array.isArray(raw.examPoints)) {
//     partial.examPoints = raw.examPoints
//       .map((item) => asTrimmedString(item))
//       .filter((item) => item.length > 0);
//   }

//   if (Array.isArray(raw.flashcards)) {
//     partial.flashcards = raw.flashcards
//       .filter((item) => item && typeof item === "object")
//       .map((item) => ({
//         question: asTrimmedString(item.question),
//         answer: asTrimmedString(item.answer),
//       }))
//       .filter((item) => item.question && item.answer);
//   }

//   return partial;
// };

// const dedupeByKey = (items, keyFn, max) => {
//   const seen = new Set();
//   const result = [];

//   for (const item of items) {
//     const key = keyFn(item).toLowerCase();
//     if (!key || seen.has(key)) continue;
//     seen.add(key);
//     result.push(item);
//     if (result.length >= max) break;
//   }

//   return result;
// };

// // const buildAIError = (error) => {
// //   const message = (error && error.message ? error.message : "").toLowerCase();

// //   if (message.includes("rate") || message.includes("quota") || message.includes("429")) {
// //     const rateError = new Error(
// //       "The AI provider is currently rate-limited. Please try again in a moment."
// //     );
// //     rateError.statusCode = 429;
// //     return rateError;
// //   }

// //   const providerError = new Error(
// //     "The AI provider returned an invalid response. Please try again."
// //   );
// //   providerError.statusCode = 502;
// //   return providerError;
// // };



// const buildAIError = (error) => {
//   const message = (error && error.message ? error.message : "").toLowerCase();

//   if (message.includes("resource_exhausted") || message.includes("quota") || message.includes("429") || error?.status === 429) {
//     const rateError = new Error(
//       "Daily AI quota has been reached. Please try again after some time or tomorrow."
//     );
//     rateError.statusCode = 429;
//     return rateError;
//   }

//   const providerError = new Error(
//     "The AI provider returned an invalid response. Please try again."
//   );
//   providerError.statusCode = 502;
//   return providerError;
// };

// export const callGemini = async (prompt) => {
//   const ai = getAIClient();

//   let response;
//   try {
//     response = await ai.models.generateContent({
//       model: GEMINI_MODEL,
//       contents: prompt,
//     });
//  } catch (error) { // debug krna ke liye baad mein  htt na mujhe 
//     console.error("🔴 RAW GEMINI ERROR:", error);
//     throw buildAIError(error);
//   }

//   const text = response && typeof response.text === "string" ? response.text : "";

//   if (!text) {
//     const emptyError = new Error(
//       "The AI provider returned an invalid response. Please try again."
//     );
//     emptyError.statusCode = 502;
//     throw emptyError;
//   }

//   return text;
// };

// /**
//  * Generates structured study material from a Book's textChunks.
//  * Processes chunks ONE AT A TIME (never the full textbook in one request),
//  * then makes one final consolidation request using only the partial
//  * structured results — never the raw textbook text.
//  */
// export const generateStudyMaterialFromChunks = async (textChunks) => {
//   if (!Array.isArray(textChunks) || textChunks.length === 0) {
//     const error = new Error("This textbook has no processed content to study.");
//     error.statusCode = 400;
//     throw error;
//   }

//   if (textChunks.length > MAX_CHUNKS_TO_PROCESS) {
//     const error = new Error(
//       "This textbook is too large to generate study material safely."
//     );
//     error.statusCode = 400;
//     throw error;
//   }

//   const partials = [];

//   for (let i = 0; i < textChunks.length; i += 1) {
//     const chunkText = textChunks[i];

//     if (typeof chunkText !== "string" || chunkText.trim().length === 0) {
//       continue;
//     }

//     const prompt = buildChunkPrompt(chunkText, i + 1, textChunks.length);
//     const rawText = await callGemini(prompt);
//     const parsed = safeParseJson(rawText);
//     const sanitized = sanitizePartial(parsed);

//     if (sanitized) {
//       partials.push(sanitized);
//     }

//     if (i < textChunks.length - 1) {
//       await sleep(CHUNK_DELAY_MS);
//     }
//   }

//   if (partials.length === 0) {
//     const error = new Error(
//       "The AI provider could not generate usable study material from this textbook."
//     );
//     error.statusCode = 502;
//     throw error;
//   }

//   const consolidationPrompt = buildConsolidationPrompt(partials);
//   const finalRawText = await callGemini(consolidationPrompt);
//   const finalParsed = safeParseJson(finalRawText);
//   const finalSanitized = sanitizePartial(finalParsed);

//   if (!finalSanitized) {
//     const error = new Error(
//       "The AI provider returned an invalid response. Please try again."
//     );
//     error.statusCode = 502;
//     throw error;
//   }

//   finalSanitized.keyConcepts = dedupeByKey(
//     finalSanitized.keyConcepts,
//     (item) => item.title,
//     MAX_KEY_CONCEPTS
//   );

//   finalSanitized.importantDefinitions = dedupeByKey(
//     finalSanitized.importantDefinitions,
//     (item) => item.term,
//     MAX_DEFINITIONS
//   );

//   finalSanitized.examPoints = dedupeByKey(
//     finalSanitized.examPoints.map((point) => ({ point })),
//     (item) => item.point,
//     MAX_EXAM_POINTS
//   ).map((item) => item.point);

//   finalSanitized.flashcards = dedupeByKey(
//     finalSanitized.flashcards,
//     (item) => item.question,
//     MAX_FLASHCARDS
//   );

//   finalSanitized.summary = finalSanitized.summary.slice(0, MAX_SUMMARY_LENGTH);
//   finalSanitized.chapterOverview = finalSanitized.chapterOverview.slice(0, MAX_SUMMARY_LENGTH);
//   finalSanitized.simpleExplanation = finalSanitized.simpleExplanation.slice(
//     0,
//     MAX_EXPLANATION_LENGTH
//   );

//   return finalSanitized;
// };


// /**
//  * Answers a student's question using ONLY the pre-selected relevant text
//  * chunks (never the full textbook, never extractedText). Returns plain
//  * Markdown text — not JSON.
//  */
// export const answerQuestionFromChunks = async (relevantChunks, question) => {
//   if (!Array.isArray(relevantChunks) || relevantChunks.length === 0) {
//     return FALLBACK_ANSWER;
//   }

//   const prompt = buildQuestionPrompt(relevantChunks, question);
//   const rawText = await callGemini(prompt);

//   const answer = stripWrappingCodeFence(rawText);

//   if (!answer) {
//     return FALLBACK_ANSWER;
//   }

//   return enforceWordLimit(answer, MAX_ANSWER_WORDS);
// };


// /**
//  * Generates a raw MCQ quiz JSON string from a prompt built by quizPrompt.js.
//  * Uses the same Gemini client/callGemini path as everything else in this
//  * file — Phase 9 does not create a second AI client.
//  */
// export const generateQuizMCQs = async (prompt) => {
//   return callGemini(prompt);
// };


// export default { generateStudyMaterialFromChunks };









// import { getAIClient, GEMINI_MODEL } from "../config/ai.js";
// import { buildChunkPrompt, buildConsolidationPrompt } from "../prompts/summaryPrompt.js";
// import { buildQuestionPrompt, FALLBACK_ANSWER } from "../prompts/questionPrompt.js";


// // Never send more than this many chunks through the AI — fail safely instead.
// const MAX_CHUNKS_TO_PROCESS = 60;
// const CHUNK_DELAY_MS = 300;

// const MAX_KEY_CONCEPTS = 30;
// const MAX_DEFINITIONS = 30;
// const MAX_EXAM_POINTS = 40;
// const MAX_FLASHCARDS = 40;
// const MAX_SUMMARY_LENGTH = 3000;
// const MAX_EXPLANATION_LENGTH = 3000;

// const MAX_ANSWER_WORDS = 700;

// const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

//  export const stripCodeFences = (text) => {
//   if (typeof text !== "string") return "";
//   return text.replace(/```json/gi, "").replace(/```/g, "").trim();
// };


// // Only strips a fence that wraps the ENTIRE answer — preserves legitimate
// // code blocks that may appear inside a chat answer.
// const stripWrappingCodeFence = (text) => {
//   if (typeof text !== "string") return "";
//   const trimmed = text.trim();
//   const wrappedMatch = trimmed.match(/^```(?:markdown)?\n([\s\S]*)\n```$/i);
//   return wrappedMatch ? wrappedMatch[1].trim() : trimmed;
// };

// const enforceWordLimit = (text, maxWords) => {
//   const words = text.trim().split(/\s+/);
//   if (words.length <= maxWords) return text.trim();
//   return `${words.slice(0, maxWords).join(" ")}...`;
// };

//    export const safeParseJson = (text) => {
//   const cleaned = stripCodeFences(text);
//   try {
//     const parsed = JSON.parse(cleaned);
//     return parsed && typeof parsed === "object" ? parsed : null;
//   } catch (error) {
//     return null;
//   }
// };

// const emptyPartial = () => ({
//   summary: "",
//   chapterOverview: "",
//   simpleExplanation: "",
//   keyConcepts: [],
//   importantDefinitions: [],
//   examPoints: [],
//   flashcards: [],
// });

// const asTrimmedString = (value) => (typeof value === "string" ? value.trim() : "");

// /**
//  * Validates and cleans a raw AI JSON object into a safe, predictable shape.
//  * Never trusts AI output directly.
//  */
// const sanitizePartial = (raw) => {
//   if (!raw || typeof raw !== "object") return null;

//   const partial = emptyPartial();

//   partial.summary = asTrimmedString(raw.summary);
//   partial.chapterOverview = asTrimmedString(raw.chapterOverview);
//   partial.simpleExplanation = asTrimmedString(raw.simpleExplanation);

//   if (Array.isArray(raw.keyConcepts)) {
//     partial.keyConcepts = raw.keyConcepts
//       .filter((item) => item && typeof item === "object")
//       .map((item) => ({
//         title: asTrimmedString(item.title),
//         explanation: asTrimmedString(item.explanation),
//       }))
//       .filter((item) => item.title && item.explanation);
//   }

//   if (Array.isArray(raw.importantDefinitions)) {
//     partial.importantDefinitions = raw.importantDefinitions
//       .filter((item) => item && typeof item === "object")
//       .map((item) => ({
//         term: asTrimmedString(item.term),
//         definition: asTrimmedString(item.definition),
//       }))
//       .filter((item) => item.term && item.definition);
//   }

//   if (Array.isArray(raw.examPoints)) {
//     partial.examPoints = raw.examPoints
//       .map((item) => asTrimmedString(item))
//       .filter((item) => item.length > 0);
//   }

//   if (Array.isArray(raw.flashcards)) {
//     partial.flashcards = raw.flashcards
//       .filter((item) => item && typeof item === "object")
//       .map((item) => ({
//         question: asTrimmedString(item.question),
//         answer: asTrimmedString(item.answer),
//       }))
//       .filter((item) => item.question && item.answer);
//   }

//   return partial;
// };

// const dedupeByKey = (items, keyFn, max) => {
//   const seen = new Set();
//   const result = [];

//   for (const item of items) {
//     const key = keyFn(item).toLowerCase();
//     if (!key || seen.has(key)) continue;
//     seen.add(key);
//     result.push(item);
//     if (result.length >= max) break;
//   }

//   return result;
// };

// // const buildAIError = (error) => {
// //   const message = (error && error.message ? error.message : "").toLowerCase();

// //   if (message.includes("rate") || message.includes("quota") || message.includes("429")) {
// //     const rateError = new Error(
// //       "The AI provider is currently rate-limited. Please try again in a moment."
// //     );
// //     rateError.statusCode = 429;
// //     return rateError;
// //   }

// //   const providerError = new Error(
// //     "The AI provider returned an invalid response. Please try again."
// //   );
// //   providerError.statusCode = 502;
// //   return providerError;
// // };



// const buildAIError = (error) => {
//   const message = (error && error.message ? error.message : "").toLowerCase();

//   if (message.includes("resource_exhausted") || message.includes("quota") || message.includes("429") || error?.status === 429) {
//     const rateError = new Error(
//       "Daily AI quota has been reached. Please try again after some time or tomorrow."
//     );
//     rateError.statusCode = 429;
//     return rateError;
//   }

//   const providerError = new Error(
//     "The AI provider returned an invalid response. Please try again."
//   );
//   providerError.statusCode = 502;
//   return providerError;
// };

// export const callGemini = async (prompt) => {
//   const ai = getAIClient();

//   let response;
//   try {
//     response = await ai.models.generateContent({
//       model: GEMINI_MODEL,
//       contents: prompt,
//     });
//  } catch (error) { // debug krna ke liye baad mein  htt na mujhe 
//     console.error("🔴 RAW GEMINI ERROR:", error);
//     throw buildAIError(error);
//   }

//   const text = response && typeof response.text === "string" ? response.text : "";

//   if (!text) {
//     const emptyError = new Error(
//       "The AI provider returned an invalid response. Please try again."
//     );
//     emptyError.statusCode = 502;
//     throw emptyError;
//   }

//   return text;
// };

// /**
//  * Generates structured study material from a Book's textChunks.
//  * Processes chunks ONE AT A TIME (never the full textbook in one request),
//  * then makes one final consolidation request using only the partial
//  * structured results — never the raw textbook text.
//  *
//  * `personalization` ({ teacherPersonality, preferredLanguage }) is optional
//  * — passed through to every prompt so tone/language stay consistent across
//  * all chunks and the final consolidation.
//  */
// export const generateStudyMaterialFromChunks = async (textChunks, personalization) => {
//   if (!Array.isArray(textChunks) || textChunks.length === 0) {
//     const error = new Error("This textbook has no processed content to study.");
//     error.statusCode = 400;
//     throw error;
//   }

//   if (textChunks.length > MAX_CHUNKS_TO_PROCESS) {
//     const error = new Error(
//       "This textbook is too large to generate study material safely."
//     );
//     error.statusCode = 400;
//     throw error;
//   }

//   const partials = [];

//   for (let i = 0; i < textChunks.length; i += 1) {
//     const chunkText = textChunks[i];

//     if (typeof chunkText !== "string" || chunkText.trim().length === 0) {
//       continue;
//     }

//     const prompt = buildChunkPrompt(chunkText, i + 1, textChunks.length, personalization);
//     const rawText = await callGemini(prompt);
//     const parsed = safeParseJson(rawText);
//     const sanitized = sanitizePartial(parsed);

//     if (sanitized) {
//       partials.push(sanitized);
//     }

//     if (i < textChunks.length - 1) {
//       await sleep(CHUNK_DELAY_MS);
//     }
//   }

//   if (partials.length === 0) {
//     const error = new Error(
//       "The AI provider could not generate usable study material from this textbook."
//     );
//     error.statusCode = 502;
//     throw error;
//   }

//   const consolidationPrompt = buildConsolidationPrompt(partials, personalization);
//   const finalRawText = await callGemini(consolidationPrompt);
//   const finalParsed = safeParseJson(finalRawText);
//   const finalSanitized = sanitizePartial(finalParsed);

//   if (!finalSanitized) {
//     const error = new Error(
//       "The AI provider returned an invalid response. Please try again."
//     );
//     error.statusCode = 502;
//     throw error;
//   }

//   finalSanitized.keyConcepts = dedupeByKey(
//     finalSanitized.keyConcepts,
//     (item) => item.title,
//     MAX_KEY_CONCEPTS
//   );

//   finalSanitized.importantDefinitions = dedupeByKey(
//     finalSanitized.importantDefinitions,
//     (item) => item.term,
//     MAX_DEFINITIONS
//   );

//   finalSanitized.examPoints = dedupeByKey(
//     finalSanitized.examPoints.map((point) => ({ point })),
//     (item) => item.point,
//     MAX_EXAM_POINTS
//   ).map((item) => item.point);

//   finalSanitized.flashcards = dedupeByKey(
//     finalSanitized.flashcards,
//     (item) => item.question,
//     MAX_FLASHCARDS
//   );

//   finalSanitized.summary = finalSanitized.summary.slice(0, MAX_SUMMARY_LENGTH);
//   finalSanitized.chapterOverview = finalSanitized.chapterOverview.slice(0, MAX_SUMMARY_LENGTH);
//   finalSanitized.simpleExplanation = finalSanitized.simpleExplanation.slice(
//     0,
//     MAX_EXPLANATION_LENGTH
//   );

//   return finalSanitized;
// };


// /**
//  * Answers a student's question using ONLY the pre-selected relevant text
//  * chunks (never the full textbook, never extractedText). Returns plain
//  * Markdown text — not JSON.
//  *
//  * `personalization` ({ teacherPersonality, preferredLanguage }) is optional
//  * — passed through to buildQuestionPrompt.
//  */
// export const answerQuestionFromChunks = async (relevantChunks, question, personalization) => {
//   if (!Array.isArray(relevantChunks) || relevantChunks.length === 0) {
//     return FALLBACK_ANSWER;
//   }

//   const prompt = buildQuestionPrompt(relevantChunks, question, personalization);
//   const rawText = await callGemini(prompt);

//   const answer = stripWrappingCodeFence(rawText);

//   if (!answer) {
//     return FALLBACK_ANSWER;
//   }

//   return enforceWordLimit(answer, MAX_ANSWER_WORDS);
// };


// /**
//  * Generates a raw MCQ quiz JSON string from a prompt built by quizPrompt.js.
//  * Uses the same Gemini client/callGemini path as everything else in this
//  * file — Phase 9 does not create a second AI client.
//  */
// export const generateQuizMCQs = async (prompt) => {
//   return callGemini(prompt);
// };


// export default { generateStudyMaterialFromChunks };





// part3
import { getAIClient, GEMINI_MODEL } from "../config/ai.js";
import { buildChunkPrompt, buildConsolidationPrompt } from "../prompts/summaryPrompt.js";
import { buildQuestionPrompt, FALLBACK_ANSWER } from "../prompts/questionPrompt.js";


// Never send more than this many chunks through the AI — fail safely instead.
const MAX_CHUNKS_TO_PROCESS = 60;
const CHUNK_DELAY_MS = 300;
// Several text chunks are sent in ONE Gemini request to save API quota.
// Free tier allows only ~20 requests/day per model, so 14 chunks = 14 requests was too many.
const CHUNKS_PER_REQUEST = 6;

const MAX_KEY_CONCEPTS = 30;
const MAX_DEFINITIONS = 30;
const MAX_EXAM_POINTS = 40;
const MAX_FLASHCARDS = 40;
const MAX_SUMMARY_LENGTH = 3000;
const MAX_EXPLANATION_LENGTH = 3000;

const MAX_ANSWER_WORDS = 700;

// ---- Gemini request reliability settings ----
// A single request must answer within this time, otherwise it is aborted and retried.
const REQUEST_TIMEOUT_MS = 90000;
// Tries per model before moving on to the next fallback model.
const ATTEMPTS_PER_MODEL = 2;
// Wait before retry on the same model (grows each attempt).
const RETRY_BASE_DELAY_MS = 2000;

// If the main model is overloaded (503/504) or out of quota (429), these models are tried next.
// Override from .env:  GEMINI_FALLBACK_MODELS=gemini-3.5-flash-lite,gemini-3.5-flash
const DEFAULT_FALLBACK_MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash"];

const getModelList = () => {
  const fromEnv = (process.env.GEMINI_FALLBACK_MODELS || "")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);

  const fallbacks = fromEnv.length > 0 ? fromEnv : DEFAULT_FALLBACK_MODELS;

  // Main model first, then fallbacks (no duplicates).
  return [GEMINI_MODEL, ...fallbacks].filter(
    (name, index, list) => name && list.indexOf(name) === index
  );
};

// Gemini 2.5 Flash / Flash-Lite allow "thinking" to be switched off, which
// makes responses start much faster. Other models don't, so only apply it
// when the model name matches.
const canDisableThinking = (modelName) => /2\.5-flash/i.test(String(modelName || ""));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const stripCodeFences = (text) => {
  if (typeof text !== "string") return "";
  return text.replace(/```json/gi, "").replace(/```/g, "").trim();
};


// Only strips a fence that wraps the ENTIRE answer — preserves legitimate
// code blocks that may appear inside a chat answer.
const stripWrappingCodeFence = (text) => {
  if (typeof text !== "string") return "";
  const trimmed = text.trim();
  const wrappedMatch = trimmed.match(/^```(?:markdown)?\n([\s\S]*)\n```$/i);
  return wrappedMatch ? wrappedMatch[1].trim() : trimmed;
};

const enforceWordLimit = (text, maxWords) => {
  const words = text.trim().split(/\s+/);
  if (words.length <= maxWords) return text.trim();
  return `${words.slice(0, maxWords).join(" ")}...`;
};

export const safeParseJson = (text) => {
  const cleaned = stripCodeFences(text);
  try {
    const parsed = JSON.parse(cleaned);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (error) {
    return null;
  }
};

const emptyPartial = () => ({
  summary: "",
  chapterOverview: "",
  simpleExplanation: "",
  keyConcepts: [],
  importantDefinitions: [],
  examPoints: [],
  flashcards: [],
});

const asTrimmedString = (value) => (typeof value === "string" ? value.trim() : "");

/**
 * Validates and cleans a raw AI JSON object into a safe, predictable shape.
 * Never trusts AI output directly.
 */
const sanitizePartial = (raw) => {
  if (!raw || typeof raw !== "object") return null;

  const partial = emptyPartial();

  partial.summary = asTrimmedString(raw.summary);
  partial.chapterOverview = asTrimmedString(raw.chapterOverview);
  partial.simpleExplanation = asTrimmedString(raw.simpleExplanation);

  if (Array.isArray(raw.keyConcepts)) {
    partial.keyConcepts = raw.keyConcepts
      .filter((item) => item && typeof item === "object")
      .map((item) => ({
        title: asTrimmedString(item.title),
        explanation: asTrimmedString(item.explanation),
      }))
      .filter((item) => item.title && item.explanation);
  }

  if (Array.isArray(raw.importantDefinitions)) {
    partial.importantDefinitions = raw.importantDefinitions
      .filter((item) => item && typeof item === "object")
      .map((item) => ({
        term: asTrimmedString(item.term),
        definition: asTrimmedString(item.definition),
      }))
      .filter((item) => item.term && item.definition);
  }

  if (Array.isArray(raw.examPoints)) {
    partial.examPoints = raw.examPoints
      .map((item) => asTrimmedString(item))
      .filter((item) => item.length > 0);
  }

  if (Array.isArray(raw.flashcards)) {
    partial.flashcards = raw.flashcards
      .filter((item) => item && typeof item === "object")
      .map((item) => ({
        question: asTrimmedString(item.question),
        answer: asTrimmedString(item.answer),
      }))
      .filter((item) => item.question && item.answer);
  }

  return partial;
};

const dedupeByKey = (items, keyFn, max) => {
  const seen = new Set();
  const result = [];

  for (const item of items) {
    const key = keyFn(item).toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(item);
    if (result.length >= max) break;
  }

  return result;
};

const errorText = (error) =>
  `${error?.message || ""} ${error?.cause?.code || ""} ${error?.cause?.message || ""}`.toLowerCase();

const isTimeoutError = (error) => {
  const text = errorText(error);
  return (
    text.includes("timeout") ||
    text.includes("timed out") ||
    text.includes("aborted") ||
    text.includes("und_err")
  );
};

const isRateLimitError = (error) => {
  const text = errorText(error);
  return (
    text.includes("resource_exhausted") ||
    text.includes("quota") ||
    text.includes("429") ||
    Number(error?.status) === 429
  );
};

// Errors that are worth retrying (temporary network / provider problems).
const isTransientError = (error) => {
  const text = errorText(error);
  const status = Number(error?.status ?? error?.code);

  return (
    [429, 500, 502, 503, 504].includes(status) ||
    isTimeoutError(error) ||
    text.includes("fetch failed") ||
    text.includes("overloaded") ||
    text.includes("unavailable") ||
    text.includes("econnreset") ||
    text.includes("socket")
  );
};

const buildAIError = (error) => {
  if (isRateLimitError(error)) {
    const rateError = new Error(
      "AI quota or rate limit reached. Please try again after some time."
    );
    rateError.statusCode = 429;
    return rateError;
  }

  if (isTimeoutError(error)) {
    const timeoutError = new Error(
      "The AI provider took too long to respond. Please try again."
    );
    timeoutError.statusCode = 502;
    return timeoutError;
  }

  const providerError = new Error(
    "The AI provider returned an invalid response. Please try again."
  );
  providerError.statusCode = 502;
  return providerError;
};

const isModelNotFoundError = (error) => {
  const text = errorText(error);
  return (
    Number(error?.status) === 404 ||
    text.includes("not found") ||
    text.includes("is not supported")
  );
};

/**
 * Calls Gemini with a timeout, automatic retries, and fallback models.
 *
 * Order: main model (GEMINI_MODEL) → fallback models.
 * A model is skipped when it is overloaded (503/504), times out, or does not exist.
 *
 * options.json = true  → asks Gemini to return valid JSON only
 *                        (used for study material generation).
 */
export const callGemini = async (prompt, options = {}) => {
  const ai = getAIClient();
  const models = getModelList();

  let response;
  let lastError;

  for (const modelName of models) {
    const config = {
      httpOptions: { timeout: REQUEST_TIMEOUT_MS },
    };

    if (options.json) {
      config.responseMimeType = "application/json";
    }

    if (canDisableThinking(modelName)) {
      config.thinkingConfig = { thinkingBudget: 0 };
    }

    let modelFailedOver = false;

    for (let attempt = 1; attempt <= ATTEMPTS_PER_MODEL; attempt += 1) {
      try {
        response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config,
        });
        lastError = null;
        break;
      } catch (error) {
        lastError = error;
        console.error(
          `🔴 GEMINI ERROR [${modelName}] (attempt ${attempt}/${ATTEMPTS_PER_MODEL}):`,
          error?.message || error
        );

        // Model name wrong / retired → go straight to the next model.
        if (isModelNotFoundError(error)) {
          modelFailedOver = true;
          break;
        }

        // Quota / rate limit → retrying the same model only wastes quota.
        // Move straight to the next model.
        if (isRateLimitError(error)) {
          modelFailedOver = true;
          break;
        }

        // Temporary problem → retry same model once, then move on.
        if (isTransientError(error)) {
          if (attempt < ATTEMPTS_PER_MODEL) {
            await sleep(RETRY_BASE_DELAY_MS * attempt);
            continue;
          }
          modelFailedOver = true;
          break;
        }

        // Permanent error (bad API key, bad request, etc.) → stop immediately.
        throw buildAIError(error);
      }
    }

    if (!lastError) break;

    if (modelFailedOver && models.indexOf(modelName) < models.length - 1) {
      console.warn("⚠️ Switching to next fallback Gemini model...");
    }
  }

  if (lastError) {
    console.error("🔴 RAW GEMINI ERROR:", lastError);
    throw buildAIError(lastError);
  }

  const text = response && typeof response.text === "string" ? response.text : "";

  if (!text) {
    const emptyError = new Error(
      "The AI provider returned an invalid response. Please try again."
    );
    emptyError.statusCode = 502;
    throw emptyError;
  }

  return text;
};

/**
 * Generates structured study material from a Book's textChunks.
 * Groups chunks into small batches (CHUNKS_PER_REQUEST per Gemini request)
 * to save API quota, then makes one final consolidation request using only
 * the partial structured results — skipped when there is just one batch.
 *
 * `personalization` ({ teacherPersonality, preferredLanguage }) is optional
 * — passed through to every prompt so tone/language stay consistent across
 * all chunks and the final consolidation.
 */
export const generateStudyMaterialFromChunks = async (textChunks, personalization) => {
  if (!Array.isArray(textChunks) || textChunks.length === 0) {
    const error = new Error("This textbook has no processed content to study.");
    error.statusCode = 400;
    throw error;
  }

  if (textChunks.length > MAX_CHUNKS_TO_PROCESS) {
    const error = new Error(
      "This textbook is too large to generate study material safely."
    );
    error.statusCode = 400;
    throw error;
  }

  const partials = [];

  // Group chunks into batches → far fewer Gemini requests.
  const validChunks = textChunks.filter(
    (chunk) => typeof chunk === "string" && chunk.trim().length > 0
  );
  const batches = [];
  for (let i = 0; i < validChunks.length; i += CHUNKS_PER_REQUEST) {
    batches.push(validChunks.slice(i, i + CHUNKS_PER_REQUEST).join("\n\n"));
  }

  for (let i = 0; i < batches.length; i += 1) {
    const prompt = buildChunkPrompt(batches[i], i + 1, batches.length, personalization);
    const rawText = await callGemini(prompt, { json: true });
    const parsed = safeParseJson(rawText);
    const sanitized = sanitizePartial(parsed);

    if (sanitized) {
      partials.push(sanitized);
    }

    if (i < batches.length - 1) {
      await sleep(CHUNK_DELAY_MS);
    }
  }

  if (partials.length === 0) {
    const error = new Error(
      "The AI provider could not generate usable study material from this textbook."
    );
    error.statusCode = 502;
    throw error;
  }

  // Only one batch → it is already the final result, so skip the extra request.
  let finalSanitized;
  if (partials.length === 1) {
    finalSanitized = partials[0];
  } else {
    const consolidationPrompt = buildConsolidationPrompt(partials, personalization);
    const finalRawText = await callGemini(consolidationPrompt, { json: true });
    finalSanitized = sanitizePartial(safeParseJson(finalRawText));
  }

  if (!finalSanitized) {
    const error = new Error(
      "The AI provider returned an invalid response. Please try again."
    );
    error.statusCode = 502;
    throw error;
  }

  finalSanitized.keyConcepts = dedupeByKey(
    finalSanitized.keyConcepts,
    (item) => item.title,
    MAX_KEY_CONCEPTS
  );

  finalSanitized.importantDefinitions = dedupeByKey(
    finalSanitized.importantDefinitions,
    (item) => item.term,
    MAX_DEFINITIONS
  );

  finalSanitized.examPoints = dedupeByKey(
    finalSanitized.examPoints.map((point) => ({ point })),
    (item) => item.point,
    MAX_EXAM_POINTS
  ).map((item) => item.point);

  finalSanitized.flashcards = dedupeByKey(
    finalSanitized.flashcards,
    (item) => item.question,
    MAX_FLASHCARDS
  );

  finalSanitized.summary = finalSanitized.summary.slice(0, MAX_SUMMARY_LENGTH);
  finalSanitized.chapterOverview = finalSanitized.chapterOverview.slice(0, MAX_SUMMARY_LENGTH);
  finalSanitized.simpleExplanation = finalSanitized.simpleExplanation.slice(
    0,
    MAX_EXPLANATION_LENGTH
  );

  return finalSanitized;
};


/**
 * Answers a student's question using ONLY the pre-selected relevant text
 * chunks (never the full textbook, never extractedText). Returns plain
 * Markdown text — not JSON.
 *
 * `personalization` ({ teacherPersonality, preferredLanguage }) is optional
 * — passed through to buildQuestionPrompt.
 */
export const answerQuestionFromChunks = async (relevantChunks, question, personalization) => {
  if (!Array.isArray(relevantChunks) || relevantChunks.length === 0) {
    return FALLBACK_ANSWER;
  }

  const prompt = buildQuestionPrompt(relevantChunks, question, personalization);
  const rawText = await callGemini(prompt);

  const answer = stripWrappingCodeFence(rawText);

  if (!answer) {
    return FALLBACK_ANSWER;
  }

  return enforceWordLimit(answer, MAX_ANSWER_WORDS);
};


/**
 * Generates a raw MCQ quiz JSON string from a prompt built by quizPrompt.js.
 * Uses the same Gemini client/callGemini path as everything else in this
 * file — Phase 9 does not create a second AI client.
 */
export const generateQuizMCQs = async (prompt) => {
  return callGemini(prompt);
};


export default { generateStudyMaterialFromChunks };
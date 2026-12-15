// const JSON_SHAPE = `{
//   "summary": "...",
//   "chapterOverview": "...",
//   "simpleExplanation": "...",
//   "keyConcepts": [
//     { "title": "...", "explanation": "..." }
//   ],
//   "importantDefinitions": [
//     { "term": "...", "definition": "..." }
//   ],
//   "examPoints": ["..."],
//   "flashcards": [
//     { "question": "...", "answer": "..." }
//   ]
// }`;

// const COMMON_RULES = `Rules:
// - Use only the provided content. Do not invent facts or add outside knowledge.
// - Return valid JSON only, matching the exact shape shown below.
// - Do not include Markdown code fences (no triple backticks).
// - Do not include any commentary, notes, or text outside the JSON object.
// - Keep language simple and student-friendly.
// - Preserve important technical terms exactly as written in the source text.
// - If a field has nothing relevant, return an empty string or empty array for it — do not omit the field.`;

// /**
//  * Builds a prompt for extracting partial study material from a single
//  * textbook chunk.
//  */
// export const buildChunkPrompt = (chunkText, chunkIndex, totalChunks) => `
// You are helping build study material for a student from part of a textbook.
// This is part ${chunkIndex} of ${totalChunks} of the textbook.

// ${COMMON_RULES}

// Extract from the following textbook excerpt only:
// - A short summary of this part.
// - A short chapter/topic overview of this part.
// - A simple, plain-language explanation of this part.
// - Key concepts covered in this part.
// - Important definitions found in this part.
// - Exam-focused points a student should remember from this part.
// - A few flashcards (question/answer pairs) based on this part.

// Return JSON in exactly this shape:
// ${JSON_SHAPE}

// Textbook excerpt:
// """
// ${chunkText}
// """
// `;

// /**
//  * Builds a prompt for consolidating multiple partial study material
//  * objects (from buildChunkPrompt) into one final structured result.
//  * Only the partial JSON results are sent here — never the raw textbook text.
//  */
// export const buildConsolidationPrompt = (partialResults) => `
// You are consolidating study material that was generated in parts from the same textbook.
// Below is a JSON array of partial study material objects, one per part of the textbook.

// ${COMMON_RULES}
// Additionally:
// - Merge similar or duplicate key concepts, definitions, exam points, and flashcards into one clear entry each.
// - Do not simply repeat every partial entry — combine and summarize where content overlaps.
// - Keep definitions concise and clear.
// - Produce a final summary, chapter overview, and simple explanation that reflect the whole textbook, not just one part.
// - Do not hallucinate or add content that is not supported by the partial results provided.

// Return the final consolidated JSON in exactly this shape:
// ${JSON_SHAPE}

// Partial study material (JSON array):
// ${JSON.stringify(partialResults)}
// `;

// export default { buildChunkPrompt, buildConsolidationPrompt };







import { buildPersonalizationBlock } from "./personalizationHelper.js";

const JSON_SHAPE = `{
  "summary": "...",
  "chapterOverview": "...",
  "simpleExplanation": "...",
  "keyConcepts": [
    { "title": "...", "explanation": "..." }
  ],
  "importantDefinitions": [
    { "term": "...", "definition": "..." }
  ],
  "examPoints": ["..."],
  "flashcards": [
    { "question": "...", "answer": "..." }
  ]
}`;

const COMMON_RULES = `Rules:
- Use only the provided content. Do not invent facts or add outside knowledge.
- Return valid JSON only, matching the exact shape shown below.
- Do not include Markdown code fences (no triple backticks).
- Do not include any commentary, notes, or text outside the JSON object.
- Keep language simple and student-friendly.
- Preserve important technical terms exactly as written in the source text.
- If a field has nothing relevant, return an empty string or empty array for it — do not omit the field.`;

/**
 * Builds a prompt for extracting partial study material from a single
 * textbook chunk. `personalization` is optional — omitting it falls back
 * to friendly/english (see personalizationHelper.js).
 */
export const buildChunkPrompt = (chunkText, chunkIndex, totalChunks, personalization) => `
${buildPersonalizationBlock(personalization)}
You are helping build study material for a student from part of a textbook.
This is part ${chunkIndex} of ${totalChunks} of the textbook.

${COMMON_RULES}

Extract from the following textbook excerpt only:
- A short summary of this part.
- A short chapter/topic overview of this part.
- A simple, plain-language explanation of this part.
- Key concepts covered in this part.
- Important definitions found in this part.
- Exam-focused points a student should remember from this part.
- A few flashcards (question/answer pairs) based on this part.

Return JSON in exactly this shape:
${JSON_SHAPE}

Textbook excerpt:
"""
${chunkText}
"""
`;

/**
 * Builds a prompt for consolidating multiple partial study material
 * objects (from buildChunkPrompt) into one final structured result.
 * Only the partial JSON results are sent here — never the raw textbook text.
 */
export const buildConsolidationPrompt = (partialResults, personalization) => `
${buildPersonalizationBlock(personalization)}
You are consolidating study material that was generated in parts from the same textbook.
Below is a JSON array of partial study material objects, one per part of the textbook.

${COMMON_RULES}
Additionally:
- Merge similar or duplicate key concepts, definitions, exam points, and flashcards into one clear entry each.
- Do not simply repeat every partial entry — combine and summarize where content overlaps.
- Keep definitions concise and clear.
- Produce a final summary, chapter overview, and simple explanation that reflect the whole textbook, not just one part.
- Do not hallucinate or add content that is not supported by the partial results provided.

Return the final consolidated JSON in exactly this shape:
${JSON_SHAPE}

Partial study material (JSON array):
${JSON.stringify(partialResults)}
`;

export default { buildChunkPrompt, buildConsolidationPrompt };
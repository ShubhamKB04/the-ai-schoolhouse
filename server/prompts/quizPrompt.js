// const DIFFICULTY_GUIDANCE = {
//   easy: "Focus on basic facts, definitions, direct recall, and simple textbook concepts.",
//   medium:
//     "Focus on concept understanding, comparisons, application of textbook ideas, and moderate reasoning.",
//   hard: "Focus on deeper analysis, multi-concept questions, scenario-based application, and important distinctions.",
// };

// /**
//  * Builds a strict-JSON MCQ generation prompt using only the supplied
//  * textbook excerpts. Never include the full textbook — callers must
//  * pre-select a limited set of chunks.
//  */
// export const buildQuizPrompt = (chunks, numberOfQuestions, difficulty) => {
//   const context = chunks
//     .map((chunk, index) => `--- Excerpt ${index + 1} ---\n${chunk}`)
//     .join("\n\n");

//   const guidance = DIFFICULTY_GUIDANCE[difficulty] || DIFFICULTY_GUIDANCE.medium;

//   return `You are an expert exam question writer creating a multiple-choice quiz strictly from the textbook excerpts provided below.

// TEXTBOOK EXCERPTS:
// ${context}

// TASK:
// Generate exactly ${numberOfQuestions} multiple-choice questions at "${difficulty}" difficulty.

// DIFFICULTY GUIDANCE:
// ${guidance}

// STRICT RULES:
// - Use ONLY the textbook excerpts above. Do not use outside knowledge.
// - Every question must have exactly four options labeled "A", "B", "C", "D".
// - Every question must have exactly one correct option.
// - Do not create vague, ambiguous, or trick questions.
// - Do not create duplicate or near-duplicate questions.
// - Do not create a question whose answer is not clearly present in the excerpts.
// - Provide a short, educational explanation (1-3 sentences) for why the correct option is correct.
// - Keep wording clear and student-friendly, but preserve technical terminology from the textbook.
// - Return STRICT JSON only. No Markdown code fences. No text before or after the JSON.

// REQUIRED JSON FORMAT:
// {
//   "questions": [
//     {
//       "question": "string",
//       "topic": "string",
//       "options": [
//         { "optionId": "A", "text": "string" },
//         { "optionId": "B", "text": "string" },
//         { "optionId": "C", "text": "string" },
//         { "optionId": "D", "text": "string" }
//       ],
//       "correctOption": "A",
//       "explanation": "string"
//     }
//   ]
// }

// Return only the JSON object described above.`;
// };

// export default { buildQuizPrompt };






import { buildPersonalizationBlock } from "./personalizationHelper.js";

const DIFFICULTY_GUIDANCE = {
  easy: "Focus on basic facts, definitions, direct recall, and simple textbook concepts.",
  medium:
    "Focus on concept understanding, comparisons, application of textbook ideas, and moderate reasoning.",
  hard: "Focus on deeper analysis, multi-concept questions, scenario-based application, and important distinctions.",
};

/**
 * Builds a strict-JSON MCQ generation prompt using only the supplied
 * textbook excerpts. Never include the full textbook — callers must
 * pre-select a limited set of chunks.
 */
export const buildQuizPrompt = (chunks, numberOfQuestions, difficulty, personalization) => {
  const context = chunks
    .map((chunk, index) => `--- Excerpt ${index + 1} ---\n${chunk}`)
    .join("\n\n");

  const guidance = DIFFICULTY_GUIDANCE[difficulty] || DIFFICULTY_GUIDANCE.medium;

  return `${buildPersonalizationBlock(personalization)}
You are an expert exam question writer creating a multiple-choice quiz strictly from the textbook excerpts provided below.

TEXTBOOK EXCERPTS:
${context}

TASK:
Generate exactly ${numberOfQuestions} multiple-choice questions at "${difficulty}" difficulty.

DIFFICULTY GUIDANCE:
${guidance}

STRICT RULES:
- Use ONLY the textbook excerpts above. Do not use outside knowledge.
- Every question must have exactly four options labeled "A", "B", "C", "D".
- Every question must have exactly one correct option.
- Do not create vague, ambiguous, or trick questions.
- Do not create duplicate or near-duplicate questions.
- Do not create a question whose answer is not clearly present in the excerpts.
- Provide a short, educational explanation (1-3 sentences) for why the correct option is correct.
- Keep wording clear and student-friendly, but preserve technical terminology from the textbook.
- Return STRICT JSON only. No Markdown code fences. No text before or after the JSON.

REQUIRED JSON FORMAT:
{
  "questions": [
    {
      "question": "string",
      "topic": "string",
      "options": [
        { "optionId": "A", "text": "string" },
        { "optionId": "B", "text": "string" },
        { "optionId": "C", "text": "string" },
        { "optionId": "D", "text": "string" }
      ],
      "correctOption": "A",
      "explanation": "string"
    }
  ]
}

Return only the JSON object described above.`;
};

export default { buildQuizPrompt };
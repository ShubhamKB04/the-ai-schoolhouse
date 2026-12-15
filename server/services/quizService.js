// import { randomUUID } from "crypto";
// import {
//   generateQuizMCQs,
//   stripCodeFences,
//   safeParseJson,
// } from "./aiService.js";
// import { buildQuizPrompt } from "../prompts/quizPrompt.js";

// const MAX_CHUNKS_FOR_QUIZ = 10;
// const MAX_QUIZ_CONTEXT_CHARACTERS = 14000;

// const VALID_OPTION_IDS = ["A", "B", "C", "D"];
// const MAX_TOPIC_LENGTH = 80;
// const DEFAULT_TOPIC = "General";

// const selectChunksForQuiz = (textChunks) => {
//   const cleaned = textChunks
//     .map((chunk) => (typeof chunk === "string" ? chunk.trim() : ""))
//     .filter((chunk) => chunk.length > 0);

//   const deduped = [];
//   const seen = new Set();
//   for (const chunk of cleaned) {
//     const key = chunk.slice(0, 200).toLowerCase();
//     if (seen.has(key)) continue;
//     seen.add(key);
//     deduped.push(chunk);
//   }

//   if (deduped.length === 0) return [];

//   let sampled;
//   if (deduped.length <= MAX_CHUNKS_FOR_QUIZ) {
//     sampled = deduped;
//   } else {
//     const step = deduped.length / MAX_CHUNKS_FOR_QUIZ;
//     const indices = new Set();
//     for (let i = 0; i < MAX_CHUNKS_FOR_QUIZ; i += 1) {
//       indices.add(Math.floor(i * step));
//     }
//     sampled = [...indices].sort((a, b) => a - b).map((i) => deduped[i]);
//   }

//   const selected = [];
//   let totalLength = 0;
//   for (const chunk of sampled) {
//     if (totalLength >= MAX_QUIZ_CONTEXT_CHARACTERS) break;
//     const remaining = MAX_QUIZ_CONTEXT_CHARACTERS - totalLength;
//     const text = chunk.length > remaining ? chunk.slice(0, remaining) : chunk;
//     selected.push(text);
//     totalLength += text.length;
//   }

//   return selected;
// };

// const normalizeAndValidateQuestions = (rawQuestions, numberOfQuestions) => {
//   if (!Array.isArray(rawQuestions)) return [];

//   const seenQuestionText = new Set();
//   const validQuestions = [];

//   for (const raw of rawQuestions) {
//     if (!raw || typeof raw !== "object") continue;

//     const questionText = typeof raw.question === "string" ? raw.question.trim() : "";
//     if (!questionText) continue;

//     const dedupeKey = questionText.toLowerCase();
//     if (seenQuestionText.has(dedupeKey)) continue;

//     if (!Array.isArray(raw.options) || raw.options.length !== 4) continue;

//     const options = raw.options.map((opt, idx) => ({
//       optionId:
//         typeof opt?.optionId === "string"
//           ? opt.optionId.trim().toUpperCase()
//           : VALID_OPTION_IDS[idx],
//       text: typeof opt?.text === "string" ? opt.text.trim() : "",
//     }));

//     if (options.some((opt) => !opt.text)) continue;

//     const optionIds = options.map((opt) => opt.optionId);
//     const uniqueOptionIds = new Set(optionIds);
//     if (uniqueOptionIds.size !== 4) continue;
//     if (!optionIds.every((id) => VALID_OPTION_IDS.includes(id))) continue;

//     const correctOption =
//       typeof raw.correctOption === "string" ? raw.correctOption.trim().toUpperCase() : "";
//     if (!optionIds.includes(correctOption)) continue;

//     const explanation = typeof raw.explanation === "string" ? raw.explanation.trim() : "";
//     if (!explanation) continue;

//     const rawTopic = typeof raw.topic === "string" ? raw.topic.trim() : "";
//     const topic = rawTopic.length > 0 && rawTopic.length <= MAX_TOPIC_LENGTH ? rawTopic : DEFAULT_TOPIC;

//     seenQuestionText.add(dedupeKey);
//     validQuestions.push({
//       questionId: randomUUID(),
//       question: questionText,
//       options,
//       correctOption,
//       explanation,
//       topic,
//     });

//     if (validQuestions.length >= numberOfQuestions) break;
//   }

//   return validQuestions;
// };

// export const generateQuizQuestions = async (textChunks, numberOfQuestions, difficulty) => {
//   const chunks = selectChunksForQuiz(textChunks);

//   if (chunks.length === 0) {
//     const error = new Error(
//       "This textbook does not have enough usable content to generate a quiz."
//     );
//     error.statusCode = 400;
//     throw error;
//   }

//   const prompt = buildQuizPrompt(chunks, numberOfQuestions, difficulty);
//   const rawText = await generateQuizMCQs(prompt);

//   const cleaned = stripCodeFences(rawText);
//   const parsed = safeParseJson(cleaned);

//   if (!parsed || !Array.isArray(parsed.questions)) {
//     const error = new Error(
//       "The AI provider returned an invalid quiz format. Please try again."
//     );
//     error.statusCode = 502;
//     throw error;
//   }

//   const validQuestions = normalizeAndValidateQuestions(parsed.questions, numberOfQuestions);

//   if (validQuestions.length < numberOfQuestions) {
//     const error = new Error(
//       "The AI could not generate enough valid questions from this textbook. Please try again."
//     );
//     error.statusCode = 502;
//     throw error;
//   }

//   return validQuestions;
// };

// export const sanitizeQuizForClient = (quizDoc) => ({
//   quizId: quizDoc._id.toString(),
//   bookId: quizDoc.bookId.toString(),
//   difficulty: quizDoc.difficulty,
//   numberOfQuestions: quizDoc.numberOfQuestions,
//   questions: quizDoc.questions.map((q) => ({
//     questionId: q.questionId,
//     question: q.question,
//     options: q.options.map((opt) => ({ optionId: opt.optionId, text: opt.text })),
//   })),
// });

// export const gradeQuizSubmission = (quizDoc, submittedAnswers) => {
//   const answerMap = new Map();
//   for (const ans of submittedAnswers) {
//     if (!ans || typeof ans.questionId !== "string") continue;
//     if (answerMap.has(ans.questionId)) continue;
//     answerMap.set(
//       ans.questionId,
//       typeof ans.selectedOptionId === "string" ? ans.selectedOptionId.trim().toUpperCase() : null
//     );
//   }

//   let correctAnswers = 0;
//   const questionResults = quizDoc.questions.map((q) => {
//     const rawSelected = answerMap.get(q.questionId) || null;
//     const validOptionId = q.options.some((opt) => opt.optionId === rawSelected)
//       ? rawSelected
//       : null;
//     const isCorrect = validOptionId !== null && validOptionId === q.correctOption;
//     if (isCorrect) correctAnswers += 1;

//     return {
//       questionId: q.questionId,
//       question: q.question,
//       options: q.options.map((opt) => ({ optionId: opt.optionId, text: opt.text })),
//       selectedOptionId: validOptionId,
//       correctOptionId: q.correctOption,
//       isCorrect,
//       explanation: q.explanation,
//       topic: q.topic || "",
//     };
//   });

//   const totalQuestions = quizDoc.questions.length;
//   const incorrectAnswers = totalQuestions - correctAnswers;
//   const percentage =
//     totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

//   return {
//     score: correctAnswers,
//     totalQuestions,
//     correctAnswers,
//     incorrectAnswers,
//     percentage,
//     questionResults,
//   };
// };

// export const generateFeedback = (percentage) => {
//   if (percentage >= 90) {
//     return "Excellent work! You have a strong understanding of this textbook section.";
//   }
//   if (percentage >= 75) {
//     return "Very good effort. Review the explanations for the questions you missed.";
//   }
//   if (percentage >= 50) {
//     return "Good attempt. Revise the key concepts and try another quiz.";
//   }
//   return "Keep practicing. Review the study material and explanations before trying again.";
// };

// export default {
//   generateQuizQuestions,
//   sanitizeQuizForClient,
//   gradeQuizSubmission,
//   generateFeedback,
// };







import { randomUUID } from "crypto";
import {
  generateQuizMCQs,
  stripCodeFences,
  safeParseJson,
} from "./aiService.js";
import { buildQuizPrompt } from "../prompts/quizPrompt.js";

const MAX_CHUNKS_FOR_QUIZ = 10;
const MAX_QUIZ_CONTEXT_CHARACTERS = 14000;

const VALID_OPTION_IDS = ["A", "B", "C", "D"];
const MAX_TOPIC_LENGTH = 80;
const DEFAULT_TOPIC = "General";

const selectChunksForQuiz = (textChunks) => {
  const cleaned = textChunks
    .map((chunk) => (typeof chunk === "string" ? chunk.trim() : ""))
    .filter((chunk) => chunk.length > 0);

  const deduped = [];
  const seen = new Set();
  for (const chunk of cleaned) {
    const key = chunk.slice(0, 200).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(chunk);
  }

  if (deduped.length === 0) return [];

  let sampled;
  if (deduped.length <= MAX_CHUNKS_FOR_QUIZ) {
    sampled = deduped;
  } else {
    const step = deduped.length / MAX_CHUNKS_FOR_QUIZ;
    const indices = new Set();
    for (let i = 0; i < MAX_CHUNKS_FOR_QUIZ; i += 1) {
      indices.add(Math.floor(i * step));
    }
    sampled = [...indices].sort((a, b) => a - b).map((i) => deduped[i]);
  }

  const selected = [];
  let totalLength = 0;
  for (const chunk of sampled) {
    if (totalLength >= MAX_QUIZ_CONTEXT_CHARACTERS) break;
    const remaining = MAX_QUIZ_CONTEXT_CHARACTERS - totalLength;
    const text = chunk.length > remaining ? chunk.slice(0, remaining) : chunk;
    selected.push(text);
    totalLength += text.length;
  }

  return selected;
};

const normalizeAndValidateQuestions = (rawQuestions, numberOfQuestions) => {
  if (!Array.isArray(rawQuestions)) return [];

  const seenQuestionText = new Set();
  const validQuestions = [];

  for (const raw of rawQuestions) {
    if (!raw || typeof raw !== "object") continue;

    const questionText = typeof raw.question === "string" ? raw.question.trim() : "";
    if (!questionText) continue;

    const dedupeKey = questionText.toLowerCase();
    if (seenQuestionText.has(dedupeKey)) continue;

    if (!Array.isArray(raw.options) || raw.options.length !== 4) continue;

    const options = raw.options.map((opt, idx) => ({
      optionId:
        typeof opt?.optionId === "string"
          ? opt.optionId.trim().toUpperCase()
          : VALID_OPTION_IDS[idx],
      text: typeof opt?.text === "string" ? opt.text.trim() : "",
    }));

    if (options.some((opt) => !opt.text)) continue;

    const optionIds = options.map((opt) => opt.optionId);
    const uniqueOptionIds = new Set(optionIds);
    if (uniqueOptionIds.size !== 4) continue;
    if (!optionIds.every((id) => VALID_OPTION_IDS.includes(id))) continue;

    const correctOption =
      typeof raw.correctOption === "string" ? raw.correctOption.trim().toUpperCase() : "";
    if (!optionIds.includes(correctOption)) continue;

    const explanation = typeof raw.explanation === "string" ? raw.explanation.trim() : "";
    if (!explanation) continue;

    const rawTopic = typeof raw.topic === "string" ? raw.topic.trim() : "";
    const topic = rawTopic.length > 0 && rawTopic.length <= MAX_TOPIC_LENGTH ? rawTopic : DEFAULT_TOPIC;

    seenQuestionText.add(dedupeKey);
    validQuestions.push({
      questionId: randomUUID(),
      question: questionText,
      options,
      correctOption,
      explanation,
      topic,
    });

    if (validQuestions.length >= numberOfQuestions) break;
  }

  return validQuestions;
};

/**
 * `personalization` ({ teacherPersonality, preferredLanguage }) is optional
 * — passed through to buildQuizPrompt. Omitting it falls back to
 * friendly/english. Note: option/correctOption/explanation TEXT will be in
 * the requested language, but the "A"/"B"/"C"/"D" optionIds always stay
 * fixed (they're identifiers, not translated content).
 */
export const generateQuizQuestions = async (
  textChunks,
  numberOfQuestions,
  difficulty,
  personalization
) => {
  const chunks = selectChunksForQuiz(textChunks);

  if (chunks.length === 0) {
    const error = new Error(
      "This textbook does not have enough usable content to generate a quiz."
    );
    error.statusCode = 400;
    throw error;
  }

  const prompt = buildQuizPrompt(chunks, numberOfQuestions, difficulty, personalization);
  const rawText = await generateQuizMCQs(prompt);

  const cleaned = stripCodeFences(rawText);
  const parsed = safeParseJson(cleaned);

  if (!parsed || !Array.isArray(parsed.questions)) {
    const error = new Error(
      "The AI provider returned an invalid quiz format. Please try again."
    );
    error.statusCode = 502;
    throw error;
  }

  const validQuestions = normalizeAndValidateQuestions(parsed.questions, numberOfQuestions);

  if (validQuestions.length < numberOfQuestions) {
    const error = new Error(
      "The AI could not generate enough valid questions from this textbook. Please try again."
    );
    error.statusCode = 502;
    throw error;
  }

  return validQuestions;
};

export const sanitizeQuizForClient = (quizDoc) => ({
  quizId: quizDoc._id.toString(),
  bookId: quizDoc.bookId.toString(),
  difficulty: quizDoc.difficulty,
  numberOfQuestions: quizDoc.numberOfQuestions,
  questions: quizDoc.questions.map((q) => ({
    questionId: q.questionId,
    question: q.question,
    options: q.options.map((opt) => ({ optionId: opt.optionId, text: opt.text })),
  })),
});

export const gradeQuizSubmission = (quizDoc, submittedAnswers) => {
  const answerMap = new Map();
  for (const ans of submittedAnswers) {
    if (!ans || typeof ans.questionId !== "string") continue;
    if (answerMap.has(ans.questionId)) continue;
    answerMap.set(
      ans.questionId,
      typeof ans.selectedOptionId === "string" ? ans.selectedOptionId.trim().toUpperCase() : null
    );
  }

  let correctAnswers = 0;
  const questionResults = quizDoc.questions.map((q) => {
    const rawSelected = answerMap.get(q.questionId) || null;
    const validOptionId = q.options.some((opt) => opt.optionId === rawSelected)
      ? rawSelected
      : null;
    const isCorrect = validOptionId !== null && validOptionId === q.correctOption;
    if (isCorrect) correctAnswers += 1;

    return {
      questionId: q.questionId,
      question: q.question,
      options: q.options.map((opt) => ({ optionId: opt.optionId, text: opt.text })),
      selectedOptionId: validOptionId,
      correctOptionId: q.correctOption,
      isCorrect,
      explanation: q.explanation,
      topic: q.topic || "",
    };
  });

  const totalQuestions = quizDoc.questions.length;
  const incorrectAnswers = totalQuestions - correctAnswers;
  const percentage =
    totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

  return {
    score: correctAnswers,
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    percentage,
    questionResults,
  };
};

export const generateFeedback = (percentage) => {
  if (percentage >= 90) {
    return "Excellent work! You have a strong understanding of this textbook section.";
  }
  if (percentage >= 75) {
    return "Very good effort. Review the explanations for the questions you missed.";
  }
  if (percentage >= 50) {
    return "Good attempt. Revise the key concepts and try another quiz.";
  }
  return "Keep practicing. Review the study material and explanations before trying again.";
};

export default {
  generateQuizQuestions,
  sanitizeQuizForClient,
  gradeQuizSubmission,
  generateFeedback,
};
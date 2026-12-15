import UserPreference, { DEFAULT_PREFERENCES } from "../models/UserPreference.js";

// Personality → tone/style instruction. Adding a 6th personality later is
// a one-line addition here (plus the enum in UserPreference.js).
const TEACHER_PERSONALITY_INSTRUCTIONS = {
  friendly:
    "Adopt a warm, encouraging, approachable teaching tone — like a friendly tutor who wants the student to feel comfortable asking questions.",
  strict:
    "Adopt a strict, disciplined, no-nonsense teaching tone. Be direct and precise, and hold the student to high standards, while remaining fair and clear.",
  funny:
    "Adopt a lighthearted, funny teaching tone. Use appropriate humor and playful analogies to make the content memorable, without sacrificing accuracy.",
  motivational:
    "Adopt an energetic, motivational teaching tone. Encourage the student, celebrate effort, and use uplifting language that keeps them inspired to keep learning.",
  examCoach:
    "Adopt a focused, exam-oriented coaching tone. Prioritize exam relevance, emphasize key points that are likely to be tested, and include practical exam-taking guidance where natural.",
};

// Language → response-language instruction. Adding a new supported
// language later is a one-line addition here (plus the enum in
// UserPreference.js) — no other code needs to change.
const LANGUAGE_INSTRUCTIONS = {
  english: "Respond entirely in clear, natural English.",
  hindi:
    "Respond entirely in Hindi, written in Devanagari script. Keep proper nouns and technical terms with no common Hindi equivalent in their original form.",
};

export const getPersonalityInstruction = (personality) =>
  TEACHER_PERSONALITY_INSTRUCTIONS[personality] || TEACHER_PERSONALITY_INSTRUCTIONS.friendly;

export const getLanguageInstruction = (language) =>
  LANGUAGE_INSTRUCTIONS[language] || LANGUAGE_INSTRUCTIONS.english;

/**
 * Builds a single instruction block to prepend to any AI prompt. Safe to
 * call with an incomplete/undefined personalization object — falls back
 * to friendly/english.
 */
export const buildPersonalizationBlock = (personalization) => {
  const teacherPersonality = personalization?.teacherPersonality;
  const preferredLanguage = personalization?.preferredLanguage;

  return `TEACHER PERSONALITY & LANGUAGE INSTRUCTIONS:
- ${getPersonalityInstruction(teacherPersonality)}
- ${getLanguageInstruction(preferredLanguage)}
- These instructions affect tone, style, and response language ONLY. They never override the factual/content rules, the "use only the provided source material" rule, or any required JSON output format described elsewhere in this prompt.
- If a JSON output format is required below, all JSON keys must remain exactly as specified in English — only the human-readable text VALUES should follow the language instruction above.
`;
};

/**
 * Loads a user's personalization settings for injecting into AI prompts.
 * Falls back to defaults if no UserPreference document exists yet, so
 * every caller can use this without a null-check.
 */
export const getUserPersonalization = async (userId) => {
  const preference = await UserPreference.findOne({ userId }).select(
    "teacherPersonality preferredLanguage"
  );

  return {
    teacherPersonality: preference?.teacherPersonality || DEFAULT_PREFERENCES.teacherPersonality,
    preferredLanguage: preference?.preferredLanguage || DEFAULT_PREFERENCES.preferredLanguage,
  };
};

export default {
  buildPersonalizationBlock,
  getUserPersonalization,
  getPersonalityInstruction,
  getLanguageInstruction,
};
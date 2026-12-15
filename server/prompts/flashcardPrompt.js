export const buildFlashcardPrompt = (combinedChunkText, count) => {
  return `You are creating study flashcards for a student from the textbook excerpt below.

Generate exactly ${count} flashcards that cover the most important, exam-relevant concepts in this excerpt.

Rules:
- Each flashcard must have: "question", "answer", "topic", and "difficulty".
- "difficulty" must be exactly one of: "easy", "medium", "hard".
- "topic" should be a short 2-4 word label for the concept the flashcard covers.
- Keep "question" under 30 words and "answer" under 60 words.
- Do not repeat the same concept twice.
- Base every flashcard ONLY on the excerpt provided. Do not invent facts.

Return ONLY valid JSON in this exact shape, with no markdown code fences, no extra text:

{
  "flashcards": [
    { "question": "...", "answer": "...", "topic": "...", "difficulty": "easy" }
  ]
}

Textbook excerpt:
"""
${combinedChunkText}
"""`;
};

export default { buildFlashcardPrompt };
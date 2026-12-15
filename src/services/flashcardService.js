const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const parseJsonSafely = async (response) => {
  try {
    return await response.json();
  } catch (error) {
    return null;
  }
};

/**
 * Generates AI flashcards for an owned, processed textbook.
 */
export async function generateFlashcards(bookId, count, token) {
  const response = await fetch(`${API_BASE_URL}/flashcards/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ bookId, count }),
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not generate flashcards. Please try again.");
  }

  return data;
}

/**
 * Loads all flashcards for a book owned by the student.
 */
export async function getFlashcardsByBook(bookId, token) {
  const response = await fetch(`${API_BASE_URL}/flashcards/${bookId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not load flashcards.");
  }

  return data;
}

/**
 * Marks a flashcard as learned / not learned.
 */
export async function updateFlashcardLearned(flashcardId, learned, token) {
  const response = await fetch(`${API_BASE_URL}/flashcards/${flashcardId}/learned`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ learned }),
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not update this flashcard.");
  }

  return data;
}
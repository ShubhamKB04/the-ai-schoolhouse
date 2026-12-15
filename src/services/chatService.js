const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const parseJsonSafely = async (response) => {
  try {
    return await response.json();
  } catch (error) {
    return null;
  }
};

/**
 * Sends a student's question to Mr. AI for a given textbook.
 * Returns { success, message: { question, answer, createdAt } }.
 */
export async function askQuestion(bookId, question, token) {
  const response = await fetch(`${API_BASE_URL}/chat/ask`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ bookId, question }),
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(
      data?.message || "Mr. AI could not answer right now. Please try again."
    );
  }

  return data;
}

/**
 * Loads the student's previous conversation for a textbook (oldest -> newest).
 * Returns { success, messages: [{ question, answer, createdAt }] }.
 */
export async function getChatHistory(bookId, token) {
  const response = await fetch(`${API_BASE_URL}/chat/${bookId}/history`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Unable to load chat history.");
  }

  return data;
}
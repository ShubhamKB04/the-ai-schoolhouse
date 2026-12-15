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
 * Loads the authenticated student's complete dashboard data:
 * stats, uploaded books, recent chats, quiz history, and weak topics.
 */
export async function getDashboard(token) {
  const response = await fetch(`${API_BASE_URL}/dashboard`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not load your dashboard. Please try again.");
  }

  return data;
}

/**
 * Loads all textbooks uploaded by the authenticated student.
 */
export async function getBooks(token) {
  const response = await fetch(`${API_BASE_URL}/books`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not load your textbooks.");
  }

  return data;
}

/**
 * Deletes a textbook and all its associated chats, quizzes, and results.
 */
export async function deleteBook(bookId, token) {
  const response = await fetch(`${API_BASE_URL}/books/${bookId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not delete this textbook. Please try again.");
  }

  return data;
}
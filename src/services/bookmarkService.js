const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const parseJsonSafely = async (response) => {
  try {
    return await response.json();
  } catch (error) {
    return null;
  }
};

/**
 * Creates a bookmark (concept / flashcard / quiz explanation).
 */
export async function createBookmark({ bookId, title, content, type }, token) {
  const response = await fetch(`${API_BASE_URL}/bookmarks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ bookId, title, content, type }),
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not create bookmark.");
  }

  return data;
}

/**
 * Deletes a bookmark owned by the student.
 */
export async function deleteBookmark(bookmarkId, token) {
  const response = await fetch(`${API_BASE_URL}/bookmarks/${bookmarkId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not delete bookmark.");
  }

  return data;
}

/**
 * Loads bookmarks for the student, optionally filtered by bookId / type.
 */
export async function getBookmarks(token, { bookId, type } = {}) {
  const params = new URLSearchParams();
  if (bookId) params.set("bookId", bookId);
  if (type) params.set("type", type);
  const query = params.toString() ? `?${params.toString()}` : "";

  const response = await fetch(`${API_BASE_URL}/bookmarks${query}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not load bookmarks.");
  }

  return data;
}
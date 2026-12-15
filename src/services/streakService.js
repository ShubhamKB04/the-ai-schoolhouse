const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const parseJsonSafely = async (response) => {
  try {
    return await response.json();
  } catch (error) {
    return null;
  }
};

/**
 * Loads the student's current streak and daily goal progress.
 */
export async function getStreak(token) {
  const response = await fetch(`${API_BASE_URL}/streak`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not load streak.");
  }

  return data;
}

/**
 * Updates the streak / daily goal progress after a study activity.
 */
export async function updateStreak(payload, token) {
  const response = await fetch(`${API_BASE_URL}/streak/update`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not update streak.");
  }

  return data;
}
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
 * Generates a new quiz. Returns { success, quiz: { quizId, questions, ... } }.
 * The response never contains correctOption or explanation.
 */
export async function generateQuiz(bookId, numberOfQuestions, difficulty, token) {
  const response = await fetch(`${API_BASE_URL}/quiz/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ bookId, numberOfQuestions, difficulty }),
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not generate quiz. Please try again.");
  }

  return data;
}

/**
 * Submits answers for grading. Returns { success, result: { score, ... } }.
 */
export async function submitQuiz(quizId, answers, token) {
  const response = await fetch(`${API_BASE_URL}/quiz/submit`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ quizId, answers }),
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not submit quiz. Please try again.");
  }

  return data;
}

/**
 * Loads the student's past quiz results (summary list, newest first).
 */
export async function getQuizResults(token) {
  const response = await fetch(`${API_BASE_URL}/quiz/results`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not load quiz results.");
  }

  return data;
}

/**
 * Loads full graded detail (including correct answers) for one result.
 */
export async function getQuizResultById(resultId, token) {
  const response = await fetch(`${API_BASE_URL}/quiz/results/${resultId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not load quiz result.");
  }

  return data;
}
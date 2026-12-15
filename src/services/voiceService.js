const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const SERVER_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

const parseJsonSafely = async (response) => {
  try {
    return await response.json();
  } catch (error) {
    return null;
  }
};

const extensionFromMimeType = (mimeType) => {
  if (!mimeType) return "webm";
  if (mimeType.includes("webm")) return "webm";
  if (mimeType.includes("ogg")) return "ogg";
  if (mimeType.includes("mp4")) return "m4a";
  if (mimeType.includes("mpeg") || mimeType.includes("mp3")) return "mp3";
  if (mimeType.includes("wav")) return "wav";
  if (mimeType.includes("flac")) return "flac";
  if (mimeType.includes("aac")) return "aac";
  return "webm";
};

/**
 * Converts arbitrary text into speech, scoped to an owned textbook.
 * Returns { success, audio: { url } }.
 */
export async function speakText(bookId, text, token, voice) {
  const response = await fetch(`${API_BASE_URL}/voice/speak`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ bookId, text, voice }),
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not generate audio. Please try again.");
  }

  return data;
}

/**
 * Converts a textbook's AI-generated study summary into speech.
 */
export async function speakSummary(bookId, token, voice) {
  const response = await fetch(`${API_BASE_URL}/voice/summary`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ bookId, voice }),
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not read the summary aloud right now.");
  }

  return data;
}

/**
 * Converts one or more quiz questions into speech, read out in order.
 */
export async function speakQuiz(bookId, questions, token, voice) {
  const response = await fetch(`${API_BASE_URL}/voice/quiz`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ bookId, questions, voice }),
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not read this question aloud right now.");
  }

  return data;
}

/**
 * Transcribes a recorded audio clip into plain text, without asking
 * Mr. AI anything.
 */
export async function transcribeAudio(bookId, audioBlob, mimeType, token) {
  const formData = new FormData();
  formData.append("bookId", bookId);
  formData.append("audio", audioBlob, `recording.${extensionFromMimeType(mimeType)}`);

  const response = await fetch(`${API_BASE_URL}/voice/transcribe`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not understand the audio. Please try again.");
  }

  return data;
}

/**
 * Full voice Q&A flow. Pass either an audioBlob (recorded question) or
 * a typed question string. Returns { success, question, answer, audio: { url } }.
 */
export async function askVoiceQuestion(bookId, { audioBlob, mimeType, question, voice } = {}, token) {
  let response;

  if (audioBlob) {
    const formData = new FormData();
    formData.append("bookId", bookId);
    if (voice) formData.append("voice", voice);
    formData.append("audio", audioBlob, `question.${extensionFromMimeType(mimeType)}`);

    response = await fetch(`${API_BASE_URL}/voice/ask`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });
  } else {
    response = await fetch(`${API_BASE_URL}/voice/ask`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ bookId, question, voice }),
    });
  }

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Mr. AI could not answer your voice question right now.");
  }

  return data;
}

/**
 * Fetches a previously generated audio file using an authenticated
 * request (the <audio> tag cannot send an Authorization header on its
 * own) and returns a local blob URL the browser can play. The caller
 * is responsible for revoking the returned URL when it's no longer
 * needed (URL.revokeObjectURL).
 */
export async function fetchAudioBlobUrl(audioPath, token) {
  const response = await fetch(`${SERVER_ORIGIN}${audioPath}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const data = await parseJsonSafely(response);
    throw new Error(data?.message || "Could not load this audio.");
  }

  const blob = await response.blob();
  return URL.createObjectURL(blob);
}
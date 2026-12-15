const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const parseJsonSafely = async (response) => {
  try {
    return await response.json();
  } catch (error) {
    return null;
  }
};

// Pulls the server-suggested filename out of the Content-Disposition header.
// Falls back to a generic name if the header is missing/unparseable.
const extractFilename = (response, fallback) => {
  const disposition = response.headers.get("Content-Disposition");
  if (!disposition) return fallback;

  const match = disposition.match(/filename="?([^"]+)"?/i);
  return match ? match[1] : fallback;
};

// Fetches a PDF endpoint as a Blob. Handles the JSON-error case (backend
// sends JSON with success:false for 400/403/404) vs. the binary-success
// case (backend streams application/pdf) differently, since a failed
// request never actually returns PDF bytes.
const fetchPdfBlob = async (url, token, fallbackFilename) => {
  const response = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const data = await parseJsonSafely(response);
    throw new Error(data?.message || "Could not generate the PDF. Please try again.");
  }

  const blob = await response.blob();
  const filename = extractFilename(response, fallbackFilename);

  return { blob, filename };
};

// Triggers a real browser "Save As" download for an in-memory Blob.
export const triggerBrowserDownload = (blob, filename) => {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(objectUrl);
};

// ============================================================
// PDF Blob fetchers — used by both DownloadButton and PdfPreview
// ============================================================

export async function fetchNotesPdf(bookId, token) {
  return fetchPdfBlob(`${API_BASE_URL}/pdf/notes/${bookId}`, token, "AI-Notes.pdf");
}

export async function fetchSummaryPdf(bookId, token) {
  return fetchPdfBlob(`${API_BASE_URL}/pdf/summary/${bookId}`, token, "Study-Summary.pdf");
}

export async function fetchQuizResultPdf(resultId, token) {
  return fetchPdfBlob(`${API_BASE_URL}/pdf/result/${resultId}`, token, "Quiz-Result.pdf");
}

// Generic dispatcher so components can pass a `type` prop instead of
// importing three separate functions.
export async function fetchPdfByType(type, id, token) {
  if (type === "notes") return fetchNotesPdf(id, token);
  if (type === "summary") return fetchSummaryPdf(id, token);
  if (type === "result") return fetchQuizResultPdf(id, token);
  throw new Error("Unknown PDF type requested.");
}

// ============================================================
// AI Notes JSON (view-in-app data, separate from the PDF export)
// ============================================================

export async function getNotes(bookId, token) {
  const response = await fetch(`${API_BASE_URL}/books/${bookId}/notes`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not load notes.");
  }

  return data;
}

export async function generateNotes(bookId, token) {
  const response = await fetch(`${API_BASE_URL}/books/${bookId}/generate-notes`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    throw new Error(data?.message || "Could not generate notes. Please try again.");
  }

  return data;
}

export default {
  fetchNotesPdf,
  fetchSummaryPdf,
  fetchQuizResultPdf,
  fetchPdfByType,
  triggerBrowserDownload,
  getNotes,
  generateNotes,
};
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_EXTENSIONS = ["pdf", "docx", "txt"];

export const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
];

export function validateFile(file) {
  if (!file) {
    return { isValid: false, error: "Please select a file." };
  }

  if (file.size <= 0) {
    return { isValid: false, error: "This file appears to be empty." };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { isValid: false, error: "File size must be 10 MB or less." };
  }

  const extension = file.name.split(".").pop()?.toLowerCase();

  if (!extension || !ALLOWED_EXTENSIONS.includes(extension)) {
    return {
      isValid: false,
      error: "Only PDF, DOCX, and TXT files are allowed.",
    };
  }

  if (
    file.type &&
    file.type !== "application/octet-stream" &&
    !ALLOWED_MIME_TYPES.includes(file.type)
  ) {
    return {
      isValid: false,
      error: "Only PDF, DOCX, and TXT files are allowed.",
    };
  }

  return { isValid: true, error: "" };
}
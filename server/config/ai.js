import { GoogleGenAI } from "@google/genai";

const GEMINI_MODEL = "gemini-3.6-flash";

const GEMINI_TTS_MODEL = process.env.GEMINI_TTS_MODEL || "gemini-2.5-flash-preview-tts";
const GEMINI_TTS_VOICE = process.env.GEMINI_TTS_VOICE || "Kore";

let client = null;

/**
 * Lazily creates and returns a singleton Gemini client.
 * Throws a safe error if the API key is not configured.
 */
const getAIClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    const error = new Error(
      "AI study material generation is not configured on this server."
    );
    error.statusCode = 500;
    throw error;
  }

  if (!client) {
    client = new GoogleGenAI({ apiKey });
  }

  return client;
};

export { getAIClient, GEMINI_MODEL,GEMINI_TTS_MODEL, GEMINI_TTS_VOICE };
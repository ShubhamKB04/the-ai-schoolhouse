import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { randomUUID } from "crypto";
import { synthesizeChunk, pcmToWav, transcribeAudio  } from "./speechService.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Private temp folder — NOT served as static assets. Only reachable via
// the authenticated GET /api/voice/audio/:filename route below.
const AUDIO_DIR = path.join(__dirname, "..", "temp", "audio");

const MAX_CHUNK_CHARS = 1200; // safe per-request size for Gemini TTS
const CHUNK_DELAY_MS = 250;
const MAX_INPUT_CHARS = 6000; // overall safety ceiling
const MAX_AUDIO_INPUT_BYTES = 10 * 1024 * 1024;
const FILE_TTL_MS = 60 * 60 * 1000; // generated audio expires after 1 hour
const CLEANUP_INTERVAL_MS = 30 * 60 * 1000;

fs.mkdirSync(AUDIO_DIR, { recursive: true });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Splits long text into speakable chunks on sentence boundaries so a
 * single Gemini TTS call never receives an unsafely large payload.
 * This is the "chunk-based reading" support required by Part 1A.
 */
export const chunkTextForSpeech = (text, maxChars = MAX_CHUNK_CHARS) => {
  const sentences = text.replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]*/g) || [text];

  const chunks = [];
  let current = "";

  for (const sentence of sentences) {
    const trimmedSentence = sentence.trim();
    if (!trimmedSentence) continue;

    if ((`${current} ${trimmedSentence}`).trim().length > maxChars) {
      if (current) chunks.push(current.trim());
      current = trimmedSentence;
    } else {
      current = `${current} ${trimmedSentence}`.trim();
    }
  }

  if (current) chunks.push(current.trim());

  return chunks.length > 0 ? chunks : [text.trim()];
};

/**
 * Converts plain text into a single WAV audio buffer. Long text is
 * synthesized chunk by chunk (never sent to the AI in one giant blob),
 * then the resulting PCM segments are concatenated into one clip.
 */
export const textToSpeech = async (text, voiceName) => {
  const cleaned = typeof text === "string" ? text.trim() : "";

  if (!cleaned) {
    const error = new Error("There is no text available to convert to speech.");
    error.statusCode = 400;
    throw error;
  }

  if (cleaned.length > MAX_INPUT_CHARS) {
    const error = new Error(
      `This text is too long to convert to speech (max ${MAX_INPUT_CHARS} characters).`
    );
    error.statusCode = 400;
    throw error;
  }

  const chunks = chunkTextForSpeech(cleaned);
  const pcmParts = [];
  let sampleRate;

  for (let i = 0; i < chunks.length; i += 1) {
    const { pcmBuffer, sampleRate: rate } = await synthesizeChunk(chunks[i], voiceName);
    pcmParts.push(pcmBuffer);
    sampleRate = rate;

    if (i < chunks.length - 1) {
      await sleep(CHUNK_DELAY_MS);
    }
  }

  const fullPcm = Buffer.concat(pcmParts);
  return pcmToWav(fullPcm, sampleRate);
};

/**
 * Generates audio for the given text and saves it to a private temp
 * folder. Returns only a filename — never a filesystem path or any
 * AI provider details — so nothing internal leaks to the client.
 */
export const generateAndSaveAudio = async (text, userId, voiceName) => {
  const wavBuffer = await textToSpeech(text, voiceName);

  const filename = `${userId}_${randomUUID()}.wav`;
  const filePath = path.join(AUDIO_DIR, filename);

  await fs.promises.writeFile(filePath, wavBuffer);

  return { filename, sizeBytes: wavBuffer.length };
};


/**
 * Transcribes recorded audio into text. Validates the buffer before
 * ever sending it to the AI provider — an empty or oversized clip is
 * rejected locally, never forwarded upstream.
 */
export const transcribeSpeech = async (audioBuffer, mimeType) => {
  if (!Buffer.isBuffer(audioBuffer) || audioBuffer.length === 0) {
    const error = new Error("No audio was received to transcribe.");
    error.statusCode = 400;
    throw error;
  }

  if (audioBuffer.length > MAX_AUDIO_INPUT_BYTES) {
    const error = new Error("This audio clip is too long to transcribe safely.");
    error.statusCode = 400;
    throw error;
  }

  return transcribeAudio(audioBuffer, mimeType);
};

export const getAudioFilePath = (filename) => path.join(AUDIO_DIR, filename);

/**
 * Removes generated audio files older than FILE_TTL_MS so the temp
 * folder never grows unbounded.
 */
const cleanupOldAudioFiles = async () => {
  try {
    const files = await fs.promises.readdir(AUDIO_DIR);
    const now = Date.now();

    await Promise.all(
      files.map(async (file) => {
        const filePath = path.join(AUDIO_DIR, file);
        try {
          const stats = await fs.promises.stat(filePath);
          if (now - stats.mtimeMs > FILE_TTL_MS) {
            await fs.promises.unlink(filePath);
          }
        } catch (error) {
          // Ignore errors for individual files during cleanup
        }
      })
    );
  } catch (error) {
    // Cleanup failures should never crash the server
  }
};

setInterval(cleanupOldAudioFiles, CLEANUP_INTERVAL_MS);

export default { textToSpeech, generateAndSaveAudio, getAudioFilePath, chunkTextForSpeech };
import { getAIClient, GEMINI_MODEL, GEMINI_TTS_MODEL, GEMINI_TTS_VOICE } from "../config/ai.js";

const DEFAULT_SAMPLE_RATE = 24000;
const BITS_PER_SAMPLE = 16;
const CHANNELS = 1;

const parseSampleRate = (mimeType) => {
  if (typeof mimeType !== "string") return DEFAULT_SAMPLE_RATE;
  const match = mimeType.match(/rate=(\d+)/);
  return match ? Number(match[1]) : DEFAULT_SAMPLE_RATE;
};

const buildVoiceError = (error) => {
  const message = (error && error.message ? error.message : "").toLowerCase();

  if (message.includes("rate") || message.includes("quota") || message.includes("429")) {
    const rateError = new Error(
      "The AI voice provider is currently rate-limited. Please try again in a moment."
    );
    rateError.statusCode = 429;
    return rateError;
  }

  const providerError = new Error(
    "The AI voice provider could not process this audio. Please try again."
  );
  providerError.statusCode = 502;
  return providerError;
};

/**
 * Converts a single chunk of plain text into raw PCM audio bytes using
 * Gemini's native text-to-speech model. The API key never leaves this
 * server — it stays inside the shared getAIClient() singleton and is
 * never included in any response sent to the client.
 */
export const synthesizeChunk = async (text, voiceName = GEMINI_TTS_VOICE) => {
  const ai = getAIClient();

  let response;
  try {
    response = await ai.models.generateContent({
      model: GEMINI_TTS_MODEL,
      contents: [{ role: "user", parts: [{ text }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });
  } catch (error) {
    throw buildVoiceError(error);
  }

  const part = response?.candidates?.[0]?.content?.parts?.[0];
  const inlineData = part?.inlineData;

  if (!inlineData?.data) {
    const emptyError = new Error(
      "The AI voice provider returned no audio. Please try again."
    );
    emptyError.statusCode = 502;
    throw emptyError;
  }

  return {
    pcmBuffer: Buffer.from(inlineData.data, "base64"),
    sampleRate: parseSampleRate(inlineData.mimeType),
  };
};

/**
 * Wraps raw 16-bit PCM audio bytes in a standard WAV header so the
 * result can be played directly by any browser <audio> element without
 * needing a separate transcoding step.
 */
export const pcmToWav = (pcmBuffer, sampleRate = DEFAULT_SAMPLE_RATE) => {
  const byteRate = sampleRate * CHANNELS * (BITS_PER_SAMPLE / 8);
  const blockAlign = CHANNELS * (BITS_PER_SAMPLE / 8);
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM format
  header.writeUInt16LE(CHANNELS, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(BITS_PER_SAMPLE, 34);
  header.write("data", 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
};

/**
 * Transcribes spoken audio into plain text using Gemini's multimodal
 * understanding (same text model/client used everywhere else — no
 * second AI provider). The audio bytes are sent inline as base64 and
 * are never written to disk by this function.
 */
export const transcribeAudio = async (audioBuffer, mimeType) => {
  const ai = getAIClient();

  let response;
  try {
    response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { mimeType, data: audioBuffer.toString("base64") } },
            {
              text:
                "Transcribe the spoken audio exactly as words spoken, in the same language spoken. Return ONLY the transcript text — no labels, no quotation marks, no commentary.",
            },
          ],
        },
      ],
    });
  } catch (error) {
     console.error("Gemini TTS error:", error?.message || error); // 👈 ADD YE LINE
    throw buildVoiceError(error);
  }

  const text = typeof response?.text === "string" ? response.text.trim() : "";

  if (!text) {
    const emptyError = new Error(
      "Could not understand the audio. Please try speaking clearly and try again."
    );
    emptyError.statusCode = 502;
    throw emptyError;
  }

  return text;
};

export default { synthesizeChunk, pcmToWav, transcribeAudio };
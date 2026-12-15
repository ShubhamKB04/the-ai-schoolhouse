import express from "express";
import multer from "multer";
import protect from "../middleware/authMiddleware.js";
import { aiLimiter } from "../middleware/rateLimitMiddleware.js";
import { speakText, speakSummary, speakQuiz,  transcribeSpeechHandler,
  askVoiceQuestion, getAudio } from "../controllers/voiceController.js";



const MAX_AUDIO_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

// Recorded browser audio commonly arrives as webm/ogg; also accept the
// common container/codec formats Gemini's multimodal input supports.
const ALLOWED_AUDIO_MIMETYPES = new Set([
  "audio/wav",
  "audio/wave",
  "audio/x-wav",
  "audio/mpeg",
  "audio/mp3",
  "audio/ogg",
  "audio/webm",
  "audio/mp4",
  "audio/m4a",
  "audio/aac",
  "audio/flac",
]);

// Audio is only transcribed and then discarded — never persisted to
// disk, so memory storage is used instead of the document upload's
// disk storage.
const audioUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_AUDIO_FILE_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_AUDIO_MIMETYPES.has(file.mimetype)) {
      return cb(null, true);
    }
    cb(
      new Error(
        "Unsupported audio format. Please upload WAV, MP3, OGG, WEBM, M4A, AAC, or FLAC audio."
      )
    );
  },
});

const router = express.Router();

router.use(protect);

router.post("/speak", aiLimiter, speakText);
router.post("/summary", aiLimiter, speakSummary);
router.post("/quiz", aiLimiter, speakQuiz);
router.post("/transcribe", aiLimiter, audioUpload.single("audio"), transcribeSpeechHandler);
router.post("/ask", aiLimiter, audioUpload.single("audio"), askVoiceQuestion);
router.get("/audio/:filename", getAudio);

export default router;
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import multer from "multer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPLOAD_DIR = path.resolve(__dirname, "..", "uploads");

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED_TYPES = {
  ".pdf": "application/pdf",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".txt": "text/plain",
};

const sanitizeBaseName = (name) => {
  return name
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-zA-Z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 50);
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const userId = req.user?._id ? req.user._id.toString() : "anon";
    const timestamp = Date.now();
    const random = crypto.randomBytes(4).toString("hex");
    const safeBase = sanitizeBaseName(file.originalname);
    const storedName = `${userId}-${timestamp}-${random}-${safeBase}${ext}`;
    cb(null, storedName);
  },
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const expectedMime = ALLOWED_TYPES[ext];

  if (!expectedMime) {
    return cb(new Error("Only PDF, DOCX, and TXT files are allowed."));
  }

  const looksValid =
    file.mimetype === expectedMime ||
    file.mimetype === "application/octet-stream";

  if (!looksValid) {
    return cb(new Error("Only PDF, DOCX, and TXT files are allowed."));
  }

  cb(null, true);
};

const uploadTextbook = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter,
});

export default uploadTextbook;
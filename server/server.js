import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import helmet from "helmet";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js"; 
import bookRoutes from "./routes/bookRoutes.js"; 
import chatRoutes from "./routes/chatRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import flashcardRoutes from "./routes/flashcardRoutes.js";
import bookmarkRoutes from "./routes/bookmarkRoutes.js";
import streakRoutes from "./routes/streakRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";
import voiceRoutes from "./routes/voiceRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import pdfRoutes from "./routes/pdfRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import notFound from "./middleware/notFoundMiddleware.js";
import errorHandler from "./middleware/errorMiddleware.js";
import healthRoutes from "./routes/healthRoutes.js";
import { generalLimiter } from "./middleware/rateLimitMiddleware.js";

import passwordRoutes from "./routes/passwordRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";


dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === "production";

// Security headers. CSP is only enforced in production and only covers
// this JSON API (no HTML/assets served here), so it never breaks Vite dev,
// the configured AI calls, or the frontend build.
app.use(
  helmet({
    contentSecurityPolicy: isProduction
      ? {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'"],
            imgSrc: ["'self'", "data:"],
            connectSrc: ["'self'"],
            objectSrc: ["'none'"],
            frameAncestors: ["'none'"],
          },
        }
      : false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// CORS configuration
const corsOptions = {
  origin: (origin, callback) => {
    const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";

    // Allow requests with no origin (e.g. Postman, curl)
    if (!origin || origin === allowedOrigin) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// General rate limiting for all API routes.
app.use("/api", generalLimiter);


// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to The AI Schoolhouse API",
  });
});

// Health-check route
app.use("/api/health", healthRoutes);

// Auth routes
app.use("/api/auth", authRoutes);

app.use("/api/books", bookRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/flashcards", flashcardRoutes);
app.use("/api/bookmarks", bookmarkRoutes);
app.use("/api/streak", streakRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/voice", voiceRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/pdf", pdfRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/auth", passwordRoutes);
app.use("/api/admin", adminRoutes);

// 404 handler (after all routes)
app.use(notFound);

// Centralized error handler (always last)
app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(
        `Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`
      );
      console.log(`API URL: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error(`Server startup failed: ${error.message}`);
    process.exit(1);
  }
};

// Optional process safety
process.on("unhandledRejection", (error) => {
  console.error(`Unhandled Rejection: ${error.message}`);
  process.exit(1);
});

process.on("uncaughtException", (error) => {
  console.error(`Uncaught Exception: ${error.message}`);
  process.exit(1);
});

startServer();
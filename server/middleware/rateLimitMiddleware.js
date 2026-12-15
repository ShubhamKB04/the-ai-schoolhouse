import rateLimit from "express-rate-limit";

const buildLimiter = ({ windowMs, max, message }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message,
      });
    },
  });

// General limiter applied to all /api routes.
export const generalLimiter = buildLimiter({
  windowMs: Number(process.env.GENERAL_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.GENERAL_RATE_LIMIT_MAX) || 300,
  message: "Too many requests. Please try again later.",
});

// Stricter limiter for login/register to slow down brute-force attempts.
export const authLimiter = buildLimiter({
  windowMs: Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 20,
  message: "Too many authentication attempts. Please try again later.",
});

// Stricter limiter for AI-backed routes (study material, chat, quiz generation).
export const aiLimiter = buildLimiter({
  windowMs: Number(process.env.AI_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.AI_RATE_LIMIT_MAX) || 30,
  message: "Too many AI requests. Please slow down and try again shortly.",
});

// Limiter for destructive operations like textbook deletion.
export const deleteLimiter = buildLimiter({
  windowMs: Number(process.env.DELETE_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: Number(process.env.DELETE_RATE_LIMIT_MAX) || 30,
  message: "Too many delete requests. Please try again later.",
});

export default { generalLimiter, authLimiter, aiLimiter, deleteLimiter };
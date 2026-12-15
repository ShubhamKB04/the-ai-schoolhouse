import nodemailer from "nodemailer";

// Lazily created so a missing/misconfigured SMTP env doesn't crash the
// server at import time — it only surfaces when an email is actually sent.
let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;

  const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASSWORD } = process.env;

  if (!EMAIL_HOST || !EMAIL_PORT || !EMAIL_USER || !EMAIL_PASSWORD) {
    throw new Error("Email service is not configured (missing EMAIL_* env vars).");
  }

  transporter = nodemailer.createTransport({
    host: EMAIL_HOST,
    port: Number(EMAIL_PORT),
    secure: Number(EMAIL_PORT) === 465, // true for 465, false for 587/others
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASSWORD,
    },
  });

  return transporter;
};

// Generic sender. Never throws raw SMTP errors to callers with sensitive
// details — callers decide how to handle failure (e.g. still return 200 to
// avoid leaking whether an email exists).
const sendEmail = async ({ to, subject, html }) => {
  const from = process.env.EMAIL_FROM || process.env.EMAIL_USER;

  const client = getTransporter();

  await client.sendMail({
    from: `"The AI Schoolhouse" <${from}>`,
    to,
    subject,
    html,
  });
};

export const sendVerificationEmail = async (toEmail, verificationLink) => {
  await sendEmail({
    to: toEmail,
    subject: "Verify your email — The AI Schoolhouse",
    html: `
      <p>Welcome to The AI Schoolhouse!</p>
      <p>Please verify your email address by clicking the link below. This link expires in 24 hours.</p>
      <p><a href="${verificationLink}">${verificationLink}</a></p>
      <p>If you didn't create this account, you can safely ignore this email.</p>
    `,
  });
};

export const sendPasswordResetEmail = async (toEmail, resetLink) => {
  await sendEmail({
    to: toEmail,
    subject: "Reset your password — The AI Schoolhouse",
    html: `
      <p>We received a request to reset your password.</p>
      <p>This link expires in 15 minutes. If you didn't request this, you can ignore this email.</p>
      <p><a href="${resetLink}">${resetLink}</a></p>
    `,
  });
};

export default { sendVerificationEmail, sendPasswordResetEmail };
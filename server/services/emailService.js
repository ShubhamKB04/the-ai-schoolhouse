// import nodemailer from "nodemailer";

// // Lazily created so a missing/misconfigured SMTP env doesn't crash the
// // server at import time — it only surfaces when an email is actually sent.
// let transporter = null;

// const getTransporter = () => {
//   if (transporter) return transporter;

//   const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASSWORD } = process.env;

//   if (!EMAIL_HOST || !EMAIL_PORT || !EMAIL_USER || !EMAIL_PASSWORD) {
//     throw new Error("Email service is not configured (missing EMAIL_* env vars).");
//   }

//   transporter = nodemailer.createTransport({
//     host: EMAIL_HOST,
//     port: Number(EMAIL_PORT),
//     secure: Number(EMAIL_PORT) === 465, // true for 465, false for 587/others
//     auth: {
//       user: EMAIL_USER,
//       pass: EMAIL_PASSWORD,
//     },
//   });

//   return transporter;
// };

// // Generic sender. Never throws raw SMTP errors to callers with sensitive
// // details — callers decide how to handle failure (e.g. still return 200 to
// // avoid leaking whether an email exists).
// const sendEmail = async ({ to, subject, html }) => {
//   const from = process.env.EMAIL_FROM || process.env.EMAIL_USER;

//   const client = getTransporter();

//   await client.sendMail({
//     from: `"The AI Schoolhouse" <${from}>`,
//     to,
//     subject,
//     html,
//   });
// };

// export const sendVerificationEmail = async (toEmail, verificationLink) => {
//   await sendEmail({
//     to: toEmail,
//     subject: "Verify your email — The AI Schoolhouse",
//     html: `
//       <p>Welcome to The AI Schoolhouse!</p>
//       <p>Please verify your email address by clicking the link below. This link expires in 24 hours.</p>
//       <p><a href="${verificationLink}">${verificationLink}</a></p>
//       <p>If you didn't create this account, you can safely ignore this email.</p>
//     `,
//   });
// };

// export const sendPasswordResetEmail = async (toEmail, resetLink) => {
//   await sendEmail({
//     to: toEmail,
//     subject: "Reset your password — The AI Schoolhouse",
//     html: `
//       <p>We received a request to reset your password.</p>
//       <p>This link expires in 15 minutes. If you didn't request this, you can ignore this email.</p>
//       <p><a href="${resetLink}">${resetLink}</a></p>
//     `,
//   });
// };

// export default { sendVerificationEmail, sendPasswordResetEmail };




// part 2

import nodemailer from "nodemailer";

// Render's free plan blocks SMTP ports (25, 465, 587), so in production we send
// through Brevo's HTTP API (port 443). SMTP (nodemailer) stays as a fallback
// for local development when EMAIL_* variables are set instead of BREVO_API_KEY.

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";
const REQUEST_TIMEOUT_MS = 15000;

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

export const isEmailConfigured = () => {
  if (process.env.BREVO_API_KEY && (process.env.EMAIL_FROM || process.env.EMAIL_USER)) {
    return true;
  }

  const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASSWORD } = process.env;
  return Boolean(EMAIL_HOST && EMAIL_PORT && EMAIL_USER && EMAIL_PASSWORD);
};

const getFromAddress = () => process.env.EMAIL_FROM || process.env.EMAIL_USER;

const sendViaBrevo = async ({ to, subject, html }) => {
  const senderEmail = getFromAddress();

  if (!senderEmail) {
    throw new Error("EMAIL_FROM is not set (must be a sender verified in Brevo).");
  }

  const response = await fetch(BREVO_API_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": process.env.BREVO_API_KEY,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: "The AI Schoolhouse", email: senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Brevo API error ${response.status}: ${detail.slice(0, 200)}`);
  }
};

const sendViaSmtp = async ({ to, subject, html }) => {
  const client = getTransporter();

  await client.sendMail({
    from: `"The AI Schoolhouse" <${getFromAddress()}>`,
    to,
    subject,
    html,
  });
};

// Generic sender. Callers decide how to handle failure (e.g. still return 200
// from forgot-password to avoid leaking whether an email exists).
const sendEmail = async (message) => {
  if (process.env.BREVO_API_KEY) {
    return sendViaBrevo(message);
  }

  return sendViaSmtp(message);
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
      <p>Click the link below to set a new password. This link expires in 15 minutes.</p>
      <p><a href="${resetLink}">${resetLink}</a></p>
      <p>If you didn't request this, you can safely ignore this email.</p>
    `,
  });
};

export default { sendVerificationEmail, sendPasswordResetEmail, isEmailConfigured };
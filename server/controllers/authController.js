import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const VERIFICATION_TOKEN_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours

// Generic message used for resend-verification regardless of whether the
// email exists or is already verified — prevents user enumeration.
const RESEND_GENERIC_MESSAGE =
  "If an account with that email exists and is not yet verified, a new verification link has been sent.";

// Creates + stores a hashed verification token on the given user doc and
// fires off the verification email. Failures to send are logged but never
// thrown to the caller — a registration/resend should not fail just because
// the SMTP provider hiccuped.
const issueVerificationEmail = async (user) => {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

  user.emailVerificationTokenHash = hashedToken;
  user.emailVerificationExpires = new Date(Date.now() + VERIFICATION_TOKEN_EXPIRY_MS);
  await user.save({ validateBeforeSave: false });

  const verificationLink = `${
    process.env.CLIENT_URL || "http://localhost:5173"
  }/verify-email/${rawToken}`;

  try {
    await sendVerificationEmail(user.email, verificationLink);
  } catch (error) {
    console.error(`[Email Verification] Failed to send to ${user.email}: ${error.message}`);
  }
};

// @desc    Register a new student
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Basic validation
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check for existing user
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    // Create user (password hashed automatically via pre-save hook)
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login student
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !email.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Explicitly select password since schema has select: false
    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password"
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get currently authenticated student
// @route   GET /api/auth/me
// @access  Private
export const getCurrentUser = async (req, res, next) => {
  try {
    // req.user already set by protect middleware (password excluded)
    return res.status(200).json({
      success: true,
      user: {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};









// // part 2: 

// import crypto from "crypto";
// import User from "../models/User.js";
// import generateToken from "../utils/generateToken.js";
// import { sendVerificationEmail } from "../services/emailService.js";

// const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
// const VERIFICATION_TOKEN_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours

// // Generic message used for resend-verification regardless of whether the
// // email exists or is already verified — prevents user enumeration.
// const RESEND_GENERIC_MESSAGE =
//   "If an account with that email exists and is not yet verified, a new verification link has been sent.";

// // Creates + stores a hashed verification token on the given user doc and
// // fires off the verification email. Failures to send are logged but never
// // thrown to the caller — a registration/resend should not fail just because
// // the SMTP provider hiccuped.
// const issueVerificationEmail = async (user) => {
//   const rawToken = crypto.randomBytes(32).toString("hex");
//   const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

//   user.emailVerificationTokenHash = hashedToken;
//   user.emailVerificationExpires = new Date(Date.now() + VERIFICATION_TOKEN_EXPIRY_MS);
//   await user.save({ validateBeforeSave: false });

//   const verificationLink = `${
//     process.env.CLIENT_URL || "http://localhost:5173"
//   }/verify-email/${rawToken}`;

//   try {
//     await sendVerificationEmail(user.email, verificationLink);
//   } catch (error) {
//     console.error(`[Email Verification] Failed to send to ${user.email}: ${error.message}`);
//   }
// };

// // @desc    Register a new student
// // @route   POST /api/auth/register
// // @access  Public
// export const registerUser = async (req, res, next) => {
//   try {
//     const { name, email, password } = req.body;

//     // Basic validation
//     if (!name || !name.trim()) {
//       return res.status(400).json({
//         success: false,
//         message: "Name is required",
//       });
//     }

//     if (!email || !email.trim()) {
//       return res.status(400).json({
//         success: false,
//         message: "Email is required",
//       });
//     }

//     if (!EMAIL_REGEX.test(email.trim())) {
//       return res.status(400).json({
//         success: false,
//         message: "Please provide a valid email address",
//       });
//     }

//     if (!password || password.length < 6) {
//       return res.status(400).json({
//         success: false,
//         message: "Password must be at least 6 characters",
//       });
//     }

//     const normalizedEmail = email.trim().toLowerCase();

//     // Check for existing user
//     const existingUser = await User.findOne({ email: normalizedEmail });

//     if (existingUser) {
//       return res.status(409).json({
//         success: false,
//         message: "An account with this email already exists",
//       });
//     }

//     // Create user (password hashed automatically via pre-save hook)
//     const user = await User.create({
//       name: name.trim(),
//       email: normalizedEmail,
//       password,
//     });

//     // Fire-and-handle: don't let email issues block registration success.
//     await issueVerificationEmail(user);

//     const token = generateToken(user._id);

//     return res.status(201).json({
//       success: true,
//       message:
//         "Account created successfully. Please check your email to verify your account.",
//       token,
//       user: {
//         _id: user._id,
//         name: user.name,
//         email: user.email,
//         role: user.role,
//         emailVerified: user.emailVerified,
//       },
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Login student
// // @route   POST /api/auth/login
// // @access  Public
// export const loginUser = async (req, res, next) => {
//   try {
//     const { email, password } = req.body;

//     if (!email || !email.trim() || !password) {
//       return res.status(400).json({
//         success: false,
//         message: "Email and password are required",
//       });
//     }

//     const normalizedEmail = email.trim().toLowerCase();

//     // Explicitly select password since schema has select: false
//     const user = await User.findOne({ email: normalizedEmail }).select(
//       "+password"
//     );

//     if (!user) {
//       return res.status(401).json({
//         success: false,
//         message: "Invalid email or password",
//       });
//     }

//     const isMatch = await user.matchPassword(password);

//     if (!isMatch) {
//       return res.status(401).json({
//         success: false,
//         message: "Invalid email or password",
//       });
//     }

//     const token = generateToken(user._id);

//     return res.status(200).json({
//       success: true,
//       message: "Login successful",
//       token,
//       user: {
//         _id: user._id,
//         name: user.name,
//         email: user.email,
//         role: user.role,
//         emailVerified: user.emailVerified,
//       },
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Get currently authenticated student
// // @route   GET /api/auth/me
// // @access  Private
// export const getCurrentUser = async (req, res, next) => {
//   try {
//     // req.user already set by protect middleware (password excluded)
//     return res.status(200).json({
//       success: true,
//       user: {
//         _id: req.user._id,
//         name: req.user.name,
//         email: req.user.email,
//         role: req.user.role,
//         emailVerified: req.user.emailVerified,
//       },
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Verify a user's email using the token from the verification link
// // @route   GET /api/auth/verify-email/:token
// // @access  Public
// export const verifyEmail = async (req, res, next) => {
//   try {
//     const { token } = req.params;

//     if (!token) {
//       return res.status(400).json({
//         success: false,
//         message: "Verification token is required.",
//       });
//     }

//     const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

//     const user = await User.findOne({
//       emailVerificationTokenHash: hashedToken,
//       emailVerificationExpires: { $gt: new Date() },
//     }).select("+emailVerificationTokenHash +emailVerificationExpires");

//     if (!user) {
//       return res.status(400).json({
//         success: false,
//         message: "This verification link is invalid or has expired.",
//       });
//     }

//     user.emailVerified = true;
//     user.emailVerificationTokenHash = undefined;
//     user.emailVerificationExpires = undefined;
//     await user.save({ validateBeforeSave: false });

//     return res.status(200).json({
//       success: true,
//       message: "Your email has been verified successfully.",
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Resend the email verification link
// // @route   POST /api/auth/resend-verification
// // @access  Public
// export const resendVerification = async (req, res, next) => {
//   try {
//     const { email } = req.body;

//     if (!email || !email.trim() || !EMAIL_REGEX.test(email.trim())) {
//       return res.status(200).json({
//         success: true,
//         message: RESEND_GENERIC_MESSAGE,
//       });
//     }

//     const normalizedEmail = email.trim().toLowerCase();
//     const user = await User.findOne({ email: normalizedEmail });

//     // Same generic response whether the user doesn't exist or is already
//     // verified — both cases must be indistinguishable to the caller.
//     if (!user || user.emailVerified) {
//       return res.status(200).json({
//         success: true,
//         message: RESEND_GENERIC_MESSAGE,
//       });
//     }

//     // Issuing a new token automatically invalidates the previous one, since
//     // it's overwritten on the same field.
//     await issueVerificationEmail(user);

//     return res.status(200).json({
//       success: true,
//       message: RESEND_GENERIC_MESSAGE,
//     });
//   } catch (error) {
//     next(error);
//   }
// };
// import crypto from "crypto";
// import User from "../models/User.js";

// const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

// // Generic message returned regardless of whether the email exists —
// // prevents attackers from using this endpoint to enumerate registered users.
// const FORGOT_PASSWORD_GENERIC_MESSAGE =
//   "If an account with that email exists, a password reset link has been sent.";

// const RESET_TOKEN_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes

// // @desc    Request a password reset link
// // @route   POST /api/auth/forgot-password
// // @access  Public
// export const forgotPassword = async (req, res, next) => {
//   try {
//     const { email } = req.body;

//     if (!email || !email.trim() || !EMAIL_REGEX.test(email.trim())) {
//       // Still generic — don't confirm/deny format issues reveal enumeration paths
//       return res.status(200).json({
//         success: true,
//         message: FORGOT_PASSWORD_GENERIC_MESSAGE,
//       });
//     }

//     const normalizedEmail = email.trim().toLowerCase();
//     const user = await User.findOne({ email: normalizedEmail });

//     // Always respond the same way whether or not the user exists.
//     if (!user) {
//       return res.status(200).json({
//         success: true,
//         message: FORGOT_PASSWORD_GENERIC_MESSAGE,
//       });
//     }

//     // Cryptographically secure raw token — this is what goes in the email link.
//     const rawToken = crypto.randomBytes(32).toString("hex");

//     // Only the HASH is persisted. Even a DB leak can't be used to reset passwords.
//     const hashedToken = crypto
//       .createHash("sha256")
//       .update(rawToken)
//       .digest("hex");

//     user.resetPasswordToken = hashedToken;
//     user.resetPasswordExpire = new Date(Date.now() + RESET_TOKEN_EXPIRY_MS);
//     await user.save({ validateBeforeSave: false });

//     // No email service is configured yet in this project. The raw token is
//     // logged server-side only (NEVER returned in the API response) so it can
//     // be used for testing. Wire this into an email provider (e.g. Nodemailer)
//     // when one is added — replace this block with an actual send call.
//     const resetLink = `${
//       process.env.CLIENT_URL || "http://localhost:5173"
//     }/reset-password/${rawToken}`;
//     console.log(`[Password Reset] Link for ${normalizedEmail}: ${resetLink}`);

//     return res.status(200).json({
//       success: true,
//       message: FORGOT_PASSWORD_GENERIC_MESSAGE,
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Reset password using a valid reset token
// // @route   POST /api/auth/reset-password/:token
// // @access  Public
// export const resetPassword = async (req, res, next) => {
//   try {
//     const { token } = req.params;
//     const { password } = req.body;

//     if (!token) {
//       return res.status(400).json({
//         success: false,
//         message: "Reset token is required.",
//       });
//     }

//     if (!password || password.length < 6) {
//       return res.status(400).json({
//         success: false,
//         message: "Password must be at least 6 characters.",
//       });
//     }

//     const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

//     const user = await User.findOne({
//       resetPasswordToken: hashedToken,
//       resetPasswordExpire: { $gt: new Date() },
//     }).select("+resetPasswordToken +resetPasswordExpire");

//     if (!user) {
//       // Same generic message for "not found" and "expired" — don't leak which.
//       return res.status(400).json({
//         success: false,
//         message: "This reset link is invalid or has expired.",
//       });
//     }

//     // Set new password (hashed automatically via pre-save hook)
//     user.password = password;

//     // Invalidate the token immediately so it can never be reused.
//     user.resetPasswordToken = undefined;
//     user.resetPasswordExpire = undefined;

//     await user.save();

//     return res.status(200).json({
//       success: true,
//       message: "Your password has been reset successfully. Please log in.",
//     });
//   } catch (error) {
//     next(error);
//   }
// };

// // @desc    Change password for the authenticated user
// // @route   POST /api/auth/change-password
// // @access  Private
// export const changePassword = async (req, res, next) => {
//   try {
//     const { currentPassword, newPassword } = req.body;

//     if (!currentPassword || !newPassword) {
//       return res.status(400).json({
//         success: false,
//         message: "Current password and new password are required.",
//       });
//     }

//     if (newPassword.length < 6) {
//       return res.status(400).json({
//         success: false,
//         message: "New password must be at least 6 characters.",
//       });
//     }

//     // req.user (from protect middleware) has password excluded — re-fetch with it.
//     const user = await User.findById(req.user._id).select("+password");

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "User not found.",
//       });
//     }

//     const isCurrentValid = await user.matchPassword(currentPassword);

//     if (!isCurrentValid) {
//       return res.status(401).json({
//         success: false,
//         message: "Current password is incorrect.",
//       });
//     }

//     const isSameAsOld = await user.matchPassword(newPassword);

//     if (isSameAsOld) {
//       return res.status(400).json({
//         success: false,
//         message: "New password must be different from the current password.",
//       });
//     }

//     user.password = newPassword;
//     await user.save();

//     return res.status(200).json({
//       success: true,
//       message: "Password changed successfully.",
//     });
//   } catch (error) {
//     next(error);
//   }
// };



// part2

import crypto from "crypto";
import User from "../models/User.js";
import { sendPasswordResetEmail, isEmailConfigured } from "../services/emailService.js";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

// Generic message returned regardless of whether the email exists —
// prevents attackers from using this endpoint to enumerate registered users.
const FORGOT_PASSWORD_GENERIC_MESSAGE =
  "If an account with that email exists, a password reset link has been sent.";

const RESET_TOKEN_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes

// @desc    Request a password reset link
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email || !email.trim() || !EMAIL_REGEX.test(email.trim())) {
      // Still generic — don't confirm/deny format issues reveal enumeration paths
      return res.status(200).json({
        success: true,
        message: FORGOT_PASSWORD_GENERIC_MESSAGE,
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    // Always respond the same way whether or not the user exists.
    if (!user) {
      return res.status(200).json({
        success: true,
        message: FORGOT_PASSWORD_GENERIC_MESSAGE,
      });
    }

    // Cryptographically secure raw token — this is what goes in the email link.
    const rawToken = crypto.randomBytes(32).toString("hex");

    // Only the HASH is persisted. Even a DB leak can't be used to reset passwords.
    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = new Date(Date.now() + RESET_TOKEN_EXPIRY_MS);
    await user.save({ validateBeforeSave: false });

    const resetLink = `${
      process.env.CLIENT_URL || "http://localhost:5173"
    }/reset-password/${rawToken}`;

    // The raw token is NEVER returned in the API response.
    // An email failure must not change the response (that would reveal that
    // the account exists), so it is only logged on the server.
    try {
      if (isEmailConfigured()) {
        await sendPasswordResetEmail(normalizedEmail, resetLink);
      } else if (process.env.NODE_ENV !== "production") {
        // Local development helper: no email provider set up yet.
        console.log(`[Password Reset] Email not configured. Link for ${normalizedEmail}: ${resetLink}`);
      } else {
        console.error("[Password Reset] Email service is not configured.");
      }
    } catch (emailError) {
      console.error("[Password Reset] Failed to send email:", emailError.message);
    }

    return res.status(200).json({
      success: true,
      message: FORGOT_PASSWORD_GENERIC_MESSAGE,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password using a valid reset token
// @route   POST /api/auth/reset-password/:token
// @access  Public
export const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Reset token is required.",
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: new Date() },
    }).select("+resetPasswordToken +resetPasswordExpire");

    if (!user) {
      // Same generic message for "not found" and "expired" — don't leak which.
      return res.status(400).json({
        success: false,
        message: "This reset link is invalid or has expired.",
      });
    }

    // Set new password (hashed automatically via pre-save hook)
    user.password = password;

    // Invalidate the token immediately so it can never be reused.
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Your password has been reset successfully. Please log in.",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change password for the authenticated user
// @route   POST /api/auth/change-password
// @access  Private
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required.",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters.",
      });
    }

    // req.user (from protect middleware) has password excluded — re-fetch with it.
    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const isCurrentValid = await user.matchPassword(currentPassword);

    if (!isCurrentValid) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    const isSameAsOld = await user.matchPassword(newPassword);

    if (isSameAsOld) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from the current password.",
      });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully.",
    });
  } catch (error) {
    next(error);
  }
};
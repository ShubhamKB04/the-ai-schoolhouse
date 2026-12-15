// import mongoose from "mongoose";

// // Central place for allowed values — imported by the controller too, so
// // validation and schema enums can never silently drift apart.
// export const PREFERRED_LANGUAGES = ["english", "hindi", "hinglish"];
// export const TEACHER_PERSONALITIES = [
//   "friendly",
//   "strict",
//   "humorous",
//   "encouraging",
//   "concise",
// ];
// export const THEMES = ["light", "dark", "system"];
// export const FONT_SIZES = ["small", "medium", "large"];
// export const READING_MODES = ["normal", "focus", "dyslexia-friendly"];

// export const DEFAULT_PREFERENCES = {
//   preferredLanguage: "english",
//   teacherPersonality: "friendly",
//   theme: "system",
//   fontSize: "medium",
//   readingMode: "normal",
// };

// const userPreferenceSchema = new mongoose.Schema(
//   {
//     userId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//       unique: true,
//       index: true,
//     },
//     preferredLanguage: {
//       type: String,
//       enum: PREFERRED_LANGUAGES,
//       default: DEFAULT_PREFERENCES.preferredLanguage,
//     },
//     teacherPersonality: {
//       type: String,
//       enum: TEACHER_PERSONALITIES,
//       default: DEFAULT_PREFERENCES.teacherPersonality,
//     },
//     theme: {
//       type: String,
//       enum: THEMES,
//       default: DEFAULT_PREFERENCES.theme,
//     },
//     fontSize: {
//       type: String,
//       enum: FONT_SIZES,
//       default: DEFAULT_PREFERENCES.fontSize,
//     },
//     readingMode: {
//       type: String,
//       enum: READING_MODES,
//       default: DEFAULT_PREFERENCES.readingMode,
//     },
//   },
//   { timestamps: true }
// );

// const UserPreference = mongoose.model("UserPreference", userPreferenceSchema);

// export default UserPreference;





import mongoose from "mongoose";

// Central place for allowed values — imported by the controller too, so
// validation and schema enums can never silently drift apart.
export const PREFERRED_LANGUAGES = ["english", "hindi"];
export const TEACHER_PERSONALITIES = [
  "friendly",
  "strict",
  "funny",
  "motivational",
  "examCoach",
];
export const THEMES = ["light", "dark", "system"];
export const FONT_SIZES = ["small", "medium", "large"];
export const READING_MODES = ["normal", "focus", "dyslexia-friendly"];

export const DEFAULT_PREFERENCES = {
  preferredLanguage: "english",
  teacherPersonality: "friendly",
  theme: "system",
  fontSize: "medium",
  readingMode: "normal",
};

const userPreferenceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    preferredLanguage: {
      type: String,
      enum: PREFERRED_LANGUAGES,
      default: DEFAULT_PREFERENCES.preferredLanguage,
    },
    teacherPersonality: {
      type: String,
      enum: TEACHER_PERSONALITIES,
      default: DEFAULT_PREFERENCES.teacherPersonality,
    },
    theme: {
      type: String,
      enum: THEMES,
      default: DEFAULT_PREFERENCES.theme,
    },
    fontSize: {
      type: String,
      enum: FONT_SIZES,
      default: DEFAULT_PREFERENCES.fontSize,
    },
    readingMode: {
      type: String,
      enum: READING_MODES,
      default: DEFAULT_PREFERENCES.readingMode,
    },
  },
  { timestamps: true }
);

const UserPreference = mongoose.model("UserPreference", userPreferenceSchema);

export default UserPreference;
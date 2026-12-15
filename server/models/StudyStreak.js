import mongoose from "mongoose";

const studyStreakSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    currentStreak: {
      type: Number,
      default: 0,
      min: 0,
    },
    longestStreak: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastStudyDate: {
      type: Date,
      default: null,
    },
     dailyGoalType: {
      type: String,
      enum: ["time", "flashcards"],
      default: "time",
    },
    dailyGoalTarget: {
      type: Number,
      default: 30, // 30 minutes OR 20 flashcards depending on dailyGoalType
    },
    studyMinutesToday: {
      type: Number,
      default: 0,
    },
    flashcardsToday: {
      type: Number,
      default: 0,
    },
    goalDate: {
      type: Date,
      default: null, // tracks which calendar day the "Today" counters belong to
    },
  },
  { timestamps: true }
);

const StudyStreak = mongoose.model("StudyStreak", studyStreakSchema);

export default StudyStreak;
import mongoose from "mongoose";

const optionSchema = new mongoose.Schema(
  {
    optionId: { type: String, required: true },
    text: { type: String, required: true },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    question: { type: String, required: true },
    options: { type: [optionSchema], required: true },
    correctOption: { type: String, required: true },
    explanation: { type: String, default: "" },
    // Short topic/concept label used for dashboard "weak topics" analytics.
    topic: { type: String, default: "" },
  },
  { _id: false }
);

const quizSchema = new mongoose.Schema(
  {
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      required: true,
    },
    numberOfQuestions: {
      type: Number,
      required: true,
    },
    questions: {
      type: [questionSchema],
      default: [],
    },
    generationStatus: {
      type: String,
      enum: ["generating", "completed", "failed"],
      default: "generating",
    },
    generationError: {
      type: String,
      default: "",
    },
    isSubmitted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

quizSchema.index({ userId: 1, createdAt: -1 });
quizSchema.index({ userId: 1, bookId: 1, createdAt: -1 });

const Quiz = mongoose.model("Quiz", quizSchema);

export default Quiz;
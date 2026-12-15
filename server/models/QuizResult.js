import mongoose from "mongoose";

const resultOptionSchema = new mongoose.Schema(
  {
    optionId: { type: String, required: true },
    text: { type: String, required: true },
  },
  { _id: false }
);

const questionResultSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    question: { type: String, required: true },
    options: { type: [resultOptionSchema], required: true },
    selectedOptionId: { type: String, default: null },
    correctOptionId: { type: String, required: true },
    isCorrect: { type: Boolean, required: true },
    explanation: { type: String, default: "" },
    // Short topic/concept label copied from the source quiz question.
    topic: { type: String, default: "" },
  },
  { _id: false }
);

const selectedAnswerSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },
    selectedOptionId: { type: String, required: true },
  },
  { _id: false }
);

const quizResultSchema = new mongoose.Schema(
  {
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Quiz",
      required: true,
    },
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    selectedAnswers: {
      type: [selectedAnswerSchema],
      default: [],
    },
    score: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    correctAnswers: { type: Number, required: true },
    incorrectAnswers: { type: Number, required: true },
    percentage: { type: Number, required: true },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      required: true,
    },
    feedback: { type: String, default: "" },
    questionResults: { type: [questionResultSchema], default: [] },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

quizResultSchema.index({ userId: 1, createdAt: -1 });
quizResultSchema.index({ bookId: 1, createdAt: -1 });
quizResultSchema.index({ userId: 1, bookId: 1, createdAt: -1 });
quizResultSchema.index({ quizId: 1 }, { unique: true });

const QuizResult = mongoose.model("QuizResult", quizResultSchema);

export default QuizResult;
// import mongoose from "mongoose";

// const flashcardSchema = new mongoose.Schema(
//   {
//     userId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//       index: true,
//     },
//     bookId: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "Book",
//       required: true,
//       index: true,
//     },
//     question: {
//       type: String,
//       required: true,
//       trim: true,
//     },
//     answer: {
//       type: String,
//       required: true,
//       trim: true,
//     },
//     topic: {
//       type: String,
//       trim: true,
//       default: "General",
//     },
//     difficulty: {
//       type: String,
//       enum: ["easy", "medium", "hard"],
//       default: "medium",
//     },
//     learned: {
//       type: Boolean,
//       default: false,
//     },
//   },
//   { timestamps: true }
// );

// flashcardSchema.index({ userId: 1, bookId: 1, createdAt: -1 });

// const Flashcard = mongoose.model("Flashcard", flashcardSchema);

// export default Flashcard;







import mongoose from "mongoose";

const bookmarkSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["concept", "flashcard", "quiz_explanation"],
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

bookmarkSchema.index({ userId: 1, bookId: 1, createdAt: -1 });

const Bookmark = mongoose.model("Bookmark", bookmarkSchema);

export default Bookmark;
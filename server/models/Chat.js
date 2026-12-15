import mongoose from "mongoose";

const chatSchema = new mongoose.Schema(
  {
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
    question: {
      type: String,
      required: true,
      trim: true,
    },
    answer: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

// Fast retrieval of a user's chat history for a specific book, oldest -> newest.
chatSchema.index({ bookId: 1, userId: 1, createdAt: 1 });

const Chat = mongoose.model("Chat", chatSchema);

export default Chat;
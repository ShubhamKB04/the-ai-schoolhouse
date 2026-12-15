import mongoose from "mongoose";
import Bookmark from "../models/Bookmark.js";
import Book from "../models/Book.js";

const ALLOWED_TYPES = ["concept", "flashcard", "quiz_explanation"];

const sanitizeBookmarkForClient = (bookmark) => ({
  id: bookmark._id.toString(),
  bookId: bookmark.bookId.toString(),
  title: bookmark.title,
  content: bookmark.content,
  type: bookmark.type,
  createdAt: bookmark.createdAt,
});

// @desc    Create a bookmark (concept / flashcard / quiz explanation)
// @route   POST /api/bookmarks
// @access  Private
export const createBookmark = async (req, res, next) => {
  try {
    const { bookId, title, content, type } = req.body;

    if (!bookId || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({
        success: false,
        message: "A valid bookId is required.",
      });
    }

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title is required.",
      });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Content is required.",
      });
    }

    if (!ALLOWED_TYPES.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Type must be one of: concept, flashcard, quiz_explanation.",
      });
    }

    const book = await Book.findById(bookId);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Textbook not found.",
      });
    }

    if (book.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to bookmark content for this textbook.",
      });
    }

    let bookmark;
    try {
      bookmark = await Bookmark.create({
        userId: req.user._id,
        bookId: book._id,
        title: title.trim(),
        content: content.trim(),
        type,
      });
    } catch (dbError) {
      return next(dbError);
    }

    return res.status(201).json({
      success: true,
      bookmark: sanitizeBookmarkForClient(bookmark),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a bookmark owned by the student
// @route   DELETE /api/bookmarks/:bookmarkId
// @access  Private
export const deleteBookmark = async (req, res, next) => {
  try {
    const { bookmarkId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookmarkId)) {
      return res.status(400).json({
        success: false,
        message: "A valid bookmarkId is required.",
      });
    }

    const bookmark = await Bookmark.findById(bookmarkId);

    if (!bookmark) {
      return res.status(404).json({
        success: false,
        message: "Bookmark not found.",
      });
    }

    if (bookmark.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this bookmark.",
      });
    }

    await bookmark.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Bookmark deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all bookmarks for the logged-in student (optional filters)
// @route   GET /api/bookmarks
// @access  Private
export const getBookmarks = async (req, res, next) => {
  try {
    const { bookId, type } = req.query;

    const filter = { userId: req.user._id };

    if (bookId) {
      if (!mongoose.Types.ObjectId.isValid(bookId)) {
        return res.status(400).json({
          success: false,
          message: "A valid bookId is required.",
        });
      }
      filter.bookId = bookId;
    }

    if (type) {
      if (!ALLOWED_TYPES.includes(type)) {
        return res.status(400).json({
          success: false,
          message: "Type must be one of: concept, flashcard, quiz_explanation.",
        });
      }
      filter.type = type;
    }

    const bookmarks = await Bookmark.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      bookmarks: bookmarks.map(sanitizeBookmarkForClient),
    });
  } catch (error) {
    next(error);
  }
};
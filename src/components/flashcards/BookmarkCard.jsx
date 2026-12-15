import { Trash2, BookMarked } from "lucide-react";

const TYPE_LABELS = {
  concept: "Concept",
  flashcard: "Flashcard",
  quiz_explanation: "Quiz Explanation",
};

export default function BookmarkCard({ bookmark, onDelete, isDeleting = false }) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-800">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <BookMarked
            className="h-4 w-4 flex-shrink-0 text-amber-700 dark:text-amber-400"
            aria-hidden="true"
          />
          <h4 className="truncate text-sm font-semibold text-stone-800 dark:text-amber-50">
            {bookmark.title}
          </h4>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-stone-600 dark:text-stone-400">
          {bookmark.content}
        </p>
        <span className="mt-2 inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
          {TYPE_LABELS[bookmark.type] || bookmark.type}
        </span>
      </div>
      <button
        type="button"
        onClick={() => onDelete(bookmark.id)}
        disabled={isDeleting}
        aria-label="Delete bookmark"
        className="flex-shrink-0 rounded-lg p-2 text-stone-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40 dark:hover:bg-red-950/30"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
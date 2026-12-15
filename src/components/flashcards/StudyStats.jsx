import { Layers, GraduationCap, BookMarked, Trophy, BookOpenCheck } from "lucide-react";

const STAT_ITEMS = [
  { key: "totalFlashcards", label: "Total Flashcards", icon: Layers },
  { key: "learnedFlashcards", label: "Learned", icon: GraduationCap },
  { key: "totalBookmarks", label: "Bookmarks", icon: BookMarked },
  { key: "booksCompleted", label: "Books Completed", icon: BookOpenCheck },
  { key: "averageQuizScore", label: "Avg Quiz Score", icon: Trophy, suffix: "%" },
];

export default function StudyStats({ stats }) {
  if (!stats) return null;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {STAT_ITEMS.map(({ key, label, icon: Icon, suffix = "" }) => (
        <div
          key={key}
          className="flex flex-col items-start gap-2 rounded-xl border border-stone-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-800"
        >
          <Icon className="h-5 w-5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
          <span className="text-xl font-bold text-stone-800 dark:text-amber-50">
            {stats[key] ?? 0}
            {suffix}
          </span>
          <span className="text-xs text-stone-500 dark:text-stone-400">{label}</span>
        </div>
      ))}
    </div>
  );
}
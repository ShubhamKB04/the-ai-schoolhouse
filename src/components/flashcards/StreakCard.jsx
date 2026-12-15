import { Flame, Trophy, Target } from "lucide-react";
import { Link } from "react-router-dom";

export default function StreakCard({
  currentStreak = 0,
  longestStreak = 0,
  dailyGoal,
  continueHref,
}) {
  const progress = dailyGoal?.progress ?? 0;
  const goalLabel =
    dailyGoal?.type === "flashcards"
      ? `${dailyGoal?.completedToday ?? 0} / ${dailyGoal?.target ?? 20} flashcards`
      : `${dailyGoal?.completedToday ?? 0} / ${dailyGoal?.target ?? 30} minutes`;

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-800 dark:bg-amber-950/20 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/40">
            <Flame className="h-6 w-6 text-amber-700 dark:text-amber-400" aria-hidden="true" />
          </div>
          <div>
            <p className="text-2xl font-bold text-stone-800 dark:text-amber-50">
              {currentStreak} {currentStreak === 1 ? "day" : "days"}
            </p>
            <p className="text-xs text-stone-600 dark:text-stone-400">Current streak</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/40">
            <Trophy className="h-6 w-6 text-amber-700 dark:text-amber-400" aria-hidden="true" />
          </div>
          <div>
            <p className="text-2xl font-bold text-stone-800 dark:text-amber-50">
              {longestStreak} {longestStreak === 1 ? "day" : "days"}
            </p>
            <p className="text-xs text-stone-600 dark:text-stone-400">Longest streak</p>
          </div>
        </div>

        {continueHref && (
          <Link
            to={continueHref}
            className="rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
          >
            Continue Study
          </Link>
        )}
      </div>

      {dailyGoal && (
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs text-stone-600 dark:text-stone-400">
            <span className="flex items-center gap-1">
              <Target className="h-3.5 w-3.5" aria-hidden="true" />
              Daily goal
            </span>
            <span>{goalLabel}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-amber-100 dark:bg-amber-900/40">
            <div
              className="h-full rounded-full bg-amber-700 transition-all duration-500 dark:bg-amber-500"
              style={{ width: `${Math.min(100, progress)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
import { useState } from "react";

const QUESTION_COUNT_OPTIONS = [5, 10, 15, 20];
const DIFFICULTY_OPTIONS = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

export default function QuizSetup({ bookTitle, onGenerate, isGenerating, error }) {
  const [numberOfQuestions, setNumberOfQuestions] = useState(10);
  const [difficulty, setDifficulty] = useState("medium");

  const handleSubmit = (e) => {
    e.preventDefault();
    onGenerate({ numberOfQuestions, difficulty });
  };

  return (
    <div className="max-w-xl mx-auto bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl shadow-sm p-6 sm:p-8">
      <h2 className="text-xl font-serif font-semibold text-stone-800 dark:text-amber-50 mb-1">
        Set up your quiz
      </h2>
      {bookTitle && (
        <p className="text-sm text-stone-500 dark:text-stone-400 mb-6">
          From: <span className="font-medium text-stone-700 dark:text-stone-200">{bookTitle}</span>
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
            Number of questions
          </label>
          <div className="grid grid-cols-4 gap-2">
            {QUESTION_COUNT_OPTIONS.map((count) => (
              <button
                key={count}
                type="button"
                disabled={isGenerating}
                onClick={() => setNumberOfQuestions(count)}
                className={`py-2 rounded-lg border text-sm font-medium transition-colors ${
                  numberOfQuestions === count
                    ? "bg-amber-600 border-amber-600 text-white"
                    : "bg-stone-50 dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-amber-400"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {count}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-2">
            Difficulty
          </label>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                disabled={isGenerating}
                onClick={() => setDifficulty(opt.value)}
                className={`py-2 rounded-lg border text-sm font-medium capitalize transition-colors ${
                  difficulty === opt.value
                    ? "bg-amber-600 border-amber-600 text-white"
                    : "bg-stone-50 dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-amber-400"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isGenerating}
          className="w-full py-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isGenerating ? "Generating quiz..." : "Generate Quiz"}
        </button>
      </form>
    </div>
  );
}
export default function ResultCard({ result }) {
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl shadow-sm p-6 sm:p-8 text-center">
        <p className="text-sm uppercase tracking-wide text-stone-500 dark:text-stone-400 mb-2">
          Your Score
        </p>
        <p className="text-4xl font-serif font-bold text-amber-600 mb-1">
          {result.score}/{result.totalQuestions}
        </p>
        <p className="text-stone-600 dark:text-stone-400 mb-4">{result.percentage}%</p>

        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm mb-4">
          <span className="text-green-700 dark:text-green-400 font-medium">
            Correct: {result.correctAnswers}
          </span>
          <span className="text-red-700 dark:text-red-400 font-medium">
            Incorrect: {result.incorrectAnswers}
          </span>
          <span className="text-stone-600 dark:text-stone-400 capitalize font-medium">
            Difficulty: {result.difficulty}
          </span>
        </div>

        <p className="text-stone-700 dark:text-stone-200 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg px-4 py-3 text-sm">
          {result.feedback}
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-serif font-semibold text-stone-800 dark:text-amber-50">
          Question Review
        </h3>

        {result.questionResults.map((q, index) => (
          <div
            key={q.questionId}
            className="bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl shadow-sm p-5"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <p className="font-medium text-stone-800 dark:text-amber-50">
                {index + 1}. {q.question}
              </p>
              <span
                className={`flex-shrink-0 text-xs font-semibold px-2 py-1 rounded-full border ${
                  q.isCorrect
                    ? "text-green-700 dark:text-green-400 border-green-300 dark:border-green-800 bg-green-50 dark:bg-green-950/30"
                    : "text-red-700 dark:text-red-400 border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30"
                }`}
              >
                {q.isCorrect ? "Correct" : "Incorrect"}
              </span>
            </div>

            <div className="space-y-2 mb-3">
              {q.options.map((opt) => {
                const isSelected = opt.optionId === q.selectedOptionId;
                const isCorrectOption = opt.optionId === q.correctOptionId;
                return (
                  <div
                    key={opt.optionId}
                    className={`flex items-center gap-2 text-sm rounded-lg px-3 py-2 border ${
                      isCorrectOption
                        ? "border-green-300 dark:border-green-800 bg-green-50 dark:bg-green-950/20"
                        : isSelected
                        ? "border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/20"
                        : "border-stone-200 dark:border-stone-700"
                    }`}
                  >
                    <span className="font-semibold text-stone-600 dark:text-stone-300">
                      {opt.optionId}.
                    </span>
                    <span className="text-stone-700 dark:text-stone-200">{opt.text}</span>
                    {isCorrectOption && (
                      <span className="ml-auto text-xs font-medium text-green-700 dark:text-green-400">
                        Correct answer
                      </span>
                    )}
                    {isSelected && !isCorrectOption && (
                      <span className="ml-auto text-xs font-medium text-red-700 dark:text-red-400">
                        Your answer
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <p className="text-sm text-stone-600 dark:text-stone-400 italic">{q.explanation}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
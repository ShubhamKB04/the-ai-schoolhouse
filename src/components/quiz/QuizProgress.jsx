export default function QuizProgress({ currentIndex, totalQuestions, answeredCount }) {
  const currentNumber = currentIndex + 1;
  const percent = totalQuestions > 0 ? (currentNumber / totalQuestions) * 100 : 0;

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between text-sm text-stone-600 dark:text-stone-400 mb-2">
        <span>
          Question {currentNumber} of {totalQuestions}
        </span>
        <span>
          Answered: {answeredCount}/{totalQuestions}
        </span>
      </div>
      <div className="w-full h-2 bg-stone-200 dark:bg-stone-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-amber-600 transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
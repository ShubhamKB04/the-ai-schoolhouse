// 






import SpeakButton from "../voice/SpeakButton.jsx";
import { speakQuiz } from "../../services/voiceService.js";

export default function QuestionCard({
  question,
  questionNumber,
  selectedOptionId,
  onSelectOption,
  onPrevious,
  onNext,
  isFirst,
  isLast,
  bookId,
  token,
}) {
  const handleKeyDown = (e, optionId) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onSelectOption(optionId);
    }
  };

  return (
    <div className="bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl shadow-sm p-6 sm:p-8">
      <div className="flex items-start justify-between gap-3 mb-6">
        <h3 className="text-lg font-serif font-semibold text-stone-800 dark:text-amber-50">
          {questionNumber}. {question.question}
        </h3>
        {bookId && token && (
          <SpeakButton
            label="Listen"
            token={token}
            onGenerate={() => speakQuiz(bookId, [question.question], token)}
          />
        )}
      </div>

      <div
        role="radiogroup"
        aria-label={`Options for question ${questionNumber}`}
        className="space-y-3"
      >
        {question.options.map((option) => {
          const isSelected = selectedOptionId === option.optionId;
          return (
            <div
              key={option.optionId}
              role="radio"
              aria-checked={isSelected}
              tabIndex={0}
              onClick={() => onSelectOption(option.optionId)}
              onKeyDown={(e) => handleKeyDown(e, option.optionId)}
              className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                isSelected
                  ? "border-amber-600 bg-amber-50 dark:bg-amber-950/30"
                  : "border-stone-200 dark:border-stone-700 hover:border-amber-300 dark:hover:border-amber-700"
              }`}
            >
              <span
                className={`flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-semibold ${
                  isSelected
                    ? "border-amber-600 bg-amber-600 text-white"
                    : "border-stone-300 dark:border-stone-600 text-stone-500 dark:text-stone-400"
                }`}
              >
                {option.optionId}
              </span>
              <span className="text-stone-700 dark:text-stone-200 text-sm sm:text-base">
                {option.text}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between mt-8">
        <button
          type="button"
          onClick={onPrevious}
          disabled={isFirst}
          className="px-4 py-2 rounded-lg border border-stone-300 dark:border-stone-600 text-stone-700 dark:text-stone-300 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-stone-50 dark:hover:bg-stone-700"
        >
          Previous
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={isLast}
          className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  );
}
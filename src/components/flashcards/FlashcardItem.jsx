export default function FlashcardItem({ card, isFlipped, onFlip }) {
  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onFlip();
    }
  };

  return (
    <div
      className="relative h-72 w-full cursor-pointer [perspective:1200px] sm:h-80"
      onClick={onFlip}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label="Flip flashcard"
    >
      <div
        className={`relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] ${
          isFlipped ? "[transform:rotateY(180deg)]" : ""
        }`}
      >
        {/* Front - Question */}
        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white p-6 shadow-sm [backface-visibility:hidden] dark:border-stone-700 dark:bg-stone-800 sm:p-8">
          <span className="mb-3 text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
            Question
          </span>
          <p className="text-center text-base font-serif font-semibold text-stone-800 dark:text-amber-50 sm:text-lg">
            {card.question}
          </p>
          {card.topic && (
            <span className="mt-4 rounded-full bg-amber-50 px-3 py-1 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
              {card.topic}
            </span>
          )}
          <span className="mt-6 text-xs text-stone-400 dark:text-stone-500">
            Tap to reveal answer
          </span>
        </div>

        {/* Back - Answer */}
        <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-amber-300 bg-amber-50 p-6 shadow-sm [backface-visibility:hidden] [transform:rotateY(180deg)] dark:border-amber-700 dark:bg-amber-950/30 sm:p-8">
          <span className="mb-3 text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
            Answer
          </span>
          <p className="text-center text-base text-stone-800 dark:text-amber-50 sm:text-lg">
            {card.answer}
          </p>
        </div>
      </div>
    </div>
  );
}
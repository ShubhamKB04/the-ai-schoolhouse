// import { useEffect, useState } from "react";
// import {
//   Shuffle,
//   ChevronLeft,
//   ChevronRight,
//   CheckCircle2,
//   Circle,
//   Bookmark,
//   BookmarkCheck,
// } from "lucide-react";
// import FlashcardItem from "./FlashcardItem.jsx";

// export default function FlashcardDeck({
//   flashcards,
//   bookmarkedIds = new Set(),
//   onMarkLearned,
//   onBookmark,
// }) {
//   const [order, setOrder] = useState(flashcards.map((_, i) => i));
//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [isFlipped, setIsFlipped] = useState(false);

//   useEffect(() => {
//     setOrder(flashcards.map((_, i) => i));
//     setCurrentIndex(0);
//     setIsFlipped(false);
//   }, [flashcards]);

//   if (flashcards.length === 0) {
//     return (
//       <div className="rounded-2xl border border-dashed border-stone-300 p-10 text-center text-sm text-stone-500 dark:border-stone-700 dark:text-stone-400">
//         No flashcards yet. Generate a set to start studying.
//       </div>
//     );
//   }

//   const card = flashcards[order[currentIndex]];
//   const isLearned = !!card.learned;
//   const isBookmarked = bookmarkedIds.has(card.id);

//   const handleShuffle = () => {
//     const shuffled = [...order];
//     for (let i = shuffled.length - 1; i > 0; i--) {
//       const j = Math.floor(Math.random() * (i + 1));
//       [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
//     }
//     setOrder(shuffled);
//     setCurrentIndex(0);
//     setIsFlipped(false);
//   };

//   const goNext = () => {
//     setIsFlipped(false);
//     setCurrentIndex((prev) => (prev + 1) % order.length);
//   };

//   const goPrevious = () => {
//     setIsFlipped(false);
//     setCurrentIndex((prev) => (prev - 1 + order.length) % order.length);
//   };

//   return (
//     <div className="space-y-5">
//       <div className="flex items-center justify-between text-sm text-stone-600 dark:text-stone-400">
//         <span>
//           Card {currentIndex + 1} of {order.length}
//         </span>
//         <button
//           type="button"
//           onClick={handleShuffle}
//           className="flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-1.5 font-medium text-stone-700 hover:bg-stone-50 dark:border-stone-600 dark:text-stone-300 dark:hover:bg-stone-700"
//         >
//           <Shuffle className="h-4 w-4" aria-hidden="true" />
//           Shuffle
//         </button>
//       </div>

//       <FlashcardItem
//         card={card}
//         isFlipped={isFlipped}
//         onFlip={() => setIsFlipped((f) => !f)}
//       />

//       <div className="flex flex-wrap items-center justify-between gap-3">
//         <div className="flex items-center gap-2">
//           <button
//             type="button"
//             onClick={goPrevious}
//             className="flex items-center gap-1 rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 dark:border-stone-600 dark:text-stone-300 dark:hover:bg-stone-700"
//           >
//             <ChevronLeft className="h-4 w-4" aria-hidden="true" />
//             Previous
//           </button>
//           <button
//             type="button"
//             onClick={goNext}
//             className="flex items-center gap-1 rounded-lg bg-amber-800 px-4 py-2 text-sm font-semibold text-amber-50 hover:bg-amber-900"
//           >
//             Next
//             <ChevronRight className="h-4 w-4" aria-hidden="true" />
//           </button>
//         </div>

//         <div className="flex items-center gap-2">
//           <button
//             type="button"
//             onClick={() => onBookmark(card)}
//             className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition ${
//               isBookmarked
//                 ? "border-amber-600 bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300"
//                 : "border-stone-300 text-stone-700 hover:bg-stone-50 dark:border-stone-600 dark:text-stone-300 dark:hover:bg-stone-700"
//             }`}
//           >
//             {isBookmarked ? (
//               <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
//             ) : (
//               <Bookmark className="h-4 w-4" aria-hidden="true" />
//             )}
//             {isBookmarked ? "Bookmarked" : "Bookmark"}
//           </button>

//           <button
//             type="button"
//             onClick={() => onMarkLearned(card, !isLearned)}
//             className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition ${
//               isLearned
//                 ? "border-green-600 bg-green-50 text-green-800 dark:bg-green-950/30 dark:text-green-300"
//                 : "border-stone-300 text-stone-700 hover:bg-stone-50 dark:border-stone-600 dark:text-stone-300 dark:hover:bg-stone-700"
//             }`}
//           >
//             {isLearned ? (
//               <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
//             ) : (
//               <Circle className="h-4 w-4" aria-hidden="true" />
//             )}
//             {isLearned ? "Learned" : "Mark Learned"}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }




























import { useEffect, useState } from "react";
import {
  Shuffle,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Bookmark,
  BookmarkCheck,
} from "lucide-react";
import FlashcardItem from "./FlashcardItem.jsx";
import SpeakButton from "../voice/SpeakButton.jsx";
import { speakText } from "../../services/voiceService.js";

export default function FlashcardDeck({
  flashcards,
  bookmarkedIds = new Set(),
  onMarkLearned,
  onBookmark,
  bookId,
  token,
}) {
  const [order, setOrder] = useState(flashcards.map((_, i) => i));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    setOrder(flashcards.map((_, i) => i));
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [flashcards]);

  if (flashcards.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 p-10 text-center text-sm text-stone-500 dark:border-stone-700 dark:text-stone-400">
        No flashcards yet. Generate a set to start studying.
      </div>
    );
  }

  const card = flashcards[order[currentIndex]];
  const isLearned = !!card.learned;
  const isBookmarked = bookmarkedIds.has(card.id);

  const handleShuffle = () => {
    const shuffled = [...order];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setOrder(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const goNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % order.length);
  };

  const goPrevious = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + order.length) % order.length);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-sm text-stone-600 dark:text-stone-400">
        <span>
          Card {currentIndex + 1} of {order.length}
        </span>
        <div className="flex items-center gap-2">
          {bookId && token && (
            <SpeakButton
              label="Listen"
              token={token}
              onGenerate={() =>
                speakText(bookId, `Question: ${card.question}. Answer: ${card.answer}`, token)
              }
            />
          )}
          <button
            type="button"
            onClick={handleShuffle}
            className="flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-1.5 font-medium text-stone-700 hover:bg-stone-50 dark:border-stone-600 dark:text-stone-300 dark:hover:bg-stone-700"
          >
            <Shuffle className="h-4 w-4" aria-hidden="true" />
            Shuffle
          </button>
        </div>
      </div>

      <FlashcardItem
        card={card}
        isFlipped={isFlipped}
        onFlip={() => setIsFlipped((f) => !f)}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrevious}
            className="flex items-center gap-1 rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 dark:border-stone-600 dark:text-stone-300 dark:hover:bg-stone-700"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Previous
          </button>
          <button
            type="button"
            onClick={goNext}
            className="flex items-center gap-1 rounded-lg bg-amber-800 px-4 py-2 text-sm font-semibold text-amber-50 hover:bg-amber-900"
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onBookmark(card)}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition ${
              isBookmarked
                ? "border-amber-600 bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300"
                : "border-stone-300 text-stone-700 hover:bg-stone-50 dark:border-stone-600 dark:text-stone-300 dark:hover:bg-stone-700"
            }`}
          >
            {isBookmarked ? (
              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Bookmark className="h-4 w-4" aria-hidden="true" />
            )}
            {isBookmarked ? "Bookmarked" : "Bookmark"}
          </button>

          <button
            type="button"
            onClick={() => onMarkLearned(card, !isLearned)}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition ${
              isLearned
                ? "border-green-600 bg-green-50 text-green-800 dark:bg-green-950/30 dark:text-green-300"
                : "border-stone-300 text-stone-700 hover:bg-stone-50 dark:border-stone-600 dark:text-stone-300 dark:hover:bg-stone-700"
            }`}
          >
            {isLearned ? (
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Circle className="h-4 w-4" aria-hidden="true" />
            )}
            {isLearned ? "Learned" : "Mark Learned"}
          </button>
        </div>
      </div>
    </div>
  );
}






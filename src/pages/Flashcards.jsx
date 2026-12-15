







// import { useCallback, useEffect, useState } from "react";
// import { useParams, Link } from "react-router-dom";
// import { AlertTriangle, Sparkles, Loader2 } from "lucide-react";
// import toast from "react-hot-toast";
// import { useAuth } from "../hooks/useAuth.js";
// import {
//   generateFlashcards,
//   getFlashcardsByBook,
//   updateFlashcardLearned,
// } from "../services/flashcardService.js";
// import {
//   createBookmark,
//   deleteBookmark,
//   getBookmarks,
// } from "../services/bookmarkService.js";
// import { getStreak, updateStreak } from "../services/streakService.js";
// import { getStudyStats } from "../services/statsService.js";
// import FlashcardDeck from "../components/flashcards/FlashcardDeck.jsx";
// import BookmarkCard from "../components/flashcards/BookmarkCard.jsx";
// import StudyStats from "../components/flashcards/StudyStats.jsx";
// import StreakCard from "../components/flashcards/StreakCard.jsx";

// const COUNT_OPTIONS = [5, 10, 15, 20];

// function Flashcards() {
//   const { bookId } = useParams();
//   const { token } = useAuth();

//   const [flashcards, setFlashcards] = useState([]);
//   const [bookmarks, setBookmarks] = useState([]);
//   const [streak, setStreak] = useState(null);
//   const [stats, setStats] = useState(null);

//   const [isLoading, setIsLoading] = useState(true);
//   const [loadError, setLoadError] = useState("");
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [selectedCount, setSelectedCount] = useState(10);
//   const [deletingBookmarkId, setDeletingBookmarkId] = useState(null);

//   const loadAll = useCallback(async () => {
//     if (!token || !bookId) return;

//     setIsLoading(true);
//     setLoadError("");

//     try {
//       const [flashcardData, bookmarkData, streakData, statsData] = await Promise.all([
//         getFlashcardsByBook(bookId, token),
//         getBookmarks(token, { bookId }),
//         getStreak(token),
//         getStudyStats(token),
//       ]);

//       setFlashcards(flashcardData.flashcards || []);
//       setBookmarks(bookmarkData.bookmarks || []);
//       setStreak(streakData.streak || null);
//       setStats(statsData.stats || null);
//     } catch (error) {
//       setLoadError(error.message || "Could not load your flashcards.");
//     } finally {
//       setIsLoading(false);
//     }
//   }, [token, bookId]);

//   useEffect(() => {
//     loadAll();
//   }, [loadAll]);

//   const handleGenerate = async () => {
//     if (isGenerating) return;
//     setIsGenerating(true);

//     try {
//       const data = await generateFlashcards(bookId, selectedCount, token);
//       setFlashcards((prev) => [...(data.flashcards || []), ...prev]);
//       toast.success(`Generated ${data.flashcards?.length || 0} new flashcards.`);
//     } catch (error) {
//       toast.error(error.message || "Could not generate flashcards.");
//     } finally {
//       setIsGenerating(false);
//     }
//   };

//   const handleMarkLearned = async (card, learned) => {
//     const previous = flashcards;
//     setFlashcards((prev) => prev.map((c) => (c.id === card.id ? { ...c, learned } : c)));

//     try {
//       await updateFlashcardLearned(card.id, learned, token);

//       if (learned) {
//         try {
//           const streakData = await updateStreak(
//             { activityType: "flashcards", flashcardsStudied: 1 },
//             token
//           );
//           setStreak(streakData.streak || null);
//         } catch (streakError) {
//           // Streak update failure shouldn't block the learned toggle
//         }
//       }

//       setStats((prev) =>
//         prev
//           ? { ...prev, learnedFlashcards: Math.max(0, prev.learnedFlashcards + (learned ? 1 : -1)) }
//           : prev
//       );
//     } catch (error) {
//       setFlashcards(previous);
//       toast.error(error.message || "Could not update this flashcard.");
//     }
//   };

//   const handleBookmark = async (card) => {
//     const existing = bookmarks.find(
//       (b) => b.type === "flashcard" && b.content === card.answer && b.title === card.question
//     );

//     if (existing) {
//       setDeletingBookmarkId(existing.id);
//       try {
//         await deleteBookmark(existing.id, token);
//         setBookmarks((prev) => prev.filter((b) => b.id !== existing.id));
//         setStats((prev) =>
//           prev ? { ...prev, totalBookmarks: Math.max(0, prev.totalBookmarks - 1) } : prev
//         );
//         toast.success("Bookmark removed.");
//       } catch (error) {
//         toast.error(error.message || "Could not remove bookmark.");
//       } finally {
//         setDeletingBookmarkId(null);
//       }
//       return;
//     }

//     try {
//       const data = await createBookmark(
//         { bookId, title: card.question, content: card.answer, type: "flashcard" },
//         token
//       );
//       setBookmarks((prev) => [data.bookmark, ...prev]);
//       setStats((prev) => (prev ? { ...prev, totalBookmarks: prev.totalBookmarks + 1 } : prev));
//       toast.success("Flashcard bookmarked.");
//     } catch (error) {
//       toast.error(error.message || "Could not bookmark this flashcard.");
//     }
//   };

//   const handleDeleteBookmark = async (bookmarkId) => {
//     setDeletingBookmarkId(bookmarkId);
//     try {
//       await deleteBookmark(bookmarkId, token);
//       setBookmarks((prev) => prev.filter((b) => b.id !== bookmarkId));
//       setStats((prev) =>
//         prev ? { ...prev, totalBookmarks: Math.max(0, prev.totalBookmarks - 1) } : prev
//       );
//       toast.success("Bookmark removed.");
//     } catch (error) {
//       toast.error(error.message || "Could not remove bookmark.");
//     } finally {
//       setDeletingBookmarkId(null);
//     }
//   };

//   const bookmarkedIds = new Set(
//     flashcards
//       .filter((card) =>
//         bookmarks.some(
//           (b) => b.type === "flashcard" && b.title === card.question && b.content === card.answer
//         )
//       )
//       .map((card) => card.id)
//   );

//   if (isLoading) {
//     return (
//       <div className="mx-auto flex min-h-[60vh] w-full max-w-3xl items-center justify-center px-4">
//         <Loader2 className="h-8 w-8 animate-spin text-amber-700" aria-hidden="true" />
//       </div>
//     );
//   }

//   if (loadError) {
//     return (
//       <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-3 px-4 text-center">
//         <AlertTriangle className="h-10 w-10 text-red-600" aria-hidden="true" />
//         <h1 className="text-xl font-bold text-amber-950 dark:text-amber-50">
//           Could not load flashcards
//         </h1>
//         <p className="text-sm text-stone-700 dark:text-stone-400">{loadError}</p>
//         <button
//           type="button"
//           onClick={loadAll}
//           className="mt-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
//         >
//           Try Again
//         </button>
//       </div>
//     );
//   }

//   return (
//     <div className="mx-auto w-full max-w-4xl space-y-8 px-4 py-8 sm:px-6">
//       <header className="flex flex-wrap items-center justify-between gap-4">
//         <div>
//           <h1 className="text-2xl font-bold text-amber-950 dark:text-amber-50 sm:text-3xl">
//             Flashcards
//           </h1>
//           <p className="mt-1 text-sm text-stone-700 dark:text-stone-400">
//             Flip, shuffle, and mark what you've learned.
//           </p>
//         </div>
//         <Link
//           to="/dashboard"
//           className="text-sm font-medium text-amber-800 hover:text-amber-900 dark:text-amber-400"
//         >
//           Back to Dashboard
//         </Link>
//       </header>

//       {stats && (
//         <section aria-labelledby="stats-heading">
//           <h2 id="stats-heading" className="sr-only">
//             Study statistics
//           </h2>
//           <StudyStats stats={stats} />
//         </section>
//       )}

//       {streak && (
//         <section aria-labelledby="streak-heading">
//           <h2 id="streak-heading" className="sr-only">
//             Study streak
//           </h2>
//           <StreakCard
//             currentStreak={streak.currentStreak}
//             longestStreak={streak.longestStreak}
//             dailyGoal={streak.dailyGoal}
//           />
//         </section>
//       )}

//       <section aria-labelledby="generate-heading" className="space-y-3">
//         <h2 id="generate-heading" className="text-lg font-semibold text-amber-900 dark:text-amber-200">
//           Generate New Flashcards
//         </h2>
//         <div className="flex flex-wrap items-center gap-3">
//           <div className="flex gap-2">
//             {COUNT_OPTIONS.map((count) => (
//               <button
//                 key={count}
//                 type="button"
//                 onClick={() => setSelectedCount(count)}
//                 className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
//                   selectedCount === count
//                     ? "border-amber-700 bg-amber-800 text-amber-50"
//                     : "border-stone-300 text-stone-700 hover:bg-stone-50 dark:border-stone-600 dark:text-stone-300 dark:hover:bg-stone-700"
//                 }`}
//               >
//                 {count}
//               </button>
//             ))}
//           </div>
//           <button
//             type="button"
//             onClick={handleGenerate}
//             disabled={isGenerating}
//             className="flex items-center gap-2 rounded-xl bg-amber-800 px-4 py-2 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 disabled:opacity-50"
//           >
//             {isGenerating ? (
//               <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
//             ) : (
//               <Sparkles className="h-4 w-4" aria-hidden="true" />
//             )}
//             {isGenerating ? "Generating..." : "Generate Flashcards"}
//           </button>
//         </div>
//       </section>

//       <section aria-labelledby="deck-heading" className="space-y-4">
//         <h2 id="deck-heading" className="text-lg font-semibold text-amber-900 dark:text-amber-200">
//           Study Deck
//         </h2>
//         <FlashcardDeck
//           flashcards={flashcards}
//           bookmarkedIds={bookmarkedIds}
//           onMarkLearned={handleMarkLearned}
//           onBookmark={handleBookmark}
//           bookId={bookId}
//           token={token}
//         />
//       </section>

//       <section aria-labelledby="bookmarks-heading" className="space-y-4">
//         <h2 id="bookmarks-heading" className="text-lg font-semibold text-amber-900 dark:text-amber-200">
//           Bookmarked from this Book
//         </h2>
//         {bookmarks.length === 0 ? (
//           <p className="text-sm text-stone-500 dark:text-stone-400">
//             No bookmarks yet. Bookmark a flashcard while studying.
//           </p>
//         ) : (
//           <div className="grid gap-3 sm:grid-cols-2">
//             {bookmarks.map((bookmark) => (
//               <BookmarkCard
//                 key={bookmark.id}
//                 bookmark={bookmark}
//                 onDelete={handleDeleteBookmark}
//                 isDeleting={deletingBookmarkId === bookmark.id}
//               />
//             ))}
//           </div>
//         )}
//       </section>
//     </div>
//   );
// }

// export default Flashcards;







import { useCallback, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { AlertTriangle, Sparkles, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../hooks/useAuth.js";
import {
  generateFlashcards,
  getFlashcardsByBook,
  updateFlashcardLearned,
} from "../services/flashcardService.js";
import {
  createBookmark,
  deleteBookmark,
  getBookmarks,
} from "../services/bookmarkService.js";
import { getStreak, updateStreak } from "../services/streakService.js";
import { getStudyStats } from "../services/statsService.js";
import FlashcardDeck from "../components/flashcards/FlashcardDeck.jsx";
import BookmarkCard from "../components/flashcards/BookmarkCard.jsx";
import StudyStats from "../components/flashcards/StudyStats.jsx";
import StreakCard from "../components/flashcards/StreakCard.jsx";

const COUNT_OPTIONS = [5, 10, 15, 20];

function Flashcards() {
  const { bookId } = useParams();
  const { token } = useAuth();

  const [flashcards, setFlashcards] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [streak, setStreak] = useState(null);
  const [stats, setStats] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedCount, setSelectedCount] = useState(10);
  const [deletingBookmarkId, setDeletingBookmarkId] = useState(null);

  const loadAll = useCallback(async () => {
    if (!token || !bookId) return;

    setIsLoading(true);
    setLoadError("");

    try {
      const [flashcardData, bookmarkData, streakData, statsData] = await Promise.all([
        getFlashcardsByBook(bookId, token),
        getBookmarks(token, { bookId }),
        getStreak(token),
        getStudyStats(token),
      ]);

      setFlashcards(flashcardData.flashcards || []);
      setBookmarks(bookmarkData.bookmarks || []);
      setStreak(streakData.streak || null);
      setStats(statsData.stats || null);
    } catch (error) {
      setLoadError(error.message || "Could not load your flashcards.");
    } finally {
      setIsLoading(false);
    }
  }, [token, bookId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleGenerate = async () => {
    if (isGenerating) return;
    setIsGenerating(true);

    try {
      const data = await generateFlashcards(bookId, selectedCount, token);
      setFlashcards((prev) => [...(data.flashcards || []), ...prev]);
      toast.success(`Generated ${data.flashcards?.length || 0} new flashcards.`);
    } catch (error) {
      toast.error(error.message || "Could not generate flashcards.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleMarkLearned = async (card, learned) => {
    const previous = flashcards;
    setFlashcards((prev) => prev.map((c) => (c.id === card.id ? { ...c, learned } : c)));

    try {
      await updateFlashcardLearned(card.id, learned, token);

      if (learned) {
        try {
          const streakData = await updateStreak(
            { activityType: "flashcards", flashcardsStudied: 1 },
            token
          );
          setStreak(streakData.streak || null);
        } catch (streakError) {
          // Streak update failure shouldn't block the learned toggle
        }
      }

      setStats((prev) =>
        prev
          ? { ...prev, learnedFlashcards: Math.max(0, prev.learnedFlashcards + (learned ? 1 : -1)) }
          : prev
      );
    } catch (error) {
      setFlashcards(previous);
      toast.error(error.message || "Could not update this flashcard.");
    }
  };

  const handleBookmark = async (card) => {
    const existing = bookmarks.find(
      (b) => b.type === "flashcard" && b.content === card.answer && b.title === card.question
    );

    if (existing) {
      setDeletingBookmarkId(existing.id);
      try {
        await deleteBookmark(existing.id, token);
        setBookmarks((prev) => prev.filter((b) => b.id !== existing.id));
        setStats((prev) =>
          prev ? { ...prev, totalBookmarks: Math.max(0, prev.totalBookmarks - 1) } : prev
        );
        toast.success("Bookmark removed.");
      } catch (error) {
        toast.error(error.message || "Could not remove bookmark.");
      } finally {
        setDeletingBookmarkId(null);
      }
      return;
    }

    try {
      const data = await createBookmark(
        { bookId, title: card.question, content: card.answer, type: "flashcard" },
        token
      );
      setBookmarks((prev) => [data.bookmark, ...prev]);
      setStats((prev) => (prev ? { ...prev, totalBookmarks: prev.totalBookmarks + 1 } : prev));
      toast.success("Flashcard bookmarked.");
    } catch (error) {
      toast.error(error.message || "Could not bookmark this flashcard.");
    }
  };

  const handleDeleteBookmark = async (bookmarkId) => {
    setDeletingBookmarkId(bookmarkId);
    try {
      await deleteBookmark(bookmarkId, token);
      setBookmarks((prev) => prev.filter((b) => b.id !== bookmarkId));
      setStats((prev) =>
        prev ? { ...prev, totalBookmarks: Math.max(0, prev.totalBookmarks - 1) } : prev
      );
      toast.success("Bookmark removed.");
    } catch (error) {
      toast.error(error.message || "Could not remove bookmark.");
    } finally {
      setDeletingBookmarkId(null);
    }
  };

  const bookmarkedIds = new Set(
    flashcards
      .filter((card) =>
        bookmarks.some(
          (b) => b.type === "flashcard" && b.title === card.question && b.content === card.answer
        )
      )
      .map((card) => card.id)
  );

  if (isLoading) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-3xl items-center justify-center px-4">
        <Loader2 className="h-8 w-8 animate-spin text-amber-700" aria-hidden="true" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-3 px-4 text-center">
        <AlertTriangle className="h-10 w-10 text-red-600" aria-hidden="true" />
        <h1 className="text-xl font-bold text-amber-950 dark:text-amber-50">
          Could not load flashcards
        </h1>
        <p className="text-sm text-stone-700 dark:text-stone-400">{loadError}</p>
        <button
          type="button"
          onClick={loadAll}
          className="mt-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-amber-950 dark:text-amber-50 sm:text-3xl">
            Flashcards
          </h1>
          <p className="mt-1 text-sm text-stone-700 dark:text-stone-400">
            Flip, shuffle, and mark what you've learned.
          </p>
        </div>
        <Link
          to="/dashboard"
          className="text-sm font-medium text-amber-800 hover:text-amber-900 dark:text-amber-400"
        >
          Back to Dashboard
        </Link>
      </header>

      {stats && (
        <section aria-labelledby="stats-heading">
          <h2 id="stats-heading" className="sr-only">
            Study statistics
          </h2>
          <StudyStats stats={stats} />
        </section>
      )}

      {streak && (
        <section aria-labelledby="streak-heading">
          <h2 id="streak-heading" className="sr-only">
            Study streak
          </h2>
          <StreakCard
            currentStreak={streak.currentStreak}
            longestStreak={streak.longestStreak}
            dailyGoal={streak.dailyGoal}
          />
        </section>
      )}

      <section aria-labelledby="generate-heading" className="space-y-3">
        <h2 id="generate-heading" className="text-lg font-semibold text-amber-900 dark:text-amber-200">
          Generate New Flashcards
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-2">
            {COUNT_OPTIONS.map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setSelectedCount(count)}
                className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                  selectedCount === count
                    ? "border-amber-700 bg-amber-800 text-amber-50"
                    : "border-stone-300 text-stone-700 hover:bg-stone-50 dark:border-stone-600 dark:text-stone-300 dark:hover:bg-stone-700"
                }`}
              >
                {count}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="flex items-center gap-2 rounded-xl bg-amber-800 px-4 py-2 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 disabled:opacity-50"
          >
            {isGenerating ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )}
            {isGenerating ? "Generating..." : "Generate Flashcards"}
          </button>
        </div>
      </section>

      <section aria-labelledby="deck-heading" className="space-y-4">
        <h2 id="deck-heading" className="text-lg font-semibold text-amber-900 dark:text-amber-200">
          Study Deck
        </h2>
        <FlashcardDeck
          flashcards={flashcards}
          bookmarkedIds={bookmarkedIds}
          onMarkLearned={handleMarkLearned}
          onBookmark={handleBookmark}
          bookId={bookId}
          token={token}
        />
      </section>

      <section aria-labelledby="bookmarks-heading" className="space-y-4">
        <h2 id="bookmarks-heading" className="text-lg font-semibold text-amber-900 dark:text-amber-200">
          Bookmarked from this Book
        </h2>
        {bookmarks.length === 0 ? (
          <p className="text-sm text-stone-500 dark:text-stone-400">
            No bookmarks yet. Bookmark a flashcard while studying.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {bookmarks.map((bookmark) => (
              <BookmarkCard
                key={bookmark.id}
                bookmark={bookmark}
                onDelete={handleDeleteBookmark}
                isDeleting={deletingBookmarkId === bookmark.id}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Flashcards;
// // // import { useCallback, useEffect, useState } from 'react'
// // // import { AlertTriangle, BookOpen } from 'lucide-react'
// // // import toast from 'react-hot-toast'
// // // import { useAuth } from '../hooks/useAuth.js'
// // // import { getDashboard, deleteBook } from '../services/dashboardService.js'
// // // import DashboardStats from '../components/dashboard/DashboardStats.jsx'
// // // import BookCard from '../components/dashboard/BookCard.jsx'
// // // import RecentChats from '../components/dashboard/RecentChats.jsx'
// // // import QuizHistory from '../components/dashboard/QuizHistory.jsx'
// // // import WeakTopics from '../components/dashboard/WeakTopics.jsx'
// // // import DashboardSkeleton from '../components/dashboard/DashboardSkeleton.jsx'
// // // import EmptyState from '../components/dashboard/EmptyState.jsx'
// // // import DeleteConfirmDialog from '../components/dashboard/DeleteConfirmDialog.jsx'

// // // function Dashboard() {
// // //   const { user, token } = useAuth()

// // //   const [dashboard, setDashboard] = useState(null)
// // //   const [isLoading, setIsLoading] = useState(true)
// // //   const [loadError, setLoadError] = useState('')
// // //   const [bookPendingDelete, setBookPendingDelete] = useState(null)
// // //   const [isDeleting, setIsDeleting] = useState(false)

// // //   const loadDashboard = useCallback(async () => {
// // //     if (!token) return

// // //     setIsLoading(true)
// // //     setLoadError('')

// // //     try {
// // //       const data = await getDashboard(token)
// // //       setDashboard(data.dashboard)
// // //     } catch (error) {
// // //       setLoadError(error.message || 'Could not load your dashboard.')
// // //     } finally {
// // //       setIsLoading(false)
// // //     }
// // //   }, [token])

// // //   useEffect(() => {
// // //     loadDashboard()
// // //   }, [loadDashboard])

// // //   const handleDeleteConfirm = async () => {
// // //     if (!bookPendingDelete || isDeleting) return

// // //     setIsDeleting(true)

// // //     try {
// // //       await deleteBook(bookPendingDelete.bookId, token)

// // //       setDashboard((prev) =>
// // //         prev
// // //           ? {
// // //               ...prev,
// // //               books: prev.books.filter((book) => book.bookId !== bookPendingDelete.bookId),
// // //               stats: {
// // //                 ...prev.stats,
// // //                 totalBooks: Math.max(0, prev.stats.totalBooks - 1),
// // //               },
// // //             }
// // //           : prev
// // //       )

// // //       toast.success('Textbook deleted successfully.')
// // //       setBookPendingDelete(null)
// // //     } catch (error) {
// // //       toast.error(error.message || 'Could not delete this textbook. Please try again.')
// // //     } finally {
// // //       setIsDeleting(false)
// // //     }
// // //   }

// // //   if (isLoading) {
// // //     return <DashboardSkeleton />
// // //   }

// // //   if (loadError) {
// // //     return (
// // //       <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-3 px-4 text-center">
// // //         <AlertTriangle className="h-10 w-10 text-red-600" aria-hidden="true" />
// // //         <h1 className="text-xl font-bold text-stone-900 dark:text-stone-100">
// // //           Could not load your dashboard
// // //         </h1>
// // //         <p className="text-sm text-stone-600 dark:text-stone-400">{loadError}</p>
// // //         <button
// // //           type="button"
// // //           onClick={loadDashboard}
// // //           className="mt-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
// // //         >
// // //           Try Again
// // //         </button>
// // //       </div>
// // //     )
// // //   }

// // //   if (!dashboard) {
// // //     return null
// // //   }

// // //   const { stats, books, recentChats, quizHistory, weakTopics } = dashboard

// // //   return (
// // //     <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-8 sm:px-6">
// // //       <header>
// // //         <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100 sm:text-3xl">
// // //           Welcome back{user?.name ? `, ${user.name}` : ''}
// // //         </h1>
// // //         <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
// // //           Here's a look at your study activity.
// // //         </p>
// // //       </header>

// // //       <section aria-labelledby="stats-heading">
// // //         <h2 id="stats-heading" className="sr-only">
// // //           Study statistics
// // //         </h2>
// // //         <DashboardStats stats={stats} />
// // //       </section>

// // //       <section aria-labelledby="books-heading" className="space-y-4">
// // //         <h2 id="books-heading" className="text-lg font-semibold text-stone-900 dark:text-stone-100">
// // //           Your Textbooks
// // //         </h2>
// // //         {books.length === 0 ? (
// // //           <EmptyState
// // //             icon={BookOpen}
// // //             title="No textbooks uploaded yet"
// // //             description="Upload your first textbook to start studying with Mr. AI."
// // //           />
// // //         ) : (
// // //           <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
// // //             {books.map((book) => (
// // //               <BookCard key={book.bookId} book={book} onDeleteRequest={setBookPendingDelete} />
// // //             ))}
// // //           </div>
// // //         )}
// // //       </section>

// // //       <div className="grid gap-8 lg:grid-cols-2">
// // //         <section aria-labelledby="weak-topics-heading" className="space-y-4">
// // //           <h2 id="weak-topics-heading" className="text-lg font-semibold text-stone-900 dark:text-stone-100">
// // //             Weak Topics
// // //           </h2>
// // //           <WeakTopics topics={weakTopics} />
// // //         </section>

// // //         <section aria-labelledby="recent-chats-heading" className="space-y-4">
// // //           <h2 id="recent-chats-heading" className="text-lg font-semibold text-stone-900 dark:text-stone-100">
// // //             Recent Chats
// // //           </h2>
// // //           <RecentChats chats={recentChats} />
// // //         </section>
// // //       </div>

// // //       <section aria-labelledby="quiz-history-heading" className="space-y-4">
// // //         <h2 id="quiz-history-heading" className="text-lg font-semibold text-stone-900 dark:text-stone-100">
// // //           Quiz History
// // //         </h2>
// // //         <QuizHistory history={quizHistory} />
// // //       </section>

// // //       {bookPendingDelete && (
// // //         <DeleteConfirmDialog
// // //           book={bookPendingDelete}
// // //           isDeleting={isDeleting}
// // //           onCancel={() => {
// // //             if (!isDeleting) setBookPendingDelete(null)
// // //           }}
// // //           onConfirm={handleDeleteConfirm}
// // //         />
// // //       )}
// // //     </div>
// // //   )
// // // }

// // // export default Dashboard











// // // 2nd hai 

// // // import { useCallback, useEffect, useState } from 'react'
// // // import { Link } from 'react-router-dom'
// // // import { AlertTriangle, BookOpen } from 'lucide-react'
// // // import toast from 'react-hot-toast'
// // // import { useAuth } from '../hooks/useAuth.js'
// // // import { getDashboard, deleteBook } from '../services/dashboardService.js'
// // // import { getStreak } from '../services/streakService.js'
// // // import { getStudyStats } from '../services/statsService.js'
// // // import DashboardStats from '../components/dashboard/DashboardStats.jsx'
// // // import BookCard from '../components/dashboard/BookCard.jsx'
// // // import RecentChats from '../components/dashboard/RecentChats.jsx'
// // // import QuizHistory from '../components/dashboard/QuizHistory.jsx'
// // // import WeakTopics from '../components/dashboard/WeakTopics.jsx'
// // // import DashboardSkeleton from '../components/dashboard/DashboardSkeleton.jsx'
// // // import EmptyState from '../components/dashboard/EmptyState.jsx'
// // // import DeleteConfirmDialog from '../components/dashboard/DeleteConfirmDialog.jsx'
// // // import StreakCard from '../components/flashcards/StreakCard.jsx'
// // // import StudyStats from '../components/flashcards/StudyStats.jsx'

// // // function Dashboard() {
// // //   const { user, token } = useAuth()

// // //   const [dashboard, setDashboard] = useState(null)
// // //   const [streak, setStreak] = useState(null)
// // //   const [studyStats, setStudyStats] = useState(null) 
// // //   const [isLoading, setIsLoading] = useState(true)
// // //   const [loadError, setLoadError] = useState('')
// // //   const [bookPendingDelete, setBookPendingDelete] = useState(null)
// // //   const [isDeleting, setIsDeleting] = useState(false)

// // //   const loadDashboard = useCallback(async () => {
// // //     if (!token) return

// // //     setIsLoading(true)
// // //     setLoadError('')

// // //     try {
// // //       const data = await getDashboard(token)
// // //       setDashboard(data.dashboard)
// // //     } catch (error) {
// // //       setLoadError(error.message || 'Could not load your dashboard.')
// // //     } finally {
// // //       setIsLoading(false)
// // //     }
// // //   }, [token])

// // //   useEffect(() => {
// // //     loadDashboard()
// // //   }, [loadDashboard])

// // //   const handleDeleteConfirm = async () => {
// // //     if (!bookPendingDelete || isDeleting) return

// // //     setIsDeleting(true)

// // //     try {
// // //       await deleteBook(bookPendingDelete.bookId, token)

// // //       setDashboard((prev) =>
// // //         prev
// // //           ? {
// // //               ...prev,
// // //               books: prev.books.filter((book) => book.bookId !== bookPendingDelete.bookId),
// // //               stats: {
// // //                 ...prev.stats,
// // //                 totalBooks: Math.max(0, prev.stats.totalBooks - 1),
// // //               },
// // //             }
// // //           : prev
// // //       )

// // //       toast.success('Textbook deleted successfully.')
// // //       setBookPendingDelete(null)
// // //     } catch (error) {
// // //       toast.error(error.message || 'Could not delete this textbook. Please try again.')
// // //     } finally {
// // //       setIsDeleting(false)
// // //     }
// // //   }

// // //   if (isLoading) {
// // //     return <DashboardSkeleton />
// // //   }

// // //   if (loadError) {
// // //     return (
// // //       <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-3 px-4 text-center">
// // //         <AlertTriangle className="h-10 w-10 text-red-600" aria-hidden="true" />
// // //         <h1 className="text-xl font-bold text-amber-950">
// // //           Could not load your dashboard
// // //         </h1>
// // //         <p className="text-sm text-stone-700">{loadError}</p>
// // //         <button
// // //           type="button"
// // //           onClick={loadDashboard}
// // //           className="mt-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
// // //         >
// // //           Try Again
// // //         </button>
// // //       </div>
// // //     )
// // //   }

// // //   if (!dashboard) {
// // //     return null
// // //   }

// // //   const { stats, books, recentChats, quizHistory, weakTopics } = dashboard

// // //   return (
// // //     <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-8 sm:px-6">
// // //       <header>
// // //         <h1 className="text-2xl font-bold text-amber-950 sm:text-3xl">
// // //           Welcome back{user?.name ? `, ${user.name}` : ''}
// // //         </h1>
// // //         <p className="mt-1 text-sm text-stone-700">
// // //           Here's a look at your study activity.
// // //         </p>
// // //       </header>

// // //       <section aria-labelledby="stats-heading">
// // //         <h2 id="stats-heading" className="sr-only">
// // //           Study statistics
// // //         </h2>
// // //         <DashboardStats stats={stats} />
// // //       </section>

// // //       <section aria-labelledby="books-heading" className="space-y-4">
// // //         <h2 id="books-heading" className="text-lg font-semibold text-amber-900">
// // //           Your Textbooks
// // //         </h2>
// // //         {books.length === 0 ? (
// // //           <EmptyState
// // //             icon={BookOpen}
// // //             title="No textbooks uploaded yet"
// // //             description="Upload your first textbook to start studying with Mr. AI."
// // //           />
// // //         ) : (
// // //           <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
// // //             {books.map((book) => (
// // //               <BookCard key={book.bookId} book={book} onDeleteRequest={setBookPendingDelete} />
// // //             ))}
// // //           </div>
// // //         )}
// // //       </section>

// // //       <div className="grid gap-8 lg:grid-cols-2">
// // //         <section aria-labelledby="weak-topics-heading" className="space-y-4">
// // //           <h2 id="weak-topics-heading" className="text-lg font-semibold text-amber-900">
// // //             Weak Topics
// // //           </h2>
// // //           <WeakTopics topics={weakTopics} />
// // //         </section>

// // //         <section aria-labelledby="recent-chats-heading" className="space-y-4">
// // //           <h2 id="recent-chats-heading" className="text-lg font-semibold text-amber-900">
// // //             Recent Chats
// // //           </h2>
// // //           <RecentChats chats={recentChats} />
// // //         </section>
// // //       </div>

// // //       <section aria-labelledby="quiz-history-heading" className="space-y-4">
// // //         <h2 id="quiz-history-heading" className="text-lg font-semibold text-amber-900">
// // //           Quiz History
// // //         </h2>
// // //         <QuizHistory history={quizHistory} />
// // //       </section>

// // //       {bookPendingDelete && (
// // //         <DeleteConfirmDialog
// // //           book={bookPendingDelete}
// // //           isDeleting={isDeleting}
// // //           onCancel={() => {
// // //             if (!isDeleting) setBookPendingDelete(null)
// // //           }}
// // //           onConfirm={handleDeleteConfirm}
// // //         />
// // //       )}
// // //     </div>
// // //   )
// // // }

// // // export default Dashboard





// // import { useCallback, useEffect, useState } from 'react'
// // import { Link } from 'react-router-dom'
// // import { AlertTriangle, BookOpen } from 'lucide-react'
// // import toast from 'react-hot-toast'
// // import { useAuth } from '../hooks/useAuth.js'
// // import { getDashboard, deleteBook } from '../services/dashboardService.js'
// // import { getStreak } from '../services/streakService.js'
// // import { getStudyStats } from '../services/statsService.js'
// // import DashboardStats from '../components/dashboard/DashboardStats.jsx'
// // import BookCard from '../components/dashboard/BookCard.jsx'
// // import RecentChats from '../components/dashboard/RecentChats.jsx'
// // import QuizHistory from '../components/dashboard/QuizHistory.jsx'
// // import WeakTopics from '../components/dashboard/WeakTopics.jsx'
// // import DashboardSkeleton from '../components/dashboard/DashboardSkeleton.jsx'
// // import EmptyState from '../components/dashboard/EmptyState.jsx'
// // import DeleteConfirmDialog from '../components/dashboard/DeleteConfirmDialog.jsx'
// // import StreakCard from '../components/flashcards/StreakCard.jsx'
// // import StudyStats from '../components/flashcards/StudyStats.jsx'

// // function Dashboard() {
// //   const { user, token } = useAuth()

// //   const [dashboard, setDashboard] = useState(null)
// //   const [streak, setStreak] = useState(null)
// //   const [studyStats, setStudyStats] = useState(null)
// //   const [isLoading, setIsLoading] = useState(true)
// //   const [loadError, setLoadError] = useState('')
// //   const [bookPendingDelete, setBookPendingDelete] = useState(null)
// //   const [isDeleting, setIsDeleting] = useState(false)

// //   const loadDashboard = useCallback(async () => {
// //     if (!token) return

// //     setIsLoading(true)
// //     setLoadError('')

// //     try {
// //       const [dashboardData, streakData, studyStatsData] = await Promise.all([
// //         getDashboard(token),
// //         getStreak(token).catch(() => null),
// //         getStudyStats(token).catch(() => null),
// //       ])
// //       setDashboard(dashboardData.dashboard)
// //       setStreak(streakData?.streak || null)
// //       setStudyStats(studyStatsData?.stats || null)
// //     } catch (error) {
// //       setLoadError(error.message || 'Could not load your dashboard.')
// //     } finally {
// //       setIsLoading(false)
// //     }
// //   }, [token])

// //   useEffect(() => {
// //     loadDashboard()
// //   }, [loadDashboard])

// //   const handleDeleteConfirm = async () => {
// //     if (!bookPendingDelete || isDeleting) return

// //     setIsDeleting(true)

// //     try {
// //       await deleteBook(bookPendingDelete.bookId, token)

// //       setDashboard((prev) =>
// //         prev
// //           ? {
// //               ...prev,
// //               books: prev.books.filter((book) => book.bookId !== bookPendingDelete.bookId),
// //               stats: {
// //                 ...prev.stats,
// //                 totalBooks: Math.max(0, prev.stats.totalBooks - 1),
// //               },
// //             }
// //           : prev
// //       )

// //       toast.success('Textbook deleted successfully.')
// //       setBookPendingDelete(null)
// //     } catch (error) {
// //       toast.error(error.message || 'Could not delete this textbook. Please try again.')
// //     } finally {
// //       setIsDeleting(false)
// //     }
// //   }

// //   if (isLoading) {
// //     return <DashboardSkeleton />
// //   }

// //   if (loadError) {
// //     return (
// //       <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-3 px-4 text-center">
// //         <AlertTriangle className="h-10 w-10 text-red-600" aria-hidden="true" />
// //         <h1 className="text-xl font-bold text-amber-950">
// //           Could not load your dashboard
// //         </h1>
// //         <p className="text-sm text-stone-700">{loadError}</p>
// //         <button
// //           type="button"
// //           onClick={loadDashboard}
// //           className="mt-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
// //         >
// //           Try Again
// //         </button>
// //       </div>
// //     )
// //   }

// //   if (!dashboard) {
// //     return null
// //   }

// //   const { stats, books, recentChats, quizHistory, weakTopics } = dashboard
// //   const continueHref = books.length > 0 ? `/flashcards/${books[0].bookId}` : '/upload'

// //   return (
// //     <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-8 sm:px-6">
// //       <header>
// //         <h1 className="text-2xl font-bold text-amber-950 sm:text-3xl">
// //           Welcome back{user?.name ? `, ${user.name}` : ''}
// //         </h1>
// //         <p className="mt-1 text-sm text-stone-700">
// //           Here's a look at your study activity.
// //         </p>
// //       </header>

// //       <section aria-labelledby="stats-heading">
// //         <h2 id="stats-heading" className="sr-only">
// //           Study statistics
// //         </h2>
// //         <DashboardStats stats={stats} />
// //       </section>

// //       {(streak || studyStats) && (
// //         <section aria-labelledby="streak-heading" className="space-y-4">
// //           <h2 id="streak-heading" className="text-lg font-semibold text-amber-900">
// //             Study Streak
// //           </h2>
// //           <StreakCard
// //             currentStreak={streak?.currentStreak || 0}
// //             longestStreak={streak?.longestStreak || 0}
// //             dailyGoal={streak?.dailyGoal}
// //             continueHref={continueHref}
// //           />
// //         </section>
// //       )}

// //       {studyStats && (
// //         <section aria-labelledby="study-progress-heading" className="space-y-4">
// //           <h2 id="study-progress-heading" className="text-lg font-semibold text-amber-900">
// //             Study Progress
// //           </h2>
// //           <StudyStats stats={studyStats} />
// //           {books.length > 0 && (
// //             <Link
// //               to={continueHref}
// //               className="inline-block rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
// //             >
// //               Continue Last Study Session
// //             </Link>
// //           )}
// //         </section>
// //       )}

// //       <section aria-labelledby="books-heading" className="space-y-4">
// //         <h2 id="books-heading" className="text-lg font-semibold text-amber-900">
// //           Your Textbooks
// //         </h2>
// //         {books.length === 0 ? (
// //           <EmptyState
// //             icon={BookOpen}
// //             title="No textbooks uploaded yet"
// //             description="Upload your first textbook to start studying with Mr. AI."
// //           />
// //         ) : (
// //           <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
// //             {books.map((book) => (
// //               <BookCard key={book.bookId} book={book} onDeleteRequest={setBookPendingDelete} />
// //             ))}
// //           </div>
// //         )}
// //       </section>

// //       <div className="grid gap-8 lg:grid-cols-2">
// //         <section aria-labelledby="weak-topics-heading" className="space-y-4">
// //           <h2 id="weak-topics-heading" className="text-lg font-semibold text-amber-900">
// //             Weak Topics
// //           </h2>
// //           <WeakTopics topics={weakTopics} />
// //         </section>

// //         <section aria-labelledby="recent-chats-heading" className="space-y-4">
// //           <h2 id="recent-chats-heading" className="text-lg font-semibold text-amber-900">
// //             Recent Chats
// //           </h2>
// //           <RecentChats chats={recentChats} />
// //         </section>
// //       </div>

// //       <section aria-labelledby="quiz-history-heading" className="space-y-4">
// //         <h2 id="quiz-history-heading" className="text-lg font-semibold text-amber-900">
// //           Quiz History
// //         </h2>
// //         <QuizHistory history={quizHistory} />
// //       </section>

// //       {bookPendingDelete && (
// //         <DeleteConfirmDialog
// //           book={bookPendingDelete}
// //           isDeleting={isDeleting}
// //           onCancel={() => {
// //             if (!isDeleting) setBookPendingDelete(null)
// //           }}
// //           onConfirm={handleDeleteConfirm}
// //         />
// //       )}
// //     </div>
// //   )
// // }

// // export default Dashboard









// import { useCallback, useEffect, useState } from 'react'
// import { Link } from 'react-router-dom'
// import { AlertTriangle, BookOpen } from 'lucide-react'
// import toast from 'react-hot-toast'
// import { useAuth } from '../hooks/useAuth.js'
// import { getDashboard, deleteBook } from '../services/dashboardService.js'
// import { getStreak } from '../services/streakService.js'
// import { getStudyStats } from '../services/statsService.js'
// import DashboardStats from '../components/dashboard/DashboardStats.jsx'
// import BookCard from '../components/dashboard/BookCard.jsx'
// import RecentChats from '../components/dashboard/RecentChats.jsx'
// import QuizHistory from '../components/dashboard/QuizHistory.jsx'
// import WeakTopics from '../components/dashboard/WeakTopics.jsx'
// import DashboardSkeleton from '../components/dashboard/DashboardSkeleton.jsx'
// import EmptyState from '../components/dashboard/EmptyState.jsx'
// import DeleteConfirmDialog from '../components/dashboard/DeleteConfirmDialog.jsx'
// import StreakCard from '../components/flashcards/StreakCard.jsx'
// import StudyStats from '../components/flashcards/StudyStats.jsx'
// import SpeakButton from '../components/voice/SpeakButton.jsx'
// import { speakText } from '../services/voiceService.js'

// function Dashboard() {
//   const { user, token } = useAuth()

//   const [dashboard, setDashboard] = useState(null)
//   const [streak, setStreak] = useState(null)
//   const [studyStats, setStudyStats] = useState(null)
//   const [isLoading, setIsLoading] = useState(true)
//   const [loadError, setLoadError] = useState('')
//   const [bookPendingDelete, setBookPendingDelete] = useState(null)
//   const [isDeleting, setIsDeleting] = useState(false)

//   const loadDashboard = useCallback(async () => {
//     if (!token) return

//     setIsLoading(true)
//     setLoadError('')

//     try {
//       const [dashboardData, streakData, studyStatsData] = await Promise.all([
//         getDashboard(token),
//         getStreak(token).catch(() => null),
//         getStudyStats(token).catch(() => null),
//       ])
//       setDashboard(dashboardData.dashboard)
//       setStreak(streakData?.streak || null)
//       setStudyStats(studyStatsData?.stats || null)
//     } catch (error) {
//       setLoadError(error.message || 'Could not load your dashboard.')
//     } finally {
//       setIsLoading(false)
//     }
//   }, [token])

//   useEffect(() => {
//     loadDashboard()
//   }, [loadDashboard])

//   const handleDeleteConfirm = async () => {
//     if (!bookPendingDelete || isDeleting) return

//     setIsDeleting(true)

//     try {
//       await deleteBook(bookPendingDelete.bookId, token)

//       setDashboard((prev) =>
//         prev
//           ? {
//               ...prev,
//               books: prev.books.filter((book) => book.bookId !== bookPendingDelete.bookId),
//               stats: {
//                 ...prev.stats,
//                 totalBooks: Math.max(0, prev.stats.totalBooks - 1),
//               },
//             }
//           : prev
//       )

//       toast.success('Textbook deleted successfully.')
//       setBookPendingDelete(null)
//     } catch (error) {
//       toast.error(error.message || 'Could not delete this textbook. Please try again.')
//     } finally {
//       setIsDeleting(false)
//     }
//   }

//   if (isLoading) {
//     return <DashboardSkeleton />
//   }

//   if (loadError) {
//     return (
//       <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-3 px-4 text-center">
//         <AlertTriangle className="h-10 w-10 text-red-600" aria-hidden="true" />
//         <h1 className="text-xl font-bold text-amber-950">
//           Could not load your dashboard
//         </h1>
//         <p className="text-sm text-stone-700">{loadError}</p>
//         <button
//           type="button"
//           onClick={loadDashboard}
//           className="mt-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
//         >
//           Try Again
//         </button>
//       </div>
//     )
//   }

//   if (!dashboard) {
//     return null
//   }

//   const { stats, books, recentChats, quizHistory, weakTopics } = dashboard
//   const continueHref = books.length > 0 ? `/flashcards/${books[0].bookId}` : '/upload'

//   return (
//     <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-8 sm:px-6">
//       <header>
//         <h1 className="text-2xl font-bold text-amber-950 sm:text-3xl">
//           Welcome back{user?.name ? `, ${user.name}` : ''}
//         </h1>
//         <p className="mt-1 text-sm text-stone-700">
//           Here's a look at your study activity.
//         </p>
//       </header>

//       <section aria-labelledby="stats-heading">
//         <h2 id="stats-heading" className="sr-only">
//           Study statistics
//         </h2>
//         <DashboardStats stats={stats} />
//       </section>

//       {(streak || studyStats) && (
//         <section aria-labelledby="streak-heading" className="space-y-4">
//           <h2 id="streak-heading" className="text-lg font-semibold text-amber-900">
//             Study Streak
//           </h2>
//           <StreakCard
//             currentStreak={streak?.currentStreak || 0}
//             longestStreak={streak?.longestStreak || 0}
//             dailyGoal={streak?.dailyGoal}
//             continueHref={continueHref}
//           />
//         </section>
//       )}

//       {studyStats && (
//         <section aria-labelledby="study-progress-heading" className="space-y-4">
//           <div className="flex items-center justify-between">
//             <h2 id="study-progress-heading" className="text-lg font-semibold text-amber-900">
//               Study Progress
//             </h2>
//             {books.length > 0 && (
//               <SpeakButton
//                 label="Listen to my progress"
//                 token={token}
//                 onGenerate={() =>
//                   speakText(
//                     books[0].bookId,
//                     `You have ${studyStats.totalFlashcards} total flashcards, ${studyStats.learnedFlashcards} learned, a current streak of ${
//                       streak?.currentStreak || 0
//                     } days, and an average quiz score of ${studyStats.averageQuizScore} percent.`,
//                     token
//                   )
//                 }
//               />
//             )}
//           </div>
//           <StudyStats stats={studyStats} />
//           {books.length > 0 && (
//             <Link
//               to={continueHref}
//               className="inline-block rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
//             >
//               Continue Last Study Session
//             </Link>
//           )}
//         </section>
//       )}

//       <section aria-labelledby="books-heading" className="space-y-4">
//         <h2 id="books-heading" className="text-lg font-semibold text-amber-900">
//           Your Textbooks
//         </h2>
//         {books.length === 0 ? (
//           <EmptyState
//             icon={BookOpen}
//             title="No textbooks uploaded yet"
//             description="Upload your first textbook to start studying with Mr. AI."
//           />
//         ) : (
//           <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
//             {books.map((book) => (
//               <BookCard key={book.bookId} book={book} onDeleteRequest={setBookPendingDelete} />
//             ))}
//           </div>
//         )}
//       </section>

//       <div className="grid gap-8 lg:grid-cols-2">
//         <section aria-labelledby="weak-topics-heading" className="space-y-4">
//           <h2 id="weak-topics-heading" className="text-lg font-semibold text-amber-900">
//             Weak Topics
//           </h2>
//           <WeakTopics topics={weakTopics} />
//         </section>

//         <section aria-labelledby="recent-chats-heading" className="space-y-4">
//           <h2 id="recent-chats-heading" className="text-lg font-semibold text-amber-900">
//             Recent Chats
//           </h2>
//           <RecentChats chats={recentChats} />
//         </section>
//       </div>

//       <section aria-labelledby="quiz-history-heading" className="space-y-4">
//         <h2 id="quiz-history-heading" className="text-lg font-semibold text-amber-900">
//           Quiz History
//         </h2>
//         <QuizHistory history={quizHistory} />
//       </section>

//       {bookPendingDelete && (
//         <DeleteConfirmDialog
//           book={bookPendingDelete}
//           isDeleting={isDeleting}
//           onCancel={() => {
//             if (!isDeleting) setBookPendingDelete(null)
//           }}
//           onConfirm={handleDeleteConfirm}
//         />
//       )}
//     </div>
//   )
// }

// export default Dashboard








import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, BookOpen } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth.js'
import { getDashboard, deleteBook } from '../services/dashboardService.js'
import { getStreak } from '../services/streakService.js'
import { getStudyStats } from '../services/statsService.js'
import DashboardStats from '../components/dashboard/DashboardStats.jsx'
import BookCard from '../components/dashboard/BookCard.jsx'
import RecentChats from '../components/dashboard/RecentChats.jsx'
import QuizHistory from '../components/dashboard/QuizHistory.jsx'
import WeakTopics from '../components/dashboard/WeakTopics.jsx'
import DashboardSkeleton from '../components/dashboard/DashboardSkeleton.jsx'
import EmptyState from '../components/dashboard/EmptyState.jsx'
import DeleteConfirmDialog from '../components/dashboard/DeleteConfirmDialog.jsx'
import StreakCard from '../components/flashcards/StreakCard.jsx'
import StudyStats from '../components/flashcards/StudyStats.jsx'
import SpeakButton from '../components/voice/SpeakButton.jsx'
import { speakText } from '../services/voiceService.js'
import DownloadButton from '../components/pdf/DownloadButton.jsx'

function Dashboard() {
  const { user, token } = useAuth()

  const [dashboard, setDashboard] = useState(null)
  const [streak, setStreak] = useState(null)
  const [studyStats, setStudyStats] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [bookPendingDelete, setBookPendingDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadDashboard = useCallback(async () => {
    if (!token) return

    setIsLoading(true)
    setLoadError('')

    try {
      const [dashboardData, streakData, studyStatsData] = await Promise.all([
        getDashboard(token),
        getStreak(token).catch(() => null),
        getStudyStats(token).catch(() => null),
      ])
      setDashboard(dashboardData.dashboard)
      setStreak(streakData?.streak || null)
      setStudyStats(studyStatsData?.stats || null)
    } catch (error) {
      setLoadError(error.message || 'Could not load your dashboard.')
    } finally {
      setIsLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const handleDeleteConfirm = async () => {
    if (!bookPendingDelete || isDeleting) return

    setIsDeleting(true)

    try {
      await deleteBook(bookPendingDelete.bookId, token)

      setDashboard((prev) =>
        prev
          ? {
              ...prev,
              books: prev.books.filter((book) => book.bookId !== bookPendingDelete.bookId),
              stats: {
                ...prev.stats,
                totalBooks: Math.max(0, prev.stats.totalBooks - 1),
              },
            }
          : prev
      )

      toast.success('Textbook deleted successfully.')
      setBookPendingDelete(null)
    } catch (error) {
      toast.error(error.message || 'Could not delete this textbook. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return <DashboardSkeleton />
  }

  if (loadError) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-3 px-4 text-center">
        <AlertTriangle className="h-10 w-10 text-red-600" aria-hidden="true" />
        <h1 className="text-xl font-bold text-amber-950">
          Could not load your dashboard
        </h1>
        <p className="text-sm text-stone-700">{loadError}</p>
        <button
          type="button"
          onClick={loadDashboard}
          className="mt-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
        >
          Try Again
        </button>
      </div>
    )
  }

  if (!dashboard) {
    return null
  }

  const { stats, books, recentChats, quizHistory, weakTopics } = dashboard
  const continueHref = books.length > 0 ? `/flashcards/${books[0].bookId}` : '/upload'

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10 px-4 py-8 sm:px-6">
      <header>
        <h1 className="text-2xl font-bold text-amber-950 sm:text-3xl">
          Welcome back{user?.name ? `, ${user.name}` : ''}
        </h1>
        <p className="mt-1 text-sm text-stone-700">
          Here's a look at your study activity.
        </p>
      </header>

      <section aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">
          Study statistics
        </h2>
        <DashboardStats stats={stats} />
      </section>

      {(streak || studyStats) && (
        <section aria-labelledby="streak-heading" className="space-y-4">
          <h2 id="streak-heading" className="text-lg font-semibold text-amber-900">
            Study Streak
          </h2>
          <StreakCard
            currentStreak={streak?.currentStreak || 0}
            longestStreak={streak?.longestStreak || 0}
            dailyGoal={streak?.dailyGoal}
            continueHref={continueHref}
          />
        </section>
      )}

      {studyStats && (
        <section aria-labelledby="study-progress-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 id="study-progress-heading" className="text-lg font-semibold text-amber-900">
              Study Progress
            </h2>
            {books.length > 0 && (
              <SpeakButton
                label="Listen to my progress"
                token={token}
                onGenerate={() =>
                  speakText(
                    books[0].bookId,
                    `You have ${studyStats.totalFlashcards} total flashcards, ${studyStats.learnedFlashcards} learned, a current streak of ${
                      streak?.currentStreak || 0
                    } days, and an average quiz score of ${studyStats.averageQuizScore} percent.`,
                    token
                  )
                }
              />
            )}
          </div>
          <StudyStats stats={studyStats} />
          {books.length > 0 && (
            <Link
              to={continueHref}
              className="inline-block rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
            >
              Continue Last Study Session
            </Link>
          )}
        </section>
      )}

      <section aria-labelledby="books-heading" className="space-y-4">
        <h2 id="books-heading" className="text-lg font-semibold text-amber-900">
          Your Textbooks
        </h2>
        {books.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No textbooks uploaded yet"
            description="Upload your first textbook to start studying with Mr. AI."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <div key={book.bookId} className="space-y-2">
                <BookCard book={book} onDeleteRequest={setBookPendingDelete} />
                {/* --- Phase 11.3 Part 2: Download Study Summary PDF --- */}
                {book.studyMaterialStatus === 'completed' && (
                  <DownloadButton
                    type="summary"
                    id={book.bookId}
                    label="Download Summary PDF"
                    className="w-full justify-center"
                  />
                )}
                {/* --- End Phase 11.3 Part 2 --- */}
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="weak-topics-heading" className="space-y-4">
          <h2 id="weak-topics-heading" className="text-lg font-semibold text-amber-900">
            Weak Topics
          </h2>
          <WeakTopics topics={weakTopics} />
        </section>

        <section aria-labelledby="recent-chats-heading" className="space-y-4">
          <h2 id="recent-chats-heading" className="text-lg font-semibold text-amber-900">
            Recent Chats
          </h2>
          <RecentChats chats={recentChats} />
        </section>
      </div>

      <section aria-labelledby="quiz-history-heading" className="space-y-4">
        <h2 id="quiz-history-heading" className="text-lg font-semibold text-amber-900">
          Quiz History
        </h2>
        <QuizHistory history={quizHistory} />
      </section>

      {bookPendingDelete && (
        <DeleteConfirmDialog
          book={bookPendingDelete}
          isDeleting={isDeleting}
          onCancel={() => {
            if (!isDeleting) setBookPendingDelete(null)
          }}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  )
}

export default Dashboard
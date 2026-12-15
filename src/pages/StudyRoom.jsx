// // // import { useEffect, useState, useCallback } from 'react'
// // // import { useParams, Link, useNavigate } from 'react-router-dom'
// // // import toast from 'react-hot-toast'
// // // import { BookOpen, Sparkles, RotateCcw, AlertTriangle } from 'lucide-react'
// // // import { useAuth } from '../hooks/useAuth.js'
// // // import { getBookById, generateStudyMaterial } from '../services/bookService.js'
// // // import BookSidebar from '../components/study/BookSidebar.jsx'
// // // import SummaryCard from '../components/study/SummaryCard.jsx'
// // // import ConceptCard from '../components/study/ConceptCard.jsx'
// // // import Flashcard from '../components/study/Flashcard.jsx'
// // // import SpeakButton from '../components/voice/SpeakButton.jsx'
// // // import { speakSummary } from '../services/voiceService.js'

// // // function StudyRoom() {
// // //   const { bookId } = useParams()
// // //   const { token } = useAuth()
// // //   const navigate = useNavigate()

// // //   const [book, setBook] = useState(null)
// // //   const [loading, setLoading] = useState(Boolean(bookId))
// // //   const [fetchError, setFetchError] = useState('')
// // //   const [isGenerating, setIsGenerating] = useState(false)

// // //   const loadBook = useCallback(async () => {
// // //     if (!bookId || !token) return

// // //     setLoading(true)
// // //     setFetchError('')

// // //     try {
// // //       const data = await getBookById(bookId, token)
// // //       setBook(data.book)
// // //     } catch (error) {
// // //       setFetchError(error.message || 'Unable to load this textbook.')
// // //     } finally {
// // //       setLoading(false)
// // //     }
// // //   }, [bookId, token])

// // //   useEffect(() => {
// // //     loadBook()
// // //   }, [loadBook])

// // //   const handleGenerate = async () => {
// // //     if (!bookId || !token || isGenerating) return

// // //     setIsGenerating(true)

// // //     try {
// // //       const data = await generateStudyMaterial(bookId, token)
// // //       toast.success(data.message || 'Study material generated successfully')
// // //       await loadBook()
// // //     } catch (error) {
// // //       toast.error(error.message || 'Unable to generate study material')
// // //     } finally {
// // //       setIsGenerating(false)
// // //     }
// // //   }

// // //   if (!bookId) {
// // //     return (
// // //       <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-3 px-4 text-center">
// // //         <BookOpen className="h-10 w-10 text-amber-800" aria-hidden="true" />
// // //         <h1 className="text-xl font-bold text-stone-900 dark:text-stone-100">
// // //           No textbook selected
// // //         </h1>
// // //         <p className="text-sm text-stone-600 dark:text-stone-400">
// // //           Open a textbook from your uploads to view its Study Room.
// // //         </p>
// // //         <Link
// // //           to="/upload"
// // //           className="mt-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
// // //         >
// // //           Go to Upload Book
// // //         </Link>
// // //       </div>
// // //     )
// // //   }

// // //   if (loading) {
// // //     return (
// // //       <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-stone-700 dark:text-stone-300">
// // //         <BookOpen className="h-10 w-10 animate-pulse text-amber-800" aria-hidden="true" />
// // //         <p className="text-sm font-medium">Loading your textbook...</p>
// // //       </div>
// // //     )
// // //   }

// // //   if (fetchError) {
// // //     return (
// // //       <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-3 px-4 text-center">
// // //         <AlertTriangle className="h-10 w-10 text-red-600" aria-hidden="true" />
// // //         <h1 className="text-xl font-bold text-stone-900 dark:text-stone-100">
// // //           Could not load this textbook
// // //         </h1>
// // //         <p className="text-sm text-stone-600 dark:text-stone-400">{fetchError}</p>
// // //         <button
// // //           type="button"
// // //           onClick={loadBook}
// // //           className="mt-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
// // //         >
// // //           Try Again
// // //         </button>
// // //       </div>
// // //     )
// // //   }

// // //   if (!book) {
// // //     return null
// // //   }

// // //   const isProcessingBook = book.processingStatus !== 'completed'
// // //   const studyMaterial = book.studyMaterial || {}
// // //   const hasKeyConcepts = Array.isArray(studyMaterial.keyConcepts) && studyMaterial.keyConcepts.length > 0
// // //   const hasDefinitions =
// // //     Array.isArray(studyMaterial.importantDefinitions) && studyMaterial.importantDefinitions.length > 0
// // //   const hasExamPoints = Array.isArray(studyMaterial.examPoints) && studyMaterial.examPoints.length > 0
// // //   const hasFlashcards = Array.isArray(studyMaterial.flashcards) && studyMaterial.flashcards.length > 0
// // //   const hasSummaryContent =
// // //     studyMaterial.summary || studyMaterial.chapterOverview || studyMaterial.simpleExplanation

// // //   const generateLabel =
// // //     book.studyMaterialStatus === 'completed' ? 'Regenerate Study Material' : 'Generate Study Material'

// // //   return (
// // //     <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
// // //       <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
// // //         <BookSidebar book={book} />

// // //         <div className="space-y-6">
// // //           {isProcessingBook && (
// // //             <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
// // //               {book.processingStatus === 'failed'
// // //                 ? 'This textbook could not be processed, so study material cannot be generated.'
// // //                 : 'This textbook is still being processed. Please check back shortly.'}
// // //             </div>
// // //           )}

// // //           <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900">
// // //             <div>
// // //               <p className="text-sm font-medium text-stone-900 dark:text-stone-100">
// // //                 Study material status:{' '}
// // //                 <span className="capitalize">{book.studyMaterialStatus.replace('_', ' ')}</span>
// // //               </p>
// // //               {book.studyMaterialStatus === 'failed' && book.studyMaterialError && (
// // //                 <p className="mt-1 text-xs text-red-600">{book.studyMaterialError}</p>
// // //               )}
// // //               {book.studyMaterialGeneratedAt && (
// // //                 <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
// // //                   Last generated: {new Date(book.studyMaterialGeneratedAt).toLocaleString()}
// // //                 </p>
// // //               )}
// // //             </div>

// // //             <button
// // //               type="button"
// // //               onClick={handleGenerate}
// // //               disabled={isProcessingBook || isGenerating || book.studyMaterialStatus === 'generating'}
// // //               className="flex items-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 disabled:cursor-not-allowed disabled:opacity-60"
// // //             >
// // //               {book.studyMaterialStatus === 'completed' ? (
// // //                 <RotateCcw className="h-4 w-4" aria-hidden="true" />
// // //               ) : (
// // //                 <Sparkles className="h-4 w-4" aria-hidden="true" />
// // //               )}
// // //               {isGenerating || book.studyMaterialStatus === 'generating'
// // //                 ? 'Generating...'
// // //                 : generateLabel}
// // //             </button>
// // //           </div>

// // //           {!isProcessingBook && (
// // //             <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900">
// // //               <div>
// // //                 <p className="text-sm font-medium text-stone-900 dark:text-stone-100">
// // //                   Ready to test yourself?
// // //                 </p>
// // //                 <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
// // //                   Generate an AI quiz from this textbook and check your understanding.
// // //                 </p>
// // //               </div>
// // // {/* 
// // //               <button
// // //                 type="button"
// // //                 onClick={() =>
// // //                   navigate('/quiz', { state: { bookId: book._id, bookTitle: book.title } })
// // //                 }
// // //                 className="flex items-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
// // //               >
// // //                 Take Quiz
// // //               </button>
// // //             </div>
// // //           )} */}


// // //           <div className="flex flex-wrap gap-3">
// // //                 <button
// // //                   type="button"
// // //                   onClick={() =>
// // //                     navigate('/ask-teacher', { state: { bookId: book._id, bookTitle: book.title } })
// // //                   }
// // //                   className="flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-amber-100 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100"
// // //                 >
// // //                   Ask Mr. AI
// // //                 </button>

// // //                 <button
// // //                   type="button"
// // //                   onClick={() =>
// // //                     navigate('/quiz', { state: { bookId: book._id, bookTitle: book.title } })
// // //                   }
// // //                   className="flex items-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
// // //                 >
// // //                   Take Quiz
// // //                 </button>
// // //               </div>
// // //             </div>
// // //           )}

// // //           {book.studyMaterialStatus === 'not_generated' && !isGenerating && (
// // //             <div className="rounded-2xl border border-dashed border-amber-300 bg-orange-50 p-6 text-center text-sm text-stone-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300">
// // //               No study material yet. Click "Generate Study Material" to build a summary, key
// // //               concepts, and flashcards from this textbook.
// // //             </div>
// // //           )}

// // //           {hasSummaryContent && <SummaryCard studyMaterial={studyMaterial} />}

// // //           {(hasKeyConcepts || hasDefinitions || hasExamPoints) && (
// // //             <ConceptCard
// // //               keyConcepts={studyMaterial.keyConcepts}
// // //               importantDefinitions={studyMaterial.importantDefinitions}
// // //               examPoints={studyMaterial.examPoints}
// // //             />
// // //           )}

// // //           {hasFlashcards && (
// // //             <div>
// // //               <h2 className="mb-3 text-lg font-semibold text-stone-900 dark:text-stone-100">
// // //                 Flashcards
// // //               </h2>
// // //               <div className="grid gap-4 sm:grid-cols-2">
// // //                 {studyMaterial.flashcards.map((card, index) => (
// // //                   <Flashcard
// // //                     key={`${card.question}-${index}`}
// // //                     question={card.question}
// // //                     answer={card.answer}
// // //                   />
// // //                 ))}
// // //               </div>
// // //             </div>
// // //           )}
// // //         </div>
// // //       </div>
// // //     </div>
// // //   )
// // // }

// // // export default StudyRoom







// // import { useEffect, useState, useCallback } from 'react'
// // import { useParams, Link, useNavigate } from 'react-router-dom'
// // import toast from 'react-hot-toast'
// // import { BookOpen, Sparkles, RotateCcw, AlertTriangle } from 'lucide-react'
// // import { useAuth } from '../hooks/useAuth.js'
// // import { getBookById, generateStudyMaterial } from '../services/bookService.js'
// // import BookSidebar from '../components/study/BookSidebar.jsx'
// // import SummaryCard from '../components/study/SummaryCard.jsx'
// // import ConceptCard from '../components/study/ConceptCard.jsx'
// // import Flashcard from '../components/study/Flashcard.jsx'
// // import SpeakButton from '../components/voice/SpeakButton.jsx'
// // import { speakSummary } from '../services/voiceService.js'

// // function StudyRoom() {
// //   const { bookId } = useParams()
// //   const { token } = useAuth()
// //   const navigate = useNavigate()

// //   const [book, setBook] = useState(null)
// //   const [loading, setLoading] = useState(Boolean(bookId))
// //   const [fetchError, setFetchError] = useState('')
// //   const [isGenerating, setIsGenerating] = useState(false)

// //   const loadBook = useCallback(async () => {
// //     if (!bookId || !token) return

// //     setLoading(true)
// //     setFetchError('')

// //     try {
// //       const data = await getBookById(bookId, token)
// //       setBook(data.book)
// //     } catch (error) {
// //       setFetchError(error.message || 'Unable to load this textbook.')
// //     } finally {
// //       setLoading(false)
// //     }
// //   }, [bookId, token])

// //   useEffect(() => {
// //     loadBook()
// //   }, [loadBook])

// //   const handleGenerate = async () => {
// //     if (!bookId || !token || isGenerating) return

// //     setIsGenerating(true)

// //     try {
// //       const data = await generateStudyMaterial(bookId, token)
// //       toast.success(data.message || 'Study material generated successfully')
// //       await loadBook()
// //     } catch (error) {
// //       toast.error(error.message || 'Unable to generate study material')
// //     } finally {
// //       setIsGenerating(false)
// //     }
// //   }

// //   if (!bookId) {
// //     return (
// //       <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-3 px-4 text-center">
// //         <BookOpen className="h-10 w-10 text-amber-800" aria-hidden="true" />
// //         <h1 className="text-xl font-bold text-stone-900 dark:text-stone-100">
// //           No textbook selected
// //         </h1>
// //         <p className="text-sm text-stone-600 dark:text-stone-400">
// //           Open a textbook from your uploads to view its Study Room.
// //         </p>
// //         <Link
// //           to="/upload"
// //           className="mt-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
// //         >
// //           Go to Upload Book
// //         </Link>
// //       </div>
// //     )
// //   }

// //   if (loading) {
// //     return (
// //       <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-stone-700 dark:text-stone-300">
// //         <BookOpen className="h-10 w-10 animate-pulse text-amber-800" aria-hidden="true" />
// //         <p className="text-sm font-medium">Loading your textbook...</p>
// //       </div>
// //     )
// //   }

// //   if (fetchError) {
// //     return (
// //       <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-3 px-4 text-center">
// //         <AlertTriangle className="h-10 w-10 text-red-600" aria-hidden="true" />
// //         <h1 className="text-xl font-bold text-stone-900 dark:text-stone-100">
// //           Could not load this textbook
// //         </h1>
// //         <p className="text-sm text-stone-600 dark:text-stone-400">{fetchError}</p>
// //         <button
// //           type="button"
// //           onClick={loadBook}
// //           className="mt-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
// //         >
// //           Try Again
// //         </button>
// //       </div>
// //     )
// //   }

// //   if (!book) {
// //     return null
// //   }

// //   const isProcessingBook = book.processingStatus !== 'completed'
// //   const studyMaterial = book.studyMaterial || {}
// //   const hasKeyConcepts = Array.isArray(studyMaterial.keyConcepts) && studyMaterial.keyConcepts.length > 0
// //   const hasDefinitions =
// //     Array.isArray(studyMaterial.importantDefinitions) && studyMaterial.importantDefinitions.length > 0
// //   const hasExamPoints = Array.isArray(studyMaterial.examPoints) && studyMaterial.examPoints.length > 0
// //   const hasFlashcards = Array.isArray(studyMaterial.flashcards) && studyMaterial.flashcards.length > 0
// //   const hasSummaryContent =
// //     studyMaterial.summary || studyMaterial.chapterOverview || studyMaterial.simpleExplanation

// //   const generateLabel =
// //     book.studyMaterialStatus === 'completed' ? 'Regenerate Study Material' : 'Generate Study Material'

// //   return (
// //     <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
// //       <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
// //         <BookSidebar book={book} />

// //         <div className="space-y-6">
// //           {isProcessingBook && (
// //             <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
// //               {book.processingStatus === 'failed'
// //                 ? 'This textbook could not be processed, so study material cannot be generated.'
// //                 : 'This textbook is still being processed. Please check back shortly.'}
// //             </div>
// //           )}

// //           <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900">
// //             <div>
// //               <p className="text-sm font-medium text-stone-900 dark:text-stone-100">
// //                 Study material status:{' '}
// //                 <span className="capitalize">{book.studyMaterialStatus.replace('_', ' ')}</span>
// //               </p>
// //               {book.studyMaterialStatus === 'failed' && book.studyMaterialError && (
// //                 <p className="mt-1 text-xs text-red-600">{book.studyMaterialError}</p>
// //               )}
// //               {book.studyMaterialGeneratedAt && (
// //                 <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
// //                   Last generated: {new Date(book.studyMaterialGeneratedAt).toLocaleString()}
// //                 </p>
// //               )}
// //             </div>

// //             <button
// //               type="button"
// //               onClick={handleGenerate}
// //               disabled={isProcessingBook || isGenerating || book.studyMaterialStatus === 'generating'}
// //               className="flex items-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 disabled:cursor-not-allowed disabled:opacity-60"
// //             >
// //               {book.studyMaterialStatus === 'completed' ? (
// //                 <RotateCcw className="h-4 w-4" aria-hidden="true" />
// //               ) : (
// //                 <Sparkles className="h-4 w-4" aria-hidden="true" />
// //               )}
// //               {isGenerating || book.studyMaterialStatus === 'generating'
// //                 ? 'Generating...'
// //                 : generateLabel}
// //             </button>
// //           </div>

// //           {!isProcessingBook && (
// //             <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900">
// //               <div>
// //                 <p className="text-sm font-medium text-stone-900 dark:text-stone-100">
// //                   Ready to test yourself?
// //                 </p>
// //                 <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
// //                   Generate an AI quiz from this textbook and check your understanding.
// //                 </p>
// //               </div>

// //               <div className="flex flex-wrap gap-3">
// //                 <button
// //                   type="button"
// //                   onClick={() =>
// //                     navigate('/ask-teacher', { state: { bookId: book._id, bookTitle: book.title } })
// //                   }
// //                   className="flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-amber-100 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100"
// //                 >
// //                   Ask Mr. AI
// //                 </button>

// //                 <button
// //                   type="button"
// //                   onClick={() =>
// //                     navigate('/quiz', { state: { bookId: book._id, bookTitle: book.title } })
// //                   }
// //                   className="flex items-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
// //                 >
// //                   Take Quiz
// //                 </button>
// //               </div>
// //             </div>
// //           )}

// //           {book.studyMaterialStatus === 'not_generated' && !isGenerating && (
// //             <div className="rounded-2xl border border-dashed border-amber-300 bg-orange-50 p-6 text-center text-sm text-stone-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300">
// //               No study material yet. Click "Generate Study Material" to build a summary, key
// //               concepts, and flashcards from this textbook.
// //             </div>
// //           )}

// //           {hasSummaryContent && (
// //             <div className="space-y-3">
// //               <div className="flex items-center justify-between">
// //                 <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">
// //                   Summary
// //                 </h2>
// //                 <SpeakButton
// //                   label="Listen to Summary"
// //                   token={token}
// //                   onGenerate={() => speakSummary(book._id, token)}
// //                 />
// //               </div>
// //               <SummaryCard studyMaterial={studyMaterial} />
// //             </div>
// //           )}

// //           {(hasKeyConcepts || hasDefinitions || hasExamPoints) && (
// //             <ConceptCard
// //               keyConcepts={studyMaterial.keyConcepts}
// //               importantDefinitions={studyMaterial.importantDefinitions}
// //               examPoints={studyMaterial.examPoints}
// //             />
// //           )}

// //           {hasFlashcards && (
// //             <div>
// //               <h2 className="mb-3 text-lg font-semibold text-stone-900 dark:text-stone-100">
// //                 Flashcards
// //               </h2>
// //               <div className="grid gap-4 sm:grid-cols-2">
// //                 {studyMaterial.flashcards.map((card, index) => (
// //                   <Flashcard
// //                     key={`${card.question}-${index}`}
// //                     question={card.question}
// //                     answer={card.answer}
// //                   />
// //                 ))}
// //               </div>
// //             </div>
// //           )}
// //         </div>
// //       </div>
// //     </div>
// //   )
// // }

// // export default StudyRoom








// import { useEffect, useState, useCallback } from 'react'
// import { useParams, Link, useNavigate } from 'react-router-dom'
// import toast from 'react-hot-toast'
// import { BookOpen, Sparkles, RotateCcw, AlertTriangle } from 'lucide-react'
// import { useAuth } from '../hooks/useAuth.js'
// import { getBookById, generateStudyMaterial } from '../services/bookService.js'
// import BookSidebar from '../components/study/BookSidebar.jsx'
// import SummaryCard from '../components/study/SummaryCard.jsx'
// import ConceptCard from '../components/study/ConceptCard.jsx'
// import Flashcard from '../components/study/Flashcard.jsx'
// import SpeakButton from '../components/voice/SpeakButton.jsx'
// import { speakSummary } from '../services/voiceService.js'
// import NotesViewer from '../components/pdf/NotesViewer.jsx'
// import DownloadButton from '../components/pdf/DownloadButton.jsx'

// function StudyRoom() {
//   const { bookId } = useParams()
//   const { token } = useAuth()
//   const navigate = useNavigate()

//   const [book, setBook] = useState(null)
//   const [loading, setLoading] = useState(Boolean(bookId))
//   const [fetchError, setFetchError] = useState('')
//   const [isGenerating, setIsGenerating] = useState(false)

//   const loadBook = useCallback(async () => {
//     if (!bookId || !token) return

//     setLoading(true)
//     setFetchError('')

//     try {
//       const data = await getBookById(bookId, token)
//       setBook(data.book)
//     } catch (error) {
//       setFetchError(error.message || 'Unable to load this textbook.')
//     } finally {
//       setLoading(false)
//     }
//   }, [bookId, token])

//   useEffect(() => {
//     loadBook()
//   }, [loadBook])

//   const handleGenerate = async () => {
//     if (!bookId || !token || isGenerating) return

//     setIsGenerating(true)

//     try {
//       const data = await generateStudyMaterial(bookId, token)
//       toast.success(data.message || 'Study material generated successfully')
//       await loadBook()
//     } catch (error) {
//       toast.error(error.message || 'Unable to generate study material')
//     } finally {
//       setIsGenerating(false)
//     }
//   }

//   if (!bookId) {
//     return (
//       <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-3 px-4 text-center">
//         <BookOpen className="h-10 w-10 text-amber-800" aria-hidden="true" />
//         <h1 className="text-xl font-bold text-stone-900 dark:text-stone-100">
//           No textbook selected
//         </h1>
//         <p className="text-sm text-stone-600 dark:text-stone-400">
//           Open a textbook from your uploads to view its Study Room.
//         </p>
//         <Link
//           to="/upload"
//           className="mt-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
//         >
//           Go to Upload Book
//         </Link>
//       </div>
//     )
//   }

//   if (loading) {
//     return (
//       <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-stone-700 dark:text-stone-300">
//         <BookOpen className="h-10 w-10 animate-pulse text-amber-800" aria-hidden="true" />
//         <p className="text-sm font-medium">Loading your textbook...</p>
//       </div>
//     )
//   }

//   if (fetchError) {
//     return (
//       <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-3 px-4 text-center">
//         <AlertTriangle className="h-10 w-10 text-red-600" aria-hidden="true" />
//         <h1 className="text-xl font-bold text-stone-900 dark:text-stone-100">
//           Could not load this textbook
//         </h1>
//         <p className="text-sm text-stone-600 dark:text-stone-400">{fetchError}</p>
//         <button
//           type="button"
//           onClick={loadBook}
//           className="mt-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
//         >
//           Try Again
//         </button>
//       </div>
//     )
//   }

//   if (!book) {
//     return null
//   }

//   const isProcessingBook = book.processingStatus !== 'completed'
//   const studyMaterial = book.studyMaterial || {}
//   const hasKeyConcepts = Array.isArray(studyMaterial.keyConcepts) && studyMaterial.keyConcepts.length > 0
//   const hasDefinitions =
//     Array.isArray(studyMaterial.importantDefinitions) && studyMaterial.importantDefinitions.length > 0
//   const hasExamPoints = Array.isArray(studyMaterial.examPoints) && studyMaterial.examPoints.length > 0
//   const hasFlashcards = Array.isArray(studyMaterial.flashcards) && studyMaterial.flashcards.length > 0
//   const hasSummaryContent =
//     studyMaterial.summary || studyMaterial.chapterOverview || studyMaterial.simpleExplanation

//   const generateLabel =
//     book.studyMaterialStatus === 'completed' ? 'Regenerate Study Material' : 'Generate Study Material'

//   return (
//     <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
//       <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
//         <BookSidebar book={book} />

//         <div className="space-y-6">
//           {isProcessingBook && (
//             <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
//               {book.processingStatus === 'failed'
//                 ? 'This textbook could not be processed, so study material cannot be generated.'
//                 : 'This textbook is still being processed. Please check back shortly.'}
//             </div>
//           )}

//           <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900">
//             <div>
//               <p className="text-sm font-medium text-stone-900 dark:text-stone-100">
//                 Study material status:{' '}
//                 <span className="capitalize">{book.studyMaterialStatus.replace('_', ' ')}</span>
//               </p>
//               {book.studyMaterialStatus === 'failed' && book.studyMaterialError && (
//                 <p className="mt-1 text-xs text-red-600">{book.studyMaterialError}</p>
//               )}
//               {book.studyMaterialGeneratedAt && (
//                 <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
//                   Last generated: {new Date(book.studyMaterialGeneratedAt).toLocaleString()}
//                 </p>
//               )}
//             </div>

//             <button
//               type="button"
//               onClick={handleGenerate}
//               disabled={isProcessingBook || isGenerating || book.studyMaterialStatus === 'generating'}
//               className="flex items-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 disabled:cursor-not-allowed disabled:opacity-60"
//             >
//               {book.studyMaterialStatus === 'completed' ? (
//                 <RotateCcw className="h-4 w-4" aria-hidden="true" />
//               ) : (
//                 <Sparkles className="h-4 w-4" aria-hidden="true" />
//               )}
//               {isGenerating || book.studyMaterialStatus === 'generating'
//                 ? 'Generating...'
//                 : generateLabel}
//             </button>
//           </div>

//           {!isProcessingBook && (
//             <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900">
//               <div>
//                 <p className="text-sm font-medium text-stone-900 dark:text-stone-100">
//                   Ready to test yourself?
//                 </p>
//                 <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
//                   Generate an AI quiz from this textbook and check your understanding.
//                 </p>
//               </div>

//               <div className="flex flex-wrap gap-3">
//                 <button
//                   type="button"
//                   onClick={() =>
//                     navigate('/ask-teacher', { state: { bookId: book._id, bookTitle: book.title } })
//                   }
//                   className="flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-amber-100 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100"
//                 >
//                   Ask Mr. AI
//                 </button>

//                 <button
//                   type="button"
//                   onClick={() =>
//                     navigate('/quiz', { state: { bookId: book._id, bookTitle: book.title } })
//                   }
//                   className="flex items-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
//                 >
//                   Take Quiz
//                 </button>
//               </div>
//             </div>
//           )}

//           {/* --- Phase 11.3 Part 2: AI Notes section --- */}
//           {!isProcessingBook && <NotesViewer bookId={book._id} />}
//           {/* --- End Phase 11.3 Part 2 --- */}

//           {book.studyMaterialStatus === 'not_generated' && !isGenerating && (
//             <div className="rounded-2xl border border-dashed border-amber-300 bg-orange-50 p-6 text-center text-sm text-stone-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300">
//               No study material yet. Click "Generate Study Material" to build a summary, key
//               concepts, and flashcards from this textbook.
//             </div>
//           )}

//           {hasSummaryContent && (
//             <div className="space-y-3">
//               <div className="flex flex-wrap items-center justify-between gap-2">
//                 <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-100">
//                   Summary
//                 </h2>
//                 <div className="flex flex-wrap items-center gap-2">
//                   <SpeakButton
//                     label="Listen to Summary"
//                     token={token}
//                     onGenerate={() => speakSummary(book._id, token)}
//                   />
//                   {/* --- Phase 11.3 Part 2: Download Study Summary PDF --- */}
//                   <DownloadButton type="summary" id={book._id} label="Download PDF" />
//                   {/* --- End Phase 11.3 Part 2 --- */}
//                 </div>
//               </div>
//               <SummaryCard studyMaterial={studyMaterial} />
//             </div>
//           )}

//           {(hasKeyConcepts || hasDefinitions || hasExamPoints) && (
//             <ConceptCard
//               keyConcepts={studyMaterial.keyConcepts}
//               importantDefinitions={studyMaterial.importantDefinitions}
//               examPoints={studyMaterial.examPoints}
//             />
//           )}

//           {hasFlashcards && (
//             <div>
//               <h2 className="mb-3 text-lg font-semibold text-stone-900 dark:text-stone-100">
//                 Flashcards
//               </h2>
//               <div className="grid gap-4 sm:grid-cols-2">
//                 {studyMaterial.flashcards.map((card, index) => (
//                   <Flashcard
//                     key={`${card.question}-${index}`}
//                     question={card.question}
//                     answer={card.answer}
//                   />
//                 ))}
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   )
// }

// export default StudyRoom






import { useEffect, useState, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { BookOpen, Sparkles, RotateCcw, AlertTriangle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'
import { getBookById, generateStudyMaterial } from '../services/bookService.js'
import BookSidebar from '../components/study/BookSidebar.jsx'
import SummaryCard from '../components/study/SummaryCard.jsx'
import ConceptCard from '../components/study/ConceptCard.jsx'
import Flashcard from '../components/study/Flashcard.jsx'
import SpeakButton from '../components/voice/SpeakButton.jsx'
import { speakSummary } from '../services/voiceService.js'
import NotesViewer from '../components/pdf/NotesViewer.jsx'
import DownloadButton from '../components/pdf/DownloadButton.jsx'

function StudyRoom() {
  const { bookId } = useParams()
  const { token } = useAuth()
  const navigate = useNavigate()

  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(Boolean(bookId))
  const [fetchError, setFetchError] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  const loadBook = useCallback(async () => {
    if (!bookId || !token) return

    setLoading(true)
    setFetchError('')

    try {
      const data = await getBookById(bookId, token)
      setBook(data.book)
    } catch (error) {
      setFetchError(error.message || 'Unable to load this textbook.')
    } finally {
      setLoading(false)
    }
  }, [bookId, token])

  useEffect(() => {
    loadBook()
  }, [loadBook])

  const handleGenerate = async () => {
    if (!bookId || !token || isGenerating) return

    setIsGenerating(true)

    try {
      const data = await generateStudyMaterial(bookId, token)
      toast.success(data.message || 'Study material generated successfully')
      await loadBook()
    } catch (error) {
      toast.error(error.message || 'Unable to generate study material')
    } finally {
      setIsGenerating(false)
    }
  }

  if (!bookId) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-3 px-4 text-center">
        <BookOpen className="h-10 w-10 text-amber-800" aria-hidden="true" />
        <h1 className="text-xl font-bold text-stone-900">
          No textbook selected
        </h1>
        <p className="text-sm text-stone-600">
          Open a textbook from your uploads to view its Study Room.
        </p>
        <Link
          to="/upload"
          className="mt-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
        >
          Go to Upload Book
        </Link>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-stone-700">
        <BookOpen className="h-10 w-10 animate-pulse text-amber-800" aria-hidden="true" />
        <p className="text-sm font-medium">Loading your textbook...</p>
      </div>
    )
  }

  if (fetchError) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-2xl flex-col items-center justify-center gap-3 px-4 text-center">
        <AlertTriangle className="h-10 w-10 text-red-600" aria-hidden="true" />
        <h1 className="text-xl font-bold text-stone-900">
          Could not load this textbook
        </h1>
        <p className="text-sm text-stone-600">{fetchError}</p>
        <button
          type="button"
          onClick={loadBook}
          className="mt-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
        >
          Try Again
        </button>
      </div>
    )
  }

  if (!book) {
    return null
  }

  const isProcessingBook = book.processingStatus !== 'completed'
  const studyMaterial = book.studyMaterial || {}
  const hasKeyConcepts = Array.isArray(studyMaterial.keyConcepts) && studyMaterial.keyConcepts.length > 0
  const hasDefinitions =
    Array.isArray(studyMaterial.importantDefinitions) && studyMaterial.importantDefinitions.length > 0
  const hasExamPoints = Array.isArray(studyMaterial.examPoints) && studyMaterial.examPoints.length > 0
  const hasFlashcards = Array.isArray(studyMaterial.flashcards) && studyMaterial.flashcards.length > 0
  const hasSummaryContent =
    studyMaterial.summary || studyMaterial.chapterOverview || studyMaterial.simpleExplanation

  const generateLabel =
    book.studyMaterialStatus === 'completed' ? 'Regenerate Study Material' : 'Generate Study Material'

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <BookSidebar book={book} />

        <div className="space-y-6">
          {isProcessingBook && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
              {book.processingStatus === 'failed'
                ? 'This textbook could not be processed, so study material cannot be generated.'
                : 'This textbook is still being processed. Please check back shortly.'}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900">
            <div>
              <p className="text-sm font-medium text-stone-900 dark:text-stone-100">
                Study material status:{' '}
                <span className="capitalize">{book.studyMaterialStatus.replace('_', ' ')}</span>
              </p>
              {book.studyMaterialStatus === 'failed' && book.studyMaterialError && (
                <p className="mt-1 text-xs text-red-600">{book.studyMaterialError}</p>
              )}
              {book.studyMaterialGeneratedAt && (
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                  Last generated: {new Date(book.studyMaterialGeneratedAt).toLocaleString()}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={isProcessingBook || isGenerating || book.studyMaterialStatus === 'generating'}
              className="flex items-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {book.studyMaterialStatus === 'completed' ? (
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              {isGenerating || book.studyMaterialStatus === 'generating'
                ? 'Generating...'
                : generateLabel}
            </button>
          </div>

          {!isProcessingBook && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900">
              <div>
                <p className="text-sm font-medium text-stone-900 dark:text-stone-100">
                  Ready to test yourself?
                </p>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                  Generate an AI quiz from this textbook and check your understanding.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    navigate('/ask-teacher', { state: { bookId: book._id, bookTitle: book.title } })
                  }
                  className="flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-amber-100 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100"
                >
                  Ask Mr. AI
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate('/quiz', { state: { bookId: book._id, bookTitle: book.title } })
                  }
                  className="flex items-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900"
                >
                  Take Quiz
                </button>
              </div>
            </div>
          )}

          {/* --- Phase 11.3 Part 2: AI Notes section --- */}
          {!isProcessingBook && <NotesViewer bookId={book._id} />}
          {/* --- End Phase 11.3 Part 2 --- */}

          {book.studyMaterialStatus === 'not_generated' && !isGenerating && (
            <div className="rounded-2xl border border-dashed border-amber-300 bg-orange-50 p-6 text-center text-sm text-stone-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300">
              No study material yet. Click "Generate Study Material" to build a summary, key
              concepts, and flashcards from this textbook.
            </div>
          )}

          {hasSummaryContent && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-stone-900">
                  Summary
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <SpeakButton
                    label="Listen to Summary"
                    token={token}
                    onGenerate={() => speakSummary(book._id, token)}
                  />
                  {/* --- Phase 11.3 Part 2: Download Study Summary PDF --- */}
                  <DownloadButton type="summary" id={book._id} label="Download PDF" />
                  {/* --- End Phase 11.3 Part 2 --- */}
                </div>
              </div>
              <SummaryCard studyMaterial={studyMaterial} />
            </div>
          )}

          {(hasKeyConcepts || hasDefinitions || hasExamPoints) && (
            <ConceptCard
              keyConcepts={studyMaterial.keyConcepts}
              importantDefinitions={studyMaterial.importantDefinitions}
              examPoints={studyMaterial.examPoints}
            />
          )}

          {hasFlashcards && (
            <div>
              <h2 className="mb-3 text-lg font-semibold text-stone-900">
                Flashcards
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {studyMaterial.flashcards.map((card, index) => (
                  <Flashcard
                    key={`${card.question}-${index}`}
                    question={card.question}
                    answer={card.answer}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default StudyRoom
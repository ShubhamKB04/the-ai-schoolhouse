import { useNavigate } from 'react-router-dom'
import { FileText, BookOpen, MessageCircle, ClipboardList, Trash2, Clock, AlertTriangle } from 'lucide-react'
import { formatFileSize } from '../../utils/formatFileSize.js'

const STATUS_LABELS = {
  uploaded: 'Uploaded',
  processing: 'Processing',
  completed: 'Ready',
  failed: 'Failed',
}

function BookCard({ book, onDeleteRequest }) {
  const navigate = useNavigate()
  const isReady = book.processingStatus === 'completed'
  const isFailed = book.processingStatus === 'failed'

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-amber-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-start gap-2">
            <FileText className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" aria-hidden="true" />
            <h3 className="break-words text-sm font-semibold text-stone-900 dark:text-stone-100">
              {book.title}
            </h3>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
              isReady
                ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
                : isFailed
                ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
            }`}
          >
            {isFailed && <AlertTriangle className="h-3 w-3" aria-hidden="true" />}
            {!isReady && !isFailed && <Clock className="h-3 w-3" aria-hidden="true" />}
            {STATUS_LABELS[book.processingStatus] || book.processingStatus}
          </span>
        </div>

        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
          <div>
            <dt className="sr-only">File type</dt>
            <dd className="uppercase">{book.fileType}</dd>
          </div>
          <div>
            <dt className="sr-only">File size</dt>
            <dd>{formatFileSize(book.fileSize)}</dd>
          </div>
          <div className="col-span-2">
            <dt className="sr-only">Uploaded</dt>
            <dd>Uploaded {new Date(book.uploadedAt).toLocaleDateString()}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => navigate(`/study-room/${book.bookId}`)}
          disabled={!isReady}
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-800 px-3 py-1.5 text-xs font-semibold text-amber-50 transition hover:bg-amber-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Continue Studying
        </button>

        <button
          type="button"
          onClick={() =>
            navigate('/ask-teacher', { state: { bookId: book.bookId, bookTitle: book.title } })
          }
          disabled={!isReady}
          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Ask Mr. AI
        </button>

        <button
          type="button"
          onClick={() =>
            navigate('/quiz', { state: { bookId: book.bookId, bookTitle: book.title } })
          }
          disabled={!isReady}
          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100"
        >
          <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
          Take Quiz
        </button>

        <button
          type="button"
          onClick={() => onDeleteRequest(book)}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 dark:border-red-900 dark:bg-stone-800 dark:text-red-400 dark:hover:bg-red-950"
          aria-label={`Delete ${book.title}`}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Delete
        </button>
      </div>
    </div>
  )
}

export default BookCard
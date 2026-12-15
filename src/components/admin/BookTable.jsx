import { useCallback, useEffect, useState } from 'react'
import { Search, Trash2, Eye, ChevronLeft, ChevronRight, X, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../hooks/useAuth.js'
import { getBooks, deleteBookAdmin } from '../../services/adminService.js'
import ConfirmDialog from './ConfirmDialog.jsx'

const statusOptions = [
  { value: '', label: 'All statuses' },
  { value: 'uploaded', label: 'Uploaded' },
  { value: 'processing', label: 'Processing' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
]

const statusBadgeClasses = {
  uploaded: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  processing: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  failed: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
}

const formatFileSize = (bytes) => {
  if (bytes === null || bytes === undefined) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function BookTable() {
  const { token } = useAuth()

  const [books, setBooks] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')

  const [viewBook, setViewBook] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadBooks = useCallback(
    async (page = 1) => {
      if (!token) return

      setIsLoading(true)
      setError('')

      try {
        const data = await getBooks(token, { page, limit: pagination.limit, search, status })
        setBooks(data.books)
        setPagination(data.pagination)
      } catch (err) {
        setError(err.message || 'Could not load textbooks.')
      } finally {
        setIsLoading(false)
      }
    },
    [token, search, status, pagination.limit]
  )

  useEffect(() => {
    loadBooks(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, search, status])

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(searchInput.trim())
    }, 400)

    return () => clearTimeout(timeout)
  }, [searchInput])

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return

    setIsDeleting(true)

    try {
      await deleteBookAdmin(deleteTarget._id, token)
      toast.success('Textbook deleted successfully.')
      setDeleteTarget(null)
      loadBooks(books.length === 1 && pagination.page > 1 ? pagination.page - 1 : pagination.page)
    } catch (err) {
      toast.error(err.message || 'Could not delete this textbook.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by title or file name..."
            className="w-full rounded-xl border border-amber-300 bg-white py-2.5 pl-9 pr-3 text-sm text-stone-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-amber-300 bg-white px-3 py-2.5 text-sm text-stone-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => loadBooks(pagination.page)}
            aria-label="Refresh"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-amber-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-amber-200 bg-white dark:border-stone-800 dark:bg-stone-900">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-amber-200 bg-amber-50 text-stone-700 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-300">
            <tr>
              <th className="px-4 py-3 font-semibold">Title</th>
              <th className="px-4 py-3 font-semibold">Owner</th>
              <th className="px-4 py-3 font-semibold">Type</th>
              <th className="px-4 py-3 font-semibold">Size</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Uploaded</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-100 dark:divide-stone-800">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <tr key={index}>
                  <td colSpan={7} className="px-4 py-3">
                    <div className="h-5 w-full animate-pulse rounded bg-amber-100 dark:bg-stone-800" />
                  </td>
                </tr>
              ))
            ) : error ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-sm text-red-600 dark:text-red-400">
                  {error}
                </td>
              </tr>
            ) : books.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-sm text-stone-500 dark:text-stone-400">
                  No textbooks found.
                </td>
              </tr>
            ) : (
              books.map((b) => (
                <tr key={b._id} className="text-stone-800 dark:text-stone-200">
                  <td className="max-w-[200px] truncate px-4 py-3 font-medium" title={b.title}>
                    {b.title}
                  </td>
                  <td className="px-4 py-3">{b.owner?.name || '—'}</td>
                  <td className="px-4 py-3 uppercase">{b.fileType}</td>
                  <td className="px-4 py-3">{formatFileSize(b.fileSize)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                        statusBadgeClasses[b.processingStatus] ||
                        'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300'
                      }`}
                    >
                      {b.processingStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">{new Date(b.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setViewBook(b)}
                        aria-label={`View ${b.title}`}
                        className="rounded-lg p-2 text-stone-600 transition hover:bg-amber-100 hover:text-amber-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-amber-200"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(b)}
                        aria-label={`Delete ${b.title}`}
                        className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-stone-600 dark:text-stone-400">
          <p>
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} textbooks)
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => loadBooks(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-medium text-stone-700 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Prev
            </button>
            <button
              type="button"
              onClick={() => loadBooks(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-medium text-stone-700 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {viewBook && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-950/50 px-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-stone-900">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">Textbook Details</h2>
              <button
                type="button"
                onClick={() => setViewBook(null)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-stone-500 hover:bg-amber-100 dark:text-stone-400 dark:hover:bg-stone-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-stone-500 dark:text-stone-400">Title</dt>
                <dd className="text-right font-medium text-stone-900 dark:text-stone-100">{viewBook.title}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-stone-500 dark:text-stone-400">Owner</dt>
                <dd className="text-right font-medium text-stone-900 dark:text-stone-100">
                  {viewBook.owner?.name} ({viewBook.owner?.email})
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500 dark:text-stone-400">File Type</dt>
                <dd className="font-medium uppercase text-stone-900 dark:text-stone-100">{viewBook.fileType}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500 dark:text-stone-400">File Size</dt>
                <dd className="font-medium text-stone-900 dark:text-stone-100">{formatFileSize(viewBook.fileSize)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500 dark:text-stone-400">Status</dt>
                <dd className="font-medium capitalize text-stone-900 dark:text-stone-100">{viewBook.processingStatus}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500 dark:text-stone-400">Word Count</dt>
                <dd className="font-medium text-stone-900 dark:text-stone-100">{viewBook.totalWords ?? '—'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500 dark:text-stone-400">Study Material</dt>
                <dd className="font-medium capitalize text-stone-900 dark:text-stone-100">
                  {viewBook.studyMaterialStatus || '—'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500 dark:text-stone-400">Notes</dt>
                <dd className="font-medium capitalize text-stone-900 dark:text-stone-100">{viewBook.notesStatus || '—'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500 dark:text-stone-400">Uploaded</dt>
                <dd className="font-medium text-stone-900 dark:text-stone-100">
                  {new Date(viewBook.createdAt).toLocaleDateString()}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete textbook?"
          message={`This will permanently delete "${deleteTarget.title}" and all related chats, quizzes, flashcards, and bookmarks. This cannot be undone.`}
          isProcessing={isDeleting}
          onCancel={() => !isDeleting && setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  )
}

export default BookTable
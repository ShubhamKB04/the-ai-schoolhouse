import { useCallback, useEffect, useState } from 'react'
import { Search, Trash2, Eye, ChevronLeft, ChevronRight, X, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../hooks/useAuth.js'
import { getUsers, getUserById, deleteUser } from '../../services/adminService.js'
import ConfirmDialog from './ConfirmDialog.jsx'

function UserTable() {
  const { token, user: currentAdmin } = useAuth()

  const [users, setUsers] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')

  const [viewUser, setViewUser] = useState(null)
  const [isViewLoading, setIsViewLoading] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const loadUsers = useCallback(
    async (page = 1) => {
      if (!token) return

      setIsLoading(true)
      setError('')

      try {
        const data = await getUsers(token, { page, limit: pagination.limit, search })
        setUsers(data.users)
        setPagination(data.pagination)
      } catch (err) {
        setError(err.message || 'Could not load students.')
      } finally {
        setIsLoading(false)
      }
    },
    [token, search, pagination.limit]
  )

  useEffect(() => {
    loadUsers(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, search])

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearch(searchInput.trim())
    }, 400)

    return () => clearTimeout(timeout)
  }, [searchInput])

  const handleView = async (userId) => {
    setIsViewLoading(true)
    setViewUser({})

    try {
      const data = await getUserById(userId, token)
      setViewUser(data.user)
    } catch (err) {
      toast.error(err.message || 'Could not load student details.')
      setViewUser(null)
    } finally {
      setIsViewLoading(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return

    setIsDeleting(true)

    try {
      await deleteUser(deleteTarget._id, token)
      toast.success('Student deleted successfully.')
      setDeleteTarget(null)
      loadUsers(users.length === 1 && pagination.page > 1 ? pagination.page - 1 : pagination.page)
    } catch (err) {
      toast.error(err.message || 'Could not delete this student.')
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
            placeholder="Search by name or email..."
            className="w-full rounded-xl border border-amber-300 bg-white py-2.5 pl-9 pr-3 text-sm text-stone-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
          />
        </div>

        <button
          type="button"
          onClick={() => loadUsers(pagination.page)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-amber-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:bg-stone-800"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Refresh
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-amber-200 bg-white dark:border-stone-800 dark:bg-stone-900">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-amber-200 bg-amber-50 text-stone-700 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-300">
            <tr>
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Role</th>
              <th className="px-4 py-3 font-semibold">Books</th>
              <th className="px-4 py-3 font-semibold">Avg. Quiz Score</th>
              <th className="px-4 py-3 font-semibold">Joined</th>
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
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-sm text-stone-500 dark:text-stone-400">
                  No students found.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u._id} className="text-stone-800 dark:text-stone-200">
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3 capitalize">{u.role}</td>
                  <td className="px-4 py-3">{u.bookCount}</td>
                  <td className="px-4 py-3">
                    {u.averageQuizScore === null ? '—' : `${u.averageQuizScore}%`}
                  </td>
                  <td className="px-4 py-3">{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleView(u._id)}
                        aria-label={`View ${u.name}`}
                        className="rounded-lg p-2 text-stone-600 transition hover:bg-amber-100 hover:text-amber-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-amber-200"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </button>
                      {u._id !== currentAdmin?._id && u.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(u)}
                          aria-label={`Delete ${u.name}`}
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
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
            Page {pagination.page} of {pagination.totalPages} ({pagination.total} students)
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => loadUsers(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-medium text-stone-700 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Prev
            </button>
            <button
              type="button"
              onClick={() => loadUsers(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-medium text-stone-700 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {viewUser && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-950/50 px-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-stone-900">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">Student Details</h2>
              <button
                type="button"
                onClick={() => setViewUser(null)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-stone-500 hover:bg-amber-100 dark:text-stone-400 dark:hover:bg-stone-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {isViewLoading ? (
              <div className="mt-4 space-y-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-4 w-full animate-pulse rounded bg-amber-100 dark:bg-stone-800" />
                ))}
              </div>
            ) : viewUser?._id ? (
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-stone-500 dark:text-stone-400">Name</dt>
                  <dd className="font-medium text-stone-900 dark:text-stone-100">{viewUser.name}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500 dark:text-stone-400">Email</dt>
                  <dd className="font-medium text-stone-900 dark:text-stone-100">{viewUser.email}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500 dark:text-stone-400">Role</dt>
                  <dd className="font-medium capitalize text-stone-900 dark:text-stone-100">{viewUser.role}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500 dark:text-stone-400">Joined</dt>
                  <dd className="font-medium text-stone-900 dark:text-stone-100">
                    {new Date(viewUser.createdAt).toLocaleDateString()}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500 dark:text-stone-400">Books</dt>
                  <dd className="font-medium text-stone-900 dark:text-stone-100">{viewUser.stats?.bookCount}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500 dark:text-stone-400">Quiz Attempts</dt>
                  <dd className="font-medium text-stone-900 dark:text-stone-100">{viewUser.stats?.quizAttempts}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500 dark:text-stone-400">Avg. Quiz Score</dt>
                  <dd className="font-medium text-stone-900 dark:text-stone-100">
                    {viewUser.stats?.averageQuizScore === null ? '—' : `${viewUser.stats?.averageQuizScore}%`}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500 dark:text-stone-400">Study Streak</dt>
                  <dd className="font-medium text-stone-900 dark:text-stone-100">
                    {viewUser.stats?.studyStreak
                      ? `${viewUser.stats.studyStreak.currentStreak} days (best ${viewUser.stats.studyStreak.longestStreak})`
                      : '—'}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-4 text-sm text-red-600 dark:text-red-400">Could not load student details.</p>
            )}
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete student?"
          message={`This will permanently delete ${deleteTarget.name} and all their books, quizzes, flashcards, and study data. This cannot be undone.`}
          isProcessing={isDeleting}
          onCancel={() => !isDeleting && setDeleteTarget(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  )
}

export default UserTable
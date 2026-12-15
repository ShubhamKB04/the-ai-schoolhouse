import { useNavigate } from 'react-router-dom'
import { ClipboardList } from 'lucide-react'
import EmptyState from './EmptyState.jsx'

function QuizHistory({ history }) {
  const navigate = useNavigate()

  if (!history || history.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No quizzes taken yet"
        description="Take a quiz from any ready textbook to see your history here."
      />
    )
  }

  return (
    <ul className="space-y-3">
      {history.map((item) => (
        <li
          key={item.resultId}
          className="rounded-2xl border border-amber-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-stone-900 dark:text-stone-100">
                {item.bookTitle}
              </p>
              <p className="mt-1 text-xs capitalize text-stone-500 dark:text-stone-400">
                {item.difficulty} difficulty &middot; {new Date(item.submittedAt).toLocaleDateString()}
              </p>
            </div>
            <p className="text-sm font-bold text-stone-900 dark:text-stone-100">
              {item.score}/{item.totalQuestions}{' '}
              <span className="font-normal text-stone-500 dark:text-stone-400">
                ({item.percentage}%)
              </span>
            </p>
          </div>

          <div className="mt-3 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => navigate('/result', { state: { resultId: item.resultId } })}
              className="text-xs font-semibold text-amber-800 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
            >
              View Result
            </button>
            <button
              type="button"
              onClick={() =>
                navigate('/quiz', { state: { bookId: item.bookId, bookTitle: item.bookTitle } })
              }
              className="text-xs font-semibold text-amber-800 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
            >
              Retake Quiz
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default QuizHistory
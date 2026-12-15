import { useNavigate } from 'react-router-dom'
import { Target } from 'lucide-react'
import EmptyState from './EmptyState.jsx'

function WeakTopics({ topics }) {
  const navigate = useNavigate()

  if (!topics || topics.length === 0) {
    return (
      <EmptyState
        icon={Target}
        title="No weak topics yet"
        description="Complete more quizzes to discover your weak topics."
      />
    )
  }

  return (
    <ul className="space-y-3">
      {topics.map((topic) => (
        <li
          key={topic.topic}
          className="rounded-2xl border border-amber-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">{topic.topic}</p>
            <p className="text-sm font-bold text-stone-900 dark:text-stone-100">
              {topic.accuracy}%{' '}
              <span className="font-normal text-stone-500 dark:text-stone-400">accuracy</span>
            </p>
          </div>
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            {topic.incorrectAnswers} incorrect out of {topic.attempts} attempts
          </p>
          <button
            type="button"
            onClick={() => navigate('/study')}
            className="mt-3 text-xs font-semibold text-amber-800 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
          >
            Review this topic in Study Room
          </button>
        </li>
      ))}
    </ul>
  )
}

export default WeakTopics
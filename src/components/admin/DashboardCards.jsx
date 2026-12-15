import { Users, BookOpen, HelpCircle, ClipboardCheck, Layers, Percent } from 'lucide-react'

const cardConfig = [
  { key: 'totalStudents', label: 'Total Students', icon: Users },
  { key: 'totalBooks', label: 'Total Books', icon: BookOpen },
  { key: 'totalQuizzes', label: 'Total Quizzes', icon: HelpCircle },
  { key: 'totalQuizAttempts', label: 'Total Quiz Attempts', icon: ClipboardCheck },
  { key: 'totalFlashcards', label: 'Total Flashcards', icon: Layers },
  { key: 'averageQuizScore', label: 'Average Quiz Score', icon: Percent, suffix: '%' },
]

function DashboardCards({ analytics, isLoading }) {
  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cardConfig.map((card) => (
          <div
            key={card.key}
            className="h-24 animate-pulse rounded-2xl border border-amber-200 bg-white dark:border-stone-800 dark:bg-stone-900"
          />
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cardConfig.map(({ key, label, icon: Icon, suffix }) => {
        const rawValue = analytics?.[key]
        const displayValue =
          rawValue === null || rawValue === undefined ? '—' : `${rawValue}${suffix || ''}`

        return (
          <div
            key={key}
            className="flex items-center gap-4 rounded-2xl border border-amber-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900"
          >
            <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-amber-100 dark:bg-stone-800">
              <Icon className="h-5 w-5 text-amber-800 dark:text-amber-500" aria-hidden="true" />
            </span>
            <div>
              <p className="text-2xl font-bold text-stone-900 dark:text-stone-100">{displayValue}</p>
              <p className="text-sm text-stone-600 dark:text-stone-400">{label}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default DashboardCards
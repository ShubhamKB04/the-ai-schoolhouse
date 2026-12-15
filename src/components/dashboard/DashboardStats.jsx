import { BookOpen, MessageSquare, ClipboardList, TrendingUp, Trophy } from 'lucide-react'

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-amber-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900">
      <div className="flex items-center gap-2 text-stone-500 dark:text-stone-400">
        <Icon className="h-4 w-4 text-amber-800" aria-hidden="true" />
        <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
      </div>
      <p className="mt-2 text-2xl font-bold text-stone-900 dark:text-stone-100">{value}</p>
    </div>
  )
}

function DashboardStats({ stats }) {
  const items = [
    { icon: BookOpen, label: 'Uploaded Books', value: stats.totalBooks },
    { icon: MessageSquare, label: 'Total Chats', value: stats.totalChats },
    { icon: ClipboardList, label: 'Quizzes Completed', value: stats.totalQuizzes },
    { icon: TrendingUp, label: 'Average Score', value: `${stats.averageScore}%` },
    { icon: Trophy, label: 'Best Score', value: `${stats.bestScore}%` },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" aria-label="Study statistics">
      {items.map((item) => (
        <StatCard key={item.label} {...item} />
      ))}
    </div>
  )
}

export default DashboardStats
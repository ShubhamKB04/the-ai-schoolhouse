import { useCallback, useEffect, useState } from 'react'
import { AlertTriangle, MessageSquare, HelpCircle, Layers, FileText, Mic } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'
import { getReports, getAiUsage } from '../../services/adminService.js'

const seriesConfig = [
  { key: 'userGrowth', label: 'User Growth', color: 'bg-amber-700 dark:bg-amber-500' },
  { key: 'bookUploads', label: 'Book Uploads', color: 'bg-blue-600 dark:bg-blue-500' },
  { key: 'quizActivity', label: 'Quiz Activity', color: 'bg-green-600 dark:bg-green-500' },
]

function MiniBarChart({ data, color }) {
  if (!data || data.length === 0) {
    return <p className="text-sm text-stone-500 dark:text-stone-400">No activity in the last 30 days.</p>
  }

  const max = Math.max(...data.map((d) => d.count), 1)

  return (
    <div className="flex h-24 items-end gap-1">
      {data.map((point) => (
        <div key={point.date} className="group relative flex-1">
          <div
            className={`w-full rounded-t ${color}`}
            style={{ height: `${Math.max((point.count / max) * 100, 4)}%` }}
          />
          <div className="pointer-events-none absolute -top-8 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-stone-900 px-2 py-1 text-xs text-white group-hover:block dark:bg-stone-700">
            {point.date}: {point.count}
          </div>
        </div>
      ))}
    </div>
  )
}

const aiUsageCards = [
  { key: 'chatQuestions', label: 'Chat Questions', icon: MessageSquare },
  { key: 'quizGenerations', label: 'Quiz Generations', icon: HelpCircle },
  { key: 'flashcardGenerations', label: 'Flashcard Generations', icon: Layers },
  { key: 'studyMaterialGenerations', label: 'Study Material Generations', icon: FileText },
  { key: 'notesGenerations', label: 'Notes Generations', icon: FileText },
  { key: 'voiceUsage', label: 'Voice Usage', icon: Mic },
]

function Analytics() {
  const { token } = useAuth()

  const [reports, setReports] = useState(null)
  const [aiUsage, setAiUsage] = useState(null)
  const [notTracked, setNotTracked] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const loadAnalytics = useCallback(async () => {
    if (!token) return

    setIsLoading(true)
    setError('')

    try {
      const [reportsData, aiUsageData] = await Promise.all([getReports(token), getAiUsage(token)])
      setReports(reportsData.reports)
      setAiUsage(aiUsageData.aiUsage)
      setNotTracked([...(reportsData.notTracked || []), ...(aiUsageData.notTracked || [])])
    } catch (err) {
      setError(err.message || 'Could not load analytics.')
    } finally {
      setIsLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadAnalytics()
  }, [loadAnalytics])

  if (isLoading) {
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-40 animate-pulse rounded-2xl border border-amber-200 bg-white dark:border-stone-800 dark:bg-stone-900"
          />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-amber-200 bg-white p-8 text-center dark:border-stone-800 dark:bg-stone-900">
        <AlertTriangle className="h-8 w-8 text-red-600 dark:text-red-400" aria-hidden="true" />
        <p className="text-sm text-stone-600 dark:text-stone-400">{error}</p>
        <button
          type="button"
          onClick={loadAnalytics}
          className="mt-1 rounded-xl bg-amber-800 px-4 py-2 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 dark:bg-amber-600 dark:hover:bg-amber-700"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-4 lg:grid-cols-2">
        {seriesConfig.map(({ key, label, color }) => (
          <div
            key={key}
            className="rounded-2xl border border-amber-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900"
          >
            <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">{label}</h3>
            <p className="mb-3 text-xs text-stone-500 dark:text-stone-400">Last 30 days</p>
            <MiniBarChart data={reports?.[key]} color={color} />
          </div>
        ))}

        <div className="rounded-2xl border border-amber-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
          <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">AI Activity — Chat Questions</h3>
          <p className="mb-3 text-xs text-stone-500 dark:text-stone-400">Last 30 days</p>
          <MiniBarChart data={reports?.aiActivity?.chatQuestions} color="bg-purple-600 dark:bg-purple-500" />
        </div>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
        <h3 className="mb-1 text-sm font-semibold text-stone-900 dark:text-stone-100">Average Quiz Performance</h3>
        <p className="mb-3 text-xs text-stone-500 dark:text-stone-400">Last 30 days</p>
        {reports?.averageQuizPerformance?.length ? (
          <div className="space-y-1.5">
            {reports.averageQuizPerformance.map((point) => (
              <div key={point.date} className="flex items-center gap-3">
                <span className="w-20 flex-none text-xs text-stone-500 dark:text-stone-400">{point.date}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-amber-100 dark:bg-stone-800">
                  <div
                    className="h-full rounded-full bg-amber-700 dark:bg-amber-500"
                    style={{ width: `${Math.min(point.averageScore, 100)}%` }}
                  />
                </div>
                <span className="w-12 flex-none text-right text-xs font-medium text-stone-700 dark:text-stone-300">
                  {point.averageScore}%
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-stone-500 dark:text-stone-400">No quiz activity in the last 30 days.</p>
        )}
      </div>

      <div className="rounded-2xl border border-amber-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
        <h3 className="mb-3 text-sm font-semibold text-stone-900 dark:text-stone-100">AI Feature Usage (All Time)</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {aiUsageCards.map(({ key, label, icon: Icon }) => {
            const value = aiUsage?.[key]
            return (
              <div
                key={key}
                className="flex items-center gap-3 rounded-xl border border-amber-100 bg-amber-50/50 p-3 dark:border-stone-800 dark:bg-stone-950/50"
              >
                <Icon className="h-4 w-4 flex-none text-amber-800 dark:text-amber-500" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-stone-900 dark:text-stone-100">
                    {value === null || value === undefined ? 'Not tracked' : value}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400">{label}</p>
                </div>
              </div>
            )
          })}
        </div>

        {notTracked.length > 0 && (
          <p className="mt-4 text-xs text-stone-500 dark:text-stone-400">
            Note: {notTracked.map((item) => item.reason || item.field).join(' ')}
          </p>
        )}
      </div>
    </div>
  )
}

export default Analytics
// import { useCallback, useEffect, useState } from 'react'
// import { LayoutDashboard, Users, BookOpen, BarChart3 } from 'lucide-react'
// import { useAuth } from '../hooks/useAuth.js'
// import { getAnalytics } from '../services/adminService.js'
// import DashboardCards from '../components/admin/DashboardCards.jsx'
// import UserTable from '../components/admin/UserTable.jsx'
// import BookTable from '../components/admin/BookTable.jsx'
// import Analytics from '../components/admin/Analytics.jsx'

// const tabs = [
//   { id: 'overview', label: 'Overview', icon: LayoutDashboard },
//   { id: 'students', label: 'Students', icon: Users },
//   { id: 'books', label: 'Books', icon: BookOpen },
//   { id: 'analytics', label: 'Analytics', icon: BarChart3 },
// ]

// function AdminDashboard() {
//   const { user, token } = useAuth()

//   const [activeTab, setActiveTab] = useState('overview')
//   const [analytics, setAnalytics] = useState(null)
//   const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(true)

//   const loadAnalytics = useCallback(async () => {
//     if (!token) return

//     setIsLoadingAnalytics(true)

//     try {
//       const data = await getAnalytics(token)
//       setAnalytics(data.analytics)
//     } catch (error) {
//       setAnalytics(null)
//     } finally {
//       setIsLoadingAnalytics(false)
//     }
//   }, [token])

//   useEffect(() => {
//     loadAnalytics()
//   }, [loadAnalytics])

//   return (
//     <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6">
//       <header>
//         <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100 sm:text-3xl">Admin Panel</h1>
//         <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
//           Welcome{user?.name ? `, ${user.name}` : ''}. Manage students, textbooks, and platform activity.
//         </p>
//       </header>

//       <nav
//         className="flex gap-1 overflow-x-auto border-b border-amber-200 dark:border-stone-800"
//         aria-label="Admin panel sections"
//       >
//         {tabs.map(({ id, label, icon: Icon }) => (
//           <button
//             key={id}
//             type="button"
//             onClick={() => setActiveTab(id)}
//             aria-current={activeTab === id ? 'page' : undefined}
//             className={`flex flex-none items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
//               activeTab === id
//                 ? 'border-amber-800 text-amber-900 dark:border-amber-500 dark:text-amber-300'
//                 : 'border-transparent text-stone-600 hover:text-amber-900 dark:text-stone-400 dark:hover:text-amber-200'
//             }`}
//           >
//             <Icon className="h-4 w-4" aria-hidden="true" />
//             {label}
//           </button>
//         ))}
//       </nav>

//       <section hidden={activeTab !== 'overview'} aria-labelledby="overview-heading" className="space-y-4">
//         <h2 id="overview-heading" className="sr-only">
//           Platform overview
//         </h2>
//         <DashboardCards analytics={analytics} isLoading={isLoadingAnalytics} />
//       </section>

//       <section hidden={activeTab !== 'students'} aria-labelledby="students-heading" className="space-y-4">
//         <h2 id="students-heading" className="text-lg font-semibold text-stone-900 dark:text-stone-100">
//           Manage Students
//         </h2>
//         <UserTable />
//       </section>

//       <section hidden={activeTab !== 'books'} aria-labelledby="books-heading" className="space-y-4">
//         <h2 id="books-heading" className="text-lg font-semibold text-stone-900 dark:text-stone-100">
//           Manage Books
//         </h2>
//         <BookTable />
//       </section>

//       <section hidden={activeTab !== 'analytics'} aria-labelledby="analytics-heading" className="space-y-4">
//         <h2 id="analytics-heading" className="text-lg font-semibold text-stone-900 dark:text-stone-100">
//           Platform Analytics
//         </h2>
//         <Analytics />
//       </section>
//     </div>
//   )
// }

// export default AdminDashboard




import { useCallback, useEffect, useState } from 'react'
import { LayoutDashboard, Users, BookOpen, BarChart3 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'
import { getAnalytics } from '../services/adminService.js'
import DashboardCards from '../components/admin/DashboardCards.jsx'
import UserTable from '../components/admin/UserTable.jsx'
import BookTable from '../components/admin/BookTable.jsx'
import Analytics from '../components/admin/Analytics.jsx'

const tabs = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'books', label: 'Books', icon: BookOpen },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
]

function AdminDashboard() {
  const { user, token } = useAuth()

  const [activeTab, setActiveTab] = useState('overview')
  const [analytics, setAnalytics] = useState(null)
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(true)

  const loadAnalytics = useCallback(async () => {
    if (!token) return

    setIsLoadingAnalytics(true)

    try {
      const data = await getAnalytics(token)
      setAnalytics(data.analytics)
    } catch (error) {
      setAnalytics(null)
    } finally {
      setIsLoadingAnalytics(false)
    }
  }, [token])

  useEffect(() => {
    loadAnalytics()
  }, [loadAnalytics])

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <header>
        <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">Admin Panel</h1>
        <p className="mt-1 text-sm text-stone-600">
          Welcome{user?.name ? `, ${user.name}` : ''}. Manage students, textbooks, and platform activity.
        </p>
      </header>

      <nav
        className="flex gap-1 overflow-x-auto border-b border-amber-200"
        aria-label="Admin panel sections"
      >
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            aria-current={activeTab === id ? 'page' : undefined}
            className={`flex flex-none items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === id
                ? 'border-amber-800 text-amber-900'
                : 'border-transparent text-stone-700 hover:text-amber-900'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>

      <section hidden={activeTab !== 'overview'} aria-labelledby="overview-heading" className="space-y-4">
        <h2 id="overview-heading" className="sr-only">
          Platform overview
        </h2>
        <DashboardCards analytics={analytics} isLoading={isLoadingAnalytics} />
      </section>

      <section hidden={activeTab !== 'students'} aria-labelledby="students-heading" className="space-y-4">
        <h2 id="students-heading" className="text-lg font-semibold text-stone-900">
          Manage Students
        </h2>
        <UserTable />
      </section>

      <section hidden={activeTab !== 'books'} aria-labelledby="books-heading" className="space-y-4">
        <h2 id="books-heading" className="text-lg font-semibold text-stone-900">
          Manage Books
        </h2>
        <BookTable />
      </section>

      <section hidden={activeTab !== 'analytics'} aria-labelledby="analytics-heading" className="space-y-4">
        <h2 id="analytics-heading" className="text-lg font-semibold text-stone-900">
          Platform Analytics
        </h2>
        <Analytics />
      </section>
    </div>
  )
}

export default AdminDashboard
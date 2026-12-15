import { Link } from 'react-router-dom'
import { BookOpen } from 'lucide-react'

const quickLinks = [
  { label: 'Home', to: '/' },
  { label: 'Upload Book', to: '/upload' },
  { label: 'Study Room', to: '/study' },
]

const studentTools = [
  { label: 'Ask Mr. AI', to: '/ask-teacher' },
  { label: 'Quiz', to: '/quiz' },
  { label: 'Results', to: '/result' },
]

function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-amber-800/40 bg-emerald-950 text-amber-50">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-amber-200" aria-hidden="true" />
              <span className="text-lg font-bold">The AI Schoolhouse</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-amber-100/80">
              An AI-powered learning space that helps students understand textbooks,
              review important concepts, ask questions, and prepare through quizzes.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-amber-200">
              Quick Links
            </h2>
            <ul className="mt-4 space-y-2">
              {quickLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="rounded text-sm text-amber-100/80 transition-colors hover:text-amber-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-amber-200">
              Student Tools
            </h2>
            <ul className="mt-4 space-y-2">
              {studentTools.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="rounded text-sm text-amber-100/80 transition-colors hover:text-amber-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-amber-200">
              A Word From Mr. AI
            </h2>
            <blockquote className="mt-4 rounded-xl border border-amber-800/50 bg-emerald-900/60 p-4 text-sm italic leading-relaxed text-amber-100">
              "Every page you read brings you one step closer to mastery."
            </blockquote>
          </div>
        </div>

        <div className="mt-10 border-t border-amber-800/40 pt-6 text-center text-xs text-amber-100/70">
          &copy; {currentYear} The AI Schoolhouse. All rights reserved.
        </div>
      </div>
    </footer>
  )
}

export default Footer
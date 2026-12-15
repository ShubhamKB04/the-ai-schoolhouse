import { Link } from 'react-router-dom'
import { School, Home } from 'lucide-react'

function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-2xl rounded-2xl border border-emerald-900 bg-emerald-950 p-8 text-center text-amber-50 shadow-xl sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-900 text-amber-200">
          <School className="h-8 w-8" aria-hidden="true" />
        </div>

        <p className="mt-6 text-6xl font-extrabold text-amber-200 sm:text-7xl">404</p>
        <h1 className="mt-4 text-2xl font-bold sm:text-3xl">This classroom does not exist.</h1>
        <p className="mt-4 text-sm leading-relaxed text-amber-100/80 sm:text-base">
          The lesson you are looking for may have been moved, removed, or written on
          the wrong classroom board.
        </p>

        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-800 px-5 py-3 font-semibold text-amber-50 transition hover:bg-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Return to Home
          </Link>
        </div>
      </div>
    </section>
  )
}

export default NotFound
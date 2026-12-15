import { Link } from 'react-router-dom'
import { Home } from 'lucide-react'

function PlaceholderPage({ icon: Icon, title, description, statusMessage, children }) {
  return (
    <section className="min-h-[60vh] py-12 sm:py-16">
      <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-amber-300 bg-orange-50 p-6 text-center shadow-lg sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-800">
            <Icon className="h-8 w-8" aria-hidden="true" />
          </div>

          <h1 className="mt-6 text-2xl font-bold text-stone-900 sm:text-3xl">{title}</h1>
          <p className="mt-3 text-base leading-relaxed text-stone-700">{description}</p>
          <p className="mt-4 inline-block rounded-lg border border-amber-300 bg-amber-100/60 px-4 py-2 text-sm font-medium text-amber-900">
            {statusMessage}
          </p>

          {children && <div className="mt-6">{children}</div>}

          <div className="mt-8">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-800 px-5 py-3 font-semibold text-amber-50 transition hover:bg-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default PlaceholderPage
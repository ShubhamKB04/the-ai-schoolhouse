import { Link } from 'react-router-dom'
import { Upload, MessageCircle } from 'lucide-react'

function CTASection() {
  return (
    <section className="py-14 sm:py-16 lg:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-amber-700 bg-emerald-950 px-6 py-12 text-center text-amber-50 shadow-xl sm:px-10 sm:py-16">
          <h2 className="text-2xl font-extrabold sm:text-3xl lg:text-4xl">
            Ready to Start Learning Smarter?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-amber-100/85 sm:text-base">
            Begin by adding your study material and preparing your personal
            AI-powered learning space.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/upload"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-800 px-5 py-3 font-semibold text-amber-50 transition hover:bg-amber-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950 sm:w-auto"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Upload Your Textbook
            </Link>
            <Link
              to="/ask-teacher"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400 bg-transparent px-5 py-3 font-semibold text-amber-50 transition hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-950 sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Meet Mr. AI
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default CTASection
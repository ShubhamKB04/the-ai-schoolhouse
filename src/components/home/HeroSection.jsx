import { Link } from 'react-router-dom'
import { Sparkles, Upload, MessageCircle } from 'lucide-react'
import TeacherCard from './TeacherCard.jsx'

function HeroSection() {
  return (
    <section className="relative overflow-hidden py-16 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-amber-200/30 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto grid w-full max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-100/60 px-4 py-1.5 text-sm font-medium text-amber-900">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Your AI-powered classroom companion
          </span>

          <p className="mt-5 text-sm font-semibold uppercase tracking-wide text-amber-800">
            The AI Schoolhouse
          </p>
          <h1 className="mt-2 text-4xl font-extrabold leading-tight text-stone-900 sm:text-5xl lg:text-6xl">
            Learn Smarter with Your AI Teacher
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-700 sm:text-lg">
            Turn your textbooks into an interactive learning experience. Upload
            study material, understand key concepts, ask questions, and prepare
            with AI-generated quizzes.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/upload"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-800 px-5 py-3 font-semibold text-amber-50 transition hover:bg-amber-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 sm:w-auto"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Upload Textbook
            </Link>
            <Link
              to="/ask-teacher"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-700 bg-transparent px-5 py-3 font-semibold text-amber-900 transition hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 sm:w-auto"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Ask Mr. AI
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-center lg:justify-end">
          <TeacherCard />
        </div>
      </div>
    </section>
  )
}

export default HeroSection
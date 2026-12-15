import { Bot, BookOpen, MessageCircle, Brain, CheckCircle2 } from 'lucide-react'

const capabilities = [
  { icon: BookOpen, text: 'Explains difficult topics simply' },
  { icon: MessageCircle, text: 'Answers textbook-based questions' },
  { icon: Brain, text: 'Helps with revision' },
  { icon: CheckCircle2, text: 'Creates practice quizzes' },
]

function TeacherCard() {
  return (
    <div className="relative w-full max-w-md rounded-2xl border border-amber-700 bg-emerald-950 p-6 text-amber-50 shadow-xl sm:p-8">
      <div className="absolute right-4 top-4 h-2 w-2 rounded-full bg-amber-400" aria-hidden="true" />

      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-900 text-amber-200">
          <Bot className="h-7 w-7" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-300">
            Virtual Teacher
          </p>
          <h2 className="text-lg font-bold sm:text-xl">Mr. AI</h2>
          <p className="text-sm text-amber-100/80">Your AI Learning Guide</p>
        </div>
      </div>

      <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-700 bg-emerald-900/60 px-3 py-1 text-xs font-medium text-amber-200">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" aria-hidden="true" />
        Ready to help you learn
      </span>

      <p className="mt-4 text-sm leading-relaxed text-amber-100/90 sm:text-base">
        Hello, student! I can help you understand difficult chapters, explain
        important concepts, answer textbook questions, and prepare quizzes for
        revision.
      </p>

      <ul className="mt-5 space-y-2.5 border-t border-amber-800/50 pt-5">
        {capabilities.map((item) => (
          <li key={item.text} className="flex items-start gap-2.5 text-sm text-amber-100/90">
            <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default TeacherCard
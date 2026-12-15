import { useState } from 'react'

function Flashcard({ question, answer }) {
  const [isFlipped, setIsFlipped] = useState(false)

  if (!question) return null

  const toggle = () => setIsFlipped((prev) => !prev)

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      toggle()
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={toggle}
      onKeyDown={handleKeyDown}
      aria-pressed={isFlipped}
      className="flex min-h-[140px] cursor-pointer flex-col justify-between rounded-2xl border border-amber-200 bg-white p-5 text-left transition hover:border-amber-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 dark:border-stone-700 dark:bg-stone-900"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
        {isFlipped ? 'Answer' : 'Question'}
      </p>
      <p className="mt-2 text-sm text-stone-900 dark:text-stone-100">
        {isFlipped ? answer : question}
      </p>
      <p className="mt-3 text-xs text-stone-500 dark:text-stone-400">
        Click or press Enter to {isFlipped ? 'see the question' : 'reveal the answer'}
      </p>
    </div>
  )
}

export default Flashcard
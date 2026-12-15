import { Upload, Bot, ClipboardCheck } from 'lucide-react'

const steps = [
  {
    number: '01',
    icon: Upload,
    title: 'Upload Your Textbook',
    description: 'Choose your study material and add it to your learning space.',
  },
  {
    number: '02',
    icon: Bot,
    title: 'Study with Mr. AI',
    description: 'Review summaries, understand concepts, and ask questions from the textbook.',
  },
  {
    number: '03',
    icon: ClipboardCheck,
    title: 'Test Your Knowledge',
    description: 'Take AI-generated quizzes and review your results.',
  },
]

function HowItWorksSection() {
  return (
    <section className="bg-amber-100/40 py-14 sm:py-16 lg:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold text-stone-900 sm:text-4xl">
            How The AI Schoolhouse Works
          </h2>
          <p className="mt-4 text-base leading-relaxed text-stone-700 sm:text-lg">
            A simple learning process designed to help students move from study
            material to better understanding and revision.
          </p>
        </div>

        <div className="relative mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.number}
              className="relative flex h-full flex-col items-center rounded-2xl border border-amber-300 bg-orange-50 p-6 text-center shadow-sm"
            >
              <span className="text-sm font-bold text-amber-700/70">{step.number}</span>
              <div className="mt-2 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-950 text-amber-100">
                <step.icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-stone-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-700">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default HowItWorksSection
import { Upload, BookOpen, MessageCircle, Brain } from 'lucide-react'
import FeatureCard from './FeatureCard.jsx'

const features = [
  {
    id: 'upload-textbooks',
    icon: Upload,
    title: 'Upload Textbooks',
    description:
      'Add PDF, DOCX, or TXT study material and keep your learning content in one place.',
  },
  {
    id: 'smart-summaries',
    icon: BookOpen,
    title: 'Smart Summaries',
    description:
      'Turn long chapters into clear summaries, important concepts, and revision notes.',
  },
  {
    id: 'ask-mr-ai',
    icon: MessageCircle,
    title: 'Ask Mr. AI',
    description:
      'Ask questions from your uploaded textbook and get simple, focused explanations.',
  },
  {
    id: 'ai-quizzes',
    icon: Brain,
    title: 'AI Quizzes',
    description:
      'Practice with automatically generated MCQ quizzes and test your understanding.',
  },
]

function FeaturesSection() {
  return (
    <section className="py-14 sm:py-16 lg:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold text-stone-900 sm:text-4xl">
            Everything You Need to Study Better
          </h2>
          <p className="mt-4 text-base leading-relaxed text-stone-700 sm:text-lg">
            The AI Schoolhouse brings your textbook, study notes, teacher
            support, and quiz preparation into one simple learning space.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <FeatureCard
              key={feature.id}
              icon={feature.icon}
              title={feature.title}
              description={feature.description}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default FeaturesSection
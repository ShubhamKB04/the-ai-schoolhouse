function Section({ title, content }) {
  if (!content) return null

  return (
    <div>
      <h3 className="mb-1 text-sm font-semibold text-stone-900 dark:text-stone-100">{title}</h3>
      <p className="whitespace-pre-line text-sm leading-relaxed text-stone-700 dark:text-stone-300">
        {content}
      </p>
    </div>
  )
}

function SummaryCard({ studyMaterial }) {
  if (!studyMaterial) return null

  const { summary, chapterOverview, simpleExplanation } = studyMaterial

  if (!summary && !chapterOverview && !simpleExplanation) return null

  return (
    <div className="space-y-4 rounded-2xl border border-amber-200 bg-white p-5 dark:border-stone-700 dark:bg-stone-900">
      <Section title="Summary" content={summary} />
      <Section title="Chapter Overview" content={chapterOverview} />
      <Section title="Simple Explanation" content={simpleExplanation} />
    </div>
  )
}

export default SummaryCard
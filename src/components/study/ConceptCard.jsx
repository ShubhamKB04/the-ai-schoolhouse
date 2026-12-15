function ConceptCard({ keyConcepts = [], importantDefinitions = [], examPoints = [] }) {
  const hasConcepts = Array.isArray(keyConcepts) && keyConcepts.length > 0
  const hasDefinitions = Array.isArray(importantDefinitions) && importantDefinitions.length > 0
  const hasExamPoints = Array.isArray(examPoints) && examPoints.length > 0

  if (!hasConcepts && !hasDefinitions && !hasExamPoints) return null

  return (
    <div className="grid gap-6 rounded-2xl border border-amber-200 bg-white p-5 dark:border-stone-700 dark:bg-stone-900 md:grid-cols-2">
      {hasConcepts && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-stone-900 dark:text-stone-100">
            Key Concepts
          </h3>
          <ul className="space-y-3">
            {keyConcepts.map((concept, index) => (
              <li key={`${concept.title}-${index}`}>
                <p className="text-sm font-medium text-stone-900 dark:text-stone-100">
                  {concept.title}
                </p>
                <p className="text-sm text-stone-600 dark:text-stone-400">
                  {concept.explanation}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {hasDefinitions && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-stone-900 dark:text-stone-100">
            Important Definitions
          </h3>
          <ul className="space-y-3">
            {importantDefinitions.map((item, index) => (
              <li key={`${item.term}-${index}`}>
                <p className="text-sm font-medium text-stone-900 dark:text-stone-100">
                  {item.term}
                </p>
                <p className="text-sm text-stone-600 dark:text-stone-400">{item.definition}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {hasExamPoints && (
        <div className="md:col-span-2">
          <h3 className="mb-2 text-sm font-semibold text-stone-900 dark:text-stone-100">
            Exam Points
          </h3>
          <ul className="list-disc space-y-1 pl-5">
            {examPoints.map((point, index) => (
              <li key={index} className="text-sm text-stone-700 dark:text-stone-300">
                {point}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default ConceptCard
function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-amber-300 bg-orange-50 px-6 py-10 text-center dark:border-stone-700 dark:bg-stone-900">
      {Icon && <Icon className="h-8 w-8 text-amber-700" aria-hidden="true" />} 
      <p className="text-sm font-semibold text-stone-800 dark:text-stone-200">{title}</p>
      {description && (
        <p className="max-w-sm text-sm text-stone-600 dark:text-stone-400">{description}</p>
      )}
      {action}
    </div>
  )
}

export default EmptyState
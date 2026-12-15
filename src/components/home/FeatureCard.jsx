function FeatureCard({ icon: Icon, title, description }) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-amber-300 bg-orange-50 p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-lg font-bold text-stone-900">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-stone-700">{description}</p>
    </div>
  )
}

export default FeatureCard
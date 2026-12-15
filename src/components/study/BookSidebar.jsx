import { FileText } from 'lucide-react'

function formatFileSize(bytes) {
  if (bytes === undefined || bytes === null) return '—'
  const units = ['B', 'KB', 'MB', 'GB']
  let size = bytes
  let unitIndex = 0

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex += 1
  }

  return `${size.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`
}

function BookSidebar({ book }) {
  if (!book) return null

  const rows = [
    { label: 'Title', value: book.title || '—' },
    { label: 'File', value: book.originalFileName || '—' },
    { label: 'Type', value: book.fileType ? book.fileType.toUpperCase() : '—' },
    { label: 'Size', value: formatFileSize(book.fileSize) },
    {
      label: 'Processing',
      value: book.processingStatus ? book.processingStatus.replace('_', ' ') : '—',
    },
    { label: 'Total words', value: book.totalWords ?? '—' },
    { label: 'Total chunks', value: book.totalChunks ?? '—' },
    {
      label: 'Study material',
      value: book.studyMaterialStatus ? book.studyMaterialStatus.replace('_', ' ') : '—',
    },
    {
      label: 'Generated',
      value: book.studyMaterialGeneratedAt
        ? new Date(book.studyMaterialGeneratedAt).toLocaleDateString()
        : 'Not yet',
    },
  ]

  return (
    <aside className="h-fit rounded-2xl border border-amber-200 bg-white p-5 dark:border-stone-700 dark:bg-stone-900">
      <div className="mb-4 flex items-center gap-2">
        <FileText className="h-5 w-5 text-amber-800" aria-hidden="true" />
        <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
          Textbook Details
        </h2>
      </div>

      <dl className="space-y-3 text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-col gap-0.5">
            <dt className="text-xs uppercase tracking-wide text-stone-500 dark:text-stone-400">
              {row.label}
            </dt>
            <dd className="truncate font-medium capitalize text-stone-900 dark:text-stone-100">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}

export default BookSidebar
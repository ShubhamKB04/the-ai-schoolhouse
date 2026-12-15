import { FileText, FileType, File, X, CheckCircle2 } from 'lucide-react'
import { formatFileSize } from '../../utils/formatFileSize.js'

const ICONS = {
  pdf: FileText,
  docx: FileType,
  txt: File,
}

function FilePreview({ file, onRemove, disabled = false, validationError = '' }) {
  if (!file) return null

  const extension = file.name.split('.').pop()?.toLowerCase()
  const Icon = ICONS[extension] || File

  return (
    <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-white p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100">
        <Icon className="h-5 w-5 text-amber-800" aria-hidden="true" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-stone-900" title={file.name}>
          {file.name}
        </p>
        <p className="mt-0.5 text-xs text-stone-600">
          {extension?.toUpperCase()} • {formatFileSize(file.size)}
        </p>

        {validationError ? (
          <p className="mt-1 text-xs text-red-600" role="alert">
            {validationError}
          </p>
        ) : (
          <p className="mt-1 flex items-center gap-1 text-xs text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Ready to upload
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={onRemove}
        disabled={disabled}
        aria-label={`Remove ${file.name}`}
        className="shrink-0 rounded-lg p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-stone-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}

export default FilePreview
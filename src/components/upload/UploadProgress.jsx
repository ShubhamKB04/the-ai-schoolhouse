import { CheckCircle2, AlertCircle } from 'lucide-react'

function UploadProgress({ progress = 0, status = 'idle', fileName = '' }) {
  if (status === 'idle') return null

  const clamped = Math.min(100, Math.max(0, progress))

  return (
    <div className="rounded-xl border border-amber-200 bg-white p-4">
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="truncate text-stone-700">
          {status === 'success'
            ? 'Upload complete'
            : status === 'error'
            ? 'Upload failed'
            : `Uploading ${fileName}...`}
        </span>
        <span className="ml-2 shrink-0 font-medium text-stone-900">
          {clamped}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        aria-label="Upload progress"
        className="h-2.5 w-full overflow-hidden rounded-full bg-amber-100"
      >
        <div
          className={`h-full rounded-full transition-all duration-200 ${
            status === 'error' ? 'bg-red-500' : 'bg-amber-800'
          }`}
          style={{ width: `${clamped}%` }}
        />
      </div>

      {status === 'success' && (
        <p className="mt-2 flex items-center gap-1 text-xs text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          Done
        </p>
      )}

      {status === 'error' && (
        <p className="mt-2 flex items-center gap-1 text-xs text-red-600" role="alert">
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Something went wrong
        </p>
      )}
    </div>
  )
}

export default UploadProgress
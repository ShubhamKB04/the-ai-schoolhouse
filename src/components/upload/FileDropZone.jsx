import { useCallback, useId, useRef, useState } from 'react'
import { UploadCloud, MousePointerClick } from 'lucide-react'

function FileDropZone({ onFileSelect, disabled = false, error = '' }) {
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef(null)
  const describedById = useId()

  const handleFiles = useCallback(
    (fileList) => {
      if (disabled) return
      const file = fileList?.[0]
      if (file) {
        onFileSelect(file)
      }
    },
    [disabled, onFileSelect]
  )

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    if (disabled) return
    handleFiles(e.dataTransfer.files)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!disabled) setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleBrowseClick = () => {
    if (!disabled) inputRef.current?.click()
  }

  const handleInputChange = (e) => {
    handleFiles(e.target.files)
    e.target.value = ''
  }

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
        disabled ? 'cursor-not-allowed opacity-60' : ''
      } ${
        isDragging
          ? 'border-amber-700 bg-amber-100'
          : 'border-amber-300 bg-orange-50'
      }`}
    >
      <UploadCloud
        className="mx-auto h-10 w-10 text-amber-700"
        aria-hidden="true"
      />

      <p className="mt-3 text-sm font-medium text-stone-900">
        Drag and drop your textbook here
      </p>

      <p className="mt-1 flex items-center justify-center gap-1 text-sm text-stone-600">
        <MousePointerClick className="h-4 w-4" aria-hidden="true" />
        or browse from your device
      </p>

      <button
        type="button"
        onClick={handleBrowseClick}
        disabled={disabled}
        aria-describedby={describedById}
        className="mt-4 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
      >
        Choose file
      </button>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.txt"
        onChange={handleInputChange}
        disabled={disabled}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
      />

      <p id={describedById} className="mt-3 text-xs text-stone-600">
        PDF, DOCX, or TXT — maximum 10 MB
      </p>

      {error && (
        <p role="alert" aria-live="assertive" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

export default FileDropZone
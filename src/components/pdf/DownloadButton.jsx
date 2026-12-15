import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { fetchPdfByType, triggerBrowserDownload } from "../../services/pdfService.js";

/**
 * type: "notes" | "summary" | "result"
 * id:   bookId (for "notes"/"summary") or resultId (for "result")
 */
export default function DownloadButton({ type, id, label = "Download PDF", className = "" }) {
  const { token } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDownload = async () => {
    setError("");
    setIsLoading(true);

    try {
      const { blob, filename } = await fetchPdfByType(type, id, token);
      triggerBrowserDownload(blob, filename);
    } catch (err) {
      setError(err.message || "Could not download the PDF.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleDownload}
        disabled={isLoading}
        className={`inline-flex items-center gap-2 rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-amber-50 shadow-sm transition hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-amber-600 dark:hover:bg-amber-700 ${className}`}
      >
        {isLoading ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-amber-100 border-t-transparent" />
            Preparing PDF...
          </>
        ) : (
          <>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16" />
            </svg>
            {label}
          </>
        )}
      </button>

      {error && (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
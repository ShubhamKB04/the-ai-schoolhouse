import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { fetchPdfByType, triggerBrowserDownload } from "../../services/pdfService.js";

/**
 * isOpen: boolean
 * onClose: () => void
 * type: "notes" | "summary" | "result"
 * id:   bookId or resultId
 * title: heading shown at the top of the modal
 */
export default function PdfPreview({ isOpen, onClose, type, id, title = "Document Preview" }) {
  const { token } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [objectUrl, setObjectUrl] = useState("");
  const [filename, setFilename] = useState("document.pdf");

  useEffect(() => {
    if (!isOpen) return;

    let currentUrl = "";
    setError("");
    setIsLoading(true);

    (async () => {
      try {
        const { blob, filename: fetchedName } = await fetchPdfByType(type, id, token);
        currentUrl = URL.createObjectURL(blob);
        setObjectUrl(currentUrl);
        setFilename(fetchedName);
      } catch (err) {
        setError(err.message || "Could not load the preview.");
      } finally {
        setIsLoading(false);
      }
    })();

    // Cleanup: revoke the blob URL when the modal closes or unmounts.
    return () => {
      if (currentUrl) URL.revokeObjectURL(currentUrl);
    };
  }, [isOpen, type, id, token]);

  if (!isOpen) return null;

  const handleDownload = async () => {
    try {
      const { blob, filename: fetchedName } = await fetchPdfByType(type, id, token);
      triggerBrowserDownload(blob, fetchedName);
    } catch (err) {
      setError(err.message || "Could not download the PDF.");
    }
  };

  const handlePrint = () => {
    if (!objectUrl) return;
    const printWindow = window.open(objectUrl, "_blank");
    if (printWindow) {
      printWindow.addEventListener("load", () => printWindow.print());
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-amber-50 shadow-2xl dark:bg-stone-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-200 px-5 py-3 dark:border-stone-700">
          <h2 className="truncate text-base font-bold text-stone-900 dark:text-amber-50">
            {title}
          </h2>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              disabled={!objectUrl}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-stone-700 transition hover:bg-amber-100 disabled:opacity-40 dark:text-amber-100 dark:hover:bg-stone-800"
            >
              Print
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!objectUrl}
              className="rounded-md bg-amber-700 px-3 py-1.5 text-sm font-medium text-amber-50 transition hover:bg-amber-800 disabled:opacity-40 dark:bg-amber-600 dark:hover:bg-amber-700"
            >
              Download
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md px-2 py-1.5 text-stone-500 transition hover:bg-amber-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-amber-50"
              aria-label="Close preview"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="relative flex-1 bg-stone-100 dark:bg-stone-950">
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <span className="h-8 w-8 animate-spin rounded-full border-4 border-amber-700 border-t-transparent" />
              <p className="text-sm text-stone-600 dark:text-stone-400">Loading preview...</p>
            </div>
          )}

          {!isLoading && error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center">
              <p className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          {!isLoading && !error && objectUrl && (
            <iframe title={filename} src={objectUrl} className="h-full w-full border-0" />
          )}
        </div>
      </div>
    </div>
  );
}
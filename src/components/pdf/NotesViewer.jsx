import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { getNotes, generateNotes } from "../../services/pdfService.js";
import DownloadButton from "./DownloadButton.jsx";
import PdfPreview from "./PdfPreview.jsx";

export default function NotesViewer({ bookId }) {
  const { token } = useAuth();

  const [notesStatus, setNotesStatus] = useState("not_generated");
  const [notes, setNotes] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const loadNotes = async () => {
    setIsLoading(true);
    setError("");
    try {
      const data = await getNotes(bookId, token);
      setNotesStatus(data.notesStatus);
      setNotes(data.notes);
    } catch (err) {
      setError(err.message || "Could not load notes.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (bookId) loadNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookId]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError("");
    try {
      const data = await generateNotes(bookId, token);
      setNotesStatus(data.notesStatus);
      setNotes(data.notes);
    } catch (err) {
      setError(err.message || "Could not generate notes. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-white p-6 dark:border-stone-700 dark:bg-stone-900">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-amber-700 border-t-transparent" />
        <p className="text-sm text-stone-600 dark:text-stone-400">Loading notes...</p>
      </div>
    );
  }

  if (notesStatus !== "completed") {
    return (
      <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50 p-6 text-center dark:border-stone-700 dark:bg-stone-900">
        <p className="mb-4 text-sm text-stone-700 dark:text-stone-300">
          {notesStatus === "failed"
            ? "Notes generation failed last time. You can try again."
            : "No AI notes yet. Generate short notes, key concepts, and exam revision points from this textbook."}
        </p>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating}
          className="inline-flex items-center gap-2 rounded-lg bg-amber-700 px-5 py-2.5 text-sm font-semibold text-amber-50 shadow-sm transition hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-amber-600 dark:hover:bg-amber-700"
        >
          {isGenerating && (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-amber-100 border-t-transparent" />
          )}
          {isGenerating ? "Generating Notes..." : "Generate AI Notes"}
        </button>

        {error && <p className="mt-3 text-xs text-red-600 dark:text-red-400">{error}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-5 rounded-xl border border-amber-200 bg-white p-6 dark:border-stone-700 dark:bg-stone-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-100 pb-4 dark:border-stone-800">
        <h3 className="text-lg font-bold text-stone-900 dark:text-amber-50">AI Notes</h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            className="rounded-lg border border-amber-300 px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-amber-100 dark:border-stone-700 dark:text-amber-100 dark:hover:bg-stone-800"
          >
            Preview
          </button>
          <DownloadButton type="notes" id={bookId} label="Download PDF" />
        </div>
      </div>

      {notes.shortNotes && (
        <section>
          <h4 className="mb-1 text-sm font-semibold text-amber-700 dark:text-amber-400">
            Short Notes
          </h4>
          <p className="text-sm leading-relaxed text-stone-700 dark:text-stone-300">
            {notes.shortNotes}
          </p>
        </section>
      )}

      {notes.importantPoints?.length > 0 && (
        <section>
          <h4 className="mb-1 text-sm font-semibold text-amber-700 dark:text-amber-400">
            Important Points
          </h4>
          <ul className="list-disc space-y-1 pl-5 text-sm text-stone-700 dark:text-stone-300">
            {notes.importantPoints.map((point, index) => (
              <li key={index}>{point}</li>
            ))}
          </ul>
        </section>
      )}

      {notes.keyConcepts?.length > 0 && (
        <section>
          <h4 className="mb-1 text-sm font-semibold text-amber-700 dark:text-amber-400">
            Key Concepts
          </h4>
          <div className="space-y-2">
            {notes.keyConcepts.map((concept, index) => (
              <div key={index}>
                <p className="text-sm font-semibold text-stone-900 dark:text-amber-50">
                  {concept.title}
                </p>
                <p className="text-sm text-stone-700 dark:text-stone-300">{concept.explanation}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {notes.definitions?.length > 0 && (
        <section>
          <h4 className="mb-1 text-sm font-semibold text-amber-700 dark:text-amber-400">
            Definitions
          </h4>
          <div className="space-y-1">
            {notes.definitions.map((def, index) => (
              <p key={index} className="text-sm text-stone-700 dark:text-stone-300">
                <span className="font-semibold text-stone-900 dark:text-amber-50">
                  {def.term}:
                </span>{" "}
                {def.definition}
              </p>
            ))}
          </div>
        </section>
      )}

      {notes.formulaList?.length > 0 && (
        <section>
          <h4 className="mb-1 text-sm font-semibold text-amber-700 dark:text-amber-400">
            Formula List
          </h4>
          <div className="space-y-2">
            {notes.formulaList.map((f, index) => (
              <div key={index} className="rounded-lg bg-amber-50 p-3 dark:bg-stone-800">
                <p className="text-sm font-semibold text-stone-900 dark:text-amber-50">{f.name}</p>
                <p className="font-mono text-sm text-amber-700 dark:text-amber-400">{f.formula}</p>
                {f.description && (
                  <p className="text-xs text-stone-600 dark:text-stone-400">{f.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {notes.examRevisionNotes?.length > 0 && (
        <section>
          <h4 className="mb-1 text-sm font-semibold text-amber-700 dark:text-amber-400">
            Exam Revision Notes
          </h4>
          <ul className="list-disc space-y-1 pl-5 text-sm text-stone-700 dark:text-stone-300">
            {notes.examRevisionNotes.map((point, index) => (
              <li key={index}>{point}</li>
            ))}
          </ul>
        </section>
      )}

      <PdfPreview
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        type="notes"
        id={bookId}
        title="AI Notes Preview"
      />
    </div>
  );
}
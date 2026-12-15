import { useTheme } from "../../hooks/useTheme.js";

const FONT_OPTIONS = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];

const READING_OPTIONS = [
  { value: "normal", label: "Normal" },
  { value: "focus", label: "Focus" },
  { value: "sepia", label: "Sepia" },
];

export default function FontSettings({ onChange, saving }) {
  const { fontSize, readingMode } = useTheme();

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="text-sm font-semibold mb-2">Font Size</legend>
        <div role="radiogroup" aria-label="Font Size" className="flex flex-wrap gap-2">
          {FONT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={fontSize === opt.value}
              disabled={saving}
              onClick={() => onChange("fontSize", opt.value)}
              className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700
                ${
                  fontSize === opt.value
                    ? "bg-amber-700 text-white border-amber-700"
                    : "bg-transparent border-stone-300 dark:border-stone-600 hover:bg-stone-100 dark:hover:bg-stone-800"
                }
                disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold mb-2">Reading Mode</legend>
        <div role="radiogroup" aria-label="Reading Mode" className="flex flex-wrap gap-2">
          {READING_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={readingMode === opt.value}
              disabled={saving}
              onClick={() => onChange("readingMode", opt.value)}
              className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700
                ${
                  readingMode === opt.value
                    ? "bg-amber-700 text-white border-amber-700"
                    : "bg-transparent border-stone-300 dark:border-stone-600 hover:bg-stone-100 dark:hover:bg-stone-800"
                }
                disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
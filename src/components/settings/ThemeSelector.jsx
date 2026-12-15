import { useTheme } from "../../hooks/useTheme.js";

const OPTIONS = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

export default function ThemeSelector({ onChange, saving }) {
  const { theme } = useTheme();

  return (
    <fieldset>
      <legend className="text-sm font-semibold mb-2">Theme</legend>
      <div role="radiogroup" aria-label="Theme" className="flex flex-wrap gap-2">
        {OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={theme === opt.value}
            disabled={saving}
            onClick={() => onChange("theme", opt.value)}
            className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700
              ${
                theme === opt.value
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
  );
}
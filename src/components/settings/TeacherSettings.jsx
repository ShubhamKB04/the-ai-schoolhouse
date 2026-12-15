import { useTheme } from "../../hooks/useTheme.js";

const OPTIONS = [
  { value: "friendly", label: "Friendly Teacher" },
  { value: "strict", label: "Strict Teacher" },
  { value: "funny", label: "Funny Teacher" },
  { value: "motivational", label: "Motivational Teacher" },
  { value: "examCoach", label: "Exam Coach" },
];

export default function TeacherSettings({ onChange, saving }) {
  const { teacherPersonality } = useTheme();

  return (
    <fieldset>
      <legend className="text-sm font-semibold mb-2">Teacher Personality</legend>
      <div role="radiogroup" aria-label="Teacher Personality" className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={teacherPersonality === opt.value}
            disabled={saving}
            onClick={() => onChange("teacherPersonality", opt.value)}
            className={`px-4 py-2 rounded-lg border text-sm font-medium text-left transition-colors
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700
              ${
                teacherPersonality === opt.value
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
const getStrength = (password) => {
  if (!password) return { score: 0, label: "", color: "bg-stone-200" };

  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  const levels = [
    { label: "Very weak", color: "bg-red-500" },
    { label: "Weak", color: "bg-orange-500" },
    { label: "Fair", color: "bg-amber-500" },
    { label: "Good", color: "bg-lime-600" },
    { label: "Strong", color: "bg-emerald-600" },
  ];

  const index = Math.min(score, levels.length - 1);
  return { score: index + 1, ...levels[index] };
};

export default function PasswordStrength({ password }) {
  const { score, label, color } = getStrength(password);

  if (!password) return null;

  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1" role="presentation">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              i < score ? color : "bg-stone-200 dark:bg-stone-700"
            }`}
          />
        ))}
      </div>
      {label && (
        <p className="mt-1 text-xs text-stone-600 dark:text-stone-400">
          Password strength: <span className="font-medium">{label}</span>
        </p>
      )}
    </div>
  );
}
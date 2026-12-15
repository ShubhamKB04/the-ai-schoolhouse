import { useState } from "react";
import { useTheme } from "../hooks/useTheme.js";
import { updateSettings, resetSettings } from "../services/settingsService.js";
import ThemeSelector from "../components/settings/ThemeSelector.jsx";
import LanguageSelector from "../components/settings/LanguageSelector.jsx";
import TeacherSettings from "../components/settings/TeacherSettings.jsx";
import FontSettings from "../components/settings/FontSettings.jsx";

export default function Settings() {
  const {
    setTheme,
    setFontSize,
    setReadingMode,
    setPreferredLanguage,
    setTeacherPersonality,
  } = useTheme();

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");

  const applyLocally = (field, value) => {
    if (field === "theme") setTheme(value);
    if (field === "fontSize") setFontSize(value);
    if (field === "readingMode") setReadingMode(value);
    if (field === "preferredLanguage") setPreferredLanguage(value);
    if (field === "teacherPersonality") setTeacherPersonality(value);
  };

  const handleChange = async (field, value) => {
    setError("");
    setSavedMessage("");
    setSaving(true);

    // Apply instantly for a snappy feel, then persist.
    applyLocally(field, value);

    try {
      await updateSettings({ [field]: value });
      setSavedMessage("Saved");
      setTimeout(() => setSavedMessage(""), 1500);
    } catch (err) {
      setError(err.message || "Could not save preference. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setError("");
    setSaving(true);
    try {
      const { settings } = await resetSettings();
      applyLocally("theme", settings.theme);
      applyLocally("fontSize", settings.fontSize);
      applyLocally("readingMode", settings.readingMode);
      applyLocally("preferredLanguage", settings.preferredLanguage);
      applyLocally("teacherPersonality", settings.teacherPersonality);
      setSavedMessage("Reset to defaults");
      setTimeout(() => setSavedMessage(""), 1500);
    } catch (err) {
      setError(err.message || "Could not reset preferences.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-1">Settings</h1>
      <p className="text-sm text-stone-500 dark:text-stone-400 mb-6">
        Changes are saved automatically.
      </p>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {savedMessage && (
        <div role="status" className="mb-4 text-sm text-green-700 dark:text-green-400">
          {savedMessage}
        </div>
      )}

      <div className="space-y-8">
        <ThemeSelector onChange={handleChange} saving={saving} />
        <LanguageSelector onChange={handleChange} saving={saving} />
        <TeacherSettings onChange={handleChange} saving={saving} />
        <FontSettings onChange={handleChange} saving={saving} />
      </div>

      <button
        type="button"
        onClick={handleReset}
        disabled={saving}
        className="mt-10 px-4 py-2 rounded-lg border border-stone-300 dark:border-stone-600 text-sm font-medium
          hover:bg-stone-100 dark:hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2
          focus-visible:ring-amber-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Reset to Defaults
      </button>
    </div>
  );
}
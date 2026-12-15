import { useState } from "react";
import { Send } from "lucide-react";

const MAX_LENGTH = 1000;

function ChatInput({ onSend, disabled = false }) {
  const [value, setValue] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEmpty = value.trim().length === 0;
  const isDisabled = disabled || isSubmitting;

  const handleSubmit = async () => {
    const trimmed = value.trim();
    if (!trimmed || isDisabled) return;

    setIsSubmitting(true);
    const success = await onSend(trimmed);
    setIsSubmitting(false);

    // Only clear the input on success — preserve it on failure so the
    // student doesn't lose what they typed.
    if (success) {
      setValue("");
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="border-t border-amber-900/30 bg-stone-900 p-3">
      <div className="flex items-end gap-2 rounded-2xl border border-amber-900/40 bg-stone-950 px-3 py-2">
        <label htmlFor="chat-question-input" className="sr-only">
          Ask Mr. AI a question about this textbook
        </label>
        <textarea
          id="chat-question-input"
          value={value}
          onChange={(event) => setValue(event.target.value.slice(0, MAX_LENGTH))}
          onKeyDown={handleKeyDown}
          disabled={isDisabled}
          rows={1}
          placeholder="Ask a question about this textbook..."
          className="max-h-32 flex-1 resize-none bg-transparent py-2 text-sm text-amber-50 placeholder:text-amber-100/40 focus:outline-none disabled:opacity-60"
        />
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isDisabled || isEmpty}
          aria-label="Send question"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-800 text-amber-50 transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send size={16} />
        </button>
      </div>
      <p className="mt-1 px-1 text-right text-[11px] text-amber-100/40">
        {value.length}/{MAX_LENGTH}
      </p>
    </div>
  );
}

export default ChatInput;
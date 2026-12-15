import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot, User } from "lucide-react";

const formatTimestamp = (isoString) => {
  if (!isoString) return "";
  try {
    return new Date(isoString).toLocaleString(undefined, {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (error) {
    return "";
  }
};

function ChatMessage({ role, content, createdAt, isLoading = false }) {
  const isStudent = role === "student";

  return (
    <div className={`flex w-full ${isStudent ? "justify-end" : "justify-start"}`}>
      <div
        className={`flex max-w-[85%] gap-3 ${
          isStudent ? "flex-row-reverse" : "flex-row"
        }`}
      >
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
            isStudent
              ? "bg-amber-800 text-amber-50"
              : "bg-stone-800 text-amber-400"
          }`}
          aria-hidden="true"
        >
          {isStudent ? <User size={16} /> : <Bot size={16} />}
        </div>

        <div
          className={`rounded-2xl px-4 py-3 break-words ${
            isStudent
              ? "bg-amber-800 text-amber-50 rounded-tr-sm"
              : "bg-stone-800 text-amber-50 rounded-tl-sm border border-amber-900/30"
          }`}
        >
          {isLoading ? (
            <div className="flex items-center gap-1 py-1" role="status" aria-label="Mr. AI is typing">
              <span className="h-2 w-2 animate-bounce rounded-full bg-amber-400 [animation-delay:-0.3s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-amber-400 [animation-delay:-0.15s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-amber-400" />
            </div>
          ) : isStudent ? (
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
              {content}
            </p>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none break-words prose-p:leading-relaxed prose-pre:bg-stone-950 prose-pre:text-amber-50 prose-code:text-amber-300 prose-a:text-amber-400">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
            </div>
          )}

          {!isLoading && createdAt && (
            <p
              className={`mt-1.5 text-[11px] ${
                isStudent ? "text-amber-100/70" : "text-amber-200/50"
              }`}
            >
              {formatTimestamp(createdAt)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default ChatMessage;
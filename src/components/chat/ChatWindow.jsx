import { useEffect, useRef } from "react";
import { MessageCircleQuestion } from "lucide-react";
import ChatMessage from "./ChatMessage.jsx";

function ChatWindow({ messages, isSending }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isSending]);

  const hasMessages = messages.length > 0;

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto px-1 py-2">
      {!hasMessages && !isSending && (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-center text-amber-100/60">
          <MessageCircleQuestion size={40} className="text-amber-700" />
          <p className="max-w-sm text-sm">
            No conversation yet. Ask Mr. AI a question about this textbook to
            get started.
          </p>
        </div>
      )}

      {messages.map((msg, index) => (
        <ChatMessage
          key={`${msg.createdAt || "msg"}-${index}`}
          role={msg.role}
          content={msg.content}
          createdAt={msg.createdAt}
        />
      ))}

      {isSending && <ChatMessage role="assistant" isLoading />}

      <div ref={bottomRef} />
    </div>
  );
}

export default ChatWindow;
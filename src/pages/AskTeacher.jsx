// 







import { useEffect, useState, useCallback } from "react";
import { useLocation, useSearchParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { BookOpen, MessageCircle } from "lucide-react";
import ChatWindow from "../components/chat/ChatWindow.jsx";
import ChatInput from "../components/chat/ChatInput.jsx";
import VoiceRecorder from "../components/voice/VoiceRecorder.jsx";
import AudioPlayer from "../components/voice/AudioPlayer.jsx";
import { getBookById } from "../services/bookService.js";
import { askQuestion, getChatHistory } from "../services/chatService.js";
import { askVoiceQuestion } from "../services/voiceService.js";

const getToken = () => localStorage.getItem("aiSchoolhouseToken");

function AskTeacher() {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  // bookId can arrive via navigation state (preferred) or a query param.
  const bookId = location.state?.bookId || searchParams.get("bookId");

  const [book, setBook] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [isVoiceProcessing, setIsVoiceProcessing] = useState(false);
  const [lastAnswerAudio, setLastAnswerAudio] = useState(null);
  const [voiceRecorderKey, setVoiceRecorderKey] = useState(0);

  useEffect(() => {
    if (!bookId) {
      setIsLoadingHistory(false);
      return;
    }

    const token = getToken();
    let isMounted = true;

    const loadData = async () => {
      setIsLoadingHistory(true);
      setLoadError("");

      try {
        const [bookRes, historyRes] = await Promise.all([
          getBookById(bookId, token),
          getChatHistory(bookId, token),
        ]);

        if (!isMounted) return;

        setBook(bookRes.book);

        const historyMessages = historyRes.messages.flatMap((entry) => [
          { role: "student", content: entry.question, createdAt: entry.createdAt },
          { role: "assistant", content: entry.answer, createdAt: entry.createdAt },
        ]);

        setMessages(historyMessages);
      } catch (error) {
        if (!isMounted) return;
        setLoadError(error.message || "Unable to load this textbook's chat.");
      } finally {
        if (isMounted) setIsLoadingHistory(false);
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [bookId]);

  const handleSend = useCallback(
    async (question) => {
      if (!bookId) return false;

      const token = getToken();

      // Show the student's question immediately.
      setMessages((prev) => [
        ...prev,
        { role: "student", content: question, createdAt: new Date().toISOString() },
      ]);
      setIsSending(true);

      try {
        const res = await askQuestion(bookId, question, token);

        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: res.message.answer,
            createdAt: res.message.createdAt,
          },
        ]);

        return true;
      } catch (error) {
        // Remove the optimistic student message and let them retry.
        setMessages((prev) => prev.slice(0, -1));
        toast.error(error.message || "Mr. AI could not answer right now.");
        return false;
      } finally {
        setIsSending(false);
      }
    },
    [bookId]
  );

  const handleVoiceSend = useCallback(
    async (blob, mimeType) => {
      if (!bookId) return;

      const token = getToken();
      setIsVoiceProcessing(true);

      try {
        const data = await askVoiceQuestion(bookId, { audioBlob: blob, mimeType }, token);

        setMessages((prev) => [
          ...prev,
          { role: "student", content: data.question, createdAt: new Date().toISOString() },
          { role: "assistant", content: data.answer, createdAt: new Date().toISOString() },
        ]);

        setLastAnswerAudio(data.audio?.url || null);
        setVoiceRecorderKey((key) => key + 1); // reset the recorder back to idle
      } catch (error) {
        toast.error(error.message || "Could not process your voice question.");
      } finally {
        setIsVoiceProcessing(false);
      }
    },
    [bookId]
  );

  if (!bookId) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-24 text-center">
        <MessageCircle size={40} className="text-amber-700" />
        <h1 className="text-2xl font-bold text-stone-900">No textbook selected</h1>
        <p className="text-stone-600">
          Open a textbook from your uploads to ask Mr. AI a question about it.
        </p>
        <Link
          to="/upload"
          className="mt-2 rounded-full bg-amber-800 px-6 py-2.5 font-semibold text-amber-50 transition hover:bg-amber-700"
        >
          Go to Upload Book
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-6rem)] max-w-4xl flex-col px-4 py-6">
      <div className="mb-4 flex items-center gap-3 rounded-2xl border border-amber-900/20 bg-white px-4 py-3">
        <BookOpen size={20} className="shrink-0 text-amber-800" />
        <div className="min-w-0">
          <p className="truncate font-semibold text-stone-900">
            {book?.title || "Loading textbook..."}
          </p>
          <p className="text-xs text-stone-500">Ask Mr. AI about this textbook</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-amber-900/30 bg-stone-900">
        {isLoadingHistory ? (
          <div className="flex flex-1 items-center justify-center text-amber-100/60">
            Loading conversation...
          </div>
        ) : loadError ? (
          <div className="flex flex-1 items-center justify-center px-6 text-center text-red-400">
            {loadError}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-4">
            <ChatWindow messages={messages} isSending={isSending} />
          </div>
        )}

        {lastAnswerAudio && (
          <div className="border-t border-amber-900/20 bg-stone-800 px-4 py-2">
            <AudioPlayer
              key={lastAnswerAudio}
              src={lastAnswerAudio}
              token={getToken()}
              autoPlay
              label="Mr. AI's answer"
            />
          </div>
        )}

        <div className="border-t border-amber-900/20 bg-stone-800 px-4 py-3">
          <VoiceRecorder
            key={voiceRecorderKey}
            onSend={handleVoiceSend}
            isProcessing={isVoiceProcessing}
            disabled={isLoadingHistory || !!loadError}
          />
        </div>

        <ChatInput onSend={handleSend} disabled={isLoadingHistory || !!loadError} />
      </div>
    </div>
  );
}

export default AskTeacher;
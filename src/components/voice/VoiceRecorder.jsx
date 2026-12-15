import { useEffect, useRef, useState } from "react";
import { Mic, Square, Send, Trash2, AlertTriangle, Loader2 } from "lucide-react";
import AudioPlayer from "./AudioPlayer.jsx";

const MAX_DURATION_SECONDS = 120;

const pickSupportedMimeType = () => {
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
    "audio/ogg",
  ];
  for (const type of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported?.(type)) {
      return type;
    }
  }
  return "";
};

export default function VoiceRecorder({ onSend, isProcessing = false, disabled = false }) {
  const [status, setStatus] = useState("idle"); // idle | recording | recorded | error
  const [errorMessage, setErrorMessage] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [recordedMimeType, setRecordedMimeType] = useState("");

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      stopStream();
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const startRecording = async () => {
    setErrorMessage("");

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setStatus("error");
      setErrorMessage("Voice recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = pickSupportedMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      mediaRecorderRef.current = recorder;
      setRecordedMimeType(recorder.mimeType || mimeType || "audio/webm");

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        setRecordedBlob(blob);
        setStatus("recorded");
        stopStream();
        if (timerRef.current) clearInterval(timerRef.current);
      };

      recorder.start();
      setStatus("recording");
      setElapsedSeconds(0);

      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => {
          const next = prev + 1;
          if (next >= MAX_DURATION_SECONDS) {
            stopRecording();
          }
          return next;
        });
      }, 1000);
    } catch (error) {
      setStatus("error");
      setErrorMessage(
        error?.name === "NotAllowedError"
          ? "Microphone access was denied. Please allow microphone access and try again."
          : "Could not access your microphone. Please try again."
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
  };

  const handleDelete = () => {
    setRecordedBlob(null);
    setRecordedMimeType("");
    setStatus("idle");
    setElapsedSeconds(0);
  };

  const handleSend = () => {
    if (!recordedBlob || isProcessing) return;
    onSend(recordedBlob, recordedMimeType);
  };

  const formatElapsed = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  };

  const handleKeyDown = (e, action) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      action();
    }
  };

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-3 dark:border-stone-700 dark:bg-stone-800">
      <div aria-live="polite" className="sr-only">
        {status === "recording" && "Recording in progress"}
        {status === "recorded" && "Recording ready to send"}
      </div>

      {status === "idle" && (
        <button
          type="button"
          onClick={startRecording}
          onKeyDown={(e) => handleKeyDown(e, startRecording)}
          disabled={disabled}
          aria-label="Start recording your question"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-800 px-4 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Mic className="h-4 w-4" aria-hidden="true" />
          Record a Question
        </button>
      )}

      {status === "recording" && (
        <button
          type="button"
          onClick={stopRecording}
          onKeyDown={(e) => handleKeyDown(e, stopRecording)}
          aria-label="Stop recording"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
          </span>
          <Square className="h-4 w-4" aria-hidden="true" />
          Stop Recording ({formatElapsed(elapsedSeconds)})
        </button>
      )}

      {status === "recorded" && recordedBlob && (
        <div className="space-y-3">
          <AudioPlayer blob={recordedBlob} label="Your recording" onDelete={handleDelete} />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleDelete}
              disabled={isProcessing}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-600 dark:text-stone-300 dark:hover:bg-stone-700"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete
            </button>
            <button
              type="button"
              onClick={handleSend}
              disabled={isProcessing}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-amber-800 px-3 py-2 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isProcessing ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              {isProcessing ? "Processing..." : "Send"}
            </button>
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-400">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
          <span className="flex-1">{errorMessage}</span>
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className="flex-shrink-0 text-xs font-semibold underline"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
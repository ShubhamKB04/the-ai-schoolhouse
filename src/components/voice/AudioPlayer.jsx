import { useEffect, useRef, useState } from "react";
import { Play, Pause, Trash2, Loader2, AlertTriangle } from "lucide-react";
import { fetchAudioBlobUrl } from "../../services/voiceService.js";

export default function AudioPlayer({ blob, src, token, label, autoPlay = false, onDelete }) {
  const audioRef = useRef(null);
  const objectUrlRef = useRef(null);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [isPlaying, setIsPlaying] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    const load = async () => {
      setStatus("loading");
      setErrorMessage("");

      try {
        let objectUrl;
        if (blob) {
          objectUrl = URL.createObjectURL(blob);
        } else if (src) {
          objectUrl = await fetchAudioBlobUrl(src, token);
        } else {
          throw new Error("No audio source provided.");
        }

        if (isCancelled) {
          URL.revokeObjectURL(objectUrl);
          return;
        }

        if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = objectUrl;

        if (audioRef.current) {
          audioRef.current.src = objectUrl;
        }

        setStatus("ready");
      } catch (error) {
        if (!isCancelled) {
          setStatus("error");
          setErrorMessage(error.message || "Could not load this audio.");
        }
      }
    };

    load();

    return () => {
      isCancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blob, src]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(() => {
        setStatus("error");
        setErrorMessage("Could not play this audio.");
      });
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      togglePlay();
    }
  };

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60)
      .toString()
      .padStart(2, "0");
    return `${mins}:${secs}`;
  };

  return (
    <div className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white px-3 py-2 dark:border-stone-700 dark:bg-stone-800">
      <audio
        ref={audioRef}
        autoPlay={autoPlay}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onError={() => {
          setStatus("error");
          setErrorMessage("Could not load this audio.");
        }}
        className="hidden"
      />

      {status === "loading" && (
        <Loader2 className="h-5 w-5 animate-spin text-amber-700" aria-hidden="true" />
      )}

      {status === "error" && (
        <>
          <AlertTriangle className="h-5 w-5 text-red-600" aria-hidden="true" />
          <span role="alert" className="flex-1 text-xs text-red-600 dark:text-red-400">
            {errorMessage}
          </span>
        </>
      )}

      {status === "ready" && (
        <>
          <button
            type="button"
            onClick={togglePlay}
            onKeyDown={handleKeyDown}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-amber-800 text-amber-50 transition hover:bg-amber-900"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4 translate-x-0.5" aria-hidden="true" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            {label && (
              <p className="truncate text-xs font-medium text-stone-700 dark:text-stone-300">
                {label}
              </p>
            )}
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-700">
              <div
                className="h-full rounded-full bg-amber-700 transition-all dark:bg-amber-500"
                style={{ width: duration ? `${(progress / duration) * 100}%` : "0%" }}
              />
            </div>
          </div>

          <span className="flex-shrink-0 text-xs tabular-nums text-stone-500 dark:text-stone-400">
            {formatTime(progress)} / {formatTime(duration)}
          </span>
        </>
      )}

      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label="Delete recording"
          className="flex-shrink-0 rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
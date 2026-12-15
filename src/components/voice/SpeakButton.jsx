// import { useEffect, useRef, useState } from "react";
// import { Volume2, Loader2, Square } from "lucide-react";
// import { fetchAudioBlobUrl } from "../../services/voiceService.js";

// export default function SpeakButton({ label = "Listen", onGenerate, token, className = "" }) {
//   const [status, setStatus] = useState("idle"); // idle | loading | playing | error
//   const [errorMessage, setErrorMessage] = useState("");
//   const audioRef = useRef(null);
//   const objectUrlRef = useRef(null);

//   useEffect(() => {
//     return () => {
//       if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
//       if (audioRef.current) {
//         audioRef.current.pause();
//         audioRef.current = null;
//       }
//     };
//   }, []);

//   const stopPlayback = () => {
//     if (audioRef.current) {
//       audioRef.current.pause();
//       audioRef.current.currentTime = 0;
//     }
//     setStatus("idle");
//   };

//   const handleClick = async () => {
//     if (status === "playing") {
//       stopPlayback();
//       return;
//     }
//     if (status === "loading") return;

//     setStatus("loading");
//     setErrorMessage("");

//     try {
//       const { url } = await onGenerate();
//       const blobUrl = await fetchAudioBlobUrl(url, token);

//       if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
//       objectUrlRef.current = blobUrl;

//       const audio = new Audio(blobUrl);
//       audioRef.current = audio;

//       audio.onended = () => setStatus("idle");
//       audio.onerror = () => {
//         setStatus("error");
//         setErrorMessage("Could not play this audio.");
//       };

//       await audio.play();
//       setStatus("playing");
//     } catch (error) {
//       setStatus("error");
//       setErrorMessage(error.message || "Could not generate audio. Please try again.");
//     }
//   };

//   const handleKeyDown = (e) => {
//     if (e.key === "Enter" || e.key === " ") {
//       e.preventDefault();
//       handleClick();
//     }
//   };

//   const Icon = status === "loading" ? Loader2 : status === "playing" ? Square : Volume2;

//   return (
//     <div className="inline-flex flex-col items-start gap-1">
//       <button
//         type="button"
//         onClick={handleClick}
//         onKeyDown={handleKeyDown}
//         disabled={status === "loading"}
//         aria-label={status === "playing" ? `Stop ${label}` : label}
//         aria-pressed={status === "playing"}
//         className={`inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-800 transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-stone-600 dark:bg-stone-800 dark:text-amber-300 dark:hover:bg-stone-700 ${className}`}
//       >
//         <Icon className={`h-3.5 w-3.5 ${status === "loading" ? "animate-spin" : ""}`} aria-hidden="true" />
//         {status === "playing" ? "Stop" : label}
//       </button>
//       {status === "error" && (
//         <span role="alert" className="text-xs text-red-600 dark:text-red-400">
//           {errorMessage}
//         </span>
//       )}
//     </div>
//   );
// }





import { useEffect, useRef, useState } from "react";
import { Volume2, Loader2, Square } from "lucide-react";
import { fetchAudioBlobUrl } from "../../services/voiceService.js";

export default function SpeakButton({ label = "Listen", onGenerate, token, className = "" }) {
  const [status, setStatus] = useState("idle"); // idle | loading | playing | error
  const [errorMessage, setErrorMessage] = useState("");
  const audioRef = useRef(null);
  const objectUrlRef = useRef(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const stopPlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setStatus("idle");
  };

  const handleClick = async () => {
    if (status === "playing") {
      stopPlayback();
      return;
    }
    if (status === "loading") return;

    setStatus("loading");
    setErrorMessage("");

    try {
      const { audio } = await onGenerate();

      if (!audio?.url) {
        throw new Error("The server did not return an audio file for this request.");
      }

      const blobUrl = await fetchAudioBlobUrl(audio.url, token);

      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = blobUrl;

      const audioEl = new Audio(blobUrl);
      audioRef.current = audioEl;

      audioEl.onended = () => setStatus("idle");
      audioEl.onerror = () => {
        setStatus("error");
        setErrorMessage("Could not play this audio.");
      };

      await audioEl.play();
      setStatus("playing");
    } catch (error) {
      setStatus("error");
      setErrorMessage(error.message || "Could not generate audio. Please try again.");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleClick();
    }
  };

  const Icon = status === "loading" ? Loader2 : status === "playing" ? Square : Volume2;

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        disabled={status === "loading"}
        aria-label={status === "playing" ? `Stop ${label}` : label}
        aria-pressed={status === "playing"}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-800 transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-stone-600 dark:bg-stone-800 dark:text-amber-300 dark:hover:bg-stone-700 ${className}`}
      >
        <Icon className={`h-3.5 w-3.5 ${status === "loading" ? "animate-spin" : ""}`} aria-hidden="true" />
        {status === "playing" ? "Stop" : label}
      </button>
      {status === "error" && (
        <span role="alert" className="text-xs text-red-600 dark:text-red-400">
          {errorMessage}
        </span>
      )}
    </div>
  );
}
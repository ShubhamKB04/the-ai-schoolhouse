import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import ResultCard from "../components/quiz/ResultCard.jsx";
import { getQuizResultById } from "../services/quizService.js";

export default function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = useAuth();
  const resultId = location.state?.resultId;

  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!resultId) {
      setIsLoading(false);
      return;
    }

    const fetchResult = async () => {
      setIsLoading(true);
      setError("");
      try {
        const data = await getQuizResultById(resultId, token);
        setResult(data.result);
      } catch (err) {
        setError(err.message || "Could not load this result.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchResult();
  }, [resultId, token]);

  if (!resultId) {
    return (
      <div className="max-w-xl mx-auto text-center py-16 px-4">
        <p className="text-stone-600 dark:text-stone-400 mb-4">
          No quiz result to show. Take a quiz to see your results here.
        </p>
        <button
          onClick={() => navigate("/study")}
          className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-medium"
        >
          Go to Study Room
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16 px-4 text-stone-600 dark:text-stone-400">
        Loading your result...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto text-center py-16 px-4">
        <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
        <button
          onClick={() => navigate("/study")}
          className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-medium"
        >
          Go to Study Room
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <ResultCard result={result} />

      <div className="flex flex-col sm:flex-row gap-3 mt-8">
        <button
          onClick={() => navigate("/study-room/" + result.bookId)}
          className="flex-1 py-3 rounded-lg border border-stone-300 dark:border-stone-600 text-stone-700 dark:text-stone-300 font-medium hover:bg-stone-50 dark:hover:bg-stone-700"
        >
          Back to Study Room
        </button>
        <button
          onClick={() => navigate("/quiz", { state: { bookId: result.bookId } })}
          className="flex-1 py-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-medium"
        >
          Try Another Quiz
        </button>
      </div>
    </div>
  );
}
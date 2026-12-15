





// import { useState } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import toast from "react-hot-toast";
// import { useAuth } from "../hooks/useAuth.js";
// import QuizSetup from "../components/quiz/QuizSetup.jsx";
// import QuestionCard from "../components/quiz/QuestionCard.jsx";
// import QuizProgress from "../components/quiz/QuizProgress.jsx";
// import { generateQuiz, submitQuiz } from "../services/quizService.js";

// export default function Quiz() {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { token } = useAuth();

//   const bookId = location.state?.bookId;
//   const bookTitle = location.state?.bookTitle || "";

//   const [quiz, setQuiz] = useState(null);
//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [answers, setAnswers] = useState({});
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [setupError, setSetupError] = useState("");

//   if (!bookId) {
//     return (
//       <div className="max-w-xl mx-auto text-center py-16 px-4">
//         <p className="text-stone-600 dark:text-stone-400 mb-4">
//           No textbook selected. Please open a quiz from your Study Room.
//         </p>
//         <button
//           onClick={() => navigate("/study")}
//           className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-medium"
//         >
//           Go to Study Room
//         </button>
//       </div>
//     );
//   }

//   const handleGenerate = async ({ numberOfQuestions, difficulty }) => {
//     setIsGenerating(true);
//     setSetupError("");
//     try {
//       const data = await generateQuiz(bookId, numberOfQuestions, difficulty, token);
//       setQuiz(data.quiz);
//       setAnswers({});
//       setCurrentIndex(0);
//     } catch (error) {
//       setSetupError(error.message || "Could not generate quiz. Please try again.");
//     } finally {
//       setIsGenerating(false);
//     }
//   };

//   const handleSelectOption = (questionId, optionId) => {
//     setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
//   };

//   const handleSubmit = async () => {
//     const unansweredCount = quiz.questions.length - Object.keys(answers).length;
//     if (unansweredCount > 0) {
//       const confirmed = window.confirm(
//         `You have ${unansweredCount} unanswered question(s). Submit anyway?`
//       );
//       if (!confirmed) return;
//     }

//     setIsSubmitting(true);
//     try {
//       const formattedAnswers = Object.entries(answers).map(([questionId, selectedOptionId]) => ({
//         questionId,
//         selectedOptionId,
//       }));

//       const data = await submitQuiz(quiz.quizId, formattedAnswers, token);
//       navigate("/result", { state: { resultId: data.result.resultId } });
//     } catch (error) {
//       toast.error(error.message || "Could not submit quiz. Please try again.");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   if (!quiz) {
//     return (
//       <div className="max-w-2xl mx-auto py-10 px-4">
//         <QuizSetup
//           bookTitle={bookTitle}
//           onGenerate={handleGenerate}
//           isGenerating={isGenerating}
//           error={setupError}
//         />
//       </div>
//     );
//   }

//   const currentQuestion = quiz.questions[currentIndex];
//   const answeredCount = Object.keys(answers).length;
//   const isLastQuestion = currentIndex === quiz.questions.length - 1;

//   return (
//     <div className="max-w-2xl mx-auto py-10 px-4">
//       <QuizProgress
//         currentIndex={currentIndex}
//         totalQuestions={quiz.questions.length}
//         answeredCount={answeredCount}
//       />

//       <QuestionCard
//         question={currentQuestion}
//         questionNumber={currentIndex + 1}
//         selectedOptionId={answers[currentQuestion.questionId] || null}
//         onSelectOption={(optionId) => handleSelectOption(currentQuestion.questionId, optionId)}
//         onPrevious={() => setCurrentIndex((i) => Math.max(0, i - 1))}
//         onNext={() => setCurrentIndex((i) => Math.min(quiz.questions.length - 1, i + 1))}
//         isFirst={currentIndex === 0}
//         isLast={isLastQuestion}
//         bookId={bookId}
//         token={token}
//       />

//       {isLastQuestion && (
//         <button
//           type="button"
//           onClick={handleSubmit}
//           disabled={isSubmitting}
//           className="w-full mt-6 py-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
//         >
//           {isSubmitting ? "Submitting..." : "Submit Quiz"}
//         </button>
//       )}
//     </div>
//   );
// }





import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../hooks/useAuth.js";
import QuizSetup from "../components/quiz/QuizSetup.jsx";
import QuestionCard from "../components/quiz/QuestionCard.jsx";
import QuizProgress from "../components/quiz/QuizProgress.jsx";
import { generateQuiz, submitQuiz } from "../services/quizService.js";

export default function Quiz() {
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = useAuth();

  const bookId = location.state?.bookId;
  const bookTitle = location.state?.bookTitle || "";

  const [quiz, setQuiz] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [setupError, setSetupError] = useState("");

  if (!bookId) {
    return (
      <div className="max-w-xl mx-auto text-center py-16 px-4">
        <p className="text-stone-600 mb-4">
          No textbook selected. Please open a quiz from your Study Room.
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

  const handleGenerate = async ({ numberOfQuestions, difficulty }) => {
    setIsGenerating(true);
    setSetupError("");
    try {
      const data = await generateQuiz(bookId, numberOfQuestions, difficulty, token);
      setQuiz(data.quiz);
      setAnswers({});
      setCurrentIndex(0);
    } catch (error) {
      setSetupError(error.message || "Could not generate quiz. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectOption = (questionId, optionId) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmit = async () => {
    const unansweredCount = quiz.questions.length - Object.keys(answers).length;
    if (unansweredCount > 0) {
      const confirmed = window.confirm(
        `You have ${unansweredCount} unanswered question(s). Submit anyway?`
      );
      if (!confirmed) return;
    }

    setIsSubmitting(true);
    try {
      const formattedAnswers = Object.entries(answers).map(([questionId, selectedOptionId]) => ({
        questionId,
        selectedOptionId,
      }));

      const data = await submitQuiz(quiz.quizId, formattedAnswers, token);
      navigate("/result", { state: { resultId: data.result.resultId } });
    } catch (error) {
      toast.error(error.message || "Could not submit quiz. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!quiz) {
    return (
      <div className="max-w-2xl mx-auto py-10 px-4">
        <QuizSetup
          bookTitle={bookTitle}
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          error={setupError}
        />
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const isLastQuestion = currentIndex === quiz.questions.length - 1;

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <QuizProgress
        currentIndex={currentIndex}
        totalQuestions={quiz.questions.length}
        answeredCount={answeredCount}
      />

      <QuestionCard
        question={currentQuestion}
        questionNumber={currentIndex + 1}
        selectedOptionId={answers[currentQuestion.questionId] || null}
        onSelectOption={(optionId) => handleSelectOption(currentQuestion.questionId, optionId)}
        onPrevious={() => setCurrentIndex((i) => Math.max(0, i - 1))}
        onNext={() => setCurrentIndex((i) => Math.min(quiz.questions.length - 1, i + 1))}
        isFirst={currentIndex === 0}
        isLast={isLastQuestion}
        bookId={bookId}
        token={token}
      />

      {isLastQuestion && (
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full mt-6 py-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Submitting..." : "Submit Quiz"}
        </button>
      )}
    </div>
  );
}
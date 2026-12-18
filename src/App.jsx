

// import { Routes, Route } from "react-router-dom";
// import PageLayout from "./components/layout/PageLayout.jsx";
// import ProtectedRoute from "./components/common/ProtectedRoute.jsx";
// import Home from "./pages/Home.jsx";
// import Login from "./pages/Login.jsx";
// import Register from "./pages/Register.jsx";
// import UploadBook from "./pages/UploadBook.jsx";
// import StudyRoom from "./pages/StudyRoom.jsx";
// import AskTeacher from "./pages/AskTeacher.jsx";
// import Quiz from "./pages/Quiz.jsx";
// import Result from "./pages/Result.jsx";
// import Dashboard from "./pages/Dashboard.jsx";
// import Flashcards from "./pages/Flashcards.jsx";
// import NotFound from "./pages/NotFound.jsx";
// import Settings from "./pages/Settings.jsx";
// import AdminDashboard from "./pages/AdminDashboard.jsx";

// function App() {
//   return (
//     <Routes>
//       <Route element={<PageLayout />}>
//         <Route path="/" element={<Home />} />
//         <Route path="/login" element={<Login />} />
//         <Route path="/register" element={<Register />} />
        

//         <Route element={<ProtectedRoute />}>
//           <Route path="/dashboard" element={<Dashboard />} />
//           <Route path="/upload" element={<UploadBook />} />
//           <Route path="/study" element={<StudyRoom />} />
//           <Route path="/study-room/:bookId" element={<StudyRoom />} />
//           <Route path="/ask-teacher" element={<AskTeacher />} />
//           <Route path="/quiz" element={<Quiz />} />
//           <Route path="/result" element={<Result />} />
//           <Route path="/flashcards/:bookId" element={<Flashcards />} />
//           <Route path="/settings" element={<Settings />} />
//         </Route>

//            <Route element={<AdminRoute />}>
//           <Route path="/admin" element={<AdminDashboard />} />
//         </Route>

//         <Route path="*" element={<NotFound />} />
//       </Route>
//     </Routes>
//   );
// }

// export default App;




// import { Routes, Route } from "react-router-dom";
// import PageLayout from "./components/layout/PageLayout.jsx";
// import ProtectedRoute from "./components/common/ProtectedRoute.jsx";
// import AdminRoute from "./components/common/AdminRoute.jsx";
// import Home from "./pages/Home.jsx";
// import Login from "./pages/Login.jsx";
// import Register from "./pages/Register.jsx";
// import UploadBook from "./pages/UploadBook.jsx";
// import StudyRoom from "./pages/StudyRoom.jsx";
// import AskTeacher from "./pages/AskTeacher.jsx";
// import Quiz from "./pages/Quiz.jsx";
// import Result from "./pages/Result.jsx";
// import Dashboard from "./pages/Dashboard.jsx";
// import Flashcards from "./pages/Flashcards.jsx";
// import NotFound from "./pages/NotFound.jsx";
// import Settings from "./pages/Settings.jsx";
// import AdminDashboard from "./pages/AdminDashboard.jsx";

// function App() {
//   return (
//     <Routes>
//       <Route element={<PageLayout />}>
//         <Route path="/" element={<Home />} />
//         <Route path="/login" element={<Login />} />
//         <Route path="/register" element={<Register />} />

//         <Route element={<ProtectedRoute />}>
//           <Route path="/dashboard" element={<Dashboard />} />
//           <Route path="/upload" element={<UploadBook />} />
//           <Route path="/study" element={<StudyRoom />} />
//           <Route path="/study-room/:bookId" element={<StudyRoom />} />
//           <Route path="/ask-teacher" element={<AskTeacher />} />
//           <Route path="/quiz" element={<Quiz />} />
//           <Route path="/result" element={<Result />} />
//           <Route path="/flashcards/:bookId" element={<Flashcards />} />
//           <Route path="/settings" element={<Settings />} />
//         </Route>

//         <Route element={<AdminRoute />}>
//           <Route path="/admin" element={<AdminDashboard />} />
//         </Route>

//         <Route path="*" element={<NotFound />} />
//       </Route>
//     </Routes>
//   );
// }

// export default App;



// part3

import { Routes, Route } from "react-router-dom";
import PageLayout from "./components/layout/PageLayout.jsx";
import ProtectedRoute from "./components/common/ProtectedRoute.jsx";
import AdminRoute from "./components/common/AdminRoute.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import UploadBook from "./pages/UploadBook.jsx";
import StudyRoom from "./pages/StudyRoom.jsx";
import AskTeacher from "./pages/AskTeacher.jsx";
import Quiz from "./pages/Quiz.jsx";
import Result from "./pages/Result.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Flashcards from "./pages/Flashcards.jsx";
import NotFound from "./pages/NotFound.jsx";
import Settings from "./pages/Settings.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";

function App() {
  return (
    <Routes>
      <Route element={<PageLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/upload" element={<UploadBook />} />
          <Route path="/study" element={<StudyRoom />} />
          <Route path="/study-room/:bookId" element={<StudyRoom />} />
          <Route path="/ask-teacher" element={<AskTeacher />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/result" element={<Result />} />
          <Route path="/flashcards/:bookId" element={<Flashcards />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
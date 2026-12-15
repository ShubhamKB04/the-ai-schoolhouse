// import React from 'react'
// import ReactDOM from 'react-dom/client'
// import { BrowserRouter } from 'react-router-dom'
// import { Toaster } from 'react-hot-toast'
// import { AuthProvider } from './context/AuthContext.jsx'
// import App from './App.jsx'
// import './index.css'

// ReactDOM.createRoot(document.getElementById('root')).render(
//   <React.StrictMode>
//     <BrowserRouter>
//       <AuthProvider>
//         <App />
//         <Toaster
//           position="top-right"
//           toastOptions={{
//             duration: 3000,
//             style: {
//               background: '#fffbeb',
//               color: '#1c1917',
//               border: '1px solid #fcd34d',
//               borderRadius: '0.75rem',
//               padding: '12px 16px',
//               boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
//               maxWidth: '90vw',
//             },
//             success: {
//               iconTheme: {
//                 primary: '#92400e',
//                 secondary: '#fffbeb',
//               },
//             },
//           }}
//         />
//       </AuthProvider>
//     </BrowserRouter>
//   </React.StrictMode>,
// )

import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import App from "./App.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <App />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: "#fffbeb",
                color: "#1c1917",
                border: "1px solid #fcd34d",
                borderRadius: "0.75rem",
                padding: "12px 16px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                maxWidth: "90vw",
              },
              success: {
                iconTheme: {
                  primary: "#92400e",
                  secondary: "#fffbeb",
                },
              },
            }}
          />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>,
);

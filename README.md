# The AI Schoolhouse

An AI-powered study platform (MERN stack) where students upload textbooks and get AI-generated summaries, flashcards, a Q&A assistant, and quizzes — plus a dashboard to track their progress.

## Features
- JWT authentication (register/login)
- Textbook upload (PDF/DOCX/TXT) with text extraction and chunking
- AI Study Room: summaries, key concepts, definitions, flashcards (Gemini)
- Ask Mr. AI: textbook-grounded Q&A chat
- AI Quiz: generated MCQs, backend-graded, retakeable
- Student Dashboard: stats, textbooks, recent chats, quiz history, weak topics, delete textbook

## Technology Stack
- Frontend: React 19, Vite, React Router, Tailwind CSS, lucide-react, react-hot-toast
- Backend: Node.js, Express 5, Mongoose 9, JWT, Multer, `@google/genai`
- Database: MongoDB

## Architecture
Client (`client/`) talks to a REST API (`server/`) over `/api/*`. Auth via JWT in `Authorization: Bearer` header, stored client-side as `aiSchoolhouseToken`.

## Frontend Structure

src/
components/{layout,common,dashboard,study,chat,quiz}/
context/AuthContext.jsx
hooks/useAuth.js
pages/{Home,Login,Register,UploadBook,StudyRoom,AskTeacher,Quiz,Result,Dashboard}.jsx
services/{authService,bookService,chatService,quizService,dashboardService}.js
utils/formatFileSize.js


## Backend Structure

server/
config/db.js
controllers/{auth,book,chat,quiz,dashboard}Controller.js
middleware/{authMiddleware,uploadMiddleware,rateLimitMiddleware,notFoundMiddleware,errorMiddleware}.js
models/{User,Book,Chat,Quiz,QuizResult}.js
prompts/{questionPrompt,quizPrompt}.js
routes/{authRoutes,bookRoutes,chatRoutes,quizRoutes,dashboardRoutes,healthRoutes}.js
services/{aiService,bookService,quizService,dashboardService}.js
server.js


## Prerequisites
- Node.js 18+
- MongoDB running locally or a connection string
- A Google Gemini API key

## Installation
```powershell
git clone <repo-url>
cd the-ai-schoolhouse
```

### Backend Setup
```powershell
cd server
npm install
cp .env.example .env   # then fill in real values
npm run dev
```

### Frontend Setup
```powershell
cd client
npm install
npm run dev
```

## Environment Variables (`server/.env`)

PORT=5000
MONGO_URI=your_mongodb_connection_string
NODE_ENV=development
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_ai_api_key

GENERAL_RATE_LIMIT_WINDOW_MS=900000
GENERAL_RATE_LIMIT_MAX=300
AUTH_RATE_LIMIT_MAX=20
AI_RATE_LIMIT_MAX=30
DELETE_RATE_LIMIT_MAX=30


## MongoDB Setup
Run a local instance (`mongod`) or use MongoDB Atlas and set `MONGO_URI` accordingly.

## AI Provider Setup
Get a Gemini API key from Google AI Studio and set `GEMINI_API_KEY`. The app uses `gemini-2.5-flash` via `@google/genai`.

## Development
Run backend (`npm run dev` in `server/`) and frontend (`npm run dev` in `client/`) in separate terminals.

## Production Build
```powershell
cd client
npm run build
```
Serve `client/dist` with any static host; run `server/` with `NODE_ENV=production`.

## API Endpoint Summary
| Method | Endpoint | Auth |
|---|---|---|
| POST | /api/auth/register | No |
| POST | /api/auth/login | No |
| GET | /api/auth/me | Yes |
| POST | /api/books/upload | Yes |
| GET | /api/books | Yes |
| GET | /api/books/:bookId | Yes |
| DELETE | /api/books/:bookId | Yes |
| POST | /api/books/:bookId/generate-study-material | Yes |
| POST | /api/chat/ask | Yes |
| GET | /api/chat/:bookId/history | Yes |
| POST | /api/quiz/generate | Yes |
| POST | /api/quiz/submit | Yes |
| GET | /api/quiz/results | Yes |
| GET | /api/quiz/results/:resultId | Yes |
| GET | /api/dashboard | Yes |

## Authentication
JWT issued on register/login, sent as `Authorization: Bearer <token>`. `protect` middleware verifies and attaches `req.user`.

## Textbook Upload & Processing Flow
Multer saves the file → text extracted (`pdf-parse`/`mammoth`) → split into chunks → stored on the `Book` document with a `status` of `uploaded → processing → completed/failed`.

## Study Room Flow
Fetches the book, lets the student generate/regenerate AI study material (summary, key concepts, flashcards) from the stored chunks.

## Ask Mr. AI Flow
Keyword-relevance selects the most relevant chunks for a question, sends them to Gemini, stores the Q&A as a `Chat` record.

## Quiz Generation & Secure Grading Flow
AI generates MCQs from sampled chunks → validated and stored server-side with `correctOption` hidden from the client → student submits answers → backend grades using stored answers only → `QuizResult` saved, `Quiz.isSubmitted` locked to prevent replay.

## Dashboard Features
Stats (books, chats, quizzes, average/best score), uploaded textbooks with contextual actions, recent chats, quiz history, weak topics computed from incorrect answers' `topic` labels — all backend-calculated, never trusting client input.

## Security Features
Helmet security headers, rate limiting (general/auth/AI/delete), JWT auth on every protected route, ownership checks on every resource, safe field projections (never exposing extracted text, chunks, file paths, or correct answers pre-submission).

## Rate Limiting
Configurable via env vars; general limiter on `/api`, stricter limiters on auth, AI-backed routes, and textbook deletion. Returns `429` with a JSON error on excess.

## Supported File Types & Size Limit
PDF, DOCX, TXT — max 10 MB per upload.

## Testing
Use Postman or curl against the endpoints above; see the manual testing checklist in project notes for UI flows.

## Troubleshooting
- **CORS error**: confirm `CLIENT_URL` matches the frontend origin exactly.
- **401 on every request**: token expired or missing — log in again.
- **Gemini errors**: verify `GEMINI_API_KEY` is valid and has quota.
- **Mongo connection refused**: confirm `mongod` is running or `MONGO_URI` is reachable.

## Deployment Notes
Set `NODE_ENV=production`, use a process manager (PM2) for the API, serve the built frontend via a static host or CDN, and set real secrets via your hosting platform's environment variable settings — never commit `.env`.

## License
For educational/personal project use.
import { useNavigate } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import EmptyState from './EmptyState.jsx'

function RecentChats({ chats }) {
  const navigate = useNavigate()

  if (!chats || chats.length === 0) {
    return (
      <EmptyState
        icon={MessageCircle}
        title="No conversations yet"
        description="Ask Mr. AI a question about any of your textbooks to see it here."
      />
    )
  }

  return (
    <ul className="space-y-3">
      {chats.map((chat, index) => (
        <li
          key={`${chat.bookId}-${chat.createdAt}-${index}`}
          className="rounded-2xl border border-amber-200 bg-white p-4 dark:border-stone-700 dark:bg-stone-900"
        >
          <p className="truncate text-xs font-semibold uppercase tracking-wide text-amber-800">
            {chat.bookTitle}
          </p>
          <p className="mt-1 break-words text-sm font-medium text-stone-900 dark:text-stone-100">
            {chat.question}
          </p>
          <p className="mt-1 break-words text-sm text-stone-600 dark:text-stone-400">
            {chat.answerPreview}
          </p>
          <p className="mt-2 text-xs text-stone-400">
            {new Date(chat.createdAt).toLocaleString()}
          </p>

          <button
            type="button"
            onClick={() =>
              navigate('/ask-teacher', { state: { bookId: chat.bookId, bookTitle: chat.bookTitle } })
            }
            className="mt-3 text-xs font-semibold text-amber-800 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
          >
            Continue Chat
          </button>
        </li>
      ))}
    </ul>
  )
}

export default RecentChats
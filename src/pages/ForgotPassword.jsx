import { useState } from 'react'
import { Link } from 'react-router-dom'
import { KeyRound, Loader2, MailCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { forgotPassword } from '../services/passwordService.js'

const EMAIL_REGEX = /^\S+@\S+\.\S+$/

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSent, setIsSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (isSubmitting) return

    if (!email.trim()) {
      setError('Email is required')
      return
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Please enter a valid email address')
      return
    }

    setIsSubmitting(true)

    try {
      await forgotPassword(email.trim())
      setIsSent(true)
    } catch (err) {
      const message = err.message || 'Unable to send reset link'
      setError(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-amber-50 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-amber-200 bg-orange-50 p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-950">
            {isSent ? (
              <MailCheck className="h-6 w-6 text-amber-50" aria-hidden="true" />
            ) : (
              <KeyRound className="h-6 w-6 text-amber-50" aria-hidden="true" />
            )}
          </span>
          <h1 className="text-2xl font-bold text-stone-900">
            {isSent ? 'Check your email' : 'Forgot password?'}
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            {isSent
              ? 'If an account with that email exists, we have sent a password reset link. It expires in 15 minutes.'
              : 'Enter your email and we will send you a link to reset your password.'}
          </p>
        </div>

        {isSent ? (
          <div className="space-y-4">
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-stone-700">
              Did not get the email? Check your spam folder, or try again in a few minutes.
            </p>
            <button
              type="button"
              onClick={() => setIsSent(false)}
              className="w-full rounded-xl border border-amber-300 bg-white px-5 py-2.5 text-sm font-semibold text-amber-900 transition hover:bg-amber-100"
            >
              Try a different email
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {error && (
              <div
                role="alert"
                aria-live="assertive"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-stone-700">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-amber-200 bg-white px-4 py-2.5 text-stone-900 outline-none transition focus:border-amber-800 focus:ring-2 focus:ring-amber-700"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {isSubmitting ? 'Sending...' : 'Send reset link'}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-stone-600">
          Remembered your password?{' '}
          <Link to="/login" className="font-semibold text-amber-800 hover:text-amber-900">
            Back to log in
          </Link>
        </p>
      </div>
    </div>
  )
}

export default ForgotPassword
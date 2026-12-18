// import { useState } from 'react'
// import { Link, useNavigate, useLocation } from 'react-router-dom'
// import { School, Eye, EyeOff, Loader2 } from 'lucide-react'
// import toast from 'react-hot-toast'
// import { useAuth } from '../hooks/useAuth.js'

// function Login() {
//   const { login } = useAuth()
//   const navigate = useNavigate()
//   const location = useLocation()

//   const [formData, setFormData] = useState({ email: '', password: '' })
//   const [showPassword, setShowPassword] = useState(false)
//   const [errors, setErrors] = useState({})
//   const [isSubmitting, setIsSubmitting] = useState(false)
//   const [formError, setFormError] = useState('')

//   const redirectTo = location.state?.from?.pathname || '/upload'

//   const handleChange = (e) => {
//     const { name, value } = e.target
//     setFormData((prev) => ({ ...prev, [name]: value }))
//   }

//   const validate = () => {
//     const nextErrors = {}

//     if (!formData.email.trim()) {
//       nextErrors.email = 'Email is required'
//     }

//     if (!formData.password) {
//       nextErrors.password = 'Password is required'
//     }

//     setErrors(nextErrors)
//     return Object.keys(nextErrors).length === 0
//   }

//   const handleSubmit = async (e) => {
//     e.preventDefault()
//     setFormError('')

//     if (isSubmitting) return
//     if (!validate()) return

//     setIsSubmitting(true)

//     try {
//       await login(formData.email.trim(), formData.password)
//       toast.success('Login successful')
//       navigate(redirectTo, { replace: true })
//     } catch (error) {
//       setFormError(error.message || 'Unable to log in')
//       toast.error(error.message || 'Unable to log in')
//       setFormData((prev) => ({ ...prev, password: '' }))
//     } finally {
//       setIsSubmitting(false)
//     }
//   }

//   return (
//     <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-amber-50 px-4 py-10">
//       <div className="w-full max-w-md rounded-2xl border border-amber-200 bg-orange-50 p-6 shadow-sm sm:p-8">
//         <div className="mb-6 flex flex-col items-center text-center">
//           <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-950">
//             <School className="h-6 w-6 text-amber-50" aria-hidden="true" />
//           </span>
//           <h1 className="text-2xl font-bold text-stone-900">Welcome back</h1>
//           <p className="mt-1 text-sm text-stone-600">Log in to continue learning</p>
//         </div>

//         {formError && (
//           <div
//             role="alert"
//             aria-live="assertive"
//             className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
//           >
//             {formError}
//           </div>
//         )}

//         <form onSubmit={handleSubmit} noValidate className="space-y-4">
//           <div>
//             <label htmlFor="email" className="mb-1 block text-sm font-medium text-stone-700">
//               Email address
//             </label>
//             <input
//               id="email"
//               name="email"
//               type="email"
//               autoComplete="email"
//               value={formData.email}
//               onChange={handleChange}
//               className="w-full rounded-xl border border-amber-200 bg-white px-4 py-2.5 text-stone-900 outline-none transition focus:border-amber-800 focus:ring-2 focus:ring-amber-700"
//               aria-invalid={Boolean(errors.email)}
//               aria-describedby={errors.email ? 'email-error' : undefined}
//             />
//             {errors.email && (
//               <p id="email-error" className="mt-1 text-sm text-red-600">
//                 {errors.email}
//               </p>
//             )}
//           </div>

//           <div>
//             <label htmlFor="password" className="mb-1 block text-sm font-medium text-stone-700">
//               Password
//             </label>
//             <div className="relative">
//               <input
//                 id="password"
//                 name="password"
//                 type={showPassword ? 'text' : 'password'}
//                 autoComplete="current-password"
//                 value={formData.password}
//                 onChange={handleChange}
//                 className="w-full rounded-xl border border-amber-200 bg-white px-4 py-2.5 pr-11 text-stone-900 outline-none transition focus:border-amber-800 focus:ring-2 focus:ring-amber-700"
//                 aria-invalid={Boolean(errors.password)}
//                 aria-describedby={errors.password ? 'password-error' : undefined}
//               />
//               <button
//                 type="button"
//                 onClick={() => setShowPassword((prev) => !prev)}
//                 aria-label={showPassword ? 'Hide password' : 'Show password'}
//                 className="absolute inset-y-0 right-0 flex items-center px-3 text-stone-500 hover:text-stone-800"
//               >
//                 {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
//               </button>
//             </div>
//             {errors.password && (
//               <p id="password-error" className="mt-1 text-sm text-red-600">
//                 {errors.password}
//               </p>
//             )}
//           </div>

//           <button
//             type="submit"
//             disabled={isSubmitting}
//             className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
//           >
//             {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
//             {isSubmitting ? 'Logging in...' : 'Log in'}
//           </button>
//         </form>

//         <p className="mt-6 text-center text-sm text-stone-600">
//           Don&apos;t have an account?{' '}
//           <Link to="/register" className="font-semibold text-amber-800 hover:text-amber-900">
//             Create one
//           </Link>
//         </p>
//       </div>
//     </div>
//   )
// }

// export default Login


// part2
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { School, Eye, EyeOff, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth.js'

function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [formData, setFormData] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState('')

  const redirectTo = location.state?.from?.pathname || '/upload'

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const validate = () => {
    const nextErrors = {}

    if (!formData.email.trim()) {
      nextErrors.email = 'Email is required'
    }

    if (!formData.password) {
      nextErrors.password = 'Password is required'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    if (isSubmitting) return
    if (!validate()) return

    setIsSubmitting(true)

    try {
      await login(formData.email.trim(), formData.password)
      toast.success('Login successful')
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setFormError(error.message || 'Unable to log in')
      toast.error(error.message || 'Unable to log in')
      setFormData((prev) => ({ ...prev, password: '' }))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-amber-50 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-amber-200 bg-orange-50 p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-950">
            <School className="h-6 w-6 text-amber-50" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-bold text-stone-900">Welcome back</h1>
          <p className="mt-1 text-sm text-stone-600">Log in to continue learning</p>
        </div>

        {formError && (
          <div
            role="alert"
            aria-live="assertive"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-stone-700">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full rounded-xl border border-amber-200 bg-white px-4 py-2.5 text-stone-900 outline-none transition focus:border-amber-800 focus:ring-2 focus:ring-amber-700"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            {errors.email && (
              <p id="email-error" className="mt-1 text-sm text-red-600">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="password" className="block text-sm font-medium text-stone-700">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-sm font-semibold text-amber-800 hover:text-amber-900"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                className="w-full rounded-xl border border-amber-200 bg-white px-4 py-2.5 pr-11 text-stone-900 outline-none transition focus:border-amber-800 focus:ring-2 focus:ring-amber-700"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'password-error' : undefined}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-stone-500 hover:text-stone-800"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {errors.password && (
              <p id="password-error" className="mt-1 text-sm text-red-600">
                {errors.password}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-amber-50 transition hover:bg-amber-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {isSubmitting ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-600">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-amber-800 hover:text-amber-900">
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Login
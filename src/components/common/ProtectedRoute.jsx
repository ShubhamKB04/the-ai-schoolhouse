import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { School } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth.js'

function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 bg-amber-50 text-stone-700">
        <School className="h-10 w-10 animate-pulse text-amber-800" aria-hidden="true" />
        <p className="text-sm font-medium">Checking your session...</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

export default ProtectedRoute
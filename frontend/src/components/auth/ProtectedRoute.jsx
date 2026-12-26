import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-slate-600">
        Verifying session...
      </div>
    )
  }

  if (!isAuthenticated) {
    const loginPath =
      allowedRoles?.length === 1 && allowedRoles[0] === 'admin' ? '/admin/login' : '/login'
    return <Navigate to={loginPath} state={{ from: location }} replace />
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    const fallback = user?.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'
    return <Navigate to={fallback} replace />
  }

  return <Outlet />
}

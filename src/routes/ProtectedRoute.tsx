import { Navigate, Outlet } from 'react-router-dom'
import { useAppStore } from '@/stores/app'

export function ProtectedRoute() {
  const isAuthenticated = useAppStore(s => s.isAuthenticated)
  const isLoading = useAppStore(s => s.isLoading)

  // While restoring session (e.g. getCurrentUser running on mount), show spinner
  // to avoid premature redirect to /login
  if (isLoading && !isAuthenticated) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white dark:bg-slate-950">
        <div className="animate-spin rounded-full size-8 border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />
}

export function GuestOnlyRoute() {
  const isAuthenticated = useAppStore(s => s.isAuthenticated)
  const isLoading = useAppStore(s => s.isLoading)

  // While restoring session, show nothing to avoid flash to /
  if (isLoading) return null

  return !isAuthenticated ? <Outlet /> : <Navigate to="/" replace />
}

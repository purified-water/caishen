import type { ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <p
          role="status"
          className="flex items-center gap-2 text-sm font-medium text-slate-600"
        >
          <LoaderCircle size={18} className="animate-spin text-red-600" />
          Checking your account...
        </p>
      </main>
    )
  }
  if (!user) return <Navigate to="/login" replace />

  return <>{children}</>
}

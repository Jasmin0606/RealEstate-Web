import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/context/authStore'

interface Props {
  children: React.ReactNode
  requireSeller?: boolean
}

export function ProtectedRoute({ children, requireSeller = false }: Props) {
  const { isAuthenticated, user } = useAuthStore()
  const isSeller = user?.role === 'Seller' || user?.role === 'Both'
  const location = useLocation()

  if (!isAuthenticated)
    return <Navigate to="/login" state={{ from: location }} replace />

  if (requireSeller && !isSeller)
    return <Navigate to="/" replace />

  return <>{children}</>
}

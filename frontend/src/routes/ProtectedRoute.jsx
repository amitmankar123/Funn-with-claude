import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/** Lets through only the given role; everyone else goes to the matching login. */
export default function ProtectedRoute({ role, children }) {
  const { isMember, isAdmin } = useAuth()
  const location = useLocation()
  const allowed = role === 'ADMIN' ? isAdmin : isMember
  if (!allowed) {
    return <Navigate to={role === 'ADMIN' ? '/admin/login' : '/login'} replace state={{ from: location.pathname }} />
  }
  return children
}

import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

function ProtectedRoute({ allowedRoles }) {

  const { user, isAuthenticated } = useAuth()

  // Check whether user is logged in
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // Check whether user has permission for this role
  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={`/${user.role}/dashboard`} replace />
  }

  // Allow access to authorized users
  return <Outlet />
}

export default ProtectedRoute

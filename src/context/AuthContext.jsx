
import {
  createContext,
  useContext,
  useState,
} from 'react'

// Create Authentication Context
const AuthContext = createContext(null)

// Temporary demo users
const demoUsers = [
  {
    userId: 'admin@hrm.demo',
    password: 'Admin@123',
    name: 'Admin User',
    role: 'admin',
  },
  {
    userId: 'manager@hrm.demo',
    password: 'Manager@123',
    name: 'Manager User',
    role: 'manager',
  },
  {
    userId: 'accountant@hrm.demo',
    password: 'Accountant@123',
    name: 'Accountant User',
    role: 'accountant',
  },
  {
    userId: 'employee@hrm.demo',
    password: 'Employee@123',
    name: 'Employee User',
    role: 'employee',
  },
]

// Restore saved user session
function getSavedUser() {
  try {
    const savedUser =
      localStorage.getItem('hrm_user') ||
      sessionStorage.getItem('hrm_user')

    return savedUser ? JSON.parse(savedUser) : null
  } catch {
    return null
  }
}

// Authentication Provider
export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedUser)

  // Login function
  const login = (userId, password, rememberMe = false) => {
    const matchedUser = demoUsers.find(
      (item) =>
        item.userId.toLowerCase() === userId.trim().toLowerCase() &&
        item.password === password
    )

    if (!matchedUser) {
      return {
        success: false,
        message: 'Invalid Employee ID or Password.',
      }
    }

    // Never store password in browser storage
    const userData = {
      name: matchedUser.name,
      userId: matchedUser.userId,
      role: matchedUser.role,
    }

    // Clear previous session
    localStorage.removeItem('hrm_user')
    sessionStorage.removeItem('hrm_user')

    // Save according to Remember Me selection
    if (rememberMe) {
      localStorage.setItem(
        'hrm_user',
        JSON.stringify(userData)
      )
    } else {
      sessionStorage.setItem(
        'hrm_user',
        JSON.stringify(userData)
      )
    }

    setUser(userData)

    return {
      success: true,
      user: userData,
    }
  }

  // Logout function
  const logout = () => {
    setUser(null)

    localStorage.removeItem('hrm_user')
    sessionStorage.removeItem('hrm_user')
  }

  const value = {
    user,
    isAuthenticated: Boolean(user),
    login,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// Custom Authentication Hook
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    )
  }

  return context
}

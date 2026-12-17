
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'
import logo from '../../assets/softgen-logo.webp'

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()

  // Form states
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Error message state
  const [message, setMessage] = useState('')

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault()

    setMessage('')

    // Validate empty fields
    if (!userId.trim() || !password) {
      setMessage('Please enter your Employee ID and Password.')
      return
    }

    // Authenticate user
    const result = login(userId, password, rememberMe)

    // Handle invalid credentials
    if (!result.success) {
      setMessage(result.message)
      return
    }

    // Navigate according to user role
    navigate(`/${result.user.role}/dashboard`, {
      replace: true,
    })
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">

      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2">

        {/* Left Branding Section */}
        <div className="hidden md:flex flex-col justify-between bg-slate-900 text-white p-10">

          <div>
            <img
              src={logo}
              alt="Company Logo"
              className="h-14 w-auto object-contain mb-10"
            />

            <h1 className="text-3xl font-bold leading-tight">
              Human Resource
              <br />
              Management System
            </h1>

            <p className="text-slate-300 mt-4 leading-relaxed">
              Manage your workforce, attendance, projects and
              organizational activities from one place.
            </p>
          </div>

          <p className="text-sm text-slate-400">
            © {new Date().getFullYear()}Softgen Technologogies Pvt. Ltd. All rights reserved
          </p>

        </div>

        {/* Right Login Section */}
        <div className="p-6 sm:p-10 md:p-12">

          {/* Mobile Logo */}
          <div className="flex justify-center mb-8 md:hidden">
            <img
              src={logo}
              alt="Company Logo"
              className="h-12 w-auto object-contain"
            />
          </div>

          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">
              Welcome Back
            </h2>

            <p className="text-slate-500 mt-2">
              Please sign in to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Employee ID */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Email or Employee ID
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={userId}
                  onChange={(e) => {
                    setUserId(e.target.value)
                    setMessage('')
                  }}
                  placeholder="Enter email or employee ID"
                  className="w-full border border-slate-300 rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={19}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setMessage('')
                  }}
                  placeholder="Enter your password"
                  className="w-full border border-slate-300 rounded-lg py-3 pl-10 pr-12 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between gap-3">

              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 accent-blue-600"
                />

                Remember Me
              </label>

              <span className="text-sm text-slate-400 cursor-not-allowed">
                Forgot Password?
              </span>

            </div>

            {/* Error Message */}
            {message && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg p-3">
                {message}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors"
            >
              Sign In
            </button>

          </form>

          <p className="text-xs text-slate-400 text-center mt-8">
            Secure access to your HRM workspace.
          </p>

        </div>

      </div>

    </div>
  )
}

export default Login

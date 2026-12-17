
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  LogOut,
  User,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'

function Topbar({
  onMobileMenuClick,
  onDesktopMenuClick,
}) {
  const navigate = useNavigate()

  const { user, logout } = useAuth()

  const [isProfileOpen, setIsProfileOpen] = useState(false)

  // Get user's first name initial
  const userInitial = user?.name
    ? user.name.charAt(0).toUpperCase()
    : 'A'

  // Format role name
  const userRole = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : 'Administrator'

  // Logout function
  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="
      h-20 shrink-0
      bg-white border-b border-slate-200
      px-4 md:px-8
      flex items-center justify-between
    ">

      {/* Left Section */}
      <div className="flex items-center gap-4">

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={onMobileMenuClick}
          className="
            lg:hidden p-2 rounded-lg
            hover:bg-slate-100
            text-slate-700
          "
          aria-label="Open sidebar"
        >
          <Menu size={23} />
        </button>

        {/* Desktop Hamburger */}
        <button
          type="button"
          onClick={onDesktopMenuClick}
          className="
            hidden lg:flex p-2 rounded-lg
            hover:bg-slate-100
            text-slate-700
          "
          aria-label="Collapse or expand sidebar"
          title="Toggle sidebar"
        >
          <Menu size={23} />
        </button>

        {/* Page Information */}
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Admin Dashboard
          </h2>

          <p className="text-xs text-slate-500">
            Welcome back, {user?.name || 'Admin'}!
          </p>
        </div>

      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3 md:gap-6">

        {/* Search */}
        <div className="
          hidden md:flex items-center
          bg-slate-100 rounded-lg px-3 py-2
        ">
          <Search
            size={18}
            className="text-slate-400"
          />

          <input
            type="text"
            placeholder="Search..."
            className="
              bg-transparent outline-none
              px-2 text-sm w-40
            "
          />
        </div>

        {/* Notifications */}
        <button
          type="button"
          className="
            relative p-2 rounded-lg
            hover:bg-slate-100
          "
          aria-label="Notifications"
        >
          <Bell
            size={21}
            className="text-slate-600"
          />

          <span className="
            absolute top-1 right-1
            w-2 h-2 bg-red-500 rounded-full
          "/>
        </button>

        {/* Profile Dropdown */}
        <div className="relative">

          <button
            type="button"
            onClick={() => setIsProfileOpen((prev) => !prev)}
            className="
              flex items-center gap-2
              rounded-lg p-1
              hover:bg-slate-50
              transition-colors
            "
            aria-expanded={isProfileOpen}
            aria-label="Open profile menu"
          >

            {/* User Avatar */}
            <div className="
              w-9 h-9 rounded-full
              bg-blue-100
              flex items-center justify-center
              text-blue-700 font-semibold
            ">
              {userInitial}
            </div>

            {/* User Details */}
            <div className="hidden md:block text-left">
              <p className="text-sm font-semibold text-slate-800">
                {user?.name || 'Admin'}
              </p>

              <p className="text-xs text-slate-500">
                {userRole}
              </p>
            </div>

            <ChevronDown
              size={16}
              className={`
                hidden md:block text-slate-500
                transition-transform duration-200
                ${isProfileOpen ? 'rotate-180' : ''}
              `}
            />

          </button>

          {/* Dropdown Menu */}
          {isProfileOpen && (
            <>
              {/* Outside Click Overlay */}
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsProfileOpen(false)}
              />

              <div className="
                absolute right-0 top-full mt-3
                w-60 bg-white
                border border-slate-200
                rounded-xl shadow-lg
                py-2 z-50
              ">

                {/* Profile Information */}
                <div className="px-4 py-3 border-b border-slate-100">

                  <p className="text-sm font-semibold text-slate-800">
                    {user?.name || 'Admin'}
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    {user?.userId || 'admin@hrm.demo'}
                  </p>

                  <div className="flex items-center gap-2 mt-2">
                    <User size={14} className="text-blue-600" />

                    <span className="text-xs text-slate-600">
                      {userRole}
                    </span>
                  </div>

                </div>

                {/* Logout Button */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="
                    w-full flex items-center gap-3
                    px-4 py-3
                    text-sm text-red-600
                    hover:bg-red-50
                    transition-colors
                  "
                >
                  <LogOut size={17} />
                  <span>Logout</span>
                </button>

              </div>
            </>
          )}

        </div>

      </div>

    </header>
  )
}

export default Topbar

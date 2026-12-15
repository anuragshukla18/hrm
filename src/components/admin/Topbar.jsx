import {
  Search,
  Bell,
  Menu,
  ChevronDown,
} from 'lucide-react'

function Topbar({
  onMobileMenuClick,
  onDesktopMenuClick,
}) {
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
            Welcome back, Admin!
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

        {/* Admin Profile */}
        <button
          type="button"
          className="flex items-center gap-2"
        >
          <div className="
            w-9 h-9 rounded-full
            bg-blue-100
            flex items-center justify-center
            text-blue-700 font-semibold
          ">
            A
          </div>

          <div className="hidden md:block text-left">
            <p className="text-sm font-semibold text-slate-800">
              Admin
            </p>

            <p className="text-xs text-slate-500">
              Administrator
            </p>
          </div>

          <ChevronDown
            size={16}
            className="hidden md:block text-slate-500"
          />
        </button>

      </div>

    </header>
  )
}

export default Topbar

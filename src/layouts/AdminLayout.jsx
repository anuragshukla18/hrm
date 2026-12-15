import { useState } from 'react'
import { Outlet } from 'react-router-dom'

import Sidebar from '../components/admin/Sidebar'
import Topbar from '../components/admin/Topbar'

function AdminLayout() {
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false)

  const closeMobileSidebar = () => {
    setIsMobileOpen(false)
  }

  const toggleDesktopSidebar = () => {
    setIsDesktopCollapsed((prev) => !prev)
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">

      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={closeMobileSidebar}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <Sidebar
        isOpen={isMobileOpen}
        onClose={closeMobileSidebar}
        isCollapsed={isDesktopCollapsed}
      />

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">

        <Topbar
          onMobileMenuClick={() => setIsMobileOpen(true)}
          onDesktopMenuClick={toggleDesktopSidebar}
        />

        <main className="flex-1 min-w-0 p-4 md:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  )
}

export default AdminLayout

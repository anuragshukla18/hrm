import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Wallet,
  Building2,
  FolderKanban,
  ClipboardList,
  FileText,
} from 'lucide-react'

import { NavLink } from 'react-router-dom'
import logo from '../../assets/softgen-logo.webp'

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
  { name: 'Project Details', icon: FolderKanban, path: '/admin/projects' },
  { name: 'Daily Work Report', icon: ClipboardList, path: '/admin/work-reports' },
  { name: 'Employee', icon: Users, path: '/admin/employees' },
  { name: 'Leave', icon: CalendarDays, path: '/admin/leaves' },
  { name: 'Attendance', icon: FileText, path: '/admin/attendance' },
  { name: 'Payroll', icon: Wallet, path: '/admin/payroll' },
  { name: 'Administration', icon: Building2, path: '/admin/administration' },
]

function Sidebar({ isOpen, onClose, isCollapsed }) {
  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-50
        h-screen bg-slate-900 text-white
        flex flex-col
        transition-all duration-300 ease-in-out
        w-64
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:sticky lg:top-0 lg:self-start lg:translate-x-0
        ${isCollapsed ? 'lg:w-20' : 'lg:w-64'}
      `}
    >
      {/* Company Logo */}
      <div
        className={`
          h-20 flex items-center border-b border-slate-700
          shrink-0 transition-all duration-300
          ${isCollapsed ? 'lg:justify-center px-2' : 'px-5'}
        `}
      >
        <img
          src={logo}
          alt="Company Logo"
          className={`
            object-contain transition-all duration-300
            ${isCollapsed ? 'w-12 h-12' : 'w-40 h-14'}
          `}
        />
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden p-3 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              title={isCollapsed ? item.name : undefined}
              className={({ isActive }) => `
                w-full flex items-center gap-3
                px-4 py-3 rounded-lg
                transition-all duration-200
                ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }
                ${isCollapsed ? 'lg:justify-center lg:px-2' : ''}
              `}
            >
              <Icon size={21} className="shrink-0" />

              <span
                className={`
                  whitespace-nowrap
                  ${isCollapsed ? 'lg:hidden' : ''}
                `}
              >
                {item.name}
              </span>
            </NavLink>
          )
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-slate-700 shrink-0">
        <p
          className={`
            text-xs text-slate-400 text-center
            ${isCollapsed ? 'lg:hidden' : ''}
          `}
        >
          HRM Software
        </p>
      </div>
    </aside>
  )
}

export default Sidebar

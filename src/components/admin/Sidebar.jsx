import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Wallet,
  Building2,
  FolderKanban,
  ClipboardList,
  Clock,
  FileText,
  ChevronDown,
} from 'lucide-react'

import logo from '../../assets/softgen-logo.webp'

const menuItems = [
  {
    name: 'Dashboard',
    icon: LayoutDashboard,
    path: '/admin/dashboard',
  },
  {
    name: 'Project Details',
    icon: FolderKanban,
    path: '/admin/projects',
  },
  {
    name: 'Daily Work Report',
    icon: ClipboardList,
    path: '/admin/work-reports',
  },
  {
    name: 'Employee',
    icon: Users,
    path: '/admin/employees',
    children: [
      { name: 'All Employees', path: '/admin/employees', end: true },
      { name: 'Designation', path: '/admin/employees/designation' },
      {
        name: 'Employment Status',
        path: '/admin/employees/employment-status',
      },
    ],
  },
  {
    name: 'Leave',
    icon: Clock,
    path: '/admin/leaves',
    children: [
      { name: 'Leave Request', path: '/admin/leave-requests' },
      { name: 'Movement', path: '/admin/leaves/movement' },
    ],
  },
  {
    name: 'Attendance',
    icon: CalendarDays,
    path: '/admin/attendance',
    children: [
      { name: 'Daily Log', path: '/admin/attendance/daily-log' },
      {
        name: 'Attendance Details',
        path: '/admin/attendance/details',
      },
    ],
  },
  {
    name: 'Payroll',
    icon: Wallet,
    path: '/admin/payroll',
  },
  {
    name: 'Administration',
    icon: Building2,
    path: '/admin/administration',
    children: [
      {
        name: 'Departments',
        path: '/admin/administration/departments',
      },
      {
        name: 'Holiday',
        path: '/admin/administration/holidays',
      },
      {
        name: 'Announcements',
        path: '/admin/administration/announcements',
      },
    ],
  },
]

function Sidebar({ isOpen, onClose, isCollapsed }) {
  const location = useLocation()
  const navigate = useNavigate()

  const [openMenu, setOpenMenu] = useState(null)

  useEffect(() => {
    const activeMenu = menuItems.find((item) =>
      item.children?.some((child) =>
        child.end
          ? location.pathname === child.path
          : location.pathname === child.path ||
            location.pathname.startsWith(`${child.path}/`)
      )
    )

    setOpenMenu(activeMenu?.name ?? null)
  }, [location.pathname])

  const handleMenuClick = (item) => {
    if (!item.children) {
      navigate(item.path)
      onClose?.()
      return
    }

    if (isCollapsed) {
      navigate(item.path)
      onClose?.()
      return
    }

    setOpenMenu((current) =>
      current === item.name ? null : item.name
    )
  }

  const closeSidebar = () => {
    onClose?.()
  }

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-50
        h-screen bg-slate-800 text-white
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
          bg-black shrink-0 transition-all duration-300
          ${isCollapsed ? 'lg:justify-center px-2' : 'px-5'}
        `}
      >
        <img
          src={logo}
          alt="SoftGen Technologies"
          className={`
            object-contain transition-all duration-300
            ${isCollapsed ? 'w-12 h-12' : 'w-40 h-14'}
          `}
        />
      </div>

      {/* Navigation */}
      <nav className="sidebar-scrollbar-hidden flex-1 overflow-y-auto overflow-x-hidden p-3 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const hasChildren = Boolean(item.children)
          const isExpanded = openMenu === item.name

          const isParentActive =
            location.pathname === item.path ||
            location.pathname.startsWith(`${item.path}/`)

          return (
            <div key={item.path}>
              {hasChildren ? (
                <button
                  type="button"
                  onClick={() => handleMenuClick(item)}
                  title={isCollapsed ? item.name : undefined}
                  className={`
                    w-full flex items-center gap-3
                    px-4 py-3 rounded-lg
                    transition-all duration-200
                    ${
                      isParentActive
                        ? 'text-white'
                        : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                    }
                    ${isCollapsed ? 'lg:justify-center lg:px-2' : ''}
                  `}
                >
                  <span className="w-9 h-9 bg-slate-900 rounded-md flex items-center justify-center shrink-0">
                    <Icon size={21} />
                  </span>

                  <span
                    className={`
                      flex-1 text-left whitespace-nowrap
                      ${isCollapsed ? 'lg:hidden' : ''}
                    `}
                  >
                    {item.name}
                  </span>

                  <ChevronDown
                    size={19}
                    className={`
                      shrink-0 transition-transform duration-200
                      ${isExpanded ? 'rotate-180' : ''}
                      ${isCollapsed ? 'lg:hidden' : ''}
                    `}
                  />
                </button>
              ) : (
                <NavLink
                  to={item.path}
                  onClick={closeSidebar}
                  title={isCollapsed ? item.name : undefined}
                  className={({ isActive }) => `
                    w-full flex items-center gap-3
                    px-4 py-3 rounded-lg
                    transition-all duration-200
                    ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                    }
                    ${isCollapsed ? 'lg:justify-center lg:px-2' : ''}
                  `}
                >
                  <span className="w-9 h-9 bg-slate-900 rounded-md flex items-center justify-center shrink-0">
                    <Icon size={21} />
                  </span>

                  <span
                    className={`
                      whitespace-nowrap
                      ${isCollapsed ? 'lg:hidden' : ''}
                    `}
                  >
                    {item.name}
                  </span>
                </NavLink>
              )}

              {/* Submenu */}
              {hasChildren && isExpanded && (
                <div
                  className={`
                    mt-1 ml-2 bg-black
                    rounded-b-lg overflow-hidden
                    ${isCollapsed ? 'lg:hidden' : ''}
                  `}
                >
                  {item.children.map((child) => (
                    <NavLink
                      key={child.path}
                      to={child.path}
                      end={child.end}
                      onClick={closeSidebar}
                      className={({ isActive }) => `
                        flex items-center gap-3
                        px-4 py-3 pl-7
                        text-sm transition-colors
                        ${
                          isActive
                            ? 'text-sky-400 font-medium'
                            : 'text-white hover:text-sky-400'
                        }
                      `}
                    >
                      <span className="text-slate-500">•</span>
                      <span>{child.name}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      {/* Footer */}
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

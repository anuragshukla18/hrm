
import { Routes, Route, Navigate } from 'react-router-dom'

import Login from './pages/auth/Login'
import ProtectedRoute from './components/common/ProtectedRoute'
import ProjectDetails from './pages/admin/ProjectDetails'
import AdminLayout from './layouts/AdminLayout'
import Dashboard from './pages/admin/Dashboard'
import Projects from './pages/admin/Projects'
import DailyWorkReport from './pages/admin/DailyWorkReport'
import Employees from './pages/admin/Employees'
import EmployeeDetails from './pages/admin/EmployeeDetails'
import Designation from './pages/admin/Designation'
import EmploymentStatus from './pages/admin/EmploymentStatus'
import LeaveRequest from './pages/admin/LeaveRequest'
import Movement from './pages/admin/Movement'
import DailyLog from './pages/admin/DailyLog'
import AttendanceDetails from './pages/admin/AttendanceDetails'
import Payslips from './pages/admin/Payslips'
import Departments from './pages/admin/Departments'
import ModulePlaceholder from './pages/admin/ModulePlaceholder'
import Holiday from './pages/admin/Holiday'
import Announcements from './pages/admin/Announcements'

function RolePlaceholder({ role }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold capitalize text-slate-800">
          {role} Panel
        </h1>
        <p className="mt-3 text-slate-500">
          This panel is under development.
        </p>
        <p className="mt-2 text-sm text-slate-400">
          Features will be added according to approved requirements.
        </p>
      </div>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />

          <Route path="dashboard" element={<Dashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:projectId" element={<ProjectDetails />} />
          <Route path="work-reports" element={<DailyWorkReport />} />

          {/* Employee Management */}
          <Route path="employees" element={<Employees />} />
          <Route path="employees/designation" element={<Designation />} />
          <Route
            path="employees/employment-status"
            element={<EmploymentStatus />}
          />
          <Route
            path="employees/:employeeId"
            element={<EmployeeDetails />}
          />

          {/* Leave Management */}
          <Route path="leave-requests" element={<LeaveRequest />} />
          <Route path="leaves/movement" element={<Movement />} />

          {/* Attendance */}
          <Route
            path="attendance"
            element={<ModulePlaceholder title="Attendance Management" />}
          />
          <Route path="attendance/daily-log" element={<DailyLog />} />
          <Route path="attendance/details" element={<AttendanceDetails />} />

          {/* Payroll */}
          <Route path="payroll" element={<Payslips />} />
          <Route path="payroll/payslips" element={<Payslips />} />

          {/* Administration */}
          <Route
            path="administration"
            element={<ModulePlaceholder title="Administration" />}
          />
          <Route
            path="administration/departments"
            element={<Departments />}
          />
          <Route
  path="administration/holidays"
  element={<Holiday />}
/>
        <Route
  path="administration/announcements"
  element={<Announcements />}
/>
        </Route>
      </Route>

      {/* Manager Routes */}
      <Route element={<ProtectedRoute allowedRoles={['manager']} />}>
        <Route
          path="/manager/dashboard"
          element={<RolePlaceholder role="Manager" />}
        />
      </Route>

      {/* Accountant Routes */}
      <Route element={<ProtectedRoute allowedRoles={['accountant']} />}>
        <Route
          path="/accountant/dashboard"
          element={<RolePlaceholder role="Accountant" />}
        />
      </Route>

      {/* Employee Routes */}
      <Route element={<ProtectedRoute allowedRoles={['employee']} />}>
        <Route
          path="/employee/dashboard"
          element={<RolePlaceholder role="Employee" />}
        />
      </Route>

      {/* Default Routes */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App

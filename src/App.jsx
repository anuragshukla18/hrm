import {
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import AdminLayout from './layouts/AdminLayout'
import Dashboard from './pages/admin/Dashboard'
import ModulePlaceholder from './pages/admin/ModulePlaceholder'

function App() {
  return (
    <Routes>

      {/* Admin Panel */}
      <Route path="/admin" element={<AdminLayout />}>

        {/* Default Route */}
        <Route
          index
          element={<Navigate to="dashboard" replace />}
        />

        {/* Dashboard */}
        <Route
          path="dashboard"
          element={<Dashboard />}
        />

        {/* Other Admin Modules */}
        <Route
          path="projects"
          element={<ModulePlaceholder title="Project Details" />}
        />

        <Route
          path="work-reports"
          element={<ModulePlaceholder title="Daily Work Report" />}
        />

        <Route
          path="employees"
          element={<ModulePlaceholder title="Employee Management" />}
        />

        <Route
          path="leaves"
          element={<ModulePlaceholder title="Leave Management" />}
        />

        <Route
          path="attendance"
          element={<ModulePlaceholder title="Attendance Management" />}
        />

        <Route
          path="payroll"
          element={<ModulePlaceholder title="Payroll Management" />}
        />

        <Route
          path="administration"
          element={<ModulePlaceholder title="Administration" />}
        />

      </Route>

      {/* Unknown URL */}
      <Route
        path="*"
        element={<Navigate to="/admin/dashboard" replace />}
      />

    </Routes>
  )
}

export default App

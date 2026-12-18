import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  X,
  Monitor,
  Smartphone,
  Clock3,
  UserRound,
  ListTodo,
} from 'lucide-react'

import { getProjects } from '../../mock/projectStorage'
import {
  getProjectTasks,
  saveProjectTasks,
} from '../../mock/projectTasks'
import api from '../../services/api'

const EMPTY_FORM = {
  taskName: '',
  estimatedTime: '',
  employeeId: '',
}

function ProjectDetails() {
  const { projectId } = useParams()
  const navigate = useNavigate()

  const projects = getProjects()

  const project = projects.find(
    (item) => String(item.id) === String(projectId)
  )

  const [tasks, setTasks] = useState(getProjectTasks)
  const [employees, setEmployees] = useState([])
  const [loadingEmployees, setLoadingEmployees] = useState(true)
  const [employeeError, setEmployeeError] = useState('')

  const [activeSection, setActiveSection] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    let isMounted = true

    async function loadEmployees() {
      try {
        setLoadingEmployees(true)
        setEmployeeError('')

        const response = await api.get('admin/all-employee-list')

        const employeeList =
          response?.data?.data?.employees ??
          response?.data?.employees ??
          []

        if (isMounted) {
          setEmployees(
            employeeList.filter(
              (employee) =>
                String(employee.status).toLowerCase() === 'active'
            )
          )
        }
      } catch (error) {
        if (isMounted) {
          setEmployeeError(
            error?.response?.data?.message ||
            error?.message ||
            'Unable to load employees.'
          )
        }
      } finally {
        if (isMounted) setLoadingEmployees(false)
      }
    }

    loadEmployees()

    return () => {
      isMounted = false
    }
  }, [])

  const selectedSections = useMemo(
    () => project?.subProjects || [],
    [project]
  )

  const openTaskModal = (section) => {
    setActiveSection(section)
    setForm(EMPTY_FORM)
    setErrors({})
    setIsModalOpen(true)
  }

  const closeTaskModal = () => {
    setIsModalOpen(false)
    setActiveSection('')
    setForm(EMPTY_FORM)
    setErrors({})
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const newErrors = {}

    if (!form.taskName.trim()) {
      newErrors.taskName = 'Please enter task name.'
    }

    if (
      !form.estimatedTime ||
      Number(form.estimatedTime) <= 0
    ) {
      newErrors.estimatedTime = 'Enter a valid estimated time.'
    }

    if (!form.employeeId) {
      newErrors.employeeId = 'Please select an employee.'
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length > 0) return

    const employee = employees.find(
      (item) => String(item.id) === String(form.employeeId)
    )

    if (!employee) {
      setErrors({ employeeId: 'Please select a valid employee.' })
      return
    }

    const employeeName =
      employee.name ||
      `${employee.first_name || ''} ${employee.last_name || ''}`.trim()

    const newTask = {
      id: Date.now(),
      projectId: project.id,
      section: activeSection,
      taskName: form.taskName.trim(),
      estimatedTime: Number(form.estimatedTime),
      employeeId: employee.id,
      employeeName,
    }

    const updatedTasks = [...tasks, newTask]

    setTasks(updatedTasks)
    saveProjectTasks(updatedTasks)

    closeTaskModal()
  }

  if (!project) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
        <h2 className="text-xl font-semibold text-slate-800">
          Project not found
        </h2>

        <p className="text-sm text-slate-500 mt-2">
          This project may have been deleted.
        </p>

        <button
          type="button"
          onClick={() => navigate('/admin/projects')}
          className="mt-5 text-blue-600 hover:underline"
        >
          Back to Projects
        </button>
      </div>
    )
  }

  const renderSection = (section) => {
    const sectionTasks = tasks.filter(
      (task) =>
        String(task.projectId) === String(project.id) &&
        task.section === section
    )

    const isWeb = section === 'Web Portal'

    return (
      <section
        key={section}
        className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
      >
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                isWeb
                  ? 'bg-blue-50 text-blue-600'
                  : 'bg-purple-50 text-purple-600'
              }`}
            >
              {isWeb ? (
                <Monitor size={22} />
              ) : (
                <Smartphone size={22} />
              )}
            </div>

            <div>
              <h2 className="font-semibold text-slate-800">
                {section}
              </h2>

              <p className="text-sm text-slate-500">
                {sectionTasks.length} assigned task(s)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openTaskModal(section)}
            className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium"
          >
            <Plus size={17} />
            Assign Task
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">S.No.</th>
                <th className="px-4 py-3 font-semibold min-w-48">
                  Task Name
                </th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap">
                  Estimated Time
                </th>
                <th className="px-4 py-3 font-semibold min-w-40">
                  Assigned Employee
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {sectionTasks.length > 0 ? (
                sectionTasks.map((task, index) => (
                  <tr key={task.id}>
                    <td className="px-4 py-4 text-slate-500">
                      {index + 1}
                    </td>

                    <td className="px-4 py-4 font-medium text-slate-800">
                      {task.taskName}
                    </td>

                    <td className="px-4 py-4 text-slate-600 whitespace-nowrap">
                      {task.estimatedTime} hours
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      <span className="inline-flex items-center gap-2">
                        <UserRound size={16} />
                        {task.employeeName}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-10 text-center text-slate-400"
                  >
                    <ListTodo
                      size={25}
                      className="mx-auto mb-2"
                    />
                    No tasks assigned yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => navigate('/admin/projects')}
            className="mt-1 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600"
            aria-label="Back to projects"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              {project.name}
            </h1>

            <p className="text-sm text-slate-500 mt-1">
              Project Details and Task Assignment
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-2 text-sm text-slate-600">
          <Clock3 size={16} />
          {project.status}
        </span>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
        <h2 className="font-semibold text-slate-800 mb-3">
          Project Information
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-slate-400">Project URL</p>
            <p className="text-slate-700 mt-1 break-all">
              {project.url || 'Not available'}
            </p>
          </div>

          <div>
            <p className="text-slate-400">Start Date</p>
            <p className="text-slate-700 mt-1">
              {project.startDate || 'Not decided'}
            </p>
          </div>

          <div>
            <p className="text-slate-400">Project Type</p>
            <div className="flex flex-wrap gap-2 mt-1">
              {selectedSections.map((section) => (
                <span
                  key={section}
                  className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs"
                >
                  {section}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {employeeError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {employeeError}
        </div>
      )}

      {loadingEmployees && (
        <p className="text-sm text-slate-500">
          Loading employees...
        </p>
      )}

      {selectedSections.length > 0 ? (
        <div className="space-y-5">
          {selectedSections.map(renderSection)}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
          No project type has been selected.
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] bg-slate-900/50 flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Assign Task
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  {activeSection}
                </p>
              </div>

              <button
                type="button"
                onClick={closeTaskModal}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Task Name *
                </label>

                <input
                  type="text"
                  value={form.taskName}
                  onChange={(e) =>
                    setForm({ ...form, taskName: e.target.value })
                  }
                  placeholder="Enter task name"
                  className="w-full border border-slate-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                />

                {errors.taskName && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.taskName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Estimated Time (Hours) *
                </label>

                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={form.estimatedTime}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      estimatedTime: e.target.value,
                    })
                  }
                  placeholder="Enter estimated hours"
                  className="w-full border border-slate-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                />

                {errors.estimatedTime && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.estimatedTime}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Assign Employee *
                </label>

                <select
                  value={form.employeeId}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      employeeId: e.target.value,
                    })
                  }
                  disabled={loadingEmployees || employees.length === 0}
                  className="w-full border border-slate-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:bg-slate-100"
                >
                  <option value="">
                    {loadingEmployees
                      ? 'Loading employees...'
                      : 'Select employee'}
                  </option>

                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.name ||
                        `${employee.first_name || ''} ${employee.last_name || ''}`.trim()}
                    </option>
                  ))}
                </select>

                {errors.employeeId && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.employeeId}
                  </p>
                )}

                {!loadingEmployees && employees.length === 0 && (
                  <p className="text-xs text-slate-500 mt-1">
                    No active employees available.
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={closeTaskModal}
                  className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loadingEmployees || employees.length === 0}
                  className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProjectDetails
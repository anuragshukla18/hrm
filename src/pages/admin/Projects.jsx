
import { useState } from 'react'

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  X,
  CalendarDays,
  Users,
  AlertTriangle,
} from 'lucide-react'

import { useAuth } from '../../context/AuthContext'

const employeeOptions = [
  { id: 1, name: 'Rahul Sharma' },
  { id: 2, name: 'Priya Verma' },
  { id: 3, name: 'Amit Kumar' },
  { id: 4, name: 'Manish Singh' },
  { id: 5, name: 'Neha Gupta' },
]

const initialProjects = [
  {
    id: 1,
    name: 'iOS setup',
    url: '',
    status: 'Active',
    createdDate: '13-10-2026',
    startDate: '20-10-2026',
    employees: ['Rahul Sharma', 'Priya Verma'],
  },
  {
    id: 2,
    name: 'Social Audit',
    url: 'https://social-audit.softgen.co.in/',
    status: 'Active',
    createdDate: '05-10-2026',
    startDate: '12-10-2026',
    employees: ['Amit Kumar'],
  },
  {
    id: 3,
    name: 'Srijan Portal API',
    url: '',
    status: 'Active',
    createdDate: '30-09-2026',
    startDate: '05-10-2026',
    employees: ['Manish Singh', 'Neha Gupta'],
  },
  {
    id: 4,
    name: 'Softgen - New Website Development',
    url: 'https://dev.softgentech.com/',
    status: 'Active',
    createdDate: '25-09-2026',
    startDate: '01-10-2026',
    employees: ['Rahul Sharma', 'Amit Kumar'],
  },
  {
    id: 5,
    name: 'Kathuria Films & Production',
    url: 'https://kathuriafilms.softgen.co.in/',
    status: 'Active',
    createdDate: '15-09-2026',
    startDate: '20-09-2026',
    employees: ['Priya Verma'],
  },
]

function getTodayDate() {
  const today = new Date()

  const day = String(today.getDate()).padStart(2, '0')
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const year = today.getFullYear()

  return `${day}-${month}-${year}`
}

function formatDate(dateValue) {
  if (!dateValue) return ''

  const [year, month, day] = dateValue.split('-')

  return `${day}-${month}-${year}`
}

function convertToDateInput(dateValue) {
  if (!dateValue) return ''

  const [day, month, year] = dateValue.split('-')

  if (!day || !month || !year) return ''

  return `${year}-${month}-${day}`
}

const initialFormData = {
  name: '',
  url: '',
  status: 'Active',
  startDate: '',
  employees: [],
}

function Projects() {
  const { user } = useAuth()

  const [projects, setProjects] = useState(initialProjects)

  const [searchName, setSearchName] = useState('')
  const [searchUrl, setSearchUrl] = useState('')

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState('add')
  const [editingProjectId, setEditingProjectId] = useState(null)

  const [formData, setFormData] = useState(initialFormData)
  const [errors, setErrors] = useState({})

  // Delete confirmation dialog state
  const [projectToDelete, setProjectToDelete] = useState(null)

  const canAssignEmployees =
    user?.role === 'admin' || user?.role === 'manager'

  const filteredProjects = projects.filter((project) => {
    const matchesName = project.name
      .toLowerCase()
      .includes(searchName.toLowerCase())

    const matchesUrl = project.url
      .toLowerCase()
      .includes(searchUrl.toLowerCase())

    return matchesName && matchesUrl
  })

  const openAddModal = () => {
    setModalMode('add')
    setEditingProjectId(null)
    setFormData(initialFormData)
    setErrors({})
    setIsModalOpen(true)
  }

  const openEditModal = (project) => {
    setModalMode('edit')
    setEditingProjectId(project.id)

    setFormData({
      name: project.name,
      url: project.url,
      status: project.status,
      startDate: convertToDateInput(project.startDate),
      employees: [...project.employees],
    })

    setErrors({})
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setModalMode('add')
    setEditingProjectId(null)
    setFormData(initialFormData)
    setErrors({})
  }

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))

    setErrors((prev) => ({
      ...prev,
      [name]: '',
    }))
  }

  const handleEmployeeChange = (employeeName) => {
    if (!canAssignEmployees) return

    setFormData((prev) => {
      const alreadySelected = prev.employees.includes(employeeName)

      const updatedEmployees = alreadySelected
        ? prev.employees.filter((name) => name !== employeeName)
        : [...prev.employees, employeeName]

      return {
        ...prev,
        employees: updatedEmployees,
      }
    })
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Project name is required.'
    }

    if (formData.url.trim()) {
      try {
        const parsedUrl = new URL(formData.url.trim())

        if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
          newErrors.url = 'Please enter a valid HTTP or HTTPS URL.'
        }
      } catch {
        newErrors.url = 'Please enter a valid project URL.'
      }
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!validateForm()) return

    if (modalMode === 'edit') {
      setProjects((prevProjects) =>
        prevProjects.map((project) => {
          if (project.id !== editingProjectId) {
            return project
          }

          return {
            ...project,
            name: formData.name.trim(),
            url: formData.url.trim(),
            status: formData.status,
            startDate: formatDate(formData.startDate),
            employees: canAssignEmployees
              ? formData.employees
              : project.employees,
          }
        })
      )
    } else {
      const newProject = {
        id: Date.now(),
        name: formData.name.trim(),
        url: formData.url.trim(),
        status: formData.status,
        createdDate: getTodayDate(),
        startDate: formatDate(formData.startDate),
        employees: canAssignEmployees ? formData.employees : [],
      }

      setProjects((prevProjects) => [newProject, ...prevProjects])
    }

    closeModal()
  }

  // Open confirmation dialog
  const handleDeleteClick = (project) => {
    setProjectToDelete(project)
  }

  // Confirm and delete selected project
  const confirmDelete = () => {
    if (!projectToDelete) return

    setProjects((prevProjects) =>
      prevProjects.filter(
        (project) => project.id !== projectToDelete.id
      )
    )

    setProjectToDelete(null)
  }

  // Close delete confirmation dialog
  const cancelDelete = () => {
    setProjectToDelete(null)
  }

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            All Projects
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Manage and monitor company projects.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="
            inline-flex items-center justify-center gap-2
            bg-blue-600 hover:bg-blue-700
            text-white px-4 py-2.5 rounded-lg
            transition-colors
          "
        >
          <Plus size={18} />
          Add Project
        </button>
      </div>

      {/* Search Section */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Search by project name
            </label>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                placeholder="Enter project name"
                className="
                  w-full border border-slate-300
                  rounded-lg pl-10 pr-4 py-2.5
                  outline-none focus:ring-2 focus:ring-blue-500
                "
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Search by URL
            </label>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={searchUrl}
                onChange={(e) => setSearchUrl(e.target.value)}
                placeholder="Enter project URL"
                className="
                  w-full border border-slate-300
                  rounded-lg pl-10 pr-4 py-2.5
                  outline-none focus:ring-2 focus:ring-blue-500
                "
              />
            </div>
          </div>

        </div>
      </div>

      {/* Projects Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-4 font-semibold">S.No.</th>
                <th className="px-4 py-4 font-semibold min-w-48">Project Name</th>
                <th className="px-4 py-4 font-semibold min-w-52">Link</th>
                <th className="px-4 py-4 font-semibold">Status</th>
                <th className="px-4 py-4 font-semibold whitespace-nowrap">Created Date</th>
                <th className="px-4 py-4 font-semibold whitespace-nowrap">Start Date</th>
                <th className="px-4 py-4 font-semibold min-w-48">Assigned Employees</th>
                <th className="px-4 py-4 font-semibold whitespace-nowrap">Total Effort</th>
                <th className="px-4 py-4 font-semibold text-center">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredProjects.length > 0 ? (
                filteredProjects.map((project, index) => (
                  <tr
                    key={project.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-4 py-4 text-slate-600">
                      {index + 1}
                    </td>

                    <td className="px-4 py-4 font-medium text-slate-800">
                      {project.name}
                    </td>

                    <td className="px-4 py-4">
                      {project.url ? (
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline inline-flex items-center gap-1"
                        >
                          Open Link
                          <ExternalLink size={14} />
                        </a>
                      ) : (
                        <span className="text-slate-400">
                          Not available
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <span className="
                        inline-flex items-center
                        bg-sky-100 text-sky-700
                        px-3 py-1 rounded-full
                        text-xs font-semibold
                      ">
                        {project.status}
                      </span>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-slate-600">
                      {project.createdDate}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-slate-600">
                      {project.startDate || 'Not decided'}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1">
                        {project.employees.map((employee) => (
                          <span
                            key={employee}
                            className="bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-xs"
                          >
                            {employee}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-slate-500">
                      —
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-3">

                        <button
                          type="button"
                          onClick={() => openEditModal(project)}
                          title="Edit project"
                          aria-label={`Edit ${project.name}`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Pencil size={19} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteClick(project)}
                          title="Delete project"
                          aria-label={`Delete ${project.name}`}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 size={19} />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} className="text-center py-10 text-slate-500">
                    No projects found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

        </div>

        <div className="px-4 py-3 border-t border-slate-200 text-sm text-slate-500">
          Showing {filteredProjects.length} of {projects.length} projects
        </div>
      </div>

      {/* Add / Edit Project Modal */}
      {isModalOpen && (
        <div className="
          fixed inset-0 z-[100]
          bg-slate-900/50
          flex items-center justify-center
          p-3 sm:p-6
        ">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="
              bg-white w-full max-w-2xl
              rounded-2xl shadow-2xl
              max-h-[90vh] overflow-y-auto
            "
          >

            <div className="
              sticky top-0 z-10
              bg-white border-b border-slate-200
              px-5 sm:px-6 py-4
              flex items-center justify-between
            ">
              <div>
                <h2
                  id="project-modal-title"
                  className="text-xl font-bold text-slate-800"
                >
                  {modalMode === 'edit' ? 'Edit Project' : 'Add New Project'}
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  {modalMode === 'edit'
                    ? 'Update the existing project information.'
                    : 'Enter project information below.'}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
                aria-label="Close modal"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Project Name <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter project name"
                  className={`
                    w-full border rounded-lg px-4 py-2.5 outline-none
                    focus:ring-2 focus:ring-blue-500
                    ${errors.name ? 'border-red-500' : 'border-slate-300'}
                  `}
                />

                {errors.name && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Project URL
                </label>

                <input
                  type="url"
                  name="url"
                  value={formData.url}
                  onChange={handleChange}
                  placeholder="https://example.com"
                  className={`
                    w-full border rounded-lg px-4 py-2.5 outline-none
                    focus:ring-2 focus:ring-blue-500
                    ${errors.url ? 'border-red-500' : 'border-slate-300'}
                  `}
                />

                {errors.url && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors.url}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Project Status
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="
                      w-full border border-slate-300
                      rounded-lg px-3 py-2.5 outline-none
                      focus:ring-2 focus:ring-blue-500 bg-white
                    "
                  >
                    <option value="Active">Active</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Project Start Date
                  </label>

                  <div className="relative">
                    <CalendarDays
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />

                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleChange}
                      className="
                        w-full border border-slate-300
                        rounded-lg pl-10 pr-3 py-2.5
                        outline-none bg-white
                        focus:ring-2 focus:ring-blue-500
                      "
                    />
                  </div>
                </div>

              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Project Created Date
                </label>

                <div className="
                  w-full border border-slate-200
                  bg-slate-50 rounded-lg px-4 py-2.5
                  text-sm text-slate-500
                ">
                  {modalMode === 'edit'
                    ? projects.find(
                        (project) => project.id === editingProjectId
                      )?.createdDate
                    : getTodayDate()}
                  {' '}(Automatically recorded)
                </div>
              </div>

              {canAssignEmployees && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                      <Users size={17} />
                      Assign Employees
                    </label>

                    <span className="text-xs text-slate-500">
                      {formData.employees.length} selected
                    </span>
                  </div>

                  <div className="
                    border border-slate-200 rounded-xl
                    p-3 space-y-3
                    max-h-48 overflow-y-auto
                  ">
                    {employeeOptions.map((employee) => (
                      <label
                        key={employee.id}
                        className="
                          flex items-center gap-3
                          text-sm text-slate-700 cursor-pointer
                        "
                      >
                        <input
                          type="checkbox"
                          checked={formData.employees.includes(employee.name)}
                          onChange={() => handleEmployeeChange(employee.name)}
                          className="w-4 h-4 accent-blue-600"
                        />

                        {employee.name}
                      </label>
                    ))}
                  </div>

                  <p className="text-xs text-slate-500 mt-2">
                    Employees can be assigned by Admin or Manager.
                  </p>
                </div>
              )}

              <div className="
                flex flex-col-reverse sm:flex-row
                justify-end gap-3
                border-t border-slate-100 pt-5
              ">
                <button
                  type="button"
                  onClick={closeModal}
                  className="
                    px-5 py-2.5 rounded-lg
                    border border-slate-300
                    text-slate-700 hover:bg-slate-50
                  "
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="
                    px-5 py-2.5 rounded-lg
                    bg-blue-600 hover:bg-blue-700
                    text-white font-medium
                  "
                >
                  {modalMode === 'edit' ? 'Update Project' : 'Save Project'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {projectToDelete && (
        <div className="
          fixed inset-0 z-[110]
          bg-slate-900/50
          flex items-center justify-center
          p-4
        ">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            aria-describedby="delete-dialog-description"
            className="
              bg-white w-full max-w-md
              rounded-2xl shadow-2xl p-6
            "
          >

            <div className="flex items-start gap-4">

              <div className="
                flex-shrink-0
                w-11 h-11 rounded-full
                bg-red-100 text-red-600
                flex items-center justify-center
              ">
                <AlertTriangle size={22} />
              </div>

              <div className="flex-1">
                <h2
                  id="delete-dialog-title"
                  className="text-lg font-bold text-slate-800"
                >
                  Delete Project?
                </h2>

                <p
                  id="delete-dialog-description"
                  className="text-sm text-slate-500 mt-2 leading-6"
                >
                  Are you sure you want to delete{' '}
                  <span className="font-semibold text-slate-800">
                    {projectToDelete.name}
                  </span>
                  ? This action cannot be undone.
                </p>
              </div>

              <button
                type="button"
                onClick={cancelDelete}
                aria-label="Close confirmation dialog"
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>

            </div>

            <div className="flex justify-end gap-3 mt-7">

              <button
                type="button"
                onClick={cancelDelete}
                className="
                  px-4 py-2.5 rounded-lg
                  border border-slate-300
                  text-slate-700 hover:bg-slate-50
                  text-sm font-medium
                "
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                className="
                  px-4 py-2.5 rounded-lg
                  bg-red-600 hover:bg-red-700
                  text-white text-sm font-medium
                "
              >
                Confirm Delete
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  )
}

export default Projects

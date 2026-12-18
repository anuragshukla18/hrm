
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  FolderKanban,
  CalendarDays,
  ExternalLink,
} from 'lucide-react'

import {
  getProjects,
  saveProjects,
} from '../../mock/projectStorage'

function getTodayDate() {
  const today = new Date()
  const day = String(today.getDate()).padStart(2, '0')
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const year = today.getFullYear()

  return `${day}-${month}-${year}`
}

function formatDate(value) {
  if (!value) return ''

  if (/^\d{2}-\d{2}-\d{4}$/.test(value)) {
    return value
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()

  return `${day}-${month}-${year}`
}

function dateToInput(value) {
  if (!value) return ''

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value
  }

  const parts = value.split('-')

  if (parts.length === 3 && parts[2].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`
  }

  return ''
}

const INITIAL_FORM = {
  name: '',
  url: '',
  status: 'Active',
  createdDate: getTodayDate(),
  startDate: '',
  subProjects: [],
}

function Projects() {
  const navigate = useNavigate()

  const [projects, setProjects] = useState(getProjects)
  const [searchTerm, setSearchTerm] = useState('')

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState('add')
  const [editingProjectId, setEditingProjectId] = useState(null)

  const [formData, setFormData] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})

  const [projectToDelete, setProjectToDelete] = useState(null)

  const filteredProjects = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()

    if (!search) return projects

    return projects.filter((project) => {
      const projectTypes = (project.subProjects || []).join(' ')

      return (
        project.name?.toLowerCase().includes(search) ||
        project.url?.toLowerCase().includes(search) ||
        project.status?.toLowerCase().includes(search) ||
        projectTypes.toLowerCase().includes(search)
      )
    })
  }, [projects, searchTerm])

  const openAddModal = () => {
    setModalMode('add')
    setEditingProjectId(null)
    setFormData({
      ...INITIAL_FORM,
      createdDate: getTodayDate(),
      subProjects: [],
    })
    setErrors({})
    setIsModalOpen(true)
  }

  const openEditModal = (project) => {
    setModalMode('edit')
    setEditingProjectId(project.id)

    setFormData({
      name: project.name || '',
      url: project.url || '',
      status: project.status || 'Active',
      createdDate: project.createdDate || '',
      startDate: dateToInput(project.startDate),
      subProjects: project.subProjects || [],
    })

    setErrors({})
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingProjectId(null)
    setFormData({
      ...INITIAL_FORM,
      createdDate: getTodayDate(),
      subProjects: [],
    })
    setErrors({})
  }

  const handleTypeChange = (type) => {
    setFormData((previous) => {
      const alreadySelected = previous.subProjects.includes(type)

      return {
        ...previous,
        subProjects: alreadySelected
          ? previous.subProjects.filter((item) => item !== type)
          : [...previous.subProjects, type],
      }
    })
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Please enter project name.'
    }

    if (formData.subProjects.length === 0) {
      newErrors.subProjects = 'Please select at least one project type.'
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!validateForm()) return

    let updatedProjects

    if (modalMode === 'edit') {
      updatedProjects = projects.map((project) => {
        if (String(project.id) !== String(editingProjectId)) {
          return project
        }

        return {
          ...project,
          name: formData.name.trim(),
          url: formData.url.trim(),
          status: formData.status,
          startDate: formatDate(formData.startDate),
          subProjects: [...formData.subProjects],
        }
      })
    } else {
      const newProject = {
        id: Date.now(),
        name: formData.name.trim(),
        url: formData.url.trim(),
        status: formData.status,
        createdDate: getTodayDate(),
        startDate: formatDate(formData.startDate),
        subProjects: [...formData.subProjects],
      }

      updatedProjects = [newProject, ...projects]
    }

    setProjects(updatedProjects)
    saveProjects(updatedProjects)
    closeModal()
  }

  const confirmDelete = () => {
    if (!projectToDelete) return

    const updatedProjects = projects.filter(
      (project) =>
        String(project.id) !== String(projectToDelete.id)
    )

    setProjects(updatedProjects)
    saveProjects(updatedProjects)
    setProjectToDelete(null)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Projects
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Manage projects and their task assignments.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Add Project
        </button>
      </div>

      {/* Search and Count */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search projects..."
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <p className="text-sm text-slate-500">
            Total Projects:{' '}
            <span className="font-semibold text-slate-800">
              {filteredProjects.length}
            </span>
          </p>
        </div>
      </div>

      {/* Projects Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-4 font-semibold whitespace-nowrap">
                  S.No.
                </th>

                <th className="px-4 py-4 font-semibold min-w-52">
                  Project Name
                </th>

                <th className="px-4 py-4 font-semibold min-w-36">
                  Project Type
                </th>

                <th className="px-4 py-4 font-semibold whitespace-nowrap">
                  Start Date
                </th>

                <th className="px-4 py-4 font-semibold whitespace-nowrap">
                  Created Date
                </th>

                <th className="px-4 py-4 font-semibold">
                  Status
                </th>

                <th className="px-4 py-4 font-semibold text-center">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredProjects.length > 0 ? (
                filteredProjects.map((project, index) => (
                  <tr
                    key={project.id}
                    className="hover:bg-slate-50/70"
                  >
                    <td className="px-4 py-4 text-slate-500">
                      {index + 1}
                    </td>

                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/admin/projects/${project.id}`)
                        }
                        className="font-semibold text-blue-600 text-left hover:text-blue-800 hover:underline"
                      >
                        {project.name}
                      </button>

                      {project.url && (
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(event) => event.stopPropagation()}
                          className="mt-1 flex items-center gap-1 text-xs text-slate-400 hover:text-blue-600"
                        >
                          <ExternalLink size={12} />
                          Visit Project
                        </a>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {(project.subProjects || []).map((type) => (
                          <span
                            key={type}
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                              type === 'Web Portal'
                                ? 'bg-blue-50 text-blue-700'
                                : 'bg-purple-50 text-purple-700'
                            }`}
                          >
                            {type}
                          </span>
                        ))}

                        {(!project.subProjects ||
                          project.subProjects.length === 0) && (
                          <span className="text-xs text-slate-400">
                            Not selected
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-slate-600">
                      <span className="inline-flex items-center gap-2">
                        <CalendarDays
                          size={15}
                          className="text-slate-400"
                        />
                        {project.startDate || '-'}
                      </span>
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-slate-600">
                      {project.createdDate || '-'}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          project.status === 'Active'
                            ? 'bg-green-50 text-green-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {project.status}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(project)}
                          title="Edit Project"
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setProjectToDelete(project)}
                          title="Delete Project"
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center"
                  >
                    <FolderKanban
                      size={32}
                      className="mx-auto mb-3 text-slate-300"
                    />

                    <p className="font-medium text-slate-600">
                      No projects found
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Try changing your search or add a new project.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-3 sm:p-6">
          <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {modalMode === 'edit'
                    ? 'Edit Project'
                    : 'Add Project'}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Enter project information below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-5"
            >
              {/* Project Name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Project Name *
                </label>

                <input
                  type="text"
                  value={formData.name}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      name: event.target.value,
                    })
                  }
                  placeholder="Enter project name"
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                {errors.name && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Project URL */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Project URL
                </label>

                <input
                  type="url"
                  value={formData.url}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      url: event.target.value,
                    })
                  }
                  placeholder="https://example.com"
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Project Type */}
              <div>
                <label className="mb-3 block text-sm font-medium text-slate-700">
                  Project Type *
                </label>

                <div className="flex flex-col sm:flex-row gap-3">
                  <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={formData.subProjects.includes('Web Portal')}
                      onChange={() => handleTypeChange('Web Portal')}
                      className="h-4 w-4 accent-blue-600"
                    />

                    <span className="text-sm text-slate-700">
                      Web Portal
                    </span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={formData.subProjects.includes('Mobile App')}
                      onChange={() => handleTypeChange('Mobile App')}
                      className="h-4 w-4 accent-blue-600"
                    />

                    <span className="text-sm text-slate-700">
                      Mobile App
                    </span>
                  </label>
                </div>

                {errors.subProjects && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.subProjects}
                  </p>
                )}
              </div>

              {/* Status */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Status *
                </label>

                <select
                  value={formData.status}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      status: event.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              {/* Created Date - Automatic */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Created Date
                </label>

                <input
                  type="text"
                  value={formData.createdDate}
                  readOnly
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-600 outline-none cursor-not-allowed"
                />

                <p className="mt-1 text-xs text-slate-400">
                  Created date is generated automatically.
                </p>
              </div>

              {/* Start Date - Optional */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Project Start Date
                </label>

                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      startDate: event.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
                >
                  {modalMode === 'edit'
                    ? 'Update Project'
                    : 'Save Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {projectToDelete && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-3">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>

            <h2 className="text-lg font-bold text-slate-800">
              Delete Project?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-slate-700">
                {projectToDelete.name}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setProjectToDelete(null)}
                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-red-700"
              >
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Projects

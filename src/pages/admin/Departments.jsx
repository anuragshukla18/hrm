
import { useCallback, useEffect, useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Building2,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react'

import ConfirmDialog from '../../components/common/ConfirmDialog'
import {
  getDepartments,
  addDepartment,
  updateDepartment,
  deleteDepartment,
} from '../../services/api'

export default function Departments() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [pageError, setPageError] = useState('')
  const [notice, setNotice] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingDepartment, setEditingDepartment] = useState(null)
  const [departmentName, setDepartmentName] = useState('')
  const [formError, setFormError] = useState('')

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)

  const loadDepartments = useCallback(async () => {
    setLoading(true)
    setPageError('')

    try {
      const result = await getDepartments()
      setDepartments(Array.isArray(result) ? result : [])
    } catch (error) {
      setPageError(
        error?.response?.data?.message ||
          error?.message ||
          'Unable to load departments.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDepartments()
  }, [loadDepartments])

  useEffect(() => {
    if (!notice) return

    const timeout = setTimeout(() => setNotice(''), 3500)
    return () => clearTimeout(timeout)
  }, [notice])

  function openAddModal() {
    setEditingDepartment(null)
    setDepartmentName('')
    setFormError('')
    setModalOpen(true)
  }

  function openEditModal(department) {
    setEditingDepartment(department)
    setDepartmentName(department.name || '')
    setFormError('')
    setModalOpen(true)
  }

  function closeFormModal() {
    if (saving) return

    setModalOpen(false)
    setEditingDepartment(null)
    setDepartmentName('')
    setFormError('')
  }

  async function handleSave(event) {
    event.preventDefault()

    const name = departmentName.trim()

    if (!name) {
      setFormError('Please enter department name.')
      return
    }

    if (saving) return

    setSaving(true)
    setFormError('')

    try {
      if (editingDepartment) {
        await updateDepartment(editingDepartment.id, name)
        setNotice('Department updated successfully.')
      } else {
        await addDepartment(name)
        setNotice('Department added successfully.')
      }

      setModalOpen(false)
      setEditingDepartment(null)
      setDepartmentName('')
      await loadDepartments()
    } catch (error) {
      setFormError(
        error?.response?.data?.message ||
          error?.message ||
          'Unable to save department.'
      )
    } finally {
      setSaving(false)
    }
  }

  function openDeleteDialog(department) {
    setDeleteTarget(department)
    setDeleteError('')
  }

  function closeDeleteDialog() {
    if (deleting) return

    setDeleteTarget(null)
    setDeleteError('')
  }

  async function confirmDelete() {
    if (!deleteTarget || deleting) return

    setDeleting(true)
    setDeleteError('')

    try {
      await deleteDepartment(deleteTarget.id)
      setNotice('Department deleted successfully.')
      setDeleteTarget(null)
      await loadDepartments()
    } catch (error) {
      setDeleteError(
        error?.response?.data?.message ||
          error?.message ||
          'Unable to delete department.'
      )
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="min-h-full bg-slate-50 px-4 py-5 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-[1600px]">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-1 flex items-center gap-2 text-sm text-slate-500">
              <Building2 size={16} />
              Administration
            </div>

            <h1 className="text-2xl font-semibold text-slate-800">
              Departments
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage company departments.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadDepartments}
              disabled={loading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-600"
            >
              <Plus size={18} />
              Add Department
            </button>
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
          >
            {notice}
          </div>
        )}

        {pageError && (
          <div
            role="alert"
            className="mb-4 flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{pageError}</span>

            <button
              type="button"
              onClick={loadDepartments}
              className="font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-4">
            <h2 className="font-semibold text-slate-800">
              Department List
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {departments.length} department
              {departments.length === 1 ? '' : 's'} found
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-600">
                  <th className="px-5 py-4 text-center font-semibold">
                    Id
                  </th>
                  <th className="px-5 py-4 text-center font-semibold">
                    Name
                  </th>
                  <th className="px-5 py-4 text-center font-semibold">
                    Status
                  </th>
                  <th className="px-5 py-4 text-center font-semibold">
                    Created
                  </th>
                  <th className="px-5 py-4 text-center font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-5 py-14 text-center">
                      <div className="flex items-center justify-center gap-2 text-slate-500">
                        <LoaderCircle
                          size={19}
                          className="animate-spin"
                        />
                        Loading departments...
                      </div>
                    </td>
                  </tr>
                ) : departments.length === 0 ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-5 py-14 text-center text-slate-500"
                    >
                      No departments found.
                    </td>
                  </tr>
                ) : (
                  departments.map((department, index) => {
                    const isActive =
                      String(department.status).toLowerCase() ===
                        'active' ||
                      String(department.status) === '1'

                    return (
                      <tr
                        key={department.id ?? index}
                        className="transition hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-4 text-center text-slate-700">
                          {department.id ?? index + 1}
                        </td>

                        <td className="px-5 py-4 text-center font-medium text-slate-800">
                          {department.name}
                        </td>

                        <td className="px-5 py-4 text-center">
                          <span
                            className={`inline-flex min-w-[82px] items-center justify-center rounded-full px-3 py-1 text-sm font-medium text-white ${
                              isActive ? 'bg-sky-500' : 'bg-rose-500'
                            }`}
                          >
                            {isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-center text-slate-600">
                          {department.created_at ||
                            department.created ||
                            '-'}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center gap-3">
                            <button
                              type="button"
                              onClick={() => openEditModal(department)}
                              title="Edit department"
                              aria-label={`Edit ${department.name}`}
                              className="rounded-md p-1.5 text-sky-500 transition hover:bg-sky-50 hover:text-sky-700"
                            >
                              <Pencil size={20} />
                            </button>

                            <button
                              type="button"
                              onClick={() => openDeleteDialog(department)}
                              title="Delete department"
                              aria-label={`Delete ${department.name}`}
                              className="rounded-md p-1.5 text-rose-500 transition hover:bg-rose-50 hover:text-rose-700"
                            >
                              <Trash2 size={20} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeFormModal()
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="department-modal-title"
            className="w-full max-w-xl overflow-hidden rounded-xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
              <h2
                id="department-modal-title"
                className="text-xl font-semibold text-slate-800"
              >
                {editingDepartment
                  ? 'Edit Departments'
                  : 'Add Departments'}
              </h2>

              <button
                type="button"
                onClick={closeFormModal}
                disabled={saving}
                aria-label="Close"
                className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
              >
                <X size={23} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="px-5 py-6 sm:px-6">
                <label
                  htmlFor="department-name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Name
                </label>

                <input
                  id="department-name"
                  type="text"
                  value={departmentName}
                  onChange={(event) => {
                    setDepartmentName(event.target.value)
                    if (formError) setFormError('')
                  }}
                  placeholder="Enter Name"
                  maxLength={150}
                  autoFocus
                  disabled={saving}
                  className="h-11 w-full rounded-lg border border-slate-300 px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-100 disabled:bg-slate-50"
                />

                {formError && (
                  <p role="alert" className="mt-2 text-sm text-rose-600">
                    {formError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-5 py-4 sm:px-6">
                <button
                  type="button"
                  onClick={closeFormModal}
                  disabled={saving}
                  className="h-10 rounded-lg bg-slate-500 px-5 text-sm font-medium text-white transition hover:bg-slate-600 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || !departmentName.trim()}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-sky-500 px-5 text-sm font-semibold text-white transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Department"
        description="Are you sure you want to delete this department? This action cannot be undone."
        recordName={deleteTarget?.name}
        confirmText="Delete"
        isLoading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={closeDeleteDialog}
      />
    </div>
  )
}

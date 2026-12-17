
import { useCallback, useEffect, useState } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  RefreshCw,
  AlertCircle,
  BriefcaseBusiness,
  Users,
} from 'lucide-react'

import api, { USE_MOCK_API } from '../../services/api'
import ConfirmDialog from '../../components/common/ConfirmDialog'

const MOCK_DESIGNATION_KEY = 'hrm_mock_designations'

const EMPTY_FORM = {
  name: '',
  description: '',
}

function readMockDesignations() {
  try {
    const stored = localStorage.getItem(MOCK_DESIGNATION_KEY)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

function writeMockDesignations(items) {
  localStorage.setItem(MOCK_DESIGNATION_KEY, JSON.stringify(items))
}

function getResponseData(response) {
  return response?.data?.data ?? response?.data ?? {}
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    'Something went wrong. Please try again.'
  )
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800">
            {title}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X size={19} />
          </button>
        </div>

        <div className="p-5">
          {children}
        </div>
      </div>
    </div>
  )
}

function Designation() {
  const [designations, setDesignations] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteError, setDeleteError] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [form, setForm] = useState(EMPTY_FORM)
  const [search, setSearch] = useState('')

  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')

  const loadDesignations = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      if (USE_MOCK_API) {
        setDesignations(readMockDesignations())
        return
      }

      const response = await api.get('admin/designation-list')
      const result = getResponseData(response)

      const list = Array.isArray(result)
        ? result
        : Array.isArray(result?.designations)
          ? result.designations
          : []

      setDesignations(list)
    } catch (err) {
      // The legacy backend may return an error response for an empty list.
      const message = getErrorMessage(err)

      if (
        err?.response?.status === 404 ||
        /no data|not found|empty/i.test(message)
      ) {
        setDesignations([])
      } else {
        setError(message)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDesignations()
  }, [loadDesignations])

  const openAddModal = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setModalOpen(true)
  }

  const openEditModal = async (item) => {
    setFormError('')
    setNotice('')

    try {
      let selected = item

      if (!USE_MOCK_API) {
        const response = await api.post('admin/designation-view', {
          id: item.id,
        })

        const result = getResponseData(response)
        selected = result?.designation ?? result
      }

      setEditingId(item.id)
      setForm({
        name: selected?.name ?? item.name ?? '',
        description: selected?.description ?? item.description ?? '',
      })
      setModalOpen(true)
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const closeModal = () => {
    if (saving) return

    setModalOpen(false)
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError('')
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const name = form.name.trim()

    if (!name) {
      setFormError('Designation name is required.')
      return
    }

    try {
      setSaving(true)
      setFormError('')
      setError('')

      const payload = {
        name,
        description: form.description.trim(),
      }

      if (editingId !== null) {
        payload.id = editingId
      }

      if (USE_MOCK_API) {
        const current = readMockDesignations()

        if (editingId !== null) {
          const updated = current.map((item) =>
            String(item.id) === String(editingId)
              ? { ...item, ...payload }
              : item
          )

          writeMockDesignations(updated)
          setDesignations(updated)
        } else {
          const nextId =
            current.reduce(
              (max, item) => Math.max(max, Number(item.id) || 0),
              0
            ) + 1

          const newItem = {
            id: nextId,
            ...payload,
            number_of_employee: 0,
          }

          const updated = [...current, newItem]

          writeMockDesignations(updated)
          setDesignations(updated)
        }
      } else {
        await api.post('admin/designation-add', payload)
        await loadDesignations()
      }

      setNotice(
        editingId !== null
          ? 'Designation updated successfully.'
          : 'Designation added successfully.'
      )

      setModalOpen(false)
      setEditingId(null)
      setForm(EMPTY_FORM)
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = (item) => {
    if (deletingId !== null) return

    setDeleteError('')
    setDeleteTarget(item)
  }

  const closeDeleteDialog = () => {
    if (deletingId !== null) return

    setDeleteTarget(null)
    setDeleteError('')
  }

  const confirmDelete = async () => {
    if (!deleteTarget || deletingId !== null) return

    const item = deleteTarget

    try {
      setDeletingId(item.id)
      setDeleteError('')
      setError('')
      setNotice('')

      if (USE_MOCK_API) {
        const updated = readMockDesignations().filter(
          (record) => String(record.id) !== String(item.id)
        )

        writeMockDesignations(updated)
        setDesignations(updated)
      } else {
        await api.delete(`admin/designation-delete/${item.id}`)
        await loadDesignations()
      }

      setDeleteTarget(null)
      setNotice('Designation deleted successfully.')
    } catch (err) {
      setDeleteError(getErrorMessage(err))
    } finally {
      setDeletingId(null)
    }
  }

  const filteredDesignations = designations.filter((item) => {
    const query = search.toLowerCase().trim()

    return (
      String(item.name ?? '').toLowerCase().includes(query) ||
      String(item.description ?? '').toLowerCase().includes(query)
    )
  })

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Designation
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Manage employee designations.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-sm font-medium shadow-sm transition-colors"
        >
          <Plus size={18} />
          Add Designation
        </button>
      </div>

      {/* Success Message */}
      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <span>{notice}</span>

          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="shrink-0 mt-0.5" />

          <div className="flex-1">
            {error}
          </div>

          <button
            type="button"
            onClick={loadDesignations}
            className="inline-flex items-center gap-1 font-medium"
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <BriefcaseBusiness size={23} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Total Designations
            </p>

            <p className="text-2xl font-bold text-slate-800">
              {designations.length}
            </p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
            <Users size={23} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Employees Assigned
            </p>

            <p className="text-2xl font-bold text-slate-800">
              {designations.reduce(
                (total, item) =>
                  total + (Number(item.number_of_employee) || 0),
                0
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Designation Table */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">

        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-800">
              All Designations
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              View and manage designation records.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search designation..."
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <th className="px-5 py-4 text-left font-semibold w-20">
                  S.No.
                </th>

                <th className="px-5 py-4 text-left font-semibold">
                  Name
                </th>

                <th className="px-5 py-4 text-left font-semibold">
                  Description
                </th>

                <th className="px-5 py-4 text-center font-semibold">
                  Employees
                </th>

                <th className="px-5 py-4 text-center font-semibold w-32">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-12 text-center text-slate-500"
                  >
                    <RefreshCw
                      size={20}
                      className="animate-spin mx-auto mb-2"
                    />
                    Loading designations...
                  </td>
                </tr>
              ) : filteredDesignations.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-12 text-center"
                  >
                    <div className="text-slate-400 mb-2">
                      <BriefcaseBusiness
                        size={30}
                        className="mx-auto"
                      />
                    </div>

                    <p className="font-medium text-slate-700">
                      {search
                        ? 'No matching designation found'
                        : 'No designations available'}
                    </p>

                    <p className="text-xs text-slate-500 mt-1">
                      {search
                        ? 'Try another search term.'
                        : 'Click Add Designation to create your first record.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredDesignations.map((item, index) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-5 py-4 text-slate-500">
                      {index + 1}
                    </td>

                    <td className="px-5 py-4 font-medium text-slate-800">
                      {item.name}
                    </td>

                    <td className="px-5 py-4 text-slate-600 max-w-md">
                      <p className="line-clamp-2">
                        {item.description || '—'}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-center text-slate-600">
                      {item.number_of_employee ?? 0}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          title="Edit designation"
                          className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          disabled={deletingId === item.id}
                          title="Delete designation"
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-50 transition-colors"
                        >
                          {deletingId === item.id ? (
                            <RefreshCw
                              size={17}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={17} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 border-t border-slate-100 text-xs text-slate-500">
          Showing {filteredDesignations.length} of {designations.length} designations
        </div>
      </section>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <Modal
          title={
            editingId !== null
              ? 'Edit Designation'
              : 'Add Designation'
          }
          onClose={closeModal}
        >
          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label
                htmlFor="designation-name"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Designation Name
                <span className="text-red-500 ml-1">*</span>
              </label>

              <input
                id="designation-name"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter designation name"
                required
                autoFocus
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="designation-description"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Description
              </label>

              <textarea
                id="designation-description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter designation description"
                rows={4}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-y"
              />
            </div>

            {formError && (
              <div className="flex items-start gap-2 text-sm text-red-600">
                <AlertCircle size={17} className="shrink-0 mt-0.5" />
                {formError}
              </div>
            )}

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 text-sm font-medium disabled:opacity-50"
              >
                {saving ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}

                {saving
                  ? 'Saving...'
                  : editingId !== null
                    ? 'Update Designation'
                    : 'Save Designation'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete designation?"
        description="This will permanently remove this designation. This action cannot be undone."
        recordName={deleteTarget?.name ?? ''}
        confirmText="Delete designation"
        isLoading={deletingId !== null}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={closeDeleteDialog}
      />
    </div>
  )
}

export default Designation

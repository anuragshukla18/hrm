import { useCallback, useEffect, useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  LoaderCircle,
  RefreshCw,
  Megaphone,
} from 'lucide-react'

import ConfirmDialog from '../../components/common/ConfirmDialog'
import {
  getAnnouncements,
  addAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from '../../services/api'

const EMPTY_FORM = {
  title: '',
  start_date: '',
  end_date: '',
  description: '',
}

function toInputDate(value) {
  if (!value) return ''

  const text = String(value).trim()

  // Backend response: mm/dd/yyyy
  const slashParts = text.split('/')
  if (slashParts.length === 3) {
    return `${slashParts[2]}-${slashParts[0].padStart(2, '0')}-${slashParts[1].padStart(2, '0')}`
  }

  const parts = text.split('-')

  if (parts.length === 3 && parts[0].length === 2) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`
  }

  return text.slice(0, 10)
}

function formatDate(value) {
  if (!value) return '-'

  const input = toInputDate(value)
  const date = new Date(`${input}T00:00:00`)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message || error?.message || fallback
}

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [pageError, setPageError] = useState('')
  const [notice, setNotice] = useState(null)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingAnnouncement, setEditingAnnouncement] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadAnnouncements = useCallback(async () => {
    setLoading(true)
    setPageError('')

    try {
      const data = await getAnnouncements()
      setAnnouncements(Array.isArray(data) ? data : [])
    } catch (error) {
      setPageError(
        getErrorMessage(error, 'Unable to load announcements.')
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAnnouncements()
  }, [loadAnnouncements])

  useEffect(() => {
    if (!notice) return undefined

    const timeout = window.setTimeout(() => setNotice(null), 3500)
    return () => window.clearTimeout(timeout)
  }, [notice])

  const openAddModal = () => {
    setEditingAnnouncement(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setModalOpen(true)
  }

  const openEditModal = (announcement) => {
    setEditingAnnouncement(announcement)

    setForm({
      title: announcement.title || '',
      start_date: toInputDate(announcement.start_date),
      end_date: toInputDate(announcement.end_date),
      description: announcement.description || '',
    })

    setFormError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    if (saving) return

    setModalOpen(false)
    setEditingAnnouncement(null)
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
    setFormError('')

    if (!form.title.trim() || !form.start_date || !form.end_date) {
      setFormError('Please fill Name, Start Date and End Date.')
      return
    }

    if (form.end_date < form.start_date) {
      setFormError('End Date cannot be earlier than Start Date.')
      return
    }

    setSaving(true)

    try {
      const payload = {
        title: form.title.trim(),
        start_date: form.start_date,
        end_date: form.end_date,
        description: form.description.trim(),
      }

      if (editingAnnouncement) {
        await updateAnnouncement(editingAnnouncement.id, payload)

        setNotice({
          type: 'success',
          message: 'Announcement updated successfully.',
        })
      } else {
        await addAnnouncement(payload)

        setNotice({
          type: 'success',
          message: 'Announcement added successfully.',
        })
      }

      setModalOpen(false)
      setEditingAnnouncement(null)
      setForm(EMPTY_FORM)

      await loadAnnouncements()
    } catch (error) {
      setFormError(
        getErrorMessage(error, 'Unable to save announcement.')
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return

    setDeleting(true)

    try {
      await deleteAnnouncement(deleteTarget.id)

      setDeleteTarget(null)

      setNotice({
        type: 'success',
        message: 'Announcement deleted successfully.',
      })

      await loadAnnouncements()
    } catch (error) {
      setNotice({
        type: 'error',
        message: getErrorMessage(error, 'Unable to delete announcement.'),
      })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">
            Announcements
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage company announcements.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-md bg-sky-500 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-sky-600"
        >
          <Plus size={18} />
          Add Announcement
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm ${
            notice.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-green-200 bg-green-50 text-green-700'
          }`}
        >
          {notice.message}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            onClick={loadAnnouncements}
            disabled={loading}
            title="Refresh"
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>

        {pageError && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{pageError}</span>
            <button
              type="button"
              onClick={loadAnnouncements}
              className="font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="px-4 py-4 font-semibold">Title</th>
                <th className="px-4 py-4 font-semibold">Start date</th>
                <th className="px-4 py-4 font-semibold">End date</th>
                <th className="px-4 py-4 font-semibold">Description</th>
                <th className="px-4 py-4 text-center font-semibold">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    <span className="inline-flex items-center gap-2">
                      <LoaderCircle size={18} className="animate-spin" />
                      Loading announcements...
                    </span>
                  </td>
                </tr>
              ) : announcements.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    <Megaphone
                      size={28}
                      className="mx-auto mb-2 text-slate-400"
                    />
                    No announcements found.
                  </td>
                </tr>
              ) : (
                announcements.map((announcement) => (
                  <tr
                    key={announcement.id}
                    className="border-b border-slate-200 last:border-0 hover:bg-slate-50/70"
                  >
                    <td className="px-4 py-4 align-top font-medium text-slate-800">
                      {announcement.title}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 align-top text-slate-700">
                      {formatDate(announcement.start_date)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 align-top text-slate-700">
                      {formatDate(announcement.end_date)}
                    </td>

                    <td className="max-w-sm whitespace-pre-wrap px-4 py-4 align-top leading-6 text-slate-700">
                      {announcement.description || '-'}
                    </td>

                    <td className="px-4 py-4 align-top">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => openEditModal(announcement)}
                          title="Edit announcement"
                          className="rounded p-1 text-sky-500 transition hover:bg-sky-50 hover:text-sky-700"
                        >
                          <Pencil size={19} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(announcement)}
                          title="Delete announcement"
                          className="rounded p-1 text-red-500 transition hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 size={19} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-3 sm:p-6"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              closeModal()
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="announcement-modal-title"
            className="my-auto w-full max-w-5xl rounded-xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
              <h2
                id="announcement-modal-title"
                className="text-2xl font-semibold text-slate-800"
              >
                {editingAnnouncement
                  ? 'Edit Announcement'
                  : 'Add Announcement'}
              </h2>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close"
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={25} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              <div>
                <label
                  htmlFor="announcement-name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Name <span className="text-red-500">*</span>
                </label>

                <input
                  id="announcement-name"
                  name="title"
                  type="text"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter Name"
                  maxLength={255}
                  required
                  className="w-full rounded-md border border-slate-300 px-3.5 py-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="announcement-start-date"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Start Date <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="announcement-start-date"
                    name="start_date"
                    type="date"
                    value={form.start_date}
                    onChange={handleChange}
                    required
                    className="w-full rounded-md border border-slate-300 px-3.5 py-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="announcement-end-date"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    End Date <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="announcement-end-date"
                    name="end_date"
                    type="date"
                    value={form.end_date}
                    onChange={handleChange}
                    min={form.start_date || undefined}
                    required
                    className="w-full rounded-md border border-slate-300 px-3.5 py-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="announcement-description"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Description
                </label>

                <textarea
                  id="announcement-description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Enter description here"
                  className="w-full resize-y rounded-md border border-slate-300 px-3.5 py-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                />
              </div>

              {formError && (
                <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                  {formError}
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-md bg-slate-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-600 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-md bg-sky-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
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
        title="Delete Announcement"
        description="Are you sure you want to delete this announcement? This action cannot be undone."
        recordName={deleteTarget?.title || ''}
        confirmText="Delete"
        cancelText="Cancel"
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null)
        }}
      />
    </div>
  )
}

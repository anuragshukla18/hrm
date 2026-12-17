
import { useCallback, useEffect, useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react'

import ConfirmDialog from '../../components/common/ConfirmDialog'
import {
  getHolidays,
  addHoliday,
  updateHoliday,
  deleteHoliday,
} from '../../services/api'

const EMPTY_FORM = {
  name: '',
  start_date: '',
  end_date: '',
  description: '',
}

function toInputDate(value) {
  if (!value) return ''

  const parts = String(value).split('-')

  if (parts.length !== 3) return ''

  // dd-mm-yyyy to yyyy-mm-dd
  if (parts[0].length <= 2) {
    return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`
  }

  return String(value).slice(0, 10)
}

function formatDate(value) {
  if (!value) return '-'

  const parts = String(value).split('-')

  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`
  }

  return value
}

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message || error?.message || fallback
}

export default function Holiday() {
  const [holidays, setHolidays] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [pageError, setPageError] = useState('')
  const [notice, setNotice] = useState(null)

  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingHoliday, setEditingHoliday] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadHolidays = useCallback(async () => {
    setLoading(true)
    setPageError('')

    try {
      const data = await getHolidays({
        startDate: fromDate,
        endDate: toDate,
      })

      setHolidays(Array.isArray(data) ? data : [])
    } catch (error) {
      setPageError(getErrorMessage(error, 'Unable to load holidays.'))
    } finally {
      setLoading(false)
    }
  }, [fromDate, toDate])

  useEffect(() => {
    loadHolidays()
  }, [loadHolidays])

  useEffect(() => {
    if (!notice) return undefined

    const timeout = window.setTimeout(() => setNotice(null), 3500)
    return () => window.clearTimeout(timeout)
  }, [notice])

  const openAddModal = () => {
    setEditingHoliday(null)
    setForm(EMPTY_FORM)
    setFormError('')
    setModalOpen(true)
  }

  const openEditModal = (holiday) => {
    setEditingHoliday(holiday)
    setForm({
      name: holiday.name || '',
      start_date: toInputDate(holiday.start_date),
      end_date: toInputDate(holiday.end_date),
      description: holiday.description || '',
    })
    setFormError('')
    setModalOpen(true)
  }

  const closeModal = () => {
    if (saving) return

    setModalOpen(false)
    setEditingHoliday(null)
    setForm(EMPTY_FORM)
    setFormError('')
  }

  const handleFormChange = (event) => {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')

    const name = form.name.trim()

    if (!name || !form.start_date || !form.end_date) {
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
        name,
        start_date: form.start_date,
        end_date: form.end_date,
        description: form.description.trim(),
      }

      if (editingHoliday) {
        await updateHoliday(editingHoliday.holiday_id, payload)
        setNotice({ type: 'success', message: 'Holiday updated successfully.' })
      } else {
        await addHoliday(payload)
        setNotice({ type: 'success', message: 'Holiday added successfully.' })
      }

      setModalOpen(false)
      setEditingHoliday(null)
      setForm(EMPTY_FORM)
      await loadHolidays()
    } catch (error) {
      setFormError(getErrorMessage(error, 'Unable to save holiday.'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return

    setDeleting(true)

    try {
      await deleteHoliday(deleteTarget.holiday_id)
      setDeleteTarget(null)
      setNotice({ type: 'success', message: 'Holiday deleted successfully.' })
      await loadHolidays()
    } catch (error) {
      setNotice({
        type: 'error',
        message: getErrorMessage(error, 'Unable to delete holiday.'),
      })
    } finally {
      setDeleting(false)
    }
  }

  const resetFilters = () => {
    setFromDate('')
    setToDate('')
  }

  const formatSerialNumber = (holiday, index) =>
    holiday.sr_no || index + 1

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">Holiday</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage company holidays.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-md bg-sky-500 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-sky-600"
        >
          <Plus size={18} />
          Add Holiday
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
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex flex-1 items-center gap-3 text-sm font-medium text-slate-700">
              <span className="shrink-0">From</span>
              <input
                type="date"
                value={fromDate}
                onChange={(event) => setFromDate(event.target.value)}
                className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
              />
            </label>

            <label className="flex flex-1 items-center gap-3 text-sm font-medium text-slate-700">
              <span className="shrink-0">To</span>
              <input
                type="date"
                value={toDate}
                onChange={(event) => setToDate(event.target.value)}
                className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
              />
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-md bg-sky-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-sky-600"
            >
              Reset
            </button>

            <button
              type="button"
              onClick={loadHolidays}
              disabled={loading}
              title="Refresh"
              className="inline-flex items-center justify-center rounded-md border border-slate-300 p-2.5 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {pageError && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{pageError}</span>
            <button
              type="button"
              onClick={loadHolidays}
              className="font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-500">
                <th className="px-4 py-4 font-semibold">S.No.</th>
                <th className="px-4 py-4 font-semibold">Name</th>
                <th className="px-4 py-4 font-semibold">Start Date</th>
                <th className="px-4 py-4 font-semibold">End Date</th>
                <th className="px-4 py-4 font-semibold">Description</th>
                <th className="px-4 py-4 text-center font-semibold">Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-4 py-12 text-center text-slate-500">
                    <span className="inline-flex items-center gap-2">
                      <LoaderCircle size={18} className="animate-spin" />
                      Loading holidays...
                    </span>
                  </td>
                </tr>
              ) : holidays.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-12 text-center text-slate-500">
                    <CalendarDays className="mx-auto mb-2 text-slate-400" size={28} />
                    No holidays found.
                  </td>
                </tr>
              ) : (
                holidays.map((holiday, index) => (
                  <tr
                    key={holiday.holiday_id}
                    className="border-b border-slate-200 last:border-0 hover:bg-slate-50/70"
                  >
                    <td className="px-4 py-4 align-top text-slate-700">
                      {formatSerialNumber(holiday, index)}
                    </td>

                    <td className="px-4 py-4 align-top font-medium text-slate-800">
                      {holiday.name}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 align-top text-slate-700">
                      {formatDate(holiday.start_date)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 align-top text-slate-700">
                      {formatDate(holiday.end_date)}
                    </td>

                    <td className="max-w-sm whitespace-pre-wrap px-4 py-4 align-top leading-6 text-slate-700">
                      {holiday.description || '-'}
                    </td>

                    <td className="px-4 py-4 align-top">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => openEditModal(holiday)}
                          title="Edit holiday"
                          className="rounded p-1 text-sky-500 transition hover:bg-sky-50 hover:text-sky-700"
                        >
                          <Pencil size={19} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteTarget(holiday)}
                          title="Delete holiday"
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
            if (event.target === event.currentTarget && !saving) closeModal()
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="holiday-modal-title"
            className="my-auto w-full max-w-4xl rounded-xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
              <h2 id="holiday-modal-title" className="text-2xl font-semibold text-slate-800">
                {editingHoliday ? 'Edit Holiday' : 'Add Holiday'}
              </h2>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                aria-label="Close"
              >
                <X size={25} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              <div>
                <label htmlFor="holiday-name" className="mb-2 block text-sm font-medium text-slate-700">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="holiday-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleFormChange}
                  placeholder="Enter Name"
                  maxLength={255}
                  required
                  className="w-full rounded-md border border-slate-300 px-3.5 py-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="holiday-start-date" className="mb-2 block text-sm font-medium text-slate-700">
                    Start date <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="holiday-start-date"
                    name="start_date"
                    type="date"
                    value={form.start_date}
                    onChange={handleFormChange}
                    required
                    className="w-full rounded-md border border-slate-300 px-3.5 py-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                  />
                </div>

                <div>
                  <label htmlFor="holiday-end-date" className="mb-2 block text-sm font-medium text-slate-700">
                    End date <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="holiday-end-date"
                    name="end_date"
                    type="date"
                    value={form.end_date}
                    onChange={handleFormChange}
                    min={form.start_date || undefined}
                    required
                    className="w-full rounded-md border border-slate-300 px-3.5 py-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="holiday-description" className="mb-2 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  id="holiday-description"
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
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
                  {saving && <LoaderCircle size={16} className="animate-spin" />}
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Holiday"
        description="Are you sure you want to delete this holiday? This action cannot be undone."
        recordName={deleteTarget?.name || ''}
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


import { useCallback, useEffect, useMemo, useState } from 'react'
import { Clock3, MapPin, RefreshCw, Users } from 'lucide-react'
import api from '../../services/api'

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Unable to load today's attendance. Please try again."
  )
}

function extractRows(response) {
  const payload = response?.data?.data ?? response?.data ?? []

  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.attendance)) return payload.attendance
  if (Array.isArray(payload?.attendance_list)) return payload.attendance_list
  if (Array.isArray(payload?.daily_log)) return payload.daily_log
  if (Array.isArray(payload?.data)) return payload.data

  return []
}

function displayValue(value, fallback = '-') {
  if (value === null || value === undefined || value === '') return fallback
  return String(value)
}

function LocationCell({ value }) {
  const text = displayValue(value)

  return (
    <span
      className="inline-flex max-w-[150px] items-center justify-center gap-1.5 text-gray-700"
      title={text}
    >
      <MapPin size={12} className="shrink-0 text-gray-400" />
      <span className="truncate">{text}</span>
    </span>
  )
}

export default function DailyLog() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)

  const loadDailyLog = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('attendance-daily-log-list')
      const rows = extractRows(response)

      // Only show employees who have punched in.
      setRecords(rows.filter((item) => Boolean(item?.punch_in)))
      setLastUpdated(new Date())
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDailyLog()
  }, [loadDailyLog])

  const todayLabel = useMemo(
    () =>
      new Intl.DateTimeFormat('en-IN', {
        weekday: 'long',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date()),
    []
  )

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'designation', label: 'Designation' },
    { key: 'punch_in', label: 'Punched In' },
    { key: 'in_ip_data', label: 'In Geolocation' },
    { key: 'in_punch_note', label: 'Punch-in Note' },
    { key: 'punch_out', label: 'Punched Out' },
    { key: 'out_ip_data', label: 'Out Geolocation' },
    { key: 'out_punch_note', label: 'Punch-out Note' },
    { key: 'total_break_time', label: 'Break Time' },
    { key: 'total_hourse', label: 'Total Hours' },
    { key: 'extra_time', label: 'Extra Time / Short Time' },
    { key: 'work_period', label: 'Work Period' },
  ]

  return (
    <div className="w-full">
      {/* Page heading */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-800">
            Daily Log
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Daily attendance summary for employees who have punched in.
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <div className="text-right">
            <p className="text-sm font-medium text-gray-700">
              {todayLabel}
            </p>
            <p className="text-xs text-gray-500">
              {lastUpdated
                ? `Updated ${lastUpdated.toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : "Today's attendance"}
            </p>
          </div>

          <button
            type="button"
            onClick={loadDailyLog}
            disabled={loading}
            className="inline-flex h-9 items-center justify-center gap-1 rounded bg-sky-500 px-3 text-sm font-medium text-white shadow-sm transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={14}
              className={loading ? 'animate-spin' : ''}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Main white card - same style as Leave Request */}
      <div className="rounded-lg bg-white p-4 shadow-sm sm:p-5">

        {/* Table information */}
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-800">
              Employee Attendance
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">
              Punch-in records for today
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded bg-sky-50 px-3 py-2 text-sm font-medium text-sky-700">
            <Users size={15} />
            {records.length} {records.length === 1 ? 'Employee' : 'Employees'}
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div
            role="alert"
            className="mb-4 flex flex-col gap-2 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={loadDailyLog}
              className="w-fit rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
            >
              Try again
            </button>
          </div>
        )}

        {/* Table */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1500px] border-collapse text-center">
            <thead>
              <tr className="border-b border-gray-200">
                {columns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className="px-2 py-3 text-xs font-semibold text-gray-600"
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={12}
                    className="px-4 py-12 text-center text-sm text-gray-500"
                  >
                    <RefreshCw
                      size={22}
                      className="mx-auto mb-2 animate-spin"
                    />
                    Loading today's attendance...
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td
                    colSpan={12}
                    className="px-4 py-12 text-center text-sm text-gray-500"
                  >
                    No punch-in records today.
                  </td>
                </tr>
              ) : (
                records.map((item, index) => {
                  const name =
                    item.user_name ??
                    item.employee_name ??
                    item.name ??
                    '-'

                  const extraTime =
                    item.today_balance_and_extra_time ??
                    item.total_remaining_time ??
                    item.extra_time ??
                    '-'

                  return (
                    <tr
                      key={item.id ?? item.user_id ?? index}
                      className="border-b border-gray-200 align-top last:border-b-0"
                    >
                      <td className="max-w-[170px] px-2 py-3 text-xs text-gray-900">
                        {name}
                      </td>

                      <td className="max-w-[170px] px-2 py-3 text-xs text-gray-900">
                        {displayValue(item.designation)}
                      </td>

                      <td className="whitespace-nowrap px-2 py-3 text-xs text-gray-900">
                        {displayValue(item.punch_in)}
                      </td>

                      <td className="px-2 py-3 text-xs text-gray-900">
                        <LocationCell value={item.in_ip_data} />
                      </td>

                      <td className="max-w-[150px] px-2 py-3 text-xs text-gray-900">
                        {displayValue(item.in_punch_note)}
                      </td>

                      <td className="whitespace-nowrap px-2 py-3 text-xs text-gray-900">
                        {displayValue(item.punch_out, 'Not yet')}
                      </td>

                      <td className="px-2 py-3 text-xs text-gray-900">
                        <LocationCell value={item.out_ip_data} />
                      </td>

                      <td className="max-w-[150px] px-2 py-3 text-xs text-gray-900">
                        {displayValue(item.out_punch_note)}
                      </td>

                      <td className="whitespace-nowrap px-2 py-3 text-xs text-gray-900">
                        {displayValue(item.total_break_time, '0:0:0')}
                      </td>

                      <td className="whitespace-nowrap px-2 py-3 text-xs text-gray-900">
                        {displayValue(item.total_hourse)}
                      </td>

                      <td className="whitespace-nowrap px-2 py-3 text-xs text-gray-900">
                        {displayValue(extraTime)}
                      </td>

                      <td className="max-w-[130px] px-2 py-3 text-xs text-gray-900">
                        {displayValue(item.work_period)}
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
  )
}


import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  RefreshCw,
  Users,
  CalendarCheck,
  Palmtree,
  Timer,
  BriefcaseBusiness,
} from 'lucide-react'
import api, { USE_MOCK_API } from '../../services/api'
import { MOCK_ATTENDANCE_DETAILS } from '../../mock/attendanceDetails'

const QUICK_FILTERS = [
  { label: 'Today', value: 'today' },
  { label: 'This Week', value: 'thisweek' },
  { label: 'Last Week', value: 'lastweek' },
  { label: 'This Month', value: 'thismonth' },
  { label: 'Last Month', value: 'lastmonth' },
  { label: 'This Year', value: 'thisyear' },
]

function getArray(response) {
  const payload = response?.data?.data ?? response?.data ?? {}

  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.employees)) return payload.employees
  if (Array.isArray(payload?.data)) return payload.data

  return []
}

function getAttendancePayload(response) {
  const payload = response?.data?.data ?? response?.data ?? {}

  return {
    rows: Array.isArray(payload?.workingList) ? payload.workingList : [],
    totalpresentday: payload?.totalpresentday ?? 0,
    totalsaturdayeSunday: payload?.totalsaturdayeSunday ?? 0,
    totalleave: payload?.totalleave ?? 0,
    total_working_hourse: payload?.total_working_hourse ?? '00:00:00',
    totalholiday: payload?.totalholiday ?? 0,
  }
}

function formatDate(value) {
  if (!value) return ''

  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-GB')
}

function getRowDate(row) {
  return row.punch_date || row.date || ''
}

function getRowType(row) {
  return String(row.work_type || '').toLowerCase()
}

function getMockAttendance(employeeId, search, startDate, endDate) {
  let rows = MOCK_ATTENDANCE_DETAILS.filter(
    (row) => String(row.employee_id) === String(employeeId)
  )

  if (startDate && endDate) {
    rows = rows.filter((row) => {
      const date = getRowDate(row)
      return date >= startDate && date <= endDate
    })
  } else {
    const now = new Date()
    const today = now.toISOString().slice(0, 10)

    if (search === 'today') {
      rows = rows.filter((row) => getRowDate(row) === today)
    } else if (search === 'thisweek') {
      const start = new Date(now)
      const day = start.getDay()
      start.setDate(start.getDate() - (day === 0 ? 6 : day - 1))
      const startValue = start.toISOString().slice(0, 10)

      rows = rows.filter((row) => getRowDate(row) >= startValue)
    } else if (search === 'lastweek') {
      const start = new Date(now)
      const day = start.getDay()
      start.setDate(start.getDate() - (day === 0 ? 6 : day - 1) - 7)

      const end = new Date(start)
      end.setDate(end.getDate() + 6)

      const startValue = start.toISOString().slice(0, 10)
      const endValue = end.toISOString().slice(0, 10)

      rows = rows.filter((row) => {
        const date = getRowDate(row)
        return date >= startValue && date <= endValue
      })
    } else if (search === 'thisyear') {
      rows = rows.filter(
        (row) => getRowDate(row).slice(0, 4) === String(now.getFullYear())
      )
    } else if (search === 'lastmonth') {
      const previous = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const month = String(previous.getMonth() + 1).padStart(2, '0')
      const year = String(previous.getFullYear())

      rows = rows.filter((row) => {
        const date = getRowDate(row)
        return date.startsWith(`${year}-${month}`)
      })
    } else {
      const month = String(now.getMonth() + 1).padStart(2, '0')
      const year = String(now.getFullYear())

      rows = rows.filter((row) => {
        const date = getRowDate(row)
        return date.startsWith(`${year}-${month}`)
      })
    }
  }

  const working = rows.filter((row) => getRowType(row) === 'working')
  const leaves = rows.filter((row) => getRowType(row) === 'leave')
  const holidays = rows.filter((row) => getRowType(row) === 'holiday')
  const weekends = rows.filter(
    (row) => getRowType(row) === 'saturday_sunday'
  )

  return {
    rows,
    totalpresentday: working.length,
    totalsaturdayeSunday: weekends.length,
    totalleave: leaves.length,
    total_working_hourse: working.reduce((total, row) => {
      const parts = String(row.total_time || '0:0:0').split(':').map(Number)

      return (
        total +
        (parts[0] || 0) * 3600 +
        (parts[1] || 0) * 60 +
        (parts[2] || 0)
      )
    }, 0),
    totalholiday: holidays.length,
  }
}

function formatSeconds(value) {
  if (typeof value === 'string' && value.includes(':')) return value

  const seconds = Number(value) || 0
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)

  return `${hours}h ${minutes}m`
}

function SummaryCard({ label, value, icon: Icon, color }) {
  const colors = {
    green: 'border-emerald-500 text-emerald-700',
    blue: 'border-blue-500 text-blue-700',
    red: 'border-red-500 text-red-600',
    yellow: 'border-amber-400 text-amber-600',
    teal: 'border-teal-500 text-teal-700',
  }

  return (
    <div
      className={`flex min-h-[76px] items-center justify-center gap-3 rounded-md border px-3 py-3 ${colors[color]}`}
    >
      <Icon size={19} className="shrink-0 opacity-80" />
      <div className="text-center">
        <p className="text-xl font-semibold leading-6">{value}</p>
        <p className="text-sm">{label}</p>
      </div>
    </div>
  )
}

function StatusBadge({ row }) {
  const type = getRowType(row)

  if (type === 'working') {
    return (
      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
        Present
      </span>
    )
  }

  if (type === 'leave') {
    return (
      <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
        Leave
      </span>
    )
  }

  if (type === 'holiday') {
    return (
      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
        Holiday
      </span>
    )
  }

  if (type === 'saturday_sunday') {
    return (
      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
        Weekend
      </span>
    )
  }

  return <span>{row.name || '-'}</span>
}

export default function AttendanceDetails() {
  const [employees, setEmployees] = useState([])
  const [employeeId, setEmployeeId] = useState('')
  const [search, setSearch] = useState('thisweek')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [attendance, setAttendance] = useState(null)
  const [loadingEmployees, setLoadingEmployees] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadEmployees = useCallback(async () => {
    try {
      setLoadingEmployees(true)
      const response = await api.get('all-employee-list')
      setEmployees(getArray(response))
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err.message ||
          'Unable to load employees.'
      )
    } finally {
      setLoadingEmployees(false)
    }
  }, [])

  useEffect(() => {
    loadEmployees()
  }, [loadEmployees])

  const loadAttendance = useCallback(async () => {
    if (!employeeId) {
      setAttendance(null)
      return
    }

    if (startDate && endDate && startDate > endDate) {
      setError('From date cannot be later than To date.')
      return
    }

    if (Boolean(startDate) !== Boolean(endDate)) {
      setError('Please select both From and To dates.')
      return
    }

    try {
      setLoading(true)
      setError('')

      let result

      if (USE_MOCK_API) {
        result = getMockAttendance(employeeId, search, startDate, endDate)
      } else {
        const params = {
          employee_id: employeeId,
          ...(startDate && endDate
            ? { start_date: startDate, end_date: endDate }
            : { search }),
        }

        const response = await api.get('attendance-list', { params })
        result = getAttendancePayload(response)
      }

      setAttendance(result)
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Unable to load attendance details.'
      )
      setAttendance(null)
    } finally {
      setLoading(false)
    }
  }, [employeeId, search, startDate, endDate])

  useEffect(() => {
    if (employeeId) {
      loadAttendance()
    } else {
      setAttendance(null)
    }
  }, [employeeId, search, startDate, endDate, loadAttendance])

  const handleQuickFilter = (value) => {
    setSearch(value)
    setStartDate('')
    setEndDate('')
  }

  const handleReset = () => {
    setEmployeeId('')
    setSearch('thisweek')
    setStartDate('')
    setEndDate('')
    setAttendance(null)
    setError('')
  }

  const summary = attendance || {
    totalpresentday: 0,
    totalsaturdayeSunday: 0,
    totalleave: 0,
    total_working_hourse: '00:00:00',
    totalholiday: 0,
    rows: [],
  }

  const tableRows = useMemo(() => summary.rows || [], [summary.rows])

  const employeeName = (employee) =>
    employee.name ||
    `${employee.first_name || ''} ${employee.last_name || ''}`.trim() ||
    employee.employee_name ||
    `Employee ${employee.id}`

  return (
    <div className="w-full space-y-4">
      {/* Page heading */}
      <div>
        <h1 className="text-xl font-semibold text-gray-800">
          Attendance Details
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Select an employee and date range to view attendance summary.
        </p>
      </div>

      {/* Filters */}
      <section className="rounded-lg bg-white p-4 shadow-sm sm:p-5">
        {/* Employee selector and Reset */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <label
              htmlFor="attendance-employee"
              className="mb-1.5 block text-sm font-medium text-gray-600"
            >
              Select Employee <span className="text-red-500">*</span>
            </label>

            <select
              id="attendance-employee"
              value={employeeId}
              onChange={(event) => setEmployeeId(event.target.value)}
              disabled={loadingEmployees}
              className="h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
            >
              <option value="">
                {loadingEmployees
                  ? 'Loading employees...'
                  : 'Select an employee'}
              </option>

              {employees.map((employee) => (
                <option
                  key={employee.id ?? employee.user_id}
                  value={employee.id ?? employee.user_id}
                >
                  {employeeName(employee)}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-end rounded bg-sky-500 px-5 text-sm font-medium text-white shadow-sm hover:bg-sky-600"
          >
            <RefreshCw size={15} />
            Reset
          </button>
        </div>

        {/* Date filters and quick ranges */}
        <div className="mt-5 grid grid-cols-1 items-end gap-4 xl:grid-cols-[minmax(0,1fr)_auto]">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="attendance-from"
                className="mb-1.5 block text-sm font-medium text-gray-600"
              >
                From
              </label>

              <input
                id="attendance-from"
                type="date"
                value={startDate}
                onChange={(event) => {
                  setStartDate(event.target.value)
                  setSearch('')
                }}
                className="h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
              />
            </div>

            <div>
              <label
                htmlFor="attendance-to"
                className="mb-1.5 block text-sm font-medium text-gray-600"
              >
                To
              </label>

              <input
                id="attendance-to"
                type="date"
                value={endDate}
                onChange={(event) => {
                  setEndDate(event.target.value)
                  setSearch('')
                }}
                className="h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
              />
            </div>
          </div>

          <div className="min-w-0">
            <span className="mb-1.5 block text-sm font-medium text-gray-600">
              Quick Date Range
            </span>

            <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1">
              {QUICK_FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => handleQuickFilter(filter.value)}
                  className={`shrink-0 whitespace-nowrap rounded-md border px-3 py-2 text-sm transition ${
                    search === filter.value && !startDate && !endDate
                      ? 'border-sky-500 bg-sky-50 font-medium text-sky-700'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-sky-300 hover:text-sky-700'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
          </p>
        )}
      </section>

      {/* Results only after employee selection */}
      {!employeeId ? (
        <div className="rounded-lg bg-white px-5 py-14 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Users size={23} />
          </div>

          <h3 className="mt-3 text-sm font-semibold text-gray-700">
            Select an employee
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Attendance summary and records will appear here after selecting an
            employee.
          </p>
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
            <SummaryCard
              label="Presents"
              value={summary.totalpresentday}
              icon={CalendarCheck}
              color="green"
            />

            <SummaryCard
              label="Saturday / Sunday"
              value={summary.totalsaturdayeSunday}
              icon={CalendarDays}
              color="blue"
            />

            <SummaryCard
              label="Leaves"
              value={summary.totalleave}
              icon={Palmtree}
              color="red"
            />

            <SummaryCard
              label="Working Hours"
              value={formatSeconds(summary.total_working_hourse)}
              icon={Timer}
              color="yellow"
            />

            <SummaryCard
              label="Holidays"
              value={summary.totalholiday}
              icon={BriefcaseBusiness}
              color="teal"
            />
          </div>

          {/* Attendance table */}
          <section className="rounded-lg bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-gray-800">
                  Attendance Records
                </h2>

                <p className="mt-0.5 text-xs text-gray-500">
                  {tableRows.length} records found
                </p>
              </div>

              <button
                type="button"
                onClick={loadAttendance}
                disabled={loading}
                className="inline-flex h-9 items-center gap-2 rounded border border-gray-200 px-3 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={14}
                  className={loading ? 'animate-spin' : ''}
                />
                Refresh
              </button>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[1100px] border-collapse text-center">
                <thead>
                  <tr className="border-b border-gray-200">
                    {[
                      'S.No.',
                      'Punch Date',
                      'Punch-in Time',
                      'Punch-out Time',
                      'Status',
                      'Punch-in Note',
                      'Break Time',
                      'Total Hours',
                      'Extra Time / Short Time',
                      'Work Period',
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="whitespace-normal px-2 py-3 text-xs font-semibold text-gray-600"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td
                        colSpan={10}
                        className="px-4 py-12 text-sm text-gray-500"
                      >
                        <RefreshCw
                          size={20}
                          className="mx-auto mb-2 animate-spin"
                        />
                        Loading attendance...
                      </td>
                    </tr>
                  ) : tableRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={10}
                        className="px-4 py-12 text-sm text-gray-500"
                      >
                        No attendance records found for this selection.
                      </td>
                    </tr>
                  ) : (
                    tableRows.map((row, index) => {
                      const type = getRowType(row)
                      const isWorking = type === 'working'

                      return (
                        <tr
                          key={row.id ?? row.sr_no ?? index}
                          className="border-b border-gray-200 last:border-b-0"
                        >
                          <td className="px-2 py-3 text-xs text-gray-700">
                            {row.sr_no ?? index + 1}
                          </td>

                          <td className="whitespace-nowrap px-2 py-3 text-xs text-gray-700">
                            {formatDate(getRowDate(row))}
                          </td>

                          <td className="whitespace-nowrap px-2 py-3 text-xs text-gray-700">
                            {row.in_time || '-'}
                          </td>

                          <td className="whitespace-nowrap px-2 py-3 text-xs text-gray-700">
                            {row.out_time || '-'}
                          </td>

                          <td className="px-2 py-3 text-xs text-gray-700">
                            <StatusBadge row={row} />
                          </td>

                          <td className="max-w-[160px] px-2 py-3 text-xs text-gray-700">
                            {row.in_punch_note ||
                              row.note ||
                              row.description ||
                              '-'}
                          </td>

                          <td className="whitespace-nowrap px-2 py-3 text-xs text-gray-700">
                            {row.break_time || '-'}
                          </td>

                          <td className="whitespace-nowrap px-2 py-3 text-xs text-gray-700">
                            {row.total_time || '-'}
                          </td>

                          <td className="whitespace-nowrap px-2 py-3 text-xs text-gray-700">
                            {row.balance_time || '-'}
                          </td>

                          <td className="px-2 py-3 text-xs text-gray-700">
                            {isWorking ? 'Working' : row.name || '-'}
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  )
}

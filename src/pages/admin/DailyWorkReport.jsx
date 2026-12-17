
import { useMemo, useState } from 'react'

import {
  Search,
  RotateCcw,
  Trash2,
  X,
  AlertTriangle,
  Clock3,
} from 'lucide-react'

// Temporary demo project options
const projectOptions = [
  'iOS setup',
  'Social Audit',
  'Srijan Portal API',
  'Softgen - New Website Development',
  'Kathuria Films & Production',
  'Lunch',
  'Other',
]

// Temporary demo employee options
const employeeOptions = [
  'Rahul Sharma',
  'Priya Verma',
  'Amit Kumar',
  'Manish Singh',
  'Neha Gupta',
  'Vinay Singh',
]

// Temporary demo records
const initialReports = [
  {
    id: 1,
    name: 'Vinay Singh',
    projectName: 'Social Audit',
    fromTime: '04:30 PM',
    toTime: '05:45 PM',
    timeSpend: '01:15:00',
    date: '2026-11-21',
    workReport: 'Had call with Abhishek regarding PHP version update.',
    workStatus: 'Complete',
    remark: '',
  },
  {
    id: 2,
    name: 'Rahul Sharma',
    projectName: 'iOS setup',
    fromTime: '09:30 AM',
    toTime: '12:00 PM',
    timeSpend: '02:30:00',
    date: '2026-12-15',
    workReport: 'Worked on application setup and configuration.',
    workStatus: 'Under process',
    remark: '',
  },
  {
    id: 3,
    name: 'Priya Verma',
    projectName: 'Srijan Portal API',
    fromTime: '10:00 AM',
    toTime: '01:00 PM',
    timeSpend: '03:00:00',
    date: '2026-12-15',
    workReport: 'Worked on API integration and verification.',
    workStatus: 'Complete',
    remark: '',
  },
  {
    id: 4,
    name: 'Amit Kumar',
    projectName: 'Lunch',
    fromTime: '02:00 PM',
    toTime: '02:30 PM',
    timeSpend: '00:30:00',
    date: '2026-12-15',
    workReport: 'Lunch',
    workStatus: 'Complete',
    remark: '',
  },
  {
    id: 5,
    name: 'Manish Singh',
    projectName: 'Softgen - New Website Development',
    fromTime: '03:00 PM',
    toTime: '05:30 PM',
    timeSpend: '02:30:00',
    date: '2026-12-15',
    workReport: 'Worked on website development and responsive layout.',
    workStatus: 'Pending',
    remark: 'Review required',
  },
]

// Format date as DD-MM-YYYY
function formatDate(dateValue) {
  if (!dateValue) return '—'

  const [year, month, day] = dateValue.split('-')

  return `${day}-${month}-${year}`
}

// Convert HH:MM:SS into seconds
function durationToSeconds(duration) {
  const [hours, minutes, seconds] = duration.split(':').map(Number)

  return hours * 3600 + minutes * 60 + seconds
}

// Convert seconds into HH:MM:SS
function secondsToDuration(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return [
    String(hours).padStart(2, '0'),
    String(minutes).padStart(2, '0'),
    String(seconds).padStart(2, '0'),
  ].join(':')
}

// Work status styling
function getStatusClasses(status) {
  switch (status) {
    case 'Complete':
      return 'bg-green-100 text-green-700'

    case 'Pending':
      return 'bg-amber-100 text-amber-700'

    case 'Under process':
      return 'bg-blue-100 text-blue-700'

    default:
      return 'bg-slate-100 text-slate-700'
  }
}

function DailyWorkReport() {
  const [reports, setReports] = useState(initialReports)

  const [filters, setFilters] = useState({
    projectName: '',
    employee: '',
    fromDate: '',
    toDate: '',
  })

  const [reportToDelete, setReportToDelete] = useState(null)

  // Check whether at least one filter has been applied
  const hasActiveFilters = Object.values(filters).some(
    (value) => value !== ''
  )

  // Handle filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Reset all filters
  const handleReset = () => {
    setFilters({
      projectName: '',
      employee: '',
      fromDate: '',
      toDate: '',
    })
  }

  // Apply filters only when at least one filter is selected
  const filteredReports = useMemo(() => {
    if (!hasActiveFilters) {
      return []
    }

    return reports.filter((report) => {
      const matchesProject =
        !filters.projectName ||
        report.projectName === filters.projectName

      const matchesEmployee =
        !filters.employee ||
        report.name === filters.employee

      const matchesFromDate =
        !filters.fromDate ||
        report.date >= filters.fromDate

      const matchesToDate =
        !filters.toDate ||
        report.date <= filters.toDate

      return (
        matchesProject &&
        matchesEmployee &&
        matchesFromDate &&
        matchesToDate
      )
    })
  }, [reports, filters, hasActiveFilters])

  // Calculate total time for filtered records
  const totalTimeSeconds = filteredReports.reduce(
    (total, report) =>
      total + durationToSeconds(report.timeSpend),
    0
  )

  const totalTime = secondsToDuration(totalTimeSeconds)

  // Confirm report deletion
  const confirmDelete = () => {
    if (!reportToDelete) return

    setReports((prev) =>
      prev.filter((report) => report.id !== reportToDelete.id)
    )

    setReportToDelete(null)
  }

  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          All Employee Daily Work Report
        </h1>

        <p className="text-sm text-slate-500 mt-1">
          View and monitor employee daily work reports.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

          {/* Project Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Project Name
            </label>

            <select
              name="projectName"
              value={filters.projectName}
              onChange={handleFilterChange}
              className="
                w-full border border-slate-300
                rounded-lg px-3 py-2.5
                bg-white outline-none
                focus:ring-2 focus:ring-blue-500
              "
            >
              <option value="">Select Project Name</option>

              {projectOptions.map((project) => (
                <option key={project} value={project}>
                  {project}
                </option>
              ))}
            </select>
          </div>

          {/* Employee Filter */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Employee
            </label>

            <select
              name="employee"
              value={filters.employee}
              onChange={handleFilterChange}
              className="
                w-full border border-slate-300
                rounded-lg px-3 py-2.5
                bg-white outline-none
                focus:ring-2 focus:ring-blue-500
              "
            >
              <option value="">Select an Employee</option>

              {employeeOptions.map((employee) => (
                <option key={employee} value={employee}>
                  {employee}
                </option>
              ))}
            </select>
          </div>

          {/* From Date */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              From Date
            </label>

            <input
              type="date"
              name="fromDate"
              value={filters.fromDate}
              max={filters.toDate || undefined}
              onChange={handleFilterChange}
              className="
                w-full border border-slate-300
                rounded-lg px-3 py-2.5
                bg-white outline-none
                focus:ring-2 focus:ring-blue-500
              "
            />
          </div>

          {/* To Date */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              To Date
            </label>

            <input
              type="date"
              name="toDate"
              value={filters.toDate}
              min={filters.fromDate || undefined}
              onChange={handleFilterChange}
              className="
                w-full border border-slate-300
                rounded-lg px-3 py-2.5
                bg-white outline-none
                focus:ring-2 focus:ring-blue-500
              "
            />
          </div>

        </div>

        {/* Reset Button */}
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={handleReset}
            className="
              inline-flex items-center gap-2
              bg-blue-600 hover:bg-blue-700
              text-white px-4 py-2 rounded-lg
              text-sm transition-colors
            "
          >
            <RotateCcw size={15} />
            Reset
          </button>
        </div>

      </div>

      {/* Total Time Summary */}
      <div className="
        bg-white border border-slate-200
        rounded-xl p-4
        flex items-center justify-between gap-4
      ">
        <div>
          <p className="text-sm text-slate-500">
            Total Time Spend
          </p>

          <p className="text-2xl font-bold text-slate-800 mt-1">
            {totalTime}
          </p>
        </div>

        <div className="
          w-12 h-12 rounded-xl
          bg-blue-50 text-blue-600
          flex items-center justify-center
        ">
          <Clock3 size={24} />
        </div>
      </div>

      {/* Reports Table */}
      <div className="
        bg-white border border-slate-200
        rounded-xl shadow-sm overflow-hidden
      ">

        <div className="px-4 py-4 border-b border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">

            <h2 className="font-semibold text-slate-800">
              Daily Work Reports
            </h2>

            <p className="text-sm text-slate-500">
              Showing {filteredReports.length} of {reports.length} records
            </p>

          </div>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">

              <tr>
                <th className="px-4 py-4 font-semibold whitespace-nowrap">S.No.</th>
                <th className="px-4 py-4 font-semibold min-w-36">Name</th>
                <th className="px-4 py-4 font-semibold min-w-48">Project Name</th>
                <th className="px-4 py-4 font-semibold whitespace-nowrap">From Time</th>
                <th className="px-4 py-4 font-semibold whitespace-nowrap">To Time</th>
                <th className="px-4 py-4 font-semibold whitespace-nowrap">Time Spend</th>
                <th className="px-4 py-4 font-semibold whitespace-nowrap">Date</th>
                <th className="px-4 py-4 font-semibold min-w-72">Work Report</th>
                <th className="px-4 py-4 font-semibold whitespace-nowrap">Work Status</th>
                <th className="px-4 py-4 font-semibold min-w-32">Remark</th>
                <th className="px-4 py-4 font-semibold text-center">Action</th>
              </tr>

            </thead>

            <tbody className="divide-y divide-slate-100">

              {filteredReports.length > 0 ? (
                filteredReports.map((report, index) => (

                  <tr
                    key={report.id}
                    className="hover:bg-slate-50 align-top"
                  >

                    <td className="px-4 py-4 text-slate-600">
                      {index + 1}
                    </td>

                    <td className="px-4 py-4 font-medium text-slate-800">
                      {report.name}
                    </td>

                    <td className="px-4 py-4 text-slate-700">
                      {report.projectName}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-slate-600">
                      {report.fromTime}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-slate-600">
                      {report.toTime}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap font-medium text-slate-700">
                      {report.timeSpend}
                    </td>

                    <td className="px-4 py-4 whitespace-nowrap text-slate-600">
                      {formatDate(report.date)}
                    </td>

                    <td className="px-4 py-4 text-slate-700 whitespace-pre-wrap leading-6">
                      {report.workReport}
                    </td>

                    <td className="px-4 py-4">
                      <span className={`
                        inline-flex px-3 py-1 rounded-full
                        text-xs font-semibold whitespace-nowrap
                        ${getStatusClasses(report.workStatus)}
                      `}>
                        {report.workStatus}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {report.remark || '—'}
                    </td>

                    <td className="px-4 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => setReportToDelete(report)}
                        title="Delete report"
                        aria-label={`Delete report by ${report.name}`}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>

                  </tr>

                ))
              ) : (

                <tr>
                  <td
                    colSpan={11}
                    className="py-14 text-center text-slate-500"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Search size={30} className="text-slate-300" />

                      <p className="font-medium">
                        {hasActiveFilters
                          ? 'No work reports found.'
                          : 'Please select at least one filter.'}
                      </p>

                      <p className="text-xs">
                        {hasActiveFilters
                          ? 'Try changing your filters or reset them.'
                          : 'Select Project, Employee or Date to view work reports.'}
                      </p>
                    </div>
                  </td>
                </tr>

              )}

            </tbody>

            {filteredReports.length > 0 && (
              <tfoot className="bg-slate-50 border-t border-slate-200">
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-4 font-bold text-slate-800"
                  >
                    Total
                  </td>

                  <td className="px-4 py-4 font-bold text-slate-800 whitespace-nowrap">
                    {totalTime}
                  </td>

                  <td colSpan={5}></td>
                </tr>
              </tfoot>
            )}

          </table>

        </div>

      </div>

      {/* Delete Confirmation Dialog */}
      {reportToDelete && (
        <div className="
          fixed inset-0 z-[110]
          bg-slate-900/50
          flex items-center justify-center p-4
        ">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-report-title"
            className="
              bg-white w-full max-w-md
              rounded-2xl shadow-2xl p-6
            "
          >

            <div className="flex items-start gap-4">

              <div className="
                w-11 h-11 flex-shrink-0
                rounded-full bg-red-100 text-red-600
                flex items-center justify-center
              ">
                <AlertTriangle size={22} />
              </div>

              <div className="flex-1">
                <h2
                  id="delete-report-title"
                  className="text-lg font-bold text-slate-800"
                >
                  Delete Work Report?
                </h2>

                <p className="text-sm text-slate-500 mt-2 leading-6">
                  Are you sure you want to delete the work report of{' '}
                  <span className="font-semibold text-slate-800">
                    {reportToDelete.name}
                  </span>
                  ?
                </p>
              </div>

              <button
                type="button"
                onClick={() => setReportToDelete(null)}
                aria-label="Close dialog"
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>

            </div>

            <div className="flex justify-end gap-3 mt-7">

              <button
                type="button"
                onClick={() => setReportToDelete(null)}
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

export default DailyWorkReport


import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Plus,
  RefreshCw,
  Download,
  Eye,
  Mail,
  X,
  Printer,
  FileText,
  CalendarDays,
  IndianRupee,
  Search,
} from 'lucide-react'

import api from '../../services/api'
import {
  PAYSLIP_STORAGE_KEY,
  getInitialPayslips,
} from '../../mock/payslips'

const QUICK_FILTERS = [
  { label: 'This Month', value: 'this-month' },
  { label: 'Last Month', value: 'last-month' },
  { label: 'This Year', value: 'this-year' },
  { label: 'Last Year', value: 'last-year' },
  { label: 'Total', value: 'total' },
]

const EMPTY_FORM = {
  employee_id: '',
  month: '',
  total_salary: '',
  basic_salary: '',
  leave_deduction: '0',
  pf: '0',
  esic: '0',
  tds: '0',
  advance_payment: '0',
  other_deduction: '0',
}

function readPayslips() {
  try {
    const saved = localStorage.getItem(PAYSLIP_STORAGE_KEY)

    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // Recover with initial demo records.
  }

  const initial = getInitialPayslips()
  localStorage.setItem(PAYSLIP_STORAGE_KEY, JSON.stringify(initial))
  return initial
}

function savePayslips(records) {
  localStorage.setItem(PAYSLIP_STORAGE_KEY, JSON.stringify(records))
}

function getEmployeeName(employee) {
  return (
    employee.name ||
    employee.employee_name ||
    `${employee.first_name || ''} ${employee.last_name || ''}`.trim() ||
    `Employee ${employee.id ?? employee.user_id}`
  )
}

function getEmployeeId(employee) {
  return employee.id ?? employee.user_id ?? employee.employee_id
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)
}

function formatMonth(value) {
  if (!value) return '-'

  const [year, month] = value.split('-')
  const date = new Date(Number(year), Number(month) - 1, 1)

  return date.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  })
}

function formatDate(value) {
  if (!value) return '-'

  const date = new Date(`${value}T00:00:00`)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-GB')
}

function getNetSalary(record) {
  const deductions =
    Number(record.leave_deduction || 0) +
    Number(record.pf || 0) +
    Number(record.esic || 0) +
    Number(record.tds || 0) +
    Number(record.advance_payment || 0) +
    Number(record.other_deduction || 0)

  return Math.max(0, Number(record.total_salary || 0) - deductions)
}

function getFilterRange(filter) {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()

  if (filter === 'this-month') {
    return {
      start: new Date(year, month, 1),
      end: new Date(year, month + 1, 0),
    }
  }

  if (filter === 'last-month') {
    return {
      start: new Date(year, month - 1, 1),
      end: new Date(year, month, 0),
    }
  }

  if (filter === 'this-year') {
    return {
      start: new Date(year, 0, 1),
      end: new Date(year, 11, 31),
    }
  }

  if (filter === 'last-year') {
    return {
      start: new Date(year - 1, 0, 1),
      end: new Date(year - 1, 11, 31),
    }
  }

  return null
}

function getEmployeeArray(response) {
  const payload = response?.data?.data ?? response?.data ?? {}

  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.employees)) return payload.employees
  if (Array.isArray(payload?.data)) return payload.data

  return []
}

function downloadCSV(records) {
  const headings = [
    'Employee Name',
    'Employee Code',
    'Month',
    'Total Salary',
    'Basic Salary',
    'Leave Deduction',
    'PF',
    'ESIC',
    'TDS',
    'Advance Payment',
    'Other Deduction',
    'Net Salary',
    'Created Date',
  ]

  const rows = records.map((item) => [
    item.employee_name,
    item.employee_code,
    formatMonth(item.month),
    item.total_salary,
    item.basic_salary,
    item.leave_deduction,
    item.pf,
    item.esic,
    item.tds,
    item.advance_payment,
    item.other_deduction,
    getNetSalary(item),
    item.created_at,
  ])

  const escapeCSV = (value) =>
    `"${String(value ?? '').replace(/"/g, '""')}"`

  const csv = [headings, ...rows]
    .map((row) => row.map(escapeCSV).join(','))
    .join('\n')

  const blob = new Blob(['\uFEFF' + csv], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'payslips-export.csv'
  document.body.appendChild(link)
  link.click()
  link.remove()

  URL.revokeObjectURL(url)
}

function PayslipPreview({ record, onClose }) {
  if (!record) return null

  const deductions = [
    ['Leave Deduction', record.leave_deduction],
    ['PF', record.pf],
    ['ESIC', record.esic],
    ['TDS', record.tds],
    ['Advance Payment', record.advance_payment],
    ['Other Deduction', record.other_deduction],
  ]

  const totalDeductions = deductions.reduce(
    (sum, [, value]) => sum + Number(value || 0),
    0
  )

  const printPayslip = () => {
    const printWindow = window.open('', '_blank', 'width=900,height=750')

    if (!printWindow) {
      window.alert('Please allow pop-ups to print the payslip.')
      return
    }

    const rows = deductions
      .map(
        ([label, value]) => `
          <tr>
            <td>${label}</td>
            <td>${formatCurrency(value)}</td>
          </tr>
        `
      )
      .join('')

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Payslip - ${record.employee_name}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 35px; color: #263244; }
            h1 { margin-bottom: 5px; }
            .muted { color: #64748b; }
            .header { border-bottom: 2px solid #0ea5e9; padding-bottom: 18px; }
            .details { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 25px 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            td, th { padding: 12px; border: 1px solid #e2e8f0; text-align: left; }
            th { background: #f1f5f9; }
            .net { margin-top: 22px; padding: 16px; background: #f0f9ff; font-size: 20px; font-weight: bold; }
            @media print { body { padding: 10px; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>PAYSLIP</h1>
            <p class="muted">Salary statement for ${formatMonth(record.month)}</p>
          </div>
          <div class="details">
            <div><strong>Employee:</strong> ${record.employee_name}</div>
            <div><strong>Employee Code:</strong> ${record.employee_code || '-'}</div>
            <div><strong>Salary Month:</strong> ${formatMonth(record.month)}</div>
            <div><strong>Created Date:</strong> ${formatDate(record.created_at)}</div>
          </div>
          <table>
            <tr><th>Earnings</th><th>Amount</th></tr>
            <tr><td>Total Salary</td><td>${formatCurrency(record.total_salary)}</td></tr>
            <tr><td>Basic Salary</td><td>${formatCurrency(record.basic_salary)}</td></tr>
          </table>
          <table>
            <tr><th>Deductions</th><th>Amount</th></tr>
            ${rows}
            <tr><th>Total Deductions</th><th>${formatCurrency(totalDeductions)}</th></tr>
          </table>
          <div class="net">Net Salary: ${formatCurrency(getNetSalary(record))}</div>
          <p class="muted">This is a computer-generated payslip.</p>
          <script>window.onload = () => window.print()</script>
        </body>
      </html>
    `)

    printWindow.document.close()
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-6">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
        <div className="sticky top-0 flex items-center justify-between border-b bg-white px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-800">Payslip Preview</h2>
            <p className="text-xs text-gray-500">{formatMonth(record.month)}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            aria-label="Close preview"
          >
            <X size={19} />
          </button>
        </div>

        <div className="p-5 sm:p-7">
          <div className="border-b-2 border-sky-500 pb-4">
            <div className="text-xl font-bold tracking-wide text-gray-800">
              PAYSLIP
            </div>
            <p className="mt-1 text-sm text-gray-500">
              Salary statement for {formatMonth(record.month)}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-gray-500">Employee Name</p>
              <p className="font-medium text-gray-800">{record.employee_name}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Employee Code</p>
              <p className="font-medium text-gray-800">{record.employee_code || '-'}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Salary Month</p>
              <p className="font-medium text-gray-800">{formatMonth(record.month)}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Created Date</p>
              <p className="font-medium text-gray-800">{formatDate(record.created_at)}</p>
            </div>
          </div>

          <div className="mt-6 overflow-hidden rounded-lg border border-gray-200">
            <div className="bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-700">
              Salary Details
            </div>

            <div className="divide-y divide-gray-100">
              <div className="flex justify-between px-4 py-3 text-sm">
                <span>Total Salary</span>
                <strong>{formatCurrency(record.total_salary)}</strong>
              </div>

              <div className="flex justify-between px-4 py-3 text-sm">
                <span>Basic Salary</span>
                <strong>{formatCurrency(record.basic_salary)}</strong>
              </div>
            </div>
          </div>

          <div className="mt-5 overflow-hidden rounded-lg border border-gray-200">
            <div className="bg-gray-50 px-4 py-3 text-sm font-semibold text-gray-700">
              Deductions
            </div>

            {[
              ['Leave Deduction', record.leave_deduction],
              ['PF', record.pf],
              ['ESIC', record.esic],
              ['TDS', record.tds],
              ['Advance Payment', record.advance_payment],
              ['Other Deduction', record.other_deduction],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between border-t border-gray-100 px-4 py-3 text-sm"
              >
                <span className="text-gray-600">{label}</span>
                <strong>{formatCurrency(value)}</strong>
              </div>
            ))}

            <div className="flex justify-between border-t bg-gray-50 px-4 py-3 text-sm font-semibold">
              <span>Total Deductions</span>
              <span>{formatCurrency(
                Number(record.leave_deduction || 0) +
                Number(record.pf || 0) +
                Number(record.esic || 0) +
                Number(record.tds || 0) +
                Number(record.advance_payment || 0) +
                Number(record.other_deduction || 0)
              )}</span>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-lg border border-sky-200 bg-sky-50 px-4 py-4">
            <span className="font-semibold text-gray-800">Net Salary</span>
            <span className="text-xl font-bold text-sky-700">
              {formatCurrency(getNetSalary(record))}
            </span>
          </div>

          <p className="mt-4 text-xs text-gray-400">
            This is a computer-generated payslip.
          </p>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={printPayslip}
              className="inline-flex items-center gap-2 rounded-md bg-sky-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-sky-600"
            >
              <Printer size={16} />
              Print / Save PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function PayslipForm({ employees, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const submit = (event) => {
    event.preventDefault()
    setError('')

    if (!form.employee_id || !form.month || !form.total_salary || !form.basic_salary) {
      setError('Please fill Employee, Month, Total Salary and Basic Salary.')
      return
    }

    const employee = employees.find(
      (item) => String(getEmployeeId(item)) === String(form.employee_id)
    )

    if (!employee) {
      setError('Please select a valid employee.')
      return
    }

    const record = {
      id: Date.now(),
      employee_id: getEmployeeId(employee),
      employee_name: getEmployeeName(employee),
      employee_code: employee.employee_id || employee.employee_code || '',
      month: form.month,
      total_salary: Number(form.total_salary),
      basic_salary: Number(form.basic_salary),
      leave_deduction: Number(form.leave_deduction || 0),
      pf: Number(form.pf || 0),
      esic: Number(form.esic || 0),
      tds: Number(form.tds || 0),
      advance_payment: Number(form.advance_payment || 0),
      other_deduction: Number(form.other_deduction || 0),
      created_at: new Date().toISOString().slice(0, 10),
    }

    onSave(record)
  }

  const fields = [
    { name: 'total_salary', label: 'Total Salary', required: true },
    { name: 'basic_salary', label: 'Basic Salary', required: true },
    { name: 'leave_deduction', label: 'Leave Deduction' },
    { name: 'pf', label: 'PF' },
    { name: 'esic', label: 'ESIC' },
    { name: 'tds', label: 'TDS' },
    { name: 'advance_payment', label: 'Advance Payment' },
    { name: 'other_deduction', label: 'Other Deduction' },
  ]

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-6">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-800">Add Payslip</h2>
            <p className="text-xs text-gray-500">Enter employee salary details</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            aria-label="Close form"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-5 p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Employee <span className="text-red-500">*</span>
              </label>

              <select
                name="employee_id"
                value={form.employee_id}
                onChange={updateField}
                className="h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
              >
                <option value="">Select an employee</option>
                {employees.map((employee) => (
                  <option
                    key={getEmployeeId(employee)}
                    value={getEmployeeId(employee)}
                  >
                    {getEmployeeName(employee)}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-gray-700">
                Month <span className="text-red-500">*</span>
              </label>

              <input
                type="month"
                name="month"
                value={form.month}
                onChange={updateField}
                className="h-11 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
              />
            </div>

            {fields.map((field) => (
              <div key={field.name}>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  {field.label}
                  {field.required && <span className="text-red-500"> *</span>}
                </label>

                <div className="relative">
                  <IndianRupee
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    name={field.name}
                    value={form[field.name]}
                    onChange={updateField}
                    required={Boolean(field.required)}
                    placeholder="0"
                    className="h-11 w-full rounded-md border border-gray-300 pl-9 pr-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                  />
                </div>
              </div>
            ))}
          </div>

          {error && (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse justify-end gap-2 border-t pt-4 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-md bg-sky-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-600"
            >
              Save Payslip
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Payslips() {
  const [employees, setEmployees] = useState([])
  const [payslips, setPayslips] = useState(() => readPayslips())
  const [loadingEmployees, setLoadingEmployees] = useState(true)
  const [employeeFilter, setEmployeeFilter] = useState('')
  const [quickFilter, setQuickFilter] = useState('this-month')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [selectedPayslip, setSelectedPayslip] = useState(null)
  const [notice, setNotice] = useState('')

  const loadEmployees = useCallback(async () => {
    try {
      setLoadingEmployees(true)
      const response = await api.get('all-employee-list')
      setEmployees(getEmployeeArray(response))
    } catch (error) {
      setNotice(
        error?.response?.data?.message ||
          'Unable to load employees. Please refresh the page.'
      )
    } finally {
      setLoadingEmployees(false)
    }
  }, [])

  useEffect(() => {
    loadEmployees()
  }, [loadEmployees])

  const filteredPayslips = useMemo(() => {
    let records = [...payslips]

    if (employeeFilter) {
      records = records.filter(
        (item) => String(item.employee_id) === String(employeeFilter)
      )
    }

    if (fromDate && toDate) {
      records = records.filter(
        (item) => item.created_at >= fromDate && item.created_at <= toDate
      )
    } else if (fromDate) {
      records = records.filter((item) => item.created_at >= fromDate)
    } else if (toDate) {
      records = records.filter((item) => item.created_at <= toDate)
    } else if (quickFilter !== 'total') {
      const range = getFilterRange(quickFilter)

      if (range) {
        records = records.filter((item) => {
          const date = new Date(`${item.created_at}T00:00:00`)
          return date >= range.start && date <= range.end
        })
      }
    }

    if (search.trim()) {
      const query = search.trim().toLowerCase()

      records = records.filter(
        (item) =>
          item.employee_name?.toLowerCase().includes(query) ||
          item.employee_code?.toLowerCase().includes(query)
      )
    }

    return records.sort((a, b) => b.created_at.localeCompare(a.created_at))
  }, [payslips, employeeFilter, quickFilter, fromDate, toDate, search])

  const handleReset = () => {
    setEmployeeFilter('')
    setQuickFilter('total')
    setFromDate('')
    setToDate('')
    setSearch('')
    setNotice('')
  }

  const handleQuickFilter = (value) => {
    setQuickFilter(value)
    setFromDate('')
    setToDate('')
  }

  const handleSave = (record) => {
    const updated = [record, ...payslips]
    setPayslips(updated)
    savePayslips(updated)
    setShowForm(false)
    setNotice('Payslip saved successfully in demo mode.')
  }

  const handleExport = () => {
    if (!filteredPayslips.length) {
      setNotice('There are no payslip records to export.')
      return
    }

    downloadCSV(filteredPayslips)
    setNotice('Payslip export downloaded successfully.')
  }

  const handleSend = () => {
    setNotice(
      'Email sending is not connected yet. It requires the confirmed backend email API.'
    )
  }

  const handleRefresh = () => {
    setPayslips(readPayslips())
    loadEmployees()
    setNotice('Payslip list refreshed.')
  }

  return (
    <div className="w-full space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-sky-600">
            <FileText size={16} />
            Payroll
          </div>

          <h1 className="mt-1 text-xl font-semibold text-gray-800">
            Payslip
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage employee salary slips and view salary details.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Download size={16} />
            Export All
          </button>

          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-sky-500 px-4 text-sm font-medium text-white shadow-sm hover:bg-sky-600"
          >
            <Plus size={17} />
            Add Payslip
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-start justify-between gap-3 rounded-md border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <section className="rounded-lg bg-white p-4 shadow-sm sm:p-5">
        <div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-[minmax(200px,1fr)_minmax(180px,1fr)_minmax(180px,1fr)_auto]">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-600">
              Select Employee
            </label>

            <select
              value={employeeFilter}
              onChange={(event) => setEmployeeFilter(event.target.value)}
              disabled={loadingEmployees}
              className="h-11 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
            >
              <option value="">All Employees</option>
              {employees.map((employee) => (
                <option
                  key={getEmployeeId(employee)}
                  value={getEmployeeId(employee)}
                >
                  {getEmployeeName(employee)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-600">
              From
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(event) => {
                setFromDate(event.target.value)
                setQuickFilter('')
              }}
              className="h-11 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-600">
              To
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(event) => {
                setToDate(event.target.value)
                setQuickFilter('')
              }}
              className="h-11 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-sky-500"
            />
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-sky-500 px-5 text-sm font-medium text-white hover:bg-sky-600"
          >
            <RefreshCw size={15} />
            Reset
          </button>
        </div>

        <div className="mt-5">
          <p className="mb-2 text-sm font-medium text-gray-600">
            Quick Date Range
          </p>

          <div className="flex flex-wrap gap-2">
            {QUICK_FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => handleQuickFilter(filter.value)}
                className={`rounded-md border px-4 py-2 text-sm transition ${
                  quickFilter === filter.value && !fromDate && !toDate
                    ? 'border-sky-500 bg-sky-50 font-medium text-sky-700'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-sky-300'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-lg bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
          <div>
            <h2 className="font-semibold text-gray-800">Payslip Records</h2>
            <p className="mt-0.5 text-xs text-gray-500">
              {filteredPayslips.length} records found
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search employee..."
              className="h-10 w-full rounded-md border border-gray-300 pl-9 pr-3 text-sm outline-none focus:border-sky-500"
            />
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1150px] border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                {[
                  'S.No.',
                  'Employee Name',
                  'Month',
                  'Leave Deduction',
                  'PF',
                  'Other Deduction',
                  'Create Date',
                  'Salary',
                  'Net Salary',
                  'Actions',
                ].map((heading) => (
                  <th
                    key={heading}
                    className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-gray-600"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filteredPayslips.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-14 text-center text-sm text-gray-500"
                  >
                    <CalendarDays
                      size={25}
                      className="mx-auto mb-2 text-gray-300"
                    />
                    No payslip records found.
                  </td>
                </tr>
              ) : (
                filteredPayslips.map((record, index) => (
                  <tr
                    key={record.id}
                    className="border-b border-gray-100 last:border-0 hover:bg-gray-50/70"
                  >
                    <td className="px-4 py-3.5 text-sm text-gray-600">
                      {index + 1}
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="whitespace-nowrap text-sm font-medium text-gray-800">
                        {record.employee_name}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-400">
                        {record.employee_code || '-'}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-600">
                      {formatMonth(record.month)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-600">
                      {formatCurrency(record.leave_deduction)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-600">
                      {formatCurrency(record.pf)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-600">
                      {formatCurrency(
                        Number(record.esic || 0) +
                        Number(record.tds || 0) +
                        Number(record.advance_payment || 0) +
                        Number(record.other_deduction || 0)
                      )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-600">
                      {formatDate(record.created_at)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-sm text-gray-600">
                      {formatCurrency(record.total_salary)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3.5 text-sm font-semibold text-gray-800">
                      {formatCurrency(getNetSalary(record))}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedPayslip(record)}
                          title="View Payslip"
                          className="rounded-md p-2 text-sky-600 hover:bg-sky-50"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={handleSend}
                          title="Send Payslip by Email"
                          className="rounded-md p-2 text-emerald-600 hover:bg-emerald-50"
                        >
                          <Mail size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-gray-100 px-4 py-3 text-xs text-gray-500 sm:flex-row sm:items-center">
          <span>Showing {filteredPayslips.length} payslip record(s)</span>
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex items-center gap-2 self-start rounded px-2 py-1 text-gray-600 hover:bg-gray-100 sm:self-auto"
          >
            <RefreshCw size={13} />
            Refresh
          </button>
        </div>
      </section>

      {showForm && (
        <PayslipForm
          employees={employees}
          onClose={() => setShowForm(false)}
          onSave={handleSave}
        />
      )}

      {selectedPayslip && (
        <PayslipPreview
          record={selectedPayslip}
          onClose={() => setSelectedPayslip(null)}
        />
      )}
    </div>
  )
}

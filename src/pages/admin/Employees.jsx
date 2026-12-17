
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'
import {
  Plus,
  Search,
  UserRound,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  X,
  BriefcaseBusiness,
  RefreshCw,
  AlertCircle,
  Users,
  Eye,
} from 'lucide-react'



const PAGE_SIZE = 9

const EMPTY_FORM = {
  first_name: '',
  last_name: '',
  name: '',
  joining_date: '',
  email: '',
  personal_email: '',
  contact_number: '',
  emergency_contact: '',
  gander: '',
  marital_status: '',
  department_id: '',
  designation_id: '',
  employee_ment_id: '',
  role_id: '',
  date_of_birth: '',
  religion: '',
  sallery: '',
}

function getResponseData(response) {
  return response?.data?.data ?? response?.data ?? {}
}

function getArray(data, possibleKeys = []) {
  if (Array.isArray(data)) return data

  for (const key of possibleKeys) {
    if (Array.isArray(data?.[key])) return data[key]
  }

  return []
}

function getOptionLabel(item) {
  return (
    item?.name ??
    item?.title ??
    item?.department_name ??
    item?.designation_name ??
    item?.employment_status ??
    item?.role_name ??
    item?.status_name ??
    ''
  )
}

function getOptionValue(item) {
  return item?.id ?? item?.value ?? ''
}

function getEmployeeName(employee) {
  return (
    employee?.name ??
    [employee?.first_name, employee?.last_name].filter(Boolean).join(' ') ??
    'Unnamed Employee'
  )
}

function getEmployeeCode(employee) {
  return (
    employee?.employee_id ??
    employee?.employee_code ??
    employee?.employeeCode ??
    '—'
  )
}

function getEmployeeStatus(employee) {
  const value =
    employee?.status ??
    employee?.employment_status_name ??
    employee?.employment_status ??
    ''

  if (typeof value === 'object') {
    return value?.name ?? value?.status_name ?? '—'
  }

  return value || '—'
}

function getDesignation(employee) {
  return (
    employee?.designation_name ??
    employee?.designation?.name ??
    employee?.designation ??
    '—'
  )
}

function getEmploymentType(employee) {
  const value =
    employee?.employment_status_name ??
    employee?.employment_status?.name ??
    employee?.employment_status ??
    '—'

  return typeof value === 'object'
    ? value?.name ?? '—'
    : value
}

function getInitial(name) {
  return name?.trim()?.charAt(0)?.toUpperCase() || '?'
}

function EmployeeCard({ employee, onViewDetails }) {
  const name = getEmployeeName(employee)
  const status = getEmployeeStatus(employee)
  const designation = getDesignation(employee)
  const employmentType = getEmploymentType(employee)
  const image = employee?.profile_image ?? employee?.image ?? ''

  const isActive = String(status).toLowerCase() === 'active'

  return (
    <article className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm hover:shadow-md hover:border-slate-300 transition-all flex flex-col min-w-0">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center overflow-hidden flex-shrink-0 font-semibold text-lg">
            {image ? (
              <img
                src={image}
                alt={name}
                className="w-full h-full object-cover"
              />
            ) : (
              getInitial(name)
            )}
          </div>

          <div className="min-w-0">
            <h2 className="font-semibold text-slate-800 truncate">
              {name}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {getEmployeeCode(employee)}
            </p>
          </div>
        </div>

        <span
          className={`flex-shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
            isActive
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isActive ? 'bg-emerald-500' : 'bg-slate-400'
            }`}
          />
          {status}
        </span>
      </div>

      <div className="mt-5 flex items-start gap-2 text-sm text-slate-600 min-h-10">
        <BriefcaseBusiness
          size={16}
          className="mt-0.5 flex-shrink-0 text-slate-400"
        />
        <p className="leading-5">{designation}</p>
      </div>

      <div className="mt-3">
        <span className="inline-flex items-center bg-orange-50 text-orange-700 border border-orange-100 rounded-lg px-3 py-1.5 text-xs font-semibold">
          {employmentType}
        </span>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <p className="text-xs text-slate-400">
          Leave balance
        </p>
        <p className="text-sm text-slate-500 mt-1">
          Leave information will appear here when provided by the Leave API.
        </p>
      </div>

      <button
        type="button"
        onClick={() => onViewDetails(employee)}
        className="mt-5 w-full inline-flex items-center justify-center gap-2 border border-blue-200 text-blue-700 bg-white hover:bg-blue-50 hover:border-blue-300 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors"
      >
        <Eye size={16} />
        View Details
      </button>
    </article>
  )
}

function FormField({
  label,
  name,
  value,
  onChange,
  type = 'text',
  required = false,
  placeholder = '',
  options = [],
  disabled = false,
}) {
  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100'

  return (
    <div>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-slate-700 mb-1.5"
      >
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      {type === 'select' ? (
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          className={inputClass}
        >
          <option value="">Select {label}</option>
          {options.map((option) => (
            <option
              key={getOptionValue(option)}
              value={getOptionValue(option)}
            >
              {getOptionLabel(option)}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          disabled={disabled}
          className={inputClass}
        />
      )}
    </div>
  )
}

function Employees() {
  const navigate = useNavigate()

  const [employees, setEmployees] = useState([])
  const [dropdowns, setDropdowns] = useState({
    departments: [],
    designations: [],
    employmentStatuses: [],
    roles: [],
  })

  const [loading, setLoading] = useState(true)
  const [formLoading, setFormLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)

  const [showAddForm, setShowAddForm] = useState(false)
  const [employeeCode, setEmployeeCode] = useState('')
  const [formData, setFormData] = useState(EMPTY_FORM)

  const loadEmployees = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('admin/all-employee-list')
      const data = getResponseData(response)

      const list = getArray(data, [
        'employees',
        'employee_list',
        'all_employee',
        'data',
      ])

      setEmployees(list)
    } catch (err) {
      setError(
        err?.response?.data?.message ??
        err?.message ??
        'Unable to load employees.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  const loadEmployeeFormData = useCallback(async () => {
    try {
      setFormLoading(true)
      setFormError('')

      const response = await api.get('admin/employee-form')
      const data = getResponseData(response)

      setDropdowns({
        departments: getArray(data, ['departments', 'department']),
        designations: getArray(data, ['designations', 'designation']),
        employmentStatuses: getArray(data, [
          'employment_statuses',
          'employment_status',
          'employee_status',
        ]),
        roles: getArray(data, ['roles', 'role']),
      })

      const nextId =
        data?.employee_id ??
        data?.next_employee_id ??
        data?.nextEmployeeId ??
        data?.employee_code ??
        ''

      setEmployeeCode(nextId)
    } catch (err) {
      setFormError(
        err?.response?.data?.message ??
        err?.message ??
        'Unable to load employee form data.'
      )
    } finally {
      setFormLoading(false)
    }
  }, [])

  useEffect(() => {
    loadEmployees()
  }, [loadEmployees])

  const filteredEmployees = useMemo(() => {
    const searchValue = search.trim().toLowerCase()

    return employees.filter((employee) => {
      const name = getEmployeeName(employee).toLowerCase()
      const code = String(getEmployeeCode(employee)).toLowerCase()
      const email = String(employee?.email ?? '').toLowerCase()
      const designation = String(getDesignation(employee)).toLowerCase()
      const status = String(getEmployeeStatus(employee)).toLowerCase()

      const matchesSearch =
        !searchValue ||
        name.includes(searchValue) ||
        code.includes(searchValue) ||
        email.includes(searchValue) ||
        designation.includes(searchValue)

      const matchesStatus =
        statusFilter === 'all' ||
        status === statusFilter.toLowerCase()

      return matchesSearch && matchesStatus
    })
  }, [employees, search, statusFilter])

  const totalPages = Math.ceil(filteredEmployees.length / PAGE_SIZE)

  const paginatedEmployees = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE
    return filteredEmployees.slice(startIndex, startIndex + PAGE_SIZE)
  }, [filteredEmployees, currentPage])

  useEffect(() => {
    if (currentPage > Math.max(totalPages, 1)) {
      setCurrentPage(Math.max(totalPages, 1))
    }
  }, [currentPage, totalPages])

  const handleSearchChange = (event) => {
    setSearch(event.target.value)
    setCurrentPage(1)
  }

  const handleStatusChange = (event) => {
    setStatusFilter(event.target.value)
    setCurrentPage(1)
  }

  const handleFormChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const openAddForm = async () => {
    setFormData(EMPTY_FORM)
    setEmployeeCode('')
    setFormError('')
    setSuccessMessage('')
    setShowAddForm(true)

    await loadEmployeeFormData()
  }

  const closeAddForm = () => {
    if (saving) return

    setShowAddForm(false)
    setFormError('')
  }

  const handleAddEmployee = async (event) => {
    event.preventDefault()

    try {
      setSaving(true)
      setFormError('')
      setSuccessMessage('')

      const payload = {
        ...formData,
        sallery: formData.sallery
          ? Number(formData.sallery)
          : '',
      }

      await api.post('admin/employee-post', payload)

      setShowAddForm(false)
      setFormData(EMPTY_FORM)
      setSuccessMessage('Employee added successfully.')

      await loadEmployees()
    } catch (err) {
      const responseData = err?.response?.data

      if (responseData?.errors) {
        const messages = Object.values(responseData.errors)
          .flat()
          .join(' ')

        setFormError(messages)
      } else {
        setFormError(
          responseData?.message ??
          err?.message ??
          'Unable to add employee.'
        )
      }
    } finally {
      setSaving(false)
    }
  }

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return
    setCurrentPage(page)
  }

  const handleViewDetails = (employee) => {
    // Backend profile API requires the internal user ID.
    // Do not use employee code as the route ID.
    const internalId = employee?.id ?? employee?.user_id

    if (!internalId) {
      setError('Employee internal ID is missing in the API response.')
      return
    }

    navigate(`/admin/employees/${internalId}`)
  }

  const activeCount = employees.filter(
    (employee) =>
      String(getEmployeeStatus(employee)).toLowerCase() === 'active'
  ).length

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            All Employees
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            View and manage employee information.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={18} />
          Add Employee
        </button>
      </div>

      {successMessage && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <span>{successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage('')}
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 flex-shrink-0" />
          <div className="flex-1">{error}</div>
          <button
            type="button"
            onClick={loadEmployees}
            className="inline-flex items-center gap-1 font-medium hover:underline"
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">Total Employees</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">
              {loading ? '—' : employees.length}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users size={21} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl px-4 py-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">Active Employees</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">
              {loading ? '—' : activeCount}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <UserRound size={21} />
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search by name, employee code, email or designation..."
              className="w-full rounded-lg border border-slate-200 pl-10 pr-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={handleStatusChange}
            className="w-full md:w-48 rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button
            type="button"
            onClick={loadEmployees}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-64 rounded-2xl bg-slate-100 animate-pulse"
            />
          ))}
        </div>
      ) : paginatedEmployees.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {paginatedEmployees.map((employee, index) => (
            <EmployeeCard
              key={employee?.id ?? employee?.user_id ?? index}
              employee={employee}
              onViewDetails={handleViewDetails}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl py-14 px-5 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">
            <Users size={25} />
          </div>
          <h3 className="font-semibold text-slate-800 mt-4">
            No employees found
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            {search || statusFilter !== 'all'
              ? 'Try changing your search or status filter.'
              : 'Employee records will appear here when available from the server.'}
          </p>
        </div>
      )}

      {!loading && totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <p className="text-sm text-slate-500">
            Showing {(currentPage - 1) * PAGE_SIZE + 1} to{' '}
            {Math.min(currentPage * PAGE_SIZE, filteredEmployees.length)} of{' '}
            {filteredEmployees.length} employees
          </p>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => goToPage(1)}
              disabled={currentPage === 1}
              aria-label="First page"
              className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronsLeft size={17} />
            </button>

            <button
              type="button"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Previous page"
              className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft size={17} />
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => goToPage(page)}
                  aria-current={currentPage === page ? 'page' : undefined}
                  className={`min-w-9 h-9 px-3 rounded-lg border text-sm font-medium ${
                    currentPage === page
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {page}
                </button>
              )
            )}

            <button
              type="button"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="Next page"
              className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight size={17} />
            </button>

            <button
              type="button"
              onClick={() => goToPage(totalPages)}
              disabled={currentPage === totalPages}
              aria-label="Last page"
              className="p-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronsRight size={17} />
            </button>
          </div>
        </div>
      )}

      {showAddForm && (
        <div className="fixed inset-0 z-[100] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-employee-title"
            className="bg-white rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-hidden shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-200">
              <div>
                <h2
                  id="add-employee-title"
                  className="text-lg font-bold text-slate-800"
                >
                  Add Employee
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Enter the employee information below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeAddForm}
                disabled={saving}
                aria-label="Close form"
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleAddEmployee}
              className="overflow-y-auto p-5 sm:p-6"
            >
              {formError && (
                <div className="mb-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 flex-shrink-0" />
                  {formError}
                </div>
              )}

              {formLoading ? (
                <div className="py-12 text-center text-sm text-slate-500">
                  Loading employee form data...
                </div>
              ) : (
                <>
                  <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
                    <p className="text-xs font-medium text-slate-500">
                      Employee ID
                    </p>
                    <p className="text-lg font-bold text-blue-700 mt-1">
                      {employeeCode || 'Will be provided by the server'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <FormField
                      label="First Name"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleFormChange}
                      required
                    />

                    <FormField
                      label="Last Name"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleFormChange}
                      required
                    />

                    <FormField
                      label="User Name"
                      name="name"
                      value={formData.name}
                      onChange={handleFormChange}
                      required
                    />

                    <FormField
                      label="Joining Date"
                      name="joining_date"
                      type="date"
                      value={formData.joining_date}
                      onChange={handleFormChange}
                      required
                    />

                    <FormField
                      label="Email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleFormChange}
                      required
                    />

                    <FormField
                      label="Personal Email"
                      name="personal_email"
                      type="email"
                      value={formData.personal_email}
                      onChange={handleFormChange}
                    />

                    <FormField
                      label="Contact Number"
                      name="contact_number"
                      value={formData.contact_number}
                      onChange={handleFormChange}
                      required
                    />

                    <FormField
                      label="Emergency Contact Number"
                      name="emergency_contact"
                      value={formData.emergency_contact}
                      onChange={handleFormChange}
                    />

                    <FormField
                      label="Gender"
                      name="gander"
                      type="select"
                      value={formData.gander}
                      onChange={handleFormChange}
                      options={[
                        { id: 'Male', name: 'Male' },
                        { id: 'Female', name: 'Female' },
                        { id: 'Other', name: 'Other' },
                      ]}
                      required
                    />

                    <FormField
                      label="Marital Status"
                      name="marital_status"
                      type="select"
                      value={formData.marital_status}
                      onChange={handleFormChange}
                      options={[
                        { id: 'Single', name: 'Single' },
                        { id: 'Married', name: 'Married' },
                        { id: 'Divorced', name: 'Divorced' },
                        { id: 'Widowed', name: 'Widowed' },
                      ]}
                      required
                    />

                    <FormField
                      label="Department"
                      name="department_id"
                      type="select"
                      value={formData.department_id}
                      onChange={handleFormChange}
                      options={dropdowns.departments}
                      required
                    />

                    <FormField
                      label="Designation"
                      name="designation_id"
                      type="select"
                      value={formData.designation_id}
                      onChange={handleFormChange}
                      options={dropdowns.designations}
                      required
                    />

                    <FormField
                      label="Employment Status"
                      name="employee_ment_id"
                      type="select"
                      value={formData.employee_ment_id}
                      onChange={handleFormChange}
                      options={dropdowns.employmentStatuses}
                      required
                    />

                    <FormField
                      label="Role"
                      name="role_id"
                      type="select"
                      value={formData.role_id}
                      onChange={handleFormChange}
                      options={dropdowns.roles}
                      required
                    />

                    <FormField
                      label="Date of Birth"
                      name="date_of_birth"
                      type="date"
                      value={formData.date_of_birth}
                      onChange={handleFormChange}
                      required
                    />

                    <FormField
                      label="Religion"
                      name="religion"
                      value={formData.religion}
                      onChange={handleFormChange}
                    />

                    <FormField
                      label="Salary"
                      name="sallery"
                      type="number"
                      value={formData.sallery}
                      onChange={handleFormChange}
                      required
                      placeholder="Enter salary"
                    />
                  </div>
                </>
              )}

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-7 pt-5 border-t border-slate-200">
                <button
                  type="button"
                  onClick={closeAddForm}
                  disabled={saving}
                  className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || formLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Employees

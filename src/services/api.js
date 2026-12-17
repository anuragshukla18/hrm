
import axios from 'axios'
import { MOCK_EMPLOYEES, MOCK_DROPDOWNS } from '../mock/employees'
import { MOCK_DAILY_LOG } from '../mock/dailyLog'
import { MOCK_DEPARTMENTS } from '../mock/departments'
import { MOCK_HOLIDAYS } from '../mock/holidays'
import { MOCK_ANNOUNCEMENTS } from '../mock/announcements'
export const USE_MOCK_API =
  import.meta.env.VITE_USE_MOCK_API === 'true'

const EMPLOYEE_KEY = 'hrm_mock_employees'
const DETAILS_KEY = 'hrm_mock_employee_details'
const LEAVE_REQUESTS_KEY = 'hrm_mock_leave_requests'

// Same demo employees currently displayed in Employees.jsx
const EMPLOYEE_CARD_SEEDS = [
  {
    id: 1,
    name: 'Rahul Sharma',
    designation: 'Software Developer',
    employeeCode: 'SGT/1184',
    status: 'Active',
    employmentType: 'Probation',
  },
  {
    id: 2,
    name: 'Priya Verma',
    designation: 'Tele Caller',
    employeeCode: 'SGT/1183',
    status: 'Active',
    employmentType: 'Probation',
  },
  {
    id: 3,
    name: 'Amit Kumar',
    designation: 'Web Developer Intern',
    employeeCode: 'SGT/1182',
    status: 'Inactive',
    employmentType: 'Probation',
  },
  {
    id: 4,
    name: 'Anurag Sharma',
    designation: 'Administrative & Operations Executive',
    employeeCode: 'SGT/1181',
    status: 'Active',
    employmentType: 'Probation',
  },
  {
    id: 5,
    name: 'Manish Singh',
    designation: 'Software Developer',
    employeeCode: 'SGT/1180',
    status: 'Active',
    employmentType: 'Probation',
  },
  {
    id: 6,
    name: 'Pawan Kumar',
    designation: 'Jr. Web Developer (CMS)',
    employeeCode: 'SGT/1179',
    status: 'Active',
    employmentType: 'Probation',
  },
  {
    id: 7,
    name: 'Neha Gupta',
    designation: 'Computer Operator',
    employeeCode: 'SGT/1178',
    status: 'Inactive',
    employmentType: 'Probation',
  },
  {
    id: 8,
    name: 'Vinay Singh',
    designation: 'Computer Operator',
    employeeCode: 'SGT/1177',
    status: 'Inactive',
    employmentType: 'Probation',
  },
  {
    id: 9,
    name: 'Anshika Srivastava',
    designation: 'Tele Caller',
    employeeCode: 'SGT/1176',
    status: 'Active',
    employmentType: 'Probation',
  },
  {
    id: 10,
    name: 'Dileep Kumar',
    designation: 'Software Developer',
    employeeCode: 'SGT/1175',
    status: 'Active',
    employmentType: 'Probation',
  },
  {
    id: 11,
    name: 'Karan Verma',
    designation: 'Accountant',
    employeeCode: 'SGT/1174',
    status: 'Active',
    employmentType: 'Probation',
  },
  {
    id: 12,
    name: 'Ravi Kumar',
    designation: 'Office Assistant',
    employeeCode: 'SGT/1173',
    status: 'Inactive',
    employmentType: 'Probation',
  },
]

function createSeedEmployee(card) {
  const existing = MOCK_EMPLOYEES.find(
    (item) => Number(item.id) === Number(card.id)
  )

  if (existing) {
    return {
      ...existing,
      ...card,
      id: card.id,
      user_id: existing.user_id ?? card.id,
      employee_id: existing.employee_id ?? card.employeeCode,
      first_name: existing.first_name ?? card.name.split(' ')[0],
      last_name:
        existing.last_name ??
        card.name.split(' ').slice(1).join(' '),
      email:
        existing.email ??
        `${card.name.toLowerCase().replace(/\s+/g, '.')}@softgen.demo`,
      designation_name:
        existing.designation_name ?? card.designation,
      employment_status_name:
        existing.employment_status_name ?? card.employmentType,
    }
  }

  const [firstName, ...lastName] = card.name.split(' ')

  return {
    id: card.id,
    user_id: card.id,
    employee_id: card.employeeCode,
    name: card.name,
    first_name: firstName,
    last_name: lastName.join(' '),
    email: `${card.name.toLowerCase().replace(/\s+/g, '.')}@softgen.demo`,
    personal_email: '',
    contact_number: '',
    emergency_contact: '',
    gander: '',
    marital_status: '',
    date_of_birth: '',
    joining_date: '',
    department_id: '',
    department_name: '',
    designation_id: '',
    designation_name: card.designation,
    employee_ment_id: '',
    employment_status_name: card.employmentType,
    role_id: 4,
    religion: '',
    sallery: '',
    status: card.status,
    profile_image: '',
    about_me: '',
  }
}

function getInitialEmployees() {
  return EMPLOYEE_CARD_SEEDS.map(createSeedEmployee)
}

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

function getEmployees() {
  const stored = readStorage(EMPLOYEE_KEY, null)

  if (Array.isArray(stored) && stored.length > 0) {
    // Older mock storage may contain only the first three employees.
    // Add missing seed records without overwriting saved employee data.
    const merged = [...stored]

    for (const seed of getInitialEmployees()) {
      const exists = merged.some(
        (item) => Number(item.id) === Number(seed.id)
      )

      if (!exists) {
        merged.push(seed)
      }
    }

    writeStorage(EMPLOYEE_KEY, merged)
    return merged
  }

  const initial = getInitialEmployees()
  writeStorage(EMPLOYEE_KEY, initial)
  return initial
}

function getDetails() {
  return readStorage(DETAILS_KEY, {})
}

function saveDetails(details) {
  writeStorage(DETAILS_KEY, details)
}

// Demo leave requests used only when mock mode is enabled.
function createInitialLeaveRequests() {
  const employees = getEmployees()

  const demoRequests = [
    {
      leave_id: 1,
      employee_id: 1,
      leave_start_date: '2026-12-18',
      leave_end_date: '2026-12-18',
      leave_start_time: '',
      leave_end_time: '',
      leave_duration: '1 Day',
      leave_type: 'Casual Leave',
      note: 'Personal work.',
      status: 0,
      created_at: '16-12-2026',
      attachment: '',
    },
    {
      leave_id: 2,
      employee_id: 2,
      leave_start_date: '2026-12-21',
      leave_end_date: '2026-12-22',
      leave_start_time: '',
      leave_end_time: '',
      leave_duration: '2 Days',
      leave_type: 'Sick Leave',
      note: 'Medical rest required.',
      status: 0,
      created_at: '15-12-2026',
      attachment: '',
    },
    {
      leave_id: 3,
      employee_id: 3,
      leave_start_date: '2026-12-19',
      leave_end_date: '2026-12-19',
      leave_start_time: '10:00 AM',
      leave_end_time: '01:00 PM',
      leave_duration: '3 Hours',
      leave_type: 'Permission',
      note: 'Personal appointment.',
      status: 1,
      created_at: '14-12-2026',
      attachment: '',
    },
    {
      leave_id: 4,
      employee_id: 4,
      leave_start_date: '2026-12-23',
      leave_end_date: '2026-12-24',
      leave_start_time: '',
      leave_end_time: '',
      leave_duration: '2 Days',
      leave_type: 'Casual Leave',
      note: 'Family function.',
      status: 0,
      created_at: '14-12-2026',
      attachment: '',
    },
    {
      leave_id: 5,
      employee_id: 5,
      leave_start_date: '2026-12-12',
      leave_end_date: '2026-12-12',
      leave_start_time: '',
      leave_end_time: '',
      leave_duration: '1 Day',
      leave_type: 'Casual Leave',
      note: 'Personal work.',
      status: 2,
      created_at: '10-12-2026',
      attachment: '',
    },
    {
      leave_id: 6,
      employee_id: 6,
      leave_start_date: '2026-12-28',
      leave_end_date: '2026-12-29',
      leave_start_time: '',
      leave_end_time: '',
      leave_duration: '2 Days',
      leave_type: 'Earned Leave',
      note: 'Out of station.',
      status: 0,
      created_at: '09-12-2026',
      attachment: '',
    },
    {
      leave_id: 7,
      employee_id: 7,
      leave_start_date: '2026-12-08',
      leave_end_date: '2026-12-08',
      leave_start_time: '',
      leave_end_time: '',
      leave_duration: '1 Day',
      leave_type: 'Sick Leave',
      note: 'Not feeling well.',
      status: 3,
      created_at: '07-12-2026',
      attachment: '',
    },
    {
      leave_id: 8,
      employee_id: 8,
      leave_start_date: '2026-12-30',
      leave_end_date: '2026-12-30',
      leave_start_time: '',
      leave_end_time: '',
      leave_duration: '1 Day',
      leave_type: 'Casual Leave',
      note: 'Personal work.',
      status: 0,
      created_at: '06-12-2026',
      attachment: '',
    },
  ]

  return demoRequests.map((request) => {
    const employee = employees.find(
      (item) => Number(item.id) === Number(request.employee_id)
    )

    return {
      ...request,
      employee_name:
        employee?.name ||
        `${employee?.first_name || ''} ${employee?.last_name || ''}`.trim(),
    }
  })
}

function getLeaveRequests() {
  const stored = readStorage(LEAVE_REQUESTS_KEY, null)

  if (Array.isArray(stored)) {
    return stored
  }

  const initial = createInitialLeaveRequests()
  writeStorage(LEAVE_REQUESTS_KEY, initial)
  return initial
}

function saveLeaveRequests(requests) {
  writeStorage(LEAVE_REQUESTS_KEY, requests)
}

function response(config, data, status = 200) {
  return {
    data,
    status,
    statusText: 'OK',
    headers: {},
    config,
    request: {},
  }
}

function bodyOf(config) {
  if (typeof config.data === 'string') {
    try {
      return JSON.parse(config.data)
    } catch {
      return {}
    }
  }

  return config.data ?? {}
}

function mockError(config, status, message) {
  return Promise.reject({
    config,
    message,
    response: {
      status,
      data: { message },
    },
  })
}

function findEmployee(employees, requestedId) {
  const id = String(requestedId ?? '')

  return employees.find((item) => (
    String(item.id) === id ||
    String(item.user_id) === id ||
    String(item.employee_id) === id
  ))
}

function normalizeDate(value) {
  if (!value) return ''

  const text = String(value).trim()

  if (/^\d{4}-\d{2}-\d{2}/.test(text)) {
    return text.slice(0, 10)
  }

  const parts = text.split('-')

  if (parts.length === 3 && parts[2].length === 4) {
    return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`
  }

  return ''
}

async function mockAdapter(config) {
  const method = (config.method ?? 'get').toLowerCase()
  const url = (config.url ?? '').replace(/^\/+/, '')
  const body = bodyOf(config)

  let employees = getEmployees()
  let data = {}

  // Employee listing: existing admin endpoint.
  if (
    method === 'get' &&
    url.includes('admin/all-employee-list')
  ) {
    data = {
      data: {
        employees,
      },
    }
  }

  // Employee listing: endpoint used by LeaveRequest.jsx.
  else if (
    method === 'get' &&
    url === 'all-employee-list'
  ) {
    data = {
      data: employees,
    }
  }

  // Admin Daily Log: mock attendance records for employees who punched in today.
  else if (
    method === 'get' &&
    url === 'attendance-daily-log-list'
  ) {
    data = {
      data: MOCK_DAILY_LOG.filter((item) => Boolean(item.punch_in)),
    }
  }

  // Leave request listing and filters.
  else if (
    method === 'get' &&
    url === 'leave_requests'
  ) {
    const params = config.params ?? {}
    let leaveRequests = getLeaveRequests()

    if (params.users) {
      leaveRequests = leaveRequests.filter(
        (leave) =>
          String(leave.employee_id) === String(params.users)
      )
    }

    const filterStart = normalizeDate(params.start_date)
    const filterEnd = normalizeDate(params.end_date)

    if (filterStart && filterEnd) {
      leaveRequests = leaveRequests.filter((leave) => {
        const leaveStart = normalizeDate(leave.leave_start_date)
        const leaveEnd = normalizeDate(
          leave.leave_end_date || leave.leave_start_date
        )

        // Include requests that overlap the selected date range.
        return leaveStart <= filterEnd && leaveEnd >= filterStart
      })
    }

    data = {
      data: leaveRequests,
    }
  }

  // Approve or reject a leave request.
  else if (
    method === 'post' &&
    url === 'update_leave_status'
  ) {
    const leaveId = body.leave_id
    const newStatus = Number(body.leave_status)

    if (![1, 2].includes(newStatus)) {
      return mockError(
        config,
        422,
        'Invalid leave status. Expected Approved (1) or Rejected (2).'
      )
    }

    const leaveRequests = getLeaveRequests()
    const leaveExists = leaveRequests.some(
      (leave) => String(leave.leave_id) === String(leaveId)
    )

    if (!leaveExists) {
      return mockError(
        config,
        404,
        `Leave request not found: ${leaveId}.`
      )
    }

    const updatedRequests = leaveRequests.map((leave) =>
      String(leave.leave_id) === String(leaveId)
        ? { ...leave, status: newStatus }
        : leave
    )

    saveLeaveRequests(updatedRequests)

    data = {
      status: true,
      message:
        newStatus === 1
          ? 'Leave request approved successfully.'
          : 'Leave request rejected successfully.',
      data: updatedRequests.find(
        (leave) => String(leave.leave_id) === String(leaveId)
      ),
    }
  }

  // Employee add form dropdowns.
  else if (
    method === 'get' &&
    url.includes('admin/employee-form')
  ) {
    const highestId = employees.reduce(
      (max, item) => Math.max(max, Number(item.id) || 0),
      0
    )

    data = {
      data: {
        ...MOCK_DROPDOWNS,
        employee_id: `SGT/${1185 + Math.max(0, highestId - 12)}`,
      },
    }
  }

  // Add employee.
  else if (
    method === 'post' &&
    url.includes('admin/employee-post')
  ) {
    const nextId = employees.reduce(
      (max, item) => Math.max(max, Number(item.id) || 0),
      0
    ) + 1

    const nextCode = 1185 + Math.max(0, nextId - 13)

    const department = MOCK_DROPDOWNS.departments.find(
      (item) => String(item.id) === String(body.department_id)
    )

    const designation = MOCK_DROPDOWNS.designations.find(
      (item) => String(item.id) === String(body.designation_id)
    )

    const employment = MOCK_DROPDOWNS.employment_statuses.find(
      (item) => String(item.id) === String(body.employee_ment_id)
    )

    const employee = {
      ...body,
      id: nextId,
      user_id: nextId,
      employee_id: `SGT/${nextCode}`,
      status: 'Active',
      profile_image: '',
      department_name: department?.name ?? '',
      designation_name: designation?.name ?? '',
      employment_status_name: employment?.name ?? '',
    }

    employees = [...employees, employee]
    writeStorage(EMPLOYEE_KEY, employees)

    data = {
      message: 'Employee created successfully.',
      data: employee,
    }
  }

  // Employee profile details.
  else if (
    method === 'post' &&
    url.includes('admin/profile')
  ) {
    const requestedId = body.id ?? body.user_id ?? body.employee_id
    const employee = findEmployee(employees, requestedId)

    if (!employee) {
      return mockError(
        config,
        404,
        `Employee not found for ID: ${requestedId}.`
      )
    }

    const details = getDetails()[String(employee.id)] ?? {}
    const profile = {
      ...employee,
      ...(details.profile ?? {}),
    }

    data = {
      data: {
        ...profile,
        profile,
        bank_details: details.bank ?? null,
        permanent_address: details.permanentAddress ?? null,
        current_address: details.currentAddress ?? null,
      },
    }
  }

  // Employee profile update.
  else if (
    method === 'post' &&
    url.includes('admin/update-profile')
  ) {
    const requestedId = body.id ?? body.user_id
    const employee = findEmployee(employees, requestedId)

    if (!employee) {
      return mockError(
        config,
        404,
        `Employee not found for ID: ${requestedId}.`
      )
    }

    const details = getDetails()
    const id = String(employee.id)
    const existing = details[id] ?? {}

    const profile = {
      ...(existing.profile ?? {}),
      ...body,
    }

    details[id] = {
      ...existing,
      profile,
    }

    saveDetails(details)

    const updatedEmployees = employees.map((item) => (
      Number(item.id) === Number(employee.id)
        ? { ...item, ...body }
        : item
    ))

    writeStorage(EMPLOYEE_KEY, updatedEmployees)

    data = {
      message: 'Profile updated successfully.',
      data: profile,
    }
  }

  else {
    return mockError(
      config,
      404,
      `Mock API route not configured: ${method.toUpperCase()} ${url}`
    )
  }

  return response(config, data)
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  headers: {
    Accept: 'application/json',
  },
  ...(USE_MOCK_API ? { adapter: mockAdapter } : {}),
})

// Mock-only detail persistence.
// Live API contracts for these operations are not confirmed yet.

function requireMockMode() {
  if (!USE_MOCK_API) {
    throw new Error(
      'This operation is not connected to the live API yet.'
    )
  }
}

function updateEmployeeDetails(employeeId, updater) {
  requireMockMode()

  const allDetails = getDetails()
  const employee = findEmployee(getEmployees(), employeeId)

  if (!employee) {
    throw new Error(`Employee not found for ID: ${employeeId}`)
  }

  const id = String(employee.id)
  const current = allDetails[id] ?? {}

  allDetails[id] = updater(current)
  saveDetails(allDetails)

  return allDetails[id]
}

export async function saveMockProfile(employeeId, profile) {
  return updateEmployeeDetails(employeeId, (current) => ({
    ...current,
    profile: {
      ...(current.profile ?? {}),
      ...profile,
    },
  }))
}

export async function saveMockBank(employeeId, bank) {
  return updateEmployeeDetails(employeeId, (current) => ({
    ...current,
    bank,
  }))
}

export async function saveMockAddresses(
  employeeId,
  currentAddress,
  permanentAddress
) {
  return updateEmployeeDetails(employeeId, (current) => ({
    ...current,
    currentAddress,
    permanentAddress,
  }))
}

export default api

// Departments module: mock persistence and live API endpoints.
const DEPARTMENTS_KEY = 'hrm_mock_departments'

function getMockDepartments() {
  const stored = readStorage(DEPARTMENTS_KEY, null)

  if (Array.isArray(stored)) return stored

  writeStorage(DEPARTMENTS_KEY, MOCK_DEPARTMENTS)
  return MOCK_DEPARTMENTS
}

function normalizeDepartmentResponse(result) {
  if (Array.isArray(result)) return result
  if (Array.isArray(result?.data)) return result.data
  if (Array.isArray(result?.departments)) return result.departments
  if (Array.isArray(result?.data?.departments)) {
    return result.data.departments
  }

  return []
}

export async function getDepartments() {
  if (USE_MOCK_API) return getMockDepartments()

  const result = (await api.get('get_departments')).data

  if (result?.status === false) {
    throw new Error(result.message || 'Unable to load departments.')
  }

  return normalizeDepartmentResponse(result)
}

export async function addDepartment(name) {
  const cleanName = String(name ?? '').trim()

  if (!cleanName) {
    throw new Error('Please enter department name.')
  }

  if (USE_MOCK_API) {
    const departments = getMockDepartments()

    const duplicate = departments.some(
      (item) =>
        String(item.name).trim().toLowerCase() ===
        cleanName.toLowerCase()
    )

    if (duplicate) {
      throw new Error('Department already exists.')
    }

    const nextId = departments.reduce(
      (max, item) => Math.max(max, Number(item.id) || 0),
      0
    ) + 1

    const now = new Date()
    const created = `${String(now.getDate()).padStart(2, '0')}-${String(
      now.getMonth() + 1
    ).padStart(2, '0')}-${now.getFullYear()}`

    const department = {
      id: nextId,
      name: cleanName,
      status: 1,
      created_at: created,
    }

    writeStorage(DEPARTMENTS_KEY, [department, ...departments])
    return department
  }

  const result = (
    await api.post('new_department', { name: cleanName })
  ).data

  if (result?.status === false) {
    throw new Error(result.message || 'Unable to add department.')
  }

  return result
}

export async function updateDepartment(departmentId, name) {
  const cleanName = String(name ?? '').trim()

  if (!cleanName) {
    throw new Error('Please enter department name.')
  }

  if (USE_MOCK_API) {
    const departments = getMockDepartments()

    const duplicate = departments.some(
      (item) =>
        String(item.id) !== String(departmentId) &&
        String(item.name).trim().toLowerCase() ===
          cleanName.toLowerCase()
    )

    if (duplicate) {
      throw new Error('Department already exists.')
    }

    const updated = departments.map((item) =>
      String(item.id) === String(departmentId)
        ? { ...item, name: cleanName }
        : item
    )

    writeStorage(DEPARTMENTS_KEY, updated)

    return updated.find(
      (item) => String(item.id) === String(departmentId)
    )
  }

  const result = (
    await api.post('edit_department_detail', {
      department_id: departmentId,
      name: cleanName,
    })
  ).data

  if (result?.status === false) {
    throw new Error(result.message || 'Unable to update department.')
  }

  return result
}

export async function deleteDepartment(departmentId) {
  if (USE_MOCK_API) {
    const updated = getMockDepartments().filter(
      (item) => String(item.id) !== String(departmentId)
    )

    writeStorage(DEPARTMENTS_KEY, updated)
    return true
  }

  const result = (
    await api.post('remove_department', {
      department_id: departmentId,
    })
  ).data

  if (result?.status === false) {
    throw new Error(result.message || 'Unable to delete department.')
  }

  return result
}
// ==========================================
// HOLIDAY MODULE API
// ==========================================

const HOLIDAYS_KEY = 'hrm_mock_holidays'

function getMockHolidays() {
  const stored = readStorage(HOLIDAYS_KEY, null)

  if (Array.isArray(stored)) return stored

  writeStorage(HOLIDAYS_KEY, MOCK_HOLIDAYS)
  return MOCK_HOLIDAYS
}

function holidayDateToInput(value) {
  if (!value) return ''

  const parts = String(value).split('-')

  // Backend list format: dd-mm-yyyy
  if (parts.length === 3 && parts[0].length <= 2) {
    return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`
  }

  return String(value).slice(0, 10)
}

function holidayDateToDisplay(value) {
  if (!value) return ''

  const parts = String(value).split('-')

  // Input format: yyyy-mm-dd
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`
  }

  return value
}

function normalizeHolidayResponse(result) {
  if (Array.isArray(result?.data)) return result.data
  if (Array.isArray(result)) return result
  return []
}

function checkHolidayResponse(result, fallbackMessage) {
  if (result?.status === false) {
    throw new Error(result.message || fallbackMessage)
  }

  return result
}

export async function getHolidays({ startDate = '', endDate = '' } = {}) {
  if (USE_MOCK_API) {
    let holidays = getMockHolidays()

    if (startDate && endDate) {
      const from = holidayDateToInput(startDate)
      const to = holidayDateToInput(endDate)

      holidays = holidays.filter((holiday) => {
        const start = holidayDateToInput(holiday.start_date)
        const end = holidayDateToInput(holiday.end_date)

        return start <= to && end >= from
      })
    }

    return holidays
  }

  const params = {}

  if (startDate && endDate) {
    params.start_date = startDate
    params.end_date = endDate
  }

  const result = (await api.get('get_holidays', { params })).data

  checkHolidayResponse(result, 'Unable to load holidays.')

  return normalizeHolidayResponse(result)
}

export async function addHoliday(payload) {
  const cleanPayload = {
    name: String(payload.name || '').trim(),
    start_date: payload.start_date,
    end_date: payload.end_date,
    description: String(payload.description || '').trim(),
  }

  if (!cleanPayload.name || !cleanPayload.start_date || !cleanPayload.end_date) {
    throw new Error('Please fill all required fields.')
  }

  if (cleanPayload.end_date < cleanPayload.start_date) {
    throw new Error('End date cannot be earlier than start date.')
  }

  if (USE_MOCK_API) {
    const holidays = getMockHolidays()

    const duplicate = holidays.some((holiday) =>
      String(holiday.name).trim().toLowerCase() === cleanPayload.name.toLowerCase() &&
      holidayDateToInput(holiday.start_date) <= cleanPayload.end_date &&
      holidayDateToInput(holiday.end_date) >= cleanPayload.start_date
    )

    if (duplicate) {
      throw new Error('Holiday already exists.')
    }

    const nextId = holidays.reduce(
      (max, holiday) => Math.max(max, Number(holiday.holiday_id) || 0),
      0
    ) + 1

    const created = {
      holiday_id: nextId,
      sr_no: nextId,
      ...cleanPayload,
      start_date: holidayDateToDisplay(cleanPayload.start_date),
      end_date: holidayDateToDisplay(cleanPayload.end_date),
    }

    writeStorage(HOLIDAYS_KEY, [created, ...holidays])
    return created
  }

  const result = (await api.post('new_holiday', cleanPayload)).data

  checkHolidayResponse(result, 'Unable to add holiday.')

  return result
}

export async function updateHoliday(holidayId, payload) {
  const cleanPayload = {
    name: String(payload.name || '').trim(),
    start_date: payload.start_date,
    end_date: payload.end_date,
    description: String(payload.description || '').trim(),
  }

  if (!cleanPayload.name || !cleanPayload.start_date || !cleanPayload.end_date) {
    throw new Error('Please fill all required fields.')
  }

  if (cleanPayload.end_date < cleanPayload.start_date) {
    throw new Error('End date cannot be earlier than start date.')
  }

  if (USE_MOCK_API) {
    const holidays = getMockHolidays()

    const updated = holidays.map((holiday) =>
      String(holiday.holiday_id) === String(holidayId)
        ? {
            ...holiday,
            ...cleanPayload,
            start_date: holidayDateToDisplay(cleanPayload.start_date),
            end_date: holidayDateToDisplay(cleanPayload.end_date),
          }
        : holiday
    )

    writeStorage(HOLIDAYS_KEY, updated)

    return updated.find(
      (holiday) => String(holiday.holiday_id) === String(holidayId)
    )
  }

  const result = (
    await api.post('edit_holiday', {
      holiday_id: holidayId,
      ...cleanPayload,
    })
  ).data

  checkHolidayResponse(result, 'Unable to update holiday.')

  return result
}

export async function deleteHoliday(holidayId) {
  if (USE_MOCK_API) {
    const updated = getMockHolidays().filter(
      (holiday) => String(holiday.holiday_id) !== String(holidayId)
    )

    writeStorage(HOLIDAYS_KEY, updated)
    return true
  }

  const result = (
    await api.post('remove_holiday', {
      holiday_id: holidayId,
    })
  ).data

  checkHolidayResponse(result, 'Unable to delete holiday.')

  return result
}

// ==========================================
// ANNOUNCEMENTS MODULE API
// ==========================================

const ANNOUNCEMENTS_KEY = 'hrm_mock_announcements'

function getMockAnnouncements() {
  const stored = readStorage(ANNOUNCEMENTS_KEY, null)

  if (Array.isArray(stored)) return stored

  writeStorage(ANNOUNCEMENTS_KEY, MOCK_ANNOUNCEMENTS)
  return MOCK_ANNOUNCEMENTS
}

function announcementDateToInput(value) {
  if (!value) return ''

  const text = String(value).trim()

  // Backend list format: mm/dd/yyyy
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

function announcementDateToDisplay(value) {
  if (!value) return ''

  const parts = String(value).split('-')

  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[1]}/${parts[2]}/${parts[0]}`
  }

  return value
}

function checkAnnouncementResponse(result, fallback) {
  if (result?.status === false) {
    throw new Error(result.message || fallback)
  }

  return result
}

function normalizeAnnouncementResponse(result) {
  if (Array.isArray(result?.data)) return result.data
  if (Array.isArray(result)) return result
  return []
}

export async function getAnnouncements() {
  if (USE_MOCK_API) return getMockAnnouncements()

  const result = (await api.get('get_announcements')).data

  checkAnnouncementResponse(result, 'Unable to load announcements.')

  return normalizeAnnouncementResponse(result)
}

export async function addAnnouncement(payload) {
  const cleanPayload = {
    title: String(payload.title || '').trim(),
    start_date: payload.start_date,
    end_date: payload.end_date,
    description: String(payload.description || '').trim(),
  }

  if (!cleanPayload.title || !cleanPayload.start_date || !cleanPayload.end_date) {
    throw new Error('Please fill Name, Start Date and End Date.')
  }

  if (cleanPayload.end_date < cleanPayload.start_date) {
    throw new Error('End Date cannot be earlier than Start Date.')
  }

  if (USE_MOCK_API) {
    const announcements = getMockAnnouncements()

    const duplicate = announcements.some((item) =>
      String(item.title).trim().toLowerCase() === cleanPayload.title.toLowerCase() &&
      announcementDateToInput(item.start_date) <= cleanPayload.end_date &&
      announcementDateToInput(item.end_date) >= cleanPayload.start_date
    )

    if (duplicate) throw new Error('Announcement already exists.')

    const nextId = announcements.reduce(
      (max, item) => Math.max(max, Number(item.id) || 0),
      0
    ) + 1

    const created = {
      id: nextId,
      ...cleanPayload,
      start_date: announcementDateToDisplay(cleanPayload.start_date),
      end_date: announcementDateToDisplay(cleanPayload.end_date),
    }

    writeStorage(ANNOUNCEMENTS_KEY, [created, ...announcements])
    return created
  }

  const result = (await api.post('new_announcement', cleanPayload)).data

  checkAnnouncementResponse(result, 'Unable to add announcement.')

  return result
}

export async function updateAnnouncement(announcementId, payload) {
  const cleanPayload = {
    title: String(payload.title || '').trim(),
    start_date: payload.start_date,
    end_date: payload.end_date,
    description: String(payload.description || '').trim(),
  }

  if (!cleanPayload.title || !cleanPayload.start_date || !cleanPayload.end_date) {
    throw new Error('Please fill Name, Start Date and End Date.')
  }

  if (cleanPayload.end_date < cleanPayload.start_date) {
    throw new Error('End Date cannot be earlier than Start Date.')
  }

  if (USE_MOCK_API) {
    const announcements = getMockAnnouncements()

    const updated = announcements.map((item) =>
      String(item.id) === String(announcementId)
        ? {
            ...item,
            ...cleanPayload,
            start_date: announcementDateToDisplay(cleanPayload.start_date),
            end_date: announcementDateToDisplay(cleanPayload.end_date),
          }
        : item
    )

    writeStorage(ANNOUNCEMENTS_KEY, updated)

    return updated.find((item) => String(item.id) === String(announcementId))
  }

  const result = (
    await api.post('update_announcement', {
      announcement_id: announcementId,
      ...cleanPayload,
    })
  ).data

  checkAnnouncementResponse(result, 'Unable to update announcement.')

  return result
}

export async function deleteAnnouncement(announcementId) {
  if (USE_MOCK_API) {
    const updated = getMockAnnouncements().filter(
      (item) => String(item.id) !== String(announcementId)
    )

    writeStorage(ANNOUNCEMENTS_KEY, updated)
    return true
  }

  const result = (
    await api.get('remove_announcement', {
      params: { announcement_id: announcementId },
    })
  ).data

  checkAnnouncementResponse(result, 'Unable to delete announcement.')

  return result
}


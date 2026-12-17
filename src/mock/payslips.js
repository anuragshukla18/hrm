
export const PAYSLIP_STORAGE_KEY = 'hrm_mock_payslips'

export const MOCK_PAYSLIPS = [
  {
    id: 1,
    employee_id: 1,
    employee_name: 'Rahul Sharma',
    employee_code: 'SGT/1184',
    month: '2026-12',
    total_salary: 35000,
    basic_salary: 18000,
    leave_deduction: 0,
    pf: 1800,
    esic: 0,
    tds: 0,
    advance_payment: 0,
    other_deduction: 0,
    created_at: '2026-12-17',
  },
  {
    id: 2,
    employee_id: 2,
    employee_name: 'Priya Verma',
    employee_code: 'SGT/1183',
    month: '2026-12',
    total_salary: 28000,
    basic_salary: 15000,
    leave_deduction: 500,
    pf: 1800,
    esic: 210,
    tds: 0,
    advance_payment: 0,
    other_deduction: 0,
    created_at: '2026-12-16',
  },
  {
    id: 3,
    employee_id: 5,
    employee_name: 'Manish Singh',
    employee_code: 'SGT/1180',
    month: '2026-11',
    total_salary: 32000,
    basic_salary: 17000,
    leave_deduction: 0,
    pf: 1800,
    esic: 240,
    tds: 0,
    advance_payment: 1000,
    other_deduction: 0,
    created_at: '2026-12-02',
  },
]

export function getInitialPayslips() {
  return MOCK_PAYSLIPS.map((item) => ({ ...item }))
}

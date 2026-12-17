
const today = new Date()

function dateOffset(offset) {
  const date = new Date(today)
  date.setDate(date.getDate() - offset)
  return date.toISOString().slice(0, 10)
}

export const MOCK_ATTENDANCE_DETAILS = [
  {
    id: 1,
    employee_id: 1,
    punch_date: dateOffset(0),
    in_time: '09:42 AM',
    out_time: '06:15 PM',
    name: 'Working',
    work_type: 'working',
    break_time: '00:45:00',
    total_time: '07:48:00',
    balance_time: '00:48:00',
    in_punch_note: '-',
    out_punch_note: '-',
    sr_no: 1,
  },
  {
    id: 2,
    employee_id: 1,
    punch_date: dateOffset(1),
    in_time: '09:35 AM',
    out_time: '06:10 PM',
    name: 'Working',
    work_type: 'working',
    break_time: '00:40:00',
    total_time: '07:55:00',
    balance_time: '00:55:00',
    in_punch_note: '-',
    out_punch_note: '-',
    sr_no: 2,
  },
  {
    id: 3,
    employee_id: 1,
    punch_date: dateOffset(2),
    in_time: '09:50 AM',
    out_time: '05:45 PM',
    name: 'Working',
    work_type: 'working',
    break_time: '00:35:00',
    total_time: '07:20:00',
    balance_time: '00:20:00',
    in_punch_note: 'Traffic delay',
    out_punch_note: '-',
    sr_no: 3,
  },
  {
    id: 4,
    employee_id: 1,
    punch_date: dateOffset(3),
    date: dateOffset(3),
    name: 'Casual Leave',
    leave_type: 'Casual Leave',
    duration: 'Full Day',
    note: 'Personal work',
    work_type: 'leave',
    sr_no: 4,
  },
  {
    id: 5,
    employee_id: 1,
    punch_date: dateOffset(4),
    in_time: '09:30 AM',
    out_time: '06:00 PM',
    name: 'Working',
    work_type: 'working',
    break_time: '00:40:00',
    total_time: '07:50:00',
    balance_time: '00:50:00',
    in_punch_note: '-',
    out_punch_note: '-',
    sr_no: 5,
  },
]

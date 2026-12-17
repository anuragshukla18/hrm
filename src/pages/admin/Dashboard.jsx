
import {
  Users,
  Building2,
  CalendarDays,
  UserMinus,
  Clock,
  ArrowUpRight,
  UserPlus,
  ClipboardCheck,
  CalendarCheck,
  FileText,
} from 'lucide-react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

// Dashboard statistics
const statistics = [
  {
    title: 'Total Employees',
    value: '248',
    icon: Users,
    color: 'bg-blue-100 text-blue-600',
    change: '+12 this month',
  },
  {
    title: 'Total Departments',
    value: '09',
    icon: Building2,
    color: 'bg-purple-100 text-purple-600',
    change: 'Across company',
  },
  {
    title: 'Leave Requests',
    value: '28',
    icon: CalendarDays,
    color: 'bg-orange-100 text-orange-600',
    change: 'Pending review',
  },
  {
    title: 'On Leave Today',
    value: '06',
    icon: UserMinus,
    color: 'bg-green-100 text-green-600',
    change: 'Today',
  },
]

// Employee employment statistics
const employeeData = [
  { name: 'Permanent', employees: 120 },
  { name: 'Probation', employees: 85 },
  { name: 'Contract', employees: 28 },
  { name: 'Intern', employees: 15 },
]

// Attendance statistics
const attendanceData = [
  { name: 'Present', value: 185, color: '#16A34A' },
  { name: 'Late', value: 28, color: '#F59E0B' },
  { name: 'Absent', value: 29, color: '#EF4444' },
]

// Demo recent activity data
const recentActivities = [
  {
    id: 1,
    title: 'New employee added',
    description: 'Rahul Sharma was added to the employee list.',
    time: '10 minutes ago',
    icon: UserPlus,
    color: 'bg-blue-100 text-blue-600',
  },
  {
    id: 2,
    title: 'Leave request submitted',
    description: 'Priya Verma submitted a leave request.',
    time: '30 minutes ago',
    icon: CalendarCheck,
    color: 'bg-orange-100 text-orange-600',
  },
  {
    id: 3,
    title: 'Attendance updated',
    description: 'Employee attendance record was updated.',
    time: '1 hour ago',
    icon: ClipboardCheck,
    color: 'bg-green-100 text-green-600',
  },
  {
    id: 4,
    title: 'Daily work report submitted',
    description: 'A daily work report was submitted.',
    time: '2 hours ago',
    icon: FileText,
    color: 'bg-purple-100 text-purple-600',
  },
]

function Dashboard() {
  return (
    <div className="space-y-6">

      {/* Page Heading */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Dashboard
        </h1>

        <p className="text-sm text-slate-500 mt-1">
          Welcome back! Here's what's happening in your company.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {statistics.map((item) => {
          const Icon = item.icon

          return (
            <div
              key={item.title}
              className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm"
            >
              <div className="flex justify-between items-start">

                <div>
                  <p className="text-sm text-slate-500">
                    {item.title}
                  </p>

                  <h2 className="text-3xl font-bold text-slate-800 mt-3">
                    {item.value}
                  </h2>
                </div>

                <div className={`p-3 rounded-xl ${item.color}`}>
                  <Icon size={23} />
                </div>

              </div>

              <p className="text-xs text-slate-500 mt-4">
                {item.change}
              </p>
            </div>
          )
        })}

      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Employee Statistics */}
        <div className="xl:col-span-2 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">

          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="font-semibold text-slate-800">
                Employee Statistics
              </h2>

              <p className="text-xs text-slate-500 mt-1">
                Employees by employment status
              </p>
            </div>

            <button
              type="button"
              className="text-blue-600 text-sm flex items-center gap-1"
            >
              View Details
              <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={employeeData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />

                <Tooltip />

                <Bar
                  dataKey="employees"
                  fill="#3B82F6"
                  radius={[6, 6, 0, 0]}
                  barSize={45}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

        </div>

        {/* Attendance Statistics */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">

          <h2 className="font-semibold text-slate-800">
            Today's Attendance
          </h2>

          <p className="text-xs text-slate-500 mt-1">
            Employee attendance overview
          </p>

          <div className="h-64 relative mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={attendanceData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={90}
                  paddingAngle={4}
                >
                  {attendanceData.map((item) => (
                    <Cell
                      key={item.name}
                      fill={item.color}
                    />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-3">
            {attendanceData.map((item) => (
              <div
                key={item.name}
                className="flex justify-between items-center text-sm"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />

                  <span className="text-slate-600">
                    {item.name}
                  </span>
                </div>

                <span className="font-semibold text-slate-800">
                  {item.value}
                </span>
              </div>
            ))}
          </div>

        </div>

      </div>

      {/* Recent Activity */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">

          <div className="flex items-center gap-2">
            <Clock size={20} className="text-blue-600" />

            <h2 className="font-semibold text-slate-800">
              Recent Activity
            </h2>
          </div>

          <span className="text-xs text-slate-400">
            Sample demo activities
          </span>

        </div>

        <div className="space-y-5">

          {recentActivities.map((activity, index) => {
            const Icon = activity.icon

            return (
              <div
                key={activity.id}
                className="flex items-start gap-4"
              >

                {/* Activity Icon */}
                <div className={`
                  w-10 h-10 shrink-0 rounded-xl
                  flex items-center justify-center
                  ${activity.color}
                `}>
                  <Icon size={19} />
                </div>

                {/* Activity Details */}
                <div className="flex-1 min-w-0">

                  <h3 className="text-sm font-semibold text-slate-800">
                    {activity.title}
                  </h3>

                  <p className="text-sm text-slate-500 mt-1">
                    {activity.description}
                  </p>

                  <p className="text-xs text-slate-400 mt-2">
                    {activity.time}
                  </p>

                </div>

                {/* Activity Indicator */}
                {index === 0 && (
                  <span className="w-2 h-2 rounded-full bg-blue-500 mt-2 shrink-0" />
                )}

              </div>
            )
          })}

        </div>

      </div>

    </div>
  )
}

export default Dashboard

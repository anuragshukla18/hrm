import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  LoaderCircle,
  RotateCcw,
} from 'lucide-react';

import api from '../../services/api';

const PAGE_SIZE = 10;

const getResponseData = (response) => {
  const result = response?.data ?? response;
  return result?.data ?? [];
};

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  'Something went wrong. Please try again.';

const toApiDate = (date) => {
  if (!date) return '';
  return date;
};

// Supports YYYY-MM-DD and DD-MM-YYYY date formats.
const parseLeaveDate = (date) => {
  if (!date) return null;

  const value = String(date).trim();
  let year;
  let month;
  let day;

  if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
    [year, month, day] = value.slice(0, 10).split('-').map(Number);
  } else if (/^\d{2}-\d{2}-\d{4}$/.test(value)) {
    [day, month, year] = value.split('-').map(Number);
  } else {
    return null;
  }

  const parsed = new Date(year, month - 1, day);

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  parsed.setHours(0, 0, 0, 0);
  return parsed;
};

const getToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

const formatDisplayDate = (date) => {
  if (!date) return '-';

  const parsed = parseLeaveDate(date);

  if (!parsed) return date;

  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

const getStatusDetails = (status) => {
  const value = String(status ?? '').toLowerCase();

  if (value === '1' || value === 'approved') {
    return {
      label: 'Approved',
      className: 'bg-emerald-600 text-white',
    };
  }

  if (value === '2' || value === 'rejected') {
    return {
      label: 'Rejected',
      className: 'bg-red-600 text-white',
    };
  }

  if (value === '3' || value === 'cancelled') {
    return {
      label: 'Cancelled',
      className: 'bg-gray-500 text-white',
    };
  }

  return {
    label: 'Pending',
    className: 'bg-amber-400 text-white',
  };
};

function PaginationButton({
  children,
  onClick,
  disabled = false,
  active = false,
  label,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className={`flex h-8 min-w-8 items-center justify-center border px-2 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? 'border-blue-600 bg-blue-600 text-white'
          : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-100'
      }`}
    >
      {children}
    </button>
  );
}

export default function LeaveRequest() {
  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [updatingLeaveId, setUpdatingLeaveId] = useState(null);

  const loadEmployees = useCallback(async () => {
    try {
      const response = await api.get('all-employee-list');
      const data = getResponseData(response);

      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Employee list loading failed:', err);
    }
  }, []);

  const loadLeaves = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const params = {};

      if (selectedEmployee) {
        params.users = selectedEmployee;
      }

      // Send the date range when both dates are selected.
      if (fromDate && toDate) {
        params.start_date = toApiDate(fromDate);
        params.end_date = toApiDate(toDate);
      }

      const response = await api.get('leave_requests', {
        params,
      });

      const data = getResponseData(response);

      setLeaves(Array.isArray(data) ? data : []);
      setCurrentPage(1);
    } catch (err) {
      setLeaves([]);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [selectedEmployee, fromDate, toDate]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  // Automatically reload whenever a filter changes.
  useEffect(() => {
    loadLeaves();
  }, [loadLeaves]);

  const handleReset = () => {
    setSelectedEmployee('');
    setFromDate('');
    setToDate('');
    setNotice('');
    setError('');
  };

  const handleStatusUpdate = async (leave, status) => {
    if (!leave?.leave_id || updatingLeaveId !== null) return;

    setUpdatingLeaveId(leave.leave_id);
    setNotice('');
    setError('');

    try {
      const response = await api.post('update_leave_status', {
        leave_id: leave.leave_id,
        leave_status: status,
      });

      const result = response?.data ?? response;

      if (result?.status === false || result?.type === 'error') {
        throw new Error(
          result?.message || 'Unable to update leave status.'
        );
      }

      setNotice(
        status === 1
          ? 'Leave request approved successfully.'
          : 'Leave request rejected successfully.'
      );

      await loadLeaves();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingLeaveId(null);
    }
  };

  // Upcoming leave dates first, nearest date at the top.
  // Past leave dates appear after upcoming requests.
  const sortedLeaves = useMemo(() => {
    const today = getToday();

    return [...leaves].sort((a, b) => {
      const dateA = parseLeaveDate(a.leave_start_date);
      const dateB = parseLeaveDate(b.leave_start_date);

      if (!dateA && !dateB) return 0;
      if (!dateA) return 1;
      if (!dateB) return -1;

      const aIsUpcoming = dateA >= today;
      const bIsUpcoming = dateB >= today;

      // Upcoming requests before past requests.
      if (aIsUpcoming !== bIsUpcoming) {
        return aIsUpcoming ? -1 : 1;
      }

      // Upcoming: nearest date first.
      if (aIsUpcoming && bIsUpcoming) {
        return dateA - dateB;
      }

      // Past: most recent past date first.
      return dateB - dateA;
    });
  }, [leaves]);

  const totalPages = Math.max(
    1,
    Math.ceil(sortedLeaves.length / PAGE_SIZE)
  );

  const visibleLeaves = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;

    return sortedLeaves.slice(startIndex, startIndex + PAGE_SIZE);
  }, [sortedLeaves, currentPage]);

  const pageNumbers = useMemo(() => {
    const pages = [];
    const maxVisible = 5;

    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let page = start; page <= end; page += 1) {
      pages.push(page);
    }

    return pages;
  }, [currentPage, totalPages]);

  return (
    <div className="w-full">
      <h1 className="mb-4 text-xl font-semibold text-gray-800">
        Leave Request
      </h1>

      <div className="rounded-lg bg-white p-4 shadow-sm sm:p-5">
        {/* Filters */}
        <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-center">
          <div className="w-full xl:w-[180px]">
            <select
              value={selectedEmployee}
              onChange={(event) => {
                setSelectedEmployee(event.target.value);
              }}
              className="h-9 w-full rounded border border-gray-300 bg-white px-2 text-xs text-gray-700 outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-200"
            >
              <option value="">SELECT AN EMPLOYEE</option>

              {employees.map((employee) => {
                const name =
                  employee.name ||
                  `${employee.first_name || ''} ${employee.last_name || ''}`.trim();

                return (
                  <option key={employee.id} value={employee.id}>
                    {name}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">
            <label
              htmlFor="leave-from-date"
              className="text-sm text-gray-700"
            >
              From
            </label>

            <input
              id="leave-from-date"
              type="date"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
              className="h-9 min-w-0 rounded border border-gray-300 px-2 text-sm text-gray-700 outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-200"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">
            <label
              htmlFor="leave-to-date"
              className="text-sm text-gray-700"
            >
              To
            </label>

            <input
              id="leave-to-date"
              type="date"
              min={fromDate || undefined}
              value={toDate}
              onChange={(event) => setToDate(event.target.value)}
              className="h-9 min-w-0 rounded border border-gray-300 px-2 text-sm text-gray-700 outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-200"
            />
          </div>

          <button
            type="button"
            onClick={handleReset}
            disabled={loading}
            className="inline-flex h-9 items-center justify-center gap-1 rounded bg-sky-500 px-3 text-sm font-medium text-white shadow-sm transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RotateCcw size={14} />
            Reset
          </button>
        </div>

        {/* Messages */}
        {notice && (
          <div
            role="status"
            className="mb-4 rounded border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700"
          >
            {notice}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError('')}
              aria-label="Close error"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Table */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[950px] border-collapse text-center">
            <thead>
              <tr className="border-b border-gray-200">
                {[
                  'Name',
                  'Date & Time',
                  'Leave Duration',
                  'Leave Type',
                  'Note',
                  'Status',
                  'Apply Date',
                  'Actions',
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-2 py-3 text-xs font-semibold text-gray-600"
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
                    colSpan="8"
                    className="px-4 py-12 text-center text-sm text-gray-500"
                  >
                    <LoaderCircle
                      size={22}
                      className="mx-auto mb-2 animate-spin"
                    />
                    Loading leave requests...
                  </td>
                </tr>
              ) : sortedLeaves.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    className="px-4 py-12 text-center text-sm text-gray-500"
                  >
                    No leave requests found.
                  </td>
                </tr>
              ) : (
                visibleLeaves.map((leave) => {
                  const status = getStatusDetails(leave.status);

                  const startDate = leave.leave_start_date;
                  const endDate = leave.leave_end_date;

                  const dateRange =
                    startDate === endDate
                      ? formatDisplayDate(startDate)
                      : `${formatDisplayDate(startDate)} to ${formatDisplayDate(endDate)}`;

                  const isUpdating =
                    updatingLeaveId === leave.leave_id;

                  return (
                    <tr
                      key={leave.leave_id}
                      className="border-b border-gray-200 align-top last:border-b-0"
                    >
                      <td className="max-w-[110px] px-2 py-3 text-xs text-gray-900">
                        {leave.employee_name || '-'}
                      </td>

                      <td className="max-w-[150px] px-2 py-3 text-xs leading-5 text-gray-900">
                        {dateRange || '-'}
                        {(leave.leave_start_time ||
                          leave.leave_end_time) && (
                          <div className="mt-1 text-gray-500">
                            {leave.leave_start_time || ''}
                            {leave.leave_end_time
                              ? ` - ${leave.leave_end_time}`
                              : ''}
                          </div>
                        )}
                      </td>

                      <td className="px-2 py-3 text-xs text-gray-900">
                        {leave.leave_duration || '-'}
                      </td>

                      <td className="max-w-[120px] px-2 py-3 text-xs text-gray-900">
                        {leave.leave_type || '-'}
                      </td>

                      <td className="max-w-[180px] whitespace-pre-wrap break-words px-2 py-3 text-xs leading-5 text-gray-900">
                        {leave.note || '-'}
                        {leave.attachment && (
                          <a
                            href={leave.attachment}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-2 block text-sky-600 underline"
                          >
                            View Attachment
                          </a>
                        )}
                      </td>

                      <td className="px-2 py-3">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-2 py-3 text-xs text-gray-900">
                        {leave.created_at || '-'}
                      </td>

                      <td className="px-2 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleStatusUpdate(leave, 1)}
                            disabled={
                              isUpdating || updatingLeaveId !== null
                            }
                            title="Approve"
                            aria-label={`Approve leave request ${leave.leave_id}`}
                            className="inline-flex h-5 w-5 items-center justify-center rounded-sm border border-emerald-600 text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {isUpdating ? (
                              <LoaderCircle
                                size={13}
                                className="animate-spin"
                              />
                            ) : (
                              <Check size={14} strokeWidth={3} />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleStatusUpdate(leave, 2)}
                            disabled={
                              isUpdating || updatingLeaveId !== null
                            }
                            title="Reject"
                            aria-label={`Reject leave request ${leave.leave_id}`}
                            className="inline-flex h-5 w-5 items-center justify-center rounded-sm border border-red-600 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <X size={14} strokeWidth={3} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && sortedLeaves.length > PAGE_SIZE && (
          <div className="mt-5 flex flex-wrap items-center justify-end gap-1">
            <PaginationButton
              label="First page"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(1)}
            >
              <ChevronsLeft size={15} />
            </PaginationButton>

            <PaginationButton
              label="Previous page"
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
            >
              <ChevronLeft size={15} />
            </PaginationButton>

            {pageNumbers[0] > 1 && (
              <>
                <PaginationButton onClick={() => setCurrentPage(1)}>
                  1
                </PaginationButton>
                {pageNumbers[0] > 2 && (
                  <span className="px-2 text-sm text-gray-500">
                    ...
                  </span>
                )}
              </>
            )}

            {pageNumbers.map((page) => (
              <PaginationButton
                key={page}
                active={currentPage === page}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </PaginationButton>
            ))}

            {pageNumbers[pageNumbers.length - 1] < totalPages && (
              <>
                {pageNumbers[pageNumbers.length - 1] <
                  totalPages - 1 && (
                  <span className="px-2 text-sm text-gray-500">
                    ...
                  </span>
                )}

                <PaginationButton
                  onClick={() => setCurrentPage(totalPages)}
                >
                  {totalPages}
                </PaginationButton>
              </>
            )}

            <PaginationButton
              label="Next page"
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
            >
              <ChevronRight size={15} />
            </PaginationButton>

            <PaginationButton
              label="Last page"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(totalPages)}
            >
              <ChevronsRight size={15} />
            </PaginationButton>
          </div>
        )}
      </div>
    </div>
  );
}

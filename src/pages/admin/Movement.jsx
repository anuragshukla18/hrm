import { useCallback, useEffect, useMemo, useState } from 'react';
import { LoaderCircle, RotateCcw, CalendarDays } from 'lucide-react';
import api from '../../services/api';
import { MOCK_MOVEMENTS } from '../../mock/movements';

const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true';

const getTodayISO = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const getResponseData = (response) => {
  let result = response?.data ?? response;

  for (let i = 0; i < 3; i += 1) {
    if (Array.isArray(result)) return result;

    if (result && typeof result === 'object') {
      if (Array.isArray(result.movements)) return result.movements;
      if (Array.isArray(result.records)) return result.records;
      if (Array.isArray(result.data)) return result.data;
    }

    result = result?.data;
  }

  return [];
};

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  'Unable to load movement records. Please try again.';

const parseDate = (value) => {
  if (!value) return null;

  const input = String(value).trim();
  let year;
  let month;
  let day;

  if (/^\d{4}-\d{2}-\d{2}/.test(input)) {
    [year, month, day] = input.slice(0, 10).split('-').map(Number);
  } else if (/^\d{2}-\d{2}-\d{4}$/.test(input)) {
    [day, month, year] = input.split('-').map(Number);
  } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(input)) {
    [day, month, year] = input.split('/').map(Number);
  } else {
    return null;
  }

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
};

const toISODate = (value) => {
  const date = parseDate(value);
  if (!date) return '';

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const formatDate = (value) => {
  const date = parseDate(value);
  if (!date) return value || '-';

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

const normalizeMovement = (item, index) => ({
  ...item,
  sr_no: item.sr_no ?? item.id ?? index + 1,
  user_id:
    item.user_id?.name ??
    item.employee_name ??
    item.name ??
    item.user_name ??
    item.user_id ??
    '-',
  break_id:
    item.break_id?.name ??
    item.break_type ??
    item.break_name ??
    item.break_id ??
    '-',
  start_time: item.start_time ?? '-',
  end_time: item.end_time ?? '-',
  start_break_note:
    item.start_break_note ?? item.break_note ?? item.note ?? '-',
  break_start_date:
    item.break_start_date ?? item.break_date ?? item.date ?? '',
  total_time: item.total_time ?? '-',
});

function Movement() {
  const [movements, setMovements] = useState([]);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const today = getTodayISO();

  const loadMovements = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      let records = [];

      if (USE_MOCK_API) {
        records = MOCK_MOVEMENTS;
      } else {
        const params = {};

        // Without filters, the backend returns today's movements.
        // When a filter is used, complete the missing date boundary with today.
        if (fromDate || toDate) {
          params.start_date = fromDate || today;
          params.end_date = toDate || today;
        }

        const response = await api.get('admin/moment-list', { params });
        records = getResponseData(response);
      }

      setMovements(records.map(normalizeMovement));
    } catch (err) {
      setMovements([]);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, today]);

  useEffect(() => {
    loadMovements();
  }, [loadMovements]);

  const visibleMovements = useMemo(() => {
    const startDate = fromDate || today;
    const endDate = toDate || today;

    return movements.filter((item) => {
      const movementDate = toISODate(item.break_start_date);

      if (!movementDate) return false;

      return movementDate >= startDate && movementDate <= endDate;
    });
  }, [movements, fromDate, toDate, today]);

  const handleReset = () => {
    setFromDate('');
    setToDate('');
    setError('');
  };

  return (
    <div className="w-full">
      <h1 className="mb-4 text-xl font-semibold text-gray-800">
        Movement
      </h1>

      <div className="rounded-lg bg-white p-4 shadow-sm sm:p-6">
        {/* Date Filters */}
        <div className="mb-5 grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <div className="flex min-w-0 items-center gap-2">
            <label
              htmlFor="movement-from-date"
              className="shrink-0 text-sm text-gray-700"
            >
              From
            </label>

            <input
              id="movement-from-date"
              type="date"
              value={fromDate}
              max={toDate || undefined}
              onChange={(event) => setFromDate(event.target.value)}
              className="h-10 w-full min-w-0 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-800 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-200"
            />
          </div>

          <div className="flex min-w-0 items-center gap-2">
            <label
              htmlFor="movement-to-date"
              className="shrink-0 text-sm text-gray-700"
            >
              To
            </label>

            <input
              id="movement-to-date"
              type="date"
              value={toDate}
              min={fromDate || undefined}
              onChange={(event) => setToDate(event.target.value)}
              className="h-10 w-full min-w-0 rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-800 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-200"
            />
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-sky-500 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-sky-600"
          >
            <RotateCcw size={15} />
            Reset
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {error}
            <button
              type="button"
              onClick={loadMovements}
              className="ml-2 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Read-only Movement Table */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[950px] border-collapse text-center">
            <thead>
              <tr className="border-b border-gray-200">
                {[
                  'S.No.',
                  'Name',
                  'Break Type',
                  'Start Time',
                  'End Time',
                  'Break Note',
                  'Break Date',
                  'Total Time',
                ].map((heading) => (
                  <th
                    key={heading}
                    className="whitespace-nowrap px-3 py-3 text-sm font-semibold text-gray-600"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-16 text-center">
                    <LoaderCircle
                      size={24}
                      className="mx-auto mb-2 animate-spin text-sky-500"
                    />
                    <p className="text-sm text-gray-500">
                      Loading movement records...
                    </p>
                  </td>
                </tr>
              ) : visibleMovements.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-16 text-center">
                    <div className="mx-auto mb-3 flex h-32 w-32 items-center justify-center rounded-lg bg-gray-50">
                      <CalendarDays
                        size={54}
                        strokeWidth={1.2}
                        className="text-gray-300"
                      />
                    </div>

                    <p className="text-base font-medium text-gray-800">
                      Nothing to show here
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                      No movement records found for the selected date range.
                    </p>
                  </td>
                </tr>
              ) : (
                visibleMovements.map((item, index) => (
                  <tr
                    key={`${item.sr_no}-${index}`}
                    className="border-b border-gray-200 last:border-b-0"
                  >
                    <td className="px-3 py-3 text-sm text-gray-900">
                      {index + 1}
                    </td>

                    <td className="max-w-[150px] px-3 py-3 text-sm text-gray-900">
                      {item.user_id}
                    </td>

                    <td className="px-3 py-3 text-sm text-gray-900">
                      {item.break_id}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3 text-sm text-gray-900">
                      {item.start_time}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3 text-sm text-gray-900">
                      {item.end_time}
                    </td>

                    <td className="max-w-[220px] whitespace-normal break-words px-3 py-3 text-sm leading-6 text-gray-900">
                      {item.start_break_note}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3 text-sm text-gray-900">
                      {formatDate(item.break_start_date)}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3 text-sm text-gray-900">
                      {item.total_time}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Movement;

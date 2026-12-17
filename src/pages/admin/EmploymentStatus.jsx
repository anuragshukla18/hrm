
import { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  LoaderCircle,
} from 'lucide-react';

import api, { USE_MOCK_API } from '../../services/api';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const STORAGE_KEY = 'hrm_mock_employment_statuses';

const COLOR_OPTIONS = [
  'Purple',
  'Green',
  'Yellow',
  'Red',
  'Blue',
];

const COLOR_CLASSES = {
  Purple: 'bg-purple-600 text-white',
  Green: 'bg-green-600 text-white',
  Yellow: 'bg-yellow-400 text-white',
  Red: 'bg-red-600 text-white',
  Blue: 'bg-blue-600 text-white',
};

const getPreviewClass = (color) => {
  return COLOR_CLASSES[color] || 'bg-gray-500 text-white';
};

const getStoredStatuses = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveStoredStatuses = (statuses) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(statuses));
};

const extractStatuses = (response) => {
  const result = response?.data ?? response;

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.employment_statuses)) {
    return result.employment_statuses;
  }
  if (Array.isArray(result?.statuses)) return result.statuses;

  return [];
};

const getErrorMessage = (error) => {
  const responseData = error?.response?.data;

  if (responseData?.errors) {
    const firstError = Object.values(responseData.errors)
      .flat()
      .find(Boolean);

    if (firstError) return firstError;
  }

  return (
    responseData?.message ||
    error?.message ||
    'Something went wrong. Please try again.'
  );
};

export default function EmploymentStatus() {
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStatus, setEditingStatus] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    color_name: '',
    description: '',
  });

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const [notice, setNotice] = useState({
    type: '',
    message: '',
  });

  const showNotice = (type, message) => {
    setNotice({ type, message });
  };

  const loadStatuses = useCallback(async () => {
    setLoading(true);

    try {
      if (USE_MOCK_API) {
        setStatuses(getStoredStatuses());
        return;
      }

      const response = await api.get(
        'admin/employment-statuses-list'
      );

      setStatuses(extractStatuses(response));
    } catch (error) {
      const message = getErrorMessage(error);

      if (
        error?.response?.status === 404 ||
        /no data|not found|empty/i.test(message)
      ) {
        setStatuses([]);
      } else {
        showNotice('error', message);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatuses();
  }, [loadStatuses]);

  const openAddModal = () => {
    setEditingStatus(null);
    setFormData({
      name: '',
      color_name: '',
      description: '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = async (status) => {
    setFormError('');
    setEditingStatus(status);

    setFormData({
      name: status.name || '',
      color_name: status.color_name || '',
      description: status.description || '',
    });

    setModalOpen(true);

    if (USE_MOCK_API) return;

    try {
      const response = await api.post(
        'admin/employment-statuses-view',
        { id: status.id }
      );

      const result = response?.data?.data ?? response?.data;
      const record =
        result?.employment_status ??
        result?.status ??
        result;

      if (record && typeof record === 'object') {
        setFormData({
          name: record.name ?? status.name ?? '',
          color_name:
            record.color_name ?? status.color_name ?? '',
          description:
            record.description ?? status.description ?? '',
        });
      }
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingStatus(null);
    setFormError('');
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setFormError('');

    const name = formData.name.trim();
    const colorName = formData.color_name;
    const description = formData.description.trim();

    if (!name) {
      setFormError('Please enter employment status name.');
      return;
    }

    if (!colorName) {
      setFormError('Please select a color value.');
      return;
    }

    if (!COLOR_OPTIONS.includes(colorName)) {
      setFormError('Please select a valid color value.');
      return;
    }

    const payload = {
      name,
      color_name: colorName,
      description,
    };

    setSaving(true);

    try {
      if (USE_MOCK_API) {
        const currentStatuses = getStoredStatuses();

        const duplicate = currentStatuses.some(
          (item) =>
            item.name.trim().toLowerCase() ===
              name.toLowerCase() &&
            String(item.id) !== String(editingStatus?.id)
        );

        if (duplicate) {
          setFormError(
            'An employment status with this name already exists.'
          );
          return;
        }

        let updatedStatuses;

        if (editingStatus) {
          updatedStatuses = currentStatuses.map((item) =>
            String(item.id) === String(editingStatus.id)
              ? { ...item, ...payload }
              : item
          );
        } else {
          updatedStatuses = [
            ...currentStatuses,
            {
              id: Date.now(),
              ...payload,
            },
          ];
        }

        saveStoredStatuses(updatedStatuses);
        setStatuses(updatedStatuses);
      } else {
        await api.post('admin/employment-statuses-add', {
          ...payload,
          ...(editingStatus ? { id: editingStatus.id } : {}),
        });

        await loadStatuses();
      }

      setModalOpen(false);
      setEditingStatus(null);

      showNotice(
        'success',
        editingStatus
          ? 'Employment status updated successfully.'
          : 'Employment status added successfully.'
      );
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const openDeleteDialog = (status) => {
    setDeleteTarget(status);
    setDeleteError('');
  };

  const closeDeleteDialog = () => {
    if (deleting) return;

    setDeleteTarget(null);
    setDeleteError('');
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleting) return;

    setDeleting(true);
    setDeleteError('');

    try {
      if (USE_MOCK_API) {
        const updatedStatuses = getStoredStatuses().filter(
          (item) =>
            String(item.id) !== String(deleteTarget.id)
        );

        saveStoredStatuses(updatedStatuses);
        setStatuses(updatedStatuses);
      } else {
        await api.get('admin/delete-employment', {
          params: {
            employment_id: deleteTarget.id,
          },
        });

        await loadStatuses();
      }

      setDeleteTarget(null);

      showNotice(
        'success',
        'Employment status deleted successfully.'
      );
    } catch (error) {
      setDeleteError(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="w-full">
      {/* Page heading */}
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-gray-800">
          Employment Status
        </h1>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-sky-500 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-sky-600"
        >
          <Plus size={18} />
          Add Employment Status
        </button>
      </div>

      {/* Notification */}
      {notice.message && (
        <div
          className={`mb-4 flex items-center justify-between rounded-md border px-4 py-3 text-sm ${
            notice.type === 'success'
              ? 'border-green-200 bg-green-50 text-green-700'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
          role="status"
        >
          <span>{notice.message}</span>

          <button
            type="button"
            onClick={() =>
              setNotice({ type: '', message: '' })
            }
            className="ml-3"
            aria-label="Close notification"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Employment status table */}
      <div className="overflow-hidden rounded-md border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-white">
                <th className="px-5 py-3 text-base font-semibold text-gray-600">
                  Name
                </th>
                <th className="px-5 py-3 text-base font-semibold text-gray-600">
                  Preview
                </th>
                <th className="px-5 py-3 text-base font-semibold text-gray-600">
                  Description
                </th>
                <th className="px-5 py-3 text-base font-semibold text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan="4"
                    className="px-5 py-10 text-center text-gray-500"
                  >
                    <LoaderCircle
                      className="mx-auto mb-2 animate-spin"
                      size={22}
                    />
                    Loading employment statuses...
                  </td>
                </tr>
              ) : statuses.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    className="px-5 py-10 text-center text-gray-500"
                  >
                    No employment statuses found.
                  </td>
                </tr>
              ) : (
                statuses.map((status) => (
                  <tr
                    key={status.id}
                    className="border-b border-gray-200 last:border-b-0 hover:bg-gray-50"
                  >
                    <td className="px-5 py-3 text-sm text-gray-900">
                      {status.name}
                    </td>

                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${getPreviewClass(
                          status.color_name
                        )}`}
                      >
                        {status.name}
                      </span>
                    </td>

                    <td className="px-5 py-3 text-sm text-gray-700">
                      {status.description || '-'}
                    </td>

                    <td className="px-5 py-3">
                      <div className="flex items-center gap-5">
                        <button
                          type="button"
                          onClick={() => openEditModal(status)}
                          title="Edit"
                          aria-label={`Edit ${status.name}`}
                          className="text-sky-500 transition hover:text-sky-700"
                        >
                          <Pencil size={22} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openDeleteDialog(status)}
                          title="Delete"
                          aria-label={`Delete ${status.name}`}
                          className="text-red-500 transition hover:text-red-700"
                        >
                          <Trash2 size={22} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="employment-status-modal-title"
            className="my-auto w-full max-w-3xl overflow-hidden rounded-xl bg-white shadow-2xl"
          >
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 sm:px-8">
              <h2
                id="employment-status-modal-title"
                className="text-2xl font-semibold text-gray-800"
              >
                {editingStatus
                  ? 'Edit Employment Status'
                  : 'Add Employment Status'}
              </h2>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
                className="text-gray-500 transition hover:text-gray-800 disabled:opacity-50"
              >
                <X size={28} />
              </button>
            </div>

            {/* Modal form */}
            <form onSubmit={handleSave}>
              <div className="space-y-6 px-6 py-6 sm:px-8">
                {formError && (
                  <div
                    className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    role="alert"
                  >
                    {formError}
                  </div>
                )}

                {/* Name */}
                <div>
                  <label
                    htmlFor="employment-status-name"
                    className="mb-2 block text-lg text-gray-700"
                  >
                    Name
                  </label>

                  <input
                    id="employment-status-name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter Name"
                    maxLength={255}
                    required
                    disabled={saving}
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base text-gray-800 outline-none transition placeholder:text-gray-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-100 disabled:bg-gray-100"
                  />
                </div>

                {/* Color */}
                <div>
                  <label
                    htmlFor="employment-status-color"
                    className="mb-2 block text-lg text-gray-700"
                  >
                    Color value
                  </label>

                  <select
                    id="employment-status-color"
                    name="color_name"
                    value={formData.color_name}
                    onChange={handleInputChange}
                    required
                    disabled={saving}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-base text-gray-800 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100 disabled:bg-gray-100"
                  >
                    <option value="">
                      Select a color value
                    </option>

                    {COLOR_OPTIONS.map((color) => (
                      <option key={color} value={color}>
                        {color}
                      </option>
                    ))}
                  </select>

                  {formData.color_name && (
                    <div className="mt-3">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${getPreviewClass(
                          formData.color_name
                        )}`}
                      >
                        {formData.name || 'Preview'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label
                    htmlFor="employment-status-description"
                    className="mb-2 block text-lg text-gray-700"
                  >
                    Description
                  </label>

                  <textarea
                    id="employment-status-description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Enter note"
                    rows={4}
                    disabled={saving}
                    className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-base text-gray-800 outline-none transition placeholder:text-gray-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-100 disabled:bg-gray-100"
                  />
                </div>
              </div>

              {/* Modal footer */}
              <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-5 sm:px-8">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-md bg-gray-500 px-5 py-2.5 text-base font-medium text-white shadow-sm transition hover:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-md bg-sky-500 px-5 py-2.5 text-base font-medium text-white shadow-sm transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                  )}
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Employment Status"
        description="Are you sure you want to delete this employment status?"
        recordName={deleteTarget?.name || ''}
        confirmText="Delete"
        cancelText="Cancel"
        isLoading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={closeDeleteDialog}
      />
    </div>
  );
}


import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  BriefcaseBusiness,
  MapPin,
  Building2,
  CreditCard,
  Clock3,
  FileText,
  Pencil,
  RefreshCw,
  AlertCircle,
  Plus,
  X,
  Save,
  Copy,
} from 'lucide-react'

import api, {
  USE_MOCK_API,
  saveMockProfile,
  saveMockBank,
  saveMockAddresses,
} from '../../services/api'

const EMPTY_PROFILE = {
  first_name: '',
  last_name: '',
  name: '',
  email: '',
  personal_email: '',
  gander: '',
  marital_status: '',
  contact_number: '',
  emergency_contact: '',
  date_of_birth: '',
  joining_date: '',
  department_name: '',
  designation_name: '',
  employment_status_name: '',
  religion: '',
  sallery: '',
  about_me: '',
}

const EMPTY_BANK = {
  bank_name: '',
  bank_code: '',
  account_title: '',
  branch_name: '',
  account_holder_name: '',
  account_number: '',
  tax_payer_id: '',
}

const EMPTY_ADDRESS = {
  address_details: '',
  area: '',
  city: '',
  state: '',
  zip_code: '',
  country: '',
  phone_number: '',
}

function getData(response) {
  return response?.data?.data ?? response?.data ?? {}
}

function valueOrDash(value) {
  return value === null || value === undefined || value === ''
    ? '—'
    : value
}

function DetailItem({ label, value, icon: Icon }) {
  return (
    <div className="flex items-start gap-3 min-w-0">
      {Icon && (
        <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center flex-shrink-0">
          <Icon size={17} />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-sm font-medium text-slate-800 mt-1 break-words">
          {valueOrDash(value)}
        </p>
      </div>
    </div>
  )
}

function SectionCard({ title, subtitle, icon: Icon, action, children }) {
  return (
    <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <Icon size={18} />
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-slate-800">{title}</h2>
            {subtitle && (
              <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  )
}

function Modal({ title, onClose, children, wide = false }) {
  return (
    <div className="fixed inset-0 z-[120] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div
        role="dialog"
        aria-modal="true"
        className={`bg-white rounded-2xl shadow-2xl w-full ${
          wide ? 'max-w-3xl' : 'max-w-2xl'
        } max-h-[92vh] flex flex-col overflow-hidden`}
      >
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-800">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto p-5 sm:p-6">{children}</div>
      </div>
    </div>
  )
}

function InputField({
  label,
  name,
  value,
  onChange,
  type = 'text',
  placeholder,
  required = false,
  full = false,
}) {
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-slate-700 mb-1.5"
      >
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {type === 'textarea' ? (
        <textarea
          id={name}
          name={name}
          value={value ?? ''}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          rows={3}
          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-y"
        />
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          value={value ?? ''}
          onChange={onChange}
          required={required}
          placeholder={placeholder}
          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      )}
    </div>
  )
}

function ModalActions({ onCancel, saving, label = 'Save Changes' }) {
  return (
    <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-6 pt-5 border-t border-slate-200">
      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
      >
        <Save size={16} />
        {saving ? 'Saving...' : label}
      </button>
    </div>
  )
}

function AddressFields({ address, onChange, prefix }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <InputField
        label="Address Details"
        name={`${prefix}_address_details`}
        value={address.address_details}
        onChange={(e) => onChange('address_details', e.target.value)}
        type="textarea"
        placeholder="Add address details here"
        full
      />
      <InputField
        label="Area"
        name={`${prefix}_area`}
        value={address.area}
        onChange={(e) => onChange('area', e.target.value)}
        placeholder="Enter area"
      />
      <InputField
        label="City"
        name={`${prefix}_city`}
        value={address.city}
        onChange={(e) => onChange('city', e.target.value)}
        placeholder="Enter city"
      />
      <InputField
        label="State"
        name={`${prefix}_state`}
        value={address.state}
        onChange={(e) => onChange('state', e.target.value)}
        placeholder="Enter state"
      />
      <InputField
        label="Zip Code"
        name={`${prefix}_zip_code`}
        value={address.zip_code}
        onChange={(e) => onChange('zip_code', e.target.value)}
        placeholder="Enter zip code"
      />
      <InputField
        label="Country"
        name={`${prefix}_country`}
        value={address.country}
        onChange={(e) => onChange('country', e.target.value)}
        placeholder="Enter country"
      />
      <InputField
        label="Phone Number"
        name={`${prefix}_phone_number`}
        value={address.phone_number}
        onChange={(e) => onChange('phone_number', e.target.value)}
        placeholder="Enter phone number"
      />
    </div>
  )
}

function AddressDisplay({ address }) {
  if (!address) {
    return (
      <p className="text-sm text-slate-500 py-3">
        Address details have not been added.
      </p>
    )
  }

  const line = [
    address.address_details,
    address.area,
    address.city,
    address.state,
    address.zip_code,
    address.country,
  ].filter(Boolean).join(', ')

  return (
    <div className="text-sm text-slate-700 space-y-2">
      <p className="leading-6">{line || '—'}</p>
      {address.phone_number && (
        <p className="text-slate-500 flex items-center gap-2">
          <Phone size={14} />
          {address.phone_number}
        </p>
      )}
    </div>
  )
}

function EmployeeDetails() {
  const { employeeId } = useParams()
  const navigate = useNavigate()

  const [employee, setEmployee] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [modal, setModal] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const [profileForm, setProfileForm] = useState(EMPTY_PROFILE)
  const [bankForm, setBankForm] = useState(EMPTY_BANK)
  const [currentAddress, setCurrentAddress] = useState(EMPTY_ADDRESS)
  const [permanentAddress, setPermanentAddress] = useState(EMPTY_ADDRESS)
  const [sameAsCurrent, setSameAsCurrent] = useState(false)

  const loadEmployee = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.post('admin/profile', { id: employeeId })
      const data = getData(response)
      const profile = data.profile ?? data

      setEmployee(data)

      setProfileForm({
        first_name: profile.first_name ?? '',
        last_name: profile.last_name ?? '',
        name: data.name ?? profile.name ?? '',
        email: data.email ?? profile.email ?? '',
        personal_email: profile.personal_email ?? '',
        gander: profile.gander ?? profile.gender ?? '',
        marital_status: profile.marital_status ?? '',
        contact_number: profile.contact_number ?? '',
        emergency_contact: profile.emergency_contact ?? '',
        date_of_birth: profile.date_of_birth ?? '',
        joining_date: profile.joining_date ?? '',
        department_name: profile.department_name ?? profile.department?.name ?? '',
        designation_name: profile.designation_name ?? profile.designation?.name ?? '',
        employment_status_name:
          profile.employment_status_name ??
          profile.employment_status?.name ??
          '',
        religion: profile.religion ?? '',
        sallery: profile.sallery ?? profile.salary ?? '',
        about_me: profile.about_me ?? '',
      })

      setBankForm(data.bank_details ?? EMPTY_BANK)
      setCurrentAddress(data.current_address ?? EMPTY_ADDRESS)
      setPermanentAddress(data.permanent_address ?? EMPTY_ADDRESS)
      setSameAsCurrent(false)
    } catch (err) {
      setError(
        err?.response?.data?.message ??
        err?.message ??
        'Unable to load employee details.'
      )
    } finally {
      setLoading(false)
    }
  }, [employeeId])

  useEffect(() => {
    loadEmployee()
  }, [loadEmployee])

  const openModal = (name) => {
    setFormError('')
    setNotice('')
    setModal(name)
  }

  const closeModal = () => {
    if (!saving) {
      setModal('')
      setFormError('')
    }
  }

  const handleProfileChange = (event) => {
    const { name, value } = event.target
    setProfileForm((old) => ({ ...old, [name]: value }))
  }

  const handleBankChange = (event) => {
    const { name, value } = event.target
    setBankForm((old) => ({ ...old, [name]: value }))
  }

  const handleCurrentAddressChange = (field, value) => {
    setCurrentAddress((old) => ({ ...old, [field]: value }))
  }

  const handlePermanentAddressChange = (field, value) => {
    setPermanentAddress((old) => ({ ...old, [field]: value }))
  }

  const handleSameAddress = (checked) => {
    setSameAsCurrent(checked)
    if (checked) {
      setPermanentAddress({ ...currentAddress })
    }
  }

  const saveProfile = async (event) => {
    event.preventDefault()

    try {
      setSaving(true)
      setFormError('')

      if (USE_MOCK_API) {
        await saveMockProfile(employeeId, profileForm)
      } else {
        throw new Error(
          'Live profile update endpoint must be confirmed with the backend developer.'
        )
      }

      setEmployee((old) => ({
        ...old,
        ...profileForm,
        profile: { ...(old.profile ?? {}), ...profileForm },
      }))

      setNotice('Personal details updated successfully.')
      setModal('')
    } catch (err) {
      setFormError(err.message ?? 'Unable to update personal details.')
    } finally {
      setSaving(false)
    }
  }

  const saveBank = async (event) => {
    event.preventDefault()

    try {
      setSaving(true)
      setFormError('')

      if (USE_MOCK_API) {
        await saveMockBank(employeeId, bankForm)
      } else {
        throw new Error(
          'Live bank details endpoint must be confirmed with the backend developer.'
        )
      }

      setEmployee((old) => ({ ...old, bank_details: bankForm }))
      setNotice('Bank details saved successfully.')
      setModal('')
    } catch (err) {
      setFormError(err.message ?? 'Unable to save bank details.')
    } finally {
      setSaving(false)
    }
  }

  const saveAddress = async (event) => {
    event.preventDefault()

    try {
      setSaving(true)
      setFormError('')

      const finalPermanentAddress = sameAsCurrent
        ? { ...currentAddress }
        : { ...permanentAddress }

      if (USE_MOCK_API) {
        await saveMockAddresses(
          employeeId,
          currentAddress,
          finalPermanentAddress
        )
      } else {
        throw new Error(
          'Live address endpoints must be confirmed with the backend developer.'
        )
      }

      setPermanentAddress(finalPermanentAddress)
      setEmployee((old) => ({
        ...old,
        current_address: currentAddress,
        permanent_address: finalPermanentAddress,
      }))

      setNotice('Address details saved successfully.')
      setModal('')
    } catch (err) {
      setFormError(err.message ?? 'Unable to save address details.')
    } finally {
      setSaving(false)
    }
  }

  const profile = employee?.profile ?? employee
  const name =
    employee?.name ??
    [profile?.first_name, profile?.last_name].filter(Boolean).join(' ') ??
    'Employee'

  const status =
    profile?.status ??
    profile?.employment_status_name ??
    profile?.employment_status?.name ??
    '—'

  const designation =
    profile?.designation_name ??
    profile?.designation?.name ??
    '—'

  const email = employee?.email ?? profile?.email
  const phone = profile?.contact_number
  const employeeCode = employee?.employee_id ?? '—'
  const image = profile?.profile_image ?? profile?.image ?? ''

  const actionButton = (label, onClick, icon = Pencil) => {
    const Icon = icon
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-50"
      >
        <Icon size={14} />
        {label}
      </button>
    )
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-10 w-48 bg-slate-100 rounded-lg animate-pulse" />
        <div className="h-48 bg-slate-100 rounded-2xl animate-pulse" />
        <div className="h-64 bg-slate-100 rounded-2xl animate-pulse" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => navigate('/admin/employees')}
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft size={17} />
          Back to Employees
        </button>
        <div className="bg-red-50 border border-red-200 rounded-xl p-5 flex items-start gap-3 text-red-700">
          <AlertCircle size={20} />
          <div className="flex-1">
            <p className="font-semibold">Unable to load employee</p>
            <p className="text-sm mt-1">{error}</p>
          </div>
          <button
            type="button"
            onClick={loadEmployee}
            className="inline-flex items-center gap-1 text-sm font-medium"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!employee) {
    return <p className="text-slate-600">Employee record not found.</p>
  }

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate('/admin/employees')}
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 mb-4"
        >
          <ArrowLeft size={17} />
          Back to Employees
        </button>

        <h1 className="text-2xl font-bold text-slate-800">Employee Details</h1>
        <p className="text-sm text-slate-500 mt-1">
          View and manage employee profile and employment information.
        </p>
      </div>

      {notice && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {notice}
          <button type="button" onClick={() => setNotice('')}>
            <X size={16} />
          </button>
        </div>
      )}

      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center overflow-hidden text-3xl font-semibold flex-shrink-0">
            {image ? (
              <img src={image} alt={name} className="w-full h-full object-cover" />
            ) : (
              name.charAt(0).toUpperCase()
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-slate-800">{name}</h2>
            <p className="text-sm text-slate-500 mt-1">{designation}</p>
            <p className="text-sm text-slate-500 mt-1">{employeeCode}</p>
            <span className="inline-flex mt-3 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
              {status}
            </span>
          </div>

          <div className="flex flex-col gap-2 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <Mail size={16} />
              <span className="break-all">{email || '—'}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone size={16} />
              <span>{phone || '—'}</span>
            </div>
          </div>
        </div>
      </section>

      <SectionCard
        title="Personal Details"
        subtitle="Employee personal and employment information"
        icon={UserRound}
        action={actionButton('Edit', () => openModal('profile'))}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <DetailItem label="First Name" value={profile?.first_name} icon={UserRound} />
          <DetailItem label="Last Name" value={profile?.last_name} icon={UserRound} />
          <DetailItem label="User Name" value={employee?.name} icon={UserRound} />
          <DetailItem label="Email" value={email} icon={Mail} />
          <DetailItem label="Personal Email" value={profile?.personal_email} icon={Mail} />
          <DetailItem label="Gender" value={profile?.gander ?? profile?.gender} icon={UserRound} />
          <DetailItem label="Marital Status" value={profile?.marital_status} icon={UserRound} />
          <DetailItem label="Contact Number" value={phone} icon={Phone} />
          <DetailItem label="Emergency Contact" value={profile?.emergency_contact} icon={Phone} />
          <DetailItem label="Date of Birth" value={profile?.date_of_birth} icon={CalendarDays} />
          <DetailItem label="Joining Date" value={profile?.joining_date} icon={CalendarDays} />
          <DetailItem label="Department" value={profile?.department_name ?? profile?.department?.name} icon={Building2} />
          <DetailItem label="Designation" value={designation} icon={BriefcaseBusiness} />
          <DetailItem label="Employment Status" value={status} icon={BriefcaseBusiness} />
          <DetailItem label="Religion" value={profile?.religion} icon={UserRound} />
          <DetailItem label="Salary" value={profile?.sallery ?? profile?.salary} icon={CreditCard} />
          <DetailItem label="About Me" value={profile?.about_me} icon={FileText} />
        </div>
      </SectionCard>

      <SectionCard title="Attendance" subtitle="Employee attendance records" icon={Clock3}>
        <div className="py-7 text-center text-sm text-slate-500">
          Attendance records will appear here when the Attendance API is connected.
        </div>
      </SectionCard>

      <SectionCard title="Leave" subtitle="Employee leave information" icon={CalendarDays}>
        <div className="py-7 text-center text-sm text-slate-500">
          Leave details will appear here when the Leave API is connected.
        </div>
      </SectionCard>

      <SectionCard title="Payslip" subtitle="Employee salary slips" icon={FileText}>
        <div className="py-7 text-center text-sm text-slate-500">
          Payslip records will appear here when the Payroll API is connected.
        </div>
      </SectionCard>

      <SectionCard
        title="Bank Details"
        subtitle="Employee bank account information"
        icon={CreditCard}
        action={actionButton(
          bankForm.bank_name ? 'Edit' : 'Add',
          () => openModal('bank'),
          bankForm.bank_name ? Pencil : Plus
        )}
      >
        {bankForm.bank_name ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <DetailItem label="Bank Name" value={bankForm.bank_name} icon={Building2} />
            <DetailItem label="Bank Code" value={bankForm.bank_code} icon={CreditCard} />
            <DetailItem label="Account Title" value={bankForm.account_title} icon={FileText} />
            <DetailItem label="Branch Name" value={bankForm.branch_name} icon={Building2} />
            <DetailItem label="Account Holder Name" value={bankForm.account_holder_name} icon={UserRound} />
            <DetailItem label="Account Number" value={bankForm.account_number} icon={CreditCard} />
            <DetailItem label="Tax Payer ID" value={bankForm.tax_payer_id} icon={FileText} />
          </div>
        ) : (
          <div className="py-7 text-center text-sm text-slate-500">
            Bank details have not been added.
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Address Details"
        subtitle="Permanent and current address"
        icon={MapPin}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-slate-700">Permanent Address</h3>
              {actionButton(
                permanentAddress.address_details ? 'Edit' : 'Add',
                () => openModal('address'),
                permanentAddress.address_details ? Pencil : Plus
              )}
            </div>
            <AddressDisplay address={permanentAddress} />
          </div>

          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-slate-700">Current Address</h3>
              {actionButton(
                currentAddress.address_details ? 'Edit' : 'Add',
                () => openModal('address'),
                currentAddress.address_details ? Pencil : Plus
              )}
            </div>
            <AddressDisplay address={currentAddress} />
          </div>
        </div>
      </SectionCard>

      {modal === 'profile' && (
        <Modal title="Edit Personal Details" onClose={closeModal} wide>
          <form onSubmit={saveProfile}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField label="First Name" name="first_name" value={profileForm.first_name} onChange={handleProfileChange} required />
              <InputField label="Last Name" name="last_name" value={profileForm.last_name} onChange={handleProfileChange} required />
              <InputField label="User Name" name="name" value={profileForm.name} onChange={handleProfileChange} required />
              <InputField label="Email" name="email" type="email" value={profileForm.email} onChange={handleProfileChange} required />
              <InputField label="Personal Email" name="personal_email" type="email" value={profileForm.personal_email} onChange={handleProfileChange} />
              <InputField label="Gender" name="gander" value={profileForm.gander} onChange={handleProfileChange} />
              <InputField label="Marital Status" name="marital_status" value={profileForm.marital_status} onChange={handleProfileChange} />
              <InputField label="Contact Number" name="contact_number" value={profileForm.contact_number} onChange={handleProfileChange} />
              <InputField label="Emergency Contact Number" name="emergency_contact" value={profileForm.emergency_contact} onChange={handleProfileChange} />
              <InputField label="Date of Birth" name="date_of_birth" type="date" value={profileForm.date_of_birth} onChange={handleProfileChange} />
              <InputField label="Joining Date" name="joining_date" type="date" value={profileForm.joining_date} onChange={handleProfileChange} />
              <InputField label="Department" name="department_name" value={profileForm.department_name} onChange={handleProfileChange} />
              <InputField label="Designation" name="designation_name" value={profileForm.designation_name} onChange={handleProfileChange} />
              <InputField label="Employment Status" name="employment_status_name" value={profileForm.employment_status_name} onChange={handleProfileChange} />
              <InputField label="Religion" name="religion" value={profileForm.religion} onChange={handleProfileChange} />
              <InputField label="Salary" name="sallery" type="number" value={profileForm.sallery} onChange={handleProfileChange} />
              <InputField label="About Me" name="about_me" type="textarea" value={profileForm.about_me} onChange={handleProfileChange} full />
            </div>
            {formError && <p className="text-sm text-red-600 mt-4">{formError}</p>}
            <ModalActions onCancel={closeModal} saving={saving} />
          </form>
        </Modal>
      )}

      {modal === 'bank' && (
        <Modal title="Add Bank Details" onClose={closeModal} wide>
          <form onSubmit={saveBank}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField label="Bank Name" name="bank_name" value={bankForm.bank_name} onChange={handleBankChange} placeholder="Add bank name" required />
              <InputField label="Bank Code" name="bank_code" value={bankForm.bank_code} onChange={handleBankChange} placeholder="Add bank code" />
              <InputField label="Account Title" name="account_title" value={bankForm.account_title} onChange={handleBankChange} placeholder="Add account title" />
              <InputField label="Branch Name" name="branch_name" value={bankForm.branch_name} onChange={handleBankChange} placeholder="Add branch name" />
              <InputField label="Account Holder Name" name="account_holder_name" value={bankForm.account_holder_name} onChange={handleBankChange} placeholder="Add account holder name" required />
              <InputField label="Account Number" name="account_number" value={bankForm.account_number} onChange={handleBankChange} placeholder="Add account number" required />
              <InputField label="Tax Payer ID" name="tax_payer_id" value={bankForm.tax_payer_id} onChange={handleBankChange} placeholder="Add tax payer id" />
            </div>
            {formError && <p className="text-sm text-red-600 mt-4">{formError}</p>}
            <ModalActions onCancel={closeModal} saving={saving} label="Save" />
          </form>
        </Modal>
      )}

      {modal === 'address' && (
        <Modal title="Add Address Details" onClose={closeModal} wide>
          <form onSubmit={saveAddress}>
            <h3 className="text-sm font-semibold text-slate-800 mb-4">Current Address</h3>
            <AddressFields
              address={currentAddress}
              onChange={handleCurrentAddressChange}
              prefix="current"
            />

            <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sameAsCurrent}
                  onChange={(event) => handleSameAddress(event.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>
                  <span className="block text-sm font-semibold text-slate-800">
                    Same as Current Address
                  </span>
                  <span className="block text-xs text-slate-500 mt-1">
                    Check this if the permanent address is the same as the current address.
                  </span>
                </span>
              </label>
            </div>

            {!sameAsCurrent && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">Permanent Address</h3>
                <AddressFields
                  address={permanentAddress}
                  onChange={handlePermanentAddressChange}
                  prefix="permanent"
                />
              </div>
            )}

            {sameAsCurrent && (
              <div className="mt-4 rounded-lg bg-emerald-50 border border-emerald-100 p-3 text-sm text-emerald-700 flex items-center gap-2">
                <Copy size={16} />
                Permanent address will be saved same as current address.
              </div>
            )}

            {formError && <p className="text-sm text-red-600 mt-4">{formError}</p>}
            <ModalActions onCancel={closeModal} saving={saving} label="Save Address" />
          </form>
        </Modal>
      )}
    </div>
  )
}

export default EmployeeDetails

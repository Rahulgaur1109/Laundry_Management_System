import { useMemo, useState } from 'react'
import {
  Bell,
  Save,
  Settings2,
  ShieldCheck,
  Store,
  Trash2,
  UserRoundCog,
} from 'lucide-react'
import Card from '../components/ui/Card'
import { useAppContext } from '../context/AppContext'
import { formatCurrency } from '../utils/formatters'

const Settings = () => {
  const {
    settings,
    staff,
    services,
    updateBusinessProfile,
    updateNotificationSettings,
    updateAISettings,
    updateSettings,
    upsertService,
    deleteService,
    addToast,
  } = useAppContext()

  const [profileDraft, setProfileDraft] = useState(settings.businessProfile)
  const [receiptDraft, setReceiptDraft] = useState(settings.receiptTemplate)
  const [newService, setNewService] = useState({ name: '', price: '', unit: 'item', icon: 'Shirt', category: 'Daily Wear' })

  const featureEntries = useMemo(() => Object.entries(settings.ai.features), [settings.ai.features])

  const saveProfile = () => {
    updateBusinessProfile(profileDraft)
    addToast('Business profile updated', 'success')
  }

  const saveReceiptTemplate = () => {
    updateSettings({ receiptTemplate: receiptDraft })
    addToast('Receipt template saved', 'success')
  }

  const addService = () => {
    if (!newService.name || !newService.price) {
      addToast('Service name and price are required', 'warning')
      return
    }

    upsertService({
      ...newService,
      price: Number(newService.price),
      description: `${newService.name} service`,
    })
    setNewService({ name: '', price: '', unit: 'item', icon: 'Shirt', category: 'Daily Wear' })
    addToast('Service added', 'success')
  }

  const updateServicePrice = (service, nextPrice) => {
    upsertService({ ...service, price: Number(nextPrice) || service.price })
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4">
        <Card>
          <div className="mb-3 flex items-center gap-2">
            <Store className="h-4 w-4 text-indigo-500" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Business Profile</h3>
          </div>

          <div className="space-y-2">
            <input
              value={profileDraft.name}
              onChange={(event) => setProfileDraft((current) => ({ ...current, name: event.target.value }))}
              placeholder="Business name"
              className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            />
            <textarea
              value={profileDraft.address}
              onChange={(event) => setProfileDraft((current) => ({ ...current, address: event.target.value }))}
              placeholder="Address"
              rows={3}
              className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            />
            <input
              value={profileDraft.gstNumber}
              onChange={(event) => setProfileDraft((current) => ({ ...current, gstNumber: event.target.value }))}
              placeholder="GST Number"
              className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
            />
            <div className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700">
              <label className="cursor-pointer text-indigo-500">
                Upload Logo (mock)
                <input
                  type="file"
                  className="hidden"
                  onChange={(event) => {
                    const fileName = event.target.files?.[0]?.name || ''
                    setProfileDraft((current) => ({ ...current, logo: fileName }))
                  }}
                />
              </label>
              <p className="mt-1 text-xs text-slate-500">{profileDraft.logo || 'No logo selected'}</p>
            </div>
            <button
              type="button"
              onClick={saveProfile}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-500 px-3 py-2 text-sm font-medium text-white"
            >
              <Save className="h-4 w-4" />
              Save Profile
            </button>
          </div>
        </Card>
      </div>

      <Card>
        <div className="mb-3 flex items-center gap-2">
          <Settings2 className="h-4 w-4 text-indigo-500" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Service Catalogue Editor</h3>
        </div>

        <div className="grid gap-3 md:grid-cols-5">
          <input
            value={newService.name}
            onChange={(event) => setNewService((current) => ({ ...current, name: event.target.value }))}
            placeholder="Service name"
            className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          />
          <input
            value={newService.price}
            onChange={(event) => setNewService((current) => ({ ...current, price: event.target.value }))}
            placeholder="Price"
            type="number"
            className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          />
          <input
            value={newService.unit}
            onChange={(event) => setNewService((current) => ({ ...current, unit: event.target.value }))}
            placeholder="Unit"
            className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          />
          <input
            value={newService.icon}
            onChange={(event) => setNewService((current) => ({ ...current, icon: event.target.value }))}
            placeholder="Icon key"
            className="rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
          />
          <button
            type="button"
            onClick={addService}
            className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white dark:bg-slate-100 dark:text-slate-900"
          >
            Add Service
          </button>
        </div>

        <div className="mt-3 overflow-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.14em] text-slate-500">
              <tr>
                <th className="px-2 py-2">Service</th>
                <th className="px-2 py-2">Price</th>
                <th className="px-2 py-2">Unit</th>
                <th className="px-2 py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service.id} className="border-t border-slate-200 dark:border-slate-700">
                  <td className="px-2 py-2 font-medium text-slate-900 dark:text-slate-100">{service.name}</td>
                  <td className="px-2 py-2">
                    <input
                      type="number"
                      defaultValue={service.price}
                      onBlur={(event) => updateServicePrice(service, event.target.value)}
                      className="w-28 rounded-md border border-slate-300 bg-transparent px-2 py-1 dark:border-slate-700"
                    />
                  </td>
                  <td className="px-2 py-2 text-slate-700 dark:text-slate-300">{service.unit}</td>
                  <td className="px-2 py-2">
                    <button
                      type="button"
                      onClick={() => {
                        deleteService(service.id)
                        addToast('Service removed', 'warning')
                      }}
                      className="rounded-md border border-red-300 bg-red-500/10 p-1.5 text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center gap-2">
            <Bell className="h-4 w-4 text-indigo-500" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Notification Preferences</h3>
          </div>

          <div className="space-y-2 text-sm">
            {Object.entries(settings.notificationPreferences).map(([key, enabled]) => (
              <label key={key} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700">
                <span className="capitalize text-slate-700 dark:text-slate-200">{key.replace(/([A-Z])/g, ' $1')}</span>
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(event) => updateNotificationSettings({ [key]: event.target.checked })}
                  className="h-4 w-4 accent-indigo-500"
                />
              </label>
            ))}
          </div>
        </Card>

        <Card>
          <div className="mb-3 flex items-center gap-2">
            <UserRoundCog className="h-4 w-4 text-indigo-500" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Staff Accounts (Mock)</h3>
          </div>
          <div className="space-y-2">
            {staff.map((member) => (
              <div key={member.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700">
                <div>
                  <p className="font-medium text-slate-900 dark:text-slate-100">{member.name}</p>
                  <p className="text-slate-500 dark:text-slate-400">{member.shift}</p>
                </div>
                <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-xs font-semibold text-indigo-500">{member.role}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <div className="mb-3 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-indigo-500" />
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">AI Settings</h3>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <label className="space-y-1 text-sm">
            <span className="text-slate-600 dark:text-slate-300">AI Personality</span>
            <select
              value={settings.ai.personality}
              onChange={(event) => updateAISettings({ personality: event.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700"
            >
              <option>Professional</option>
              <option>Friendly</option>
              <option>Concise</option>
            </select>
          </label>

          <label className="space-y-1 text-sm">
            <span className="text-slate-600 dark:text-slate-300">AI Language</span>
            <select
              value={settings.ai.language}
              onChange={(event) => updateAISettings({ language: event.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700"
            >
              <option>English</option>
              <option>Hindi</option>
              <option>Regional</option>
            </select>
          </label>

          <label className="space-y-1 text-sm">
            <span className="text-slate-600 dark:text-slate-300">Receipt Template</span>
            <button
              type="button"
              onClick={saveReceiptTemplate}
              className="w-full rounded-lg bg-indigo-500 px-3 py-2 text-sm font-medium text-white"
            >
              Save Template
            </button>
          </label>
        </div>

        <textarea
          value={receiptDraft}
          onChange={(event) => setReceiptDraft(event.target.value)}
          rows={3}
          className="mt-3 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm dark:border-slate-700"
        />

        <div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
          {featureEntries.map(([featureKey, enabled]) => (
            <label key={featureKey} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700">
              <span className="text-slate-700 dark:text-slate-200">{featureKey.replace(/([A-Z])/g, ' $1')}</span>
              <input
                type="checkbox"
                checked={enabled}
                onChange={(event) =>
                  updateAISettings({
                    features: {
                      [featureKey]: event.target.checked,
                    },
                  })
                }
                className="h-4 w-4 accent-indigo-500"
              />
            </label>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="mb-2 text-base font-semibold text-slate-900 dark:text-slate-100">Current Price Snapshot</h3>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Most premium service right now is <strong>{services[0]?.name}</strong> at {formatCurrency(services[0]?.price || 0)}.
        </p>
      </Card>
    </div>
  )
}

export default Settings

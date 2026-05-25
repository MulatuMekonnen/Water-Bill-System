'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaCog, 
  FaSave, 
  FaDollarSign, 
  FaPercentage, 
  FaEnvelope, 
  FaPhone,
  FaBuilding,
  FaGlobe
} from 'react-icons/fa'
import axios from 'axios'
import toast from 'react-hot-toast'
import LoadingSpinner from '@/components/common/LoadingSpinner'

export default function SettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [settings, setSettings] = useState({
    company: {
      name: '',
      email: '',
      phone: '',
      address: '',
      website: ''
    },
    tariffs: [
      { min: 0, max: 50, rate: 1.50 },
      { min: 51, max: 100, rate: 2.00 },
      { min: 101, max: 200, rate: 2.50 },
      { min: 201, max: 999999, rate: 3.00 }
    ],
    billing: {
      dueDays: 15,
      latePenalty: 5,
      taxRate: 10,
      sewerRate: 0.5
    },
    notifications: {
      emailEnabled: true,
      smsEnabled: false,
      dueReminder: true,
      paymentConfirmation: true
    }
  })

  useEffect(() => {
    fetchSettings()
  }, [])

 const fetchSettings = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) return

    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    const response = await axios.get('/api/settings')
    
    if (response.data.success) {
      const data = response.data.data
      setSettings({
        company: data.company || {
          name: '',
          email: '',
          phone: '',
          address: '',
          website: ''
        },
        tariffs: data.tariffs || [
          { min: 0, max: 50, rate: 1.50 },
          { min: 51, max: 100, rate: 2.00 },
          { min: 101, max: 200, rate: 2.50 },
          { min: 201, max: 999999, rate: 3.00 }
        ],
        billing: data.billing || {
          dueDays: 15,
          latePenalty: 5,
          taxRate: 10,
          sewerRate: 0.5
        },
        notifications: data.notifications || {
          emailEnabled: true,
          smsEnabled: false,
          dueReminder: true,
          paymentConfirmation: true
        }
      })
    }
  } catch (error) {
    console.error('Error fetching settings:', error)
    // Keep default settings
    toast.error('Failed to load settings, using defaults')
  } finally {
    setLoading(false)
  }
}
  const saveSettings = async () => {
    setSaving(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) return

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      await axios.put('/api/settings', settings)
      
      toast.success('Settings saved successfully!')
    } catch (error) {
      console.error('Error saving settings:', error)
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const updateTariff = (index, field, value) => {
    const newTariffs = [...settings.tariffs]
    newTariffs[index][field] = parseFloat(value)
    setSettings({ ...settings, tariffs: newTariffs })
  }

  const updateCompany = (field, value) => {
    setSettings({
      ...settings,
      company: { ...settings.company, [field]: value }
    })
  }

  const updateBilling = (field, value) => {
    setSettings({
      ...settings,
      billing: { ...settings.billing, [field]: parseFloat(value) }
    })
  }

  const updateNotification = (field, value) => {
    setSettings({
      ...settings,
      notifications: { ...settings.notifications, [field]: value }
    })
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-orange-100 rounded-lg">
              <FaCog className="text-2xl text-orange-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">System Settings</h1>
              <p className="text-gray-600 mt-1">Configure system preferences and tariffs</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Company Settings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <FaBuilding className="text-blue-600" />
              Company Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company Name
                </label>
                <input
                  type="text"
                  value={settings.company.name}
                  onChange={(e) => updateCompany('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Water Utility Company"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={settings.company.email}
                    onChange={(e) => updateCompany('email', e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="support@waterbill.com"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <FaPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    value={settings.company.phone}
                    onChange={(e) => updateCompany('phone', e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="+1-800-123-4567"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Website
                </label>
                <div className="relative">
                  <FaGlobe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={settings.company.website}
                    onChange={(e) => updateCompany('website', e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="www.waterbill.com"
                  />
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address
                </label>
                <textarea
                  value={settings.company.address}
                  onChange={(e) => updateCompany('address', e.target.value)}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Company address"
                />
              </div>
            </div>
          </motion.div>

           {/* Tariff Settings */}
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 0.1 }}
  className="bg-white rounded-lg shadow-md p-6"
>
  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
    <FaDollarSign className="text-green-600" />
    Water Tariff Rates
  </h2>
  <div className="overflow-x-auto">
    <table className="min-w-full">
      <thead className="bg-gray-50">
        <tr>
          <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Range (m³)</th>
          <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Rate per m³ ($)</th>
        </tr>
      </thead>
      <tbody>
        {settings.tariffs && settings.tariffs.length > 0 ? (
          settings.tariffs.map((tariff, index) => (
            <tr key={index} className="border-t">
              <td className="px-4 py-2 text-sm">
                {tariff.min} - {tariff.max === 999999 ? 'above' : tariff.max}
              </td>
              <td className="px-4 py-2">
                <input
                  type="number"
                  step="0.01"
                  value={tariff.rate}
                  onChange={(e) => updateTariff(index, 'rate', e.target.value)}
                  className="w-24 px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </td>
            </tr>
          ))
        ) : (
          <tr className="border-t">
            <td colSpan="2" className="px-4 py-8 text-center text-gray-500">
              No tariff data available. Add tariffs below.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
  <div className="mt-4 text-sm text-gray-500">
    <p>Note: Rates are per cubic meter (m³) of water consumed.</p>
  </div>
</motion.div>

          {/* Billing Settings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <FaPercentage className="text-purple-600" />
              Billing Configuration
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bill Due Days
                </label>
                <input
                  type="number"
                  value={settings.billing.dueDays}
                  onChange={(e) => updateBilling('dueDays', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">Days after bill generation</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Late Penalty (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={settings.billing.latePenalty}
                  onChange={(e) => updateBilling('latePenalty', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tax Rate (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={settings.billing.taxRate}
                  onChange={(e) => updateBilling('taxRate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sewer Rate ($ per m³)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={settings.billing.sewerRate}
                  onChange={(e) => updateBilling('sewerRate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </motion.div>

          {/* Notification Settings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <h2 className="text-xl font-semibold mb-4">Notification Preferences</h2>
            <div className="space-y-3">
              <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer">
                <span className="text-sm">Enable Email Notifications</span>
                <input
                  type="checkbox"
                  checked={settings.notifications.emailEnabled}
                  onChange={(e) => updateNotification('emailEnabled', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
              </label>
              <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer">
                <span className="text-sm">Enable SMS Notifications</span>
                <input
                  type="checkbox"
                  checked={settings.notifications.smsEnabled}
                  onChange={(e) => updateNotification('smsEnabled', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
              </label>
              <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer">
                <span className="text-sm">Send Due Date Reminders</span>
                <input
                  type="checkbox"
                  checked={settings.notifications.dueReminder}
                  onChange={(e) => updateNotification('dueReminder', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
              </label>
              <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer">
                <span className="text-sm">Send Payment Confirmations</span>
                <input
                  type="checkbox"
                  checked={settings.notifications.paymentConfirmation}
                  onChange={(e) => updateNotification('paymentConfirmation', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
              </label>
            </div>
          </motion.div>

          {/* Save Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex justify-end"
          >
            <button
              onClick={saveSettings}
              disabled={saving}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-50"
            >
              <FaSave />
              {saving ? 'Saving...' : 'Save All Settings'}
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
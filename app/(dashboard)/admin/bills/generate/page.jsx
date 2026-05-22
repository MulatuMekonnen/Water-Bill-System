'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import axios from 'axios'
import toast from 'react-hot-toast'
import Link from 'next/link'
import { FaFileInvoice, FaArrowLeft, FaCalendarAlt, FaUsers, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa'

export default function GenerateBillsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [customers, setCustomers] = useState([])
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      const response = await axios.get('/api/customers')
      setCustomers(response.data.data || [])
    } catch (error) {
      console.error('Error fetching customers:', error)
      toast.error('Failed to load customers')
    }
  }

  const generateBills = async () => {
    if (!window.confirm(`Generate bills for ${selectedMonth}/${selectedYear}? This will create bills for all active customers.`)) {
      return
    }

    setGenerating(true)
    try {
      const response = await axios.post('/api/bills/generate-all', {
        month: selectedMonth,
        year: selectedYear
      })
      
      if (response.data.success) {
        toast.success(`${response.data.count} bills generated successfully!`)
        router.push('/admin/bills')
      }
    } catch (error) {
      console.error('Error generating bills:', error)
      toast.error(error.response?.data?.message || 'Failed to generate bills')
    } finally {
      setGenerating(false)
    }
  }

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i)

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/admin/bills" className="text-blue-600 hover:text-blue-700 flex items-center gap-2 mb-4">
            <FaArrowLeft className="text-sm" />
            Back to Bills
          </Link>
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-green-100 rounded-lg">
              <FaFileInvoice className="text-2xl text-green-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Generate Monthly Bills</h1>
              <p className="text-gray-600 mt-1">Generate bills for all customers</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaUsers className="text-2xl text-blue-600" />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm mb-1">Total Customers</h3>
            <p className="text-2xl font-bold text-gray-900">{customers.length}</p>
            <p className="text-xs text-gray-400 mt-2">Bills will be generated for all active customers</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <FaCalendarAlt className="text-2xl text-purple-600" />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm mb-1">Billing Period</h3>
            <p className="text-2xl font-bold text-gray-900">{months[selectedMonth - 1]} {selectedYear}</p>
            <p className="text-xs text-gray-400 mt-2">Select period for bill generation</p>
          </motion.div>
        </div>

        {/* Generation Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-lg shadow-md p-6"
        >
          <h2 className="text-xl font-semibold mb-6">Bill Generation Settings</h2>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Month Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Month *
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {months.map((month, index) => (
                    <option key={index} value={index + 1}>
                      {month}
                    </option>
                  ))}
                </select>
              </div>

              {/* Year Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Year *
                </label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Info Box */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <FaExclamationTriangle className="text-yellow-600 mt-0.5" />
                <div>
                  <p className="text-sm text-yellow-800 font-medium">Important Notes:</p>
                  <ul className="text-sm text-yellow-700 mt-1 list-disc list-inside">
                    <li>Bills will be generated based on current meter readings</li>
                    <li>Customers without meter readings will be skipped</li>
                    <li>Tariff rates will be applied automatically</li>
                    <li>This action cannot be undone</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Link
                href="/admin/bills"
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </Link>
              <button
                onClick={generateBills}
                disabled={generating || customers.length === 0}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2 disabled:opacity-50"
              >
                <FaCheckCircle />
                {generating ? 'Generating...' : 'Generate Bills'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
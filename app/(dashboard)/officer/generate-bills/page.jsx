'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { FaFileInvoice, FaCalendarAlt, FaUsers, FaCheckCircle, FaExclamationTriangle, FaSpinner, FaInfoCircle } from 'react-icons/fa'
import axios from 'axios'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function OfficerGenerateBills() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [customers, setCustomers] = useState([])
  const [customersWithReadings, setCustomersWithReadings] = useState(0)
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [checkingReadings, setCheckingReadings] = useState(false)

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      // Fetch customers
      const response = await axios.get('/api/officer/customers')
      const allCustomers = response.data.data || []
      setCustomers(allCustomers)
      
      // Check which customers have meter readings
      setCheckingReadings(true)
      let count = 0
      for (const customer of allCustomers) {
        try {
          const readingRes = await axios.get(`/api/meter-readings/latest?customerId=${customer.id}`)
          if (readingRes.data.data && readingRes.data.data.currentReading > 0) {
            count++
          }
        } catch (err) {
          // No reading found
        }
      }
      setCustomersWithReadings(count)
      setCheckingReadings(false)
    } catch (error) {
      console.error('Error fetching customers:', error)
      toast.error('Failed to load customers')
    } finally {
      setLoading(false)
    }
  }

  const generateBills = async () => {
    if (customersWithReadings === 0) {
      toast.error('No customers have meter readings. Please add meter readings first.')
      return
    }
    
    if (!window.confirm(`Generate bills for ${selectedMonth}/${selectedYear}?\n\nThis will create bills for ${customersWithReadings} customers who have meter readings.\n\nThis action cannot be undone.`)) {
      return
    }

    setGenerating(true)
    try {
      const token = localStorage.getItem('token')
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      const response = await axios.post('/api/bills/generate-all', {
        month: parseInt(selectedMonth),
        year: parseInt(selectedYear)
      })
      
      if (response.data.success) {
        const message = response.data.message || `${response.data.count} bills generated successfully!`
        toast.success(message)
        setTimeout(() => {
          router.push('/officer')
        }, 2000)
      } else {
        toast.error(response.data.message || 'Failed to generate bills')
      }
    } catch (error) {
      console.error('Error generating bills:', error)
      const errorMessage = error.response?.data?.message || 'Failed to generate bills'
      toast.error(errorMessage)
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

  if (loading) return <LoadingSpinner />

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/officer" className="text-green-600 hover:text-green-700 flex items-center gap-2 mb-4">
            ← Back to Dashboard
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaUsers className="text-2xl text-blue-600" />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm mb-1">Total Customers</h3>
            <p className="text-2xl font-bold text-gray-900">{customers.length}</p>
            <p className="text-xs text-gray-400 mt-2">Registered customers</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <FaFileInvoice className="text-2xl text-green-600" />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm mb-1">Ready for Billing</h3>
            <p className="text-2xl font-bold text-gray-900">
              {checkingReadings ? <FaSpinner className="animate-spin inline" /> : customersWithReadings}
            </p>
            <p className="text-xs text-gray-400 mt-2">Customers with meter readings</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <FaCalendarAlt className="text-2xl text-purple-600" />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm mb-1">Billing Period</h3>
            <p className="text-2xl font-bold text-gray-900">{months[selectedMonth - 1]} {selectedYear}</p>
            <p className="text-xs text-gray-400 mt-2">Selected period</p>
          </div>
        </div>

        {/* Info Box when no readings exist */}
        {customersWithReadings === 0 && !checkingReadings && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex items-start space-x-3">
              <FaInfoCircle className="text-yellow-600 mt-0.5" />
              <div>
                <p className="text-sm text-yellow-800 font-medium">No meter readings found</p>
                <p className="text-sm text-yellow-700 mt-1">
                  Please add meter readings for customers before generating bills.
                  <Link href="/officer/meter-reading" className="ml-2 underline font-medium">
                    Add meter readings →
                  </Link>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Generation Form */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-6">Bill Generation Settings</h2>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Month *
                </label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  {months.map((month, index) => (
                    <option key={index} value={index + 1}>
                      {month}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Year *
                </label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Warning Box */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <FaExclamationTriangle className="text-yellow-600 mt-0.5" />
                <div>
                  <p className="text-sm text-yellow-800 font-medium">Important Notes:</p>
                  <ul className="text-sm text-yellow-700 mt-1 list-disc list-inside">
                    <li>Bills will be generated based on latest meter readings</li>
                    <li>Customers without meter readings will be skipped</li>
                    <li>Only {customersWithReadings} out of {customers.length} customers have meter readings</li>
                    <li>Tariff rates will be applied automatically</li>
                    <li>This action cannot be undone</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Link
                href="/officer"
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </Link>
              <button
                onClick={generateBills}
                disabled={generating || customersWithReadings === 0}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {generating ? (
                  <>
                    <FaSpinner className="animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <FaCheckCircle />
                    Generate Bills
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
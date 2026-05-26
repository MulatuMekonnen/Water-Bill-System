'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { FaHandHoldingWater, FaSave, FaTimes, FaSearch, FaUser } from 'react-icons/fa'
import axios from 'axios'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function OfficerMeterReading() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const customerIdParam = searchParams.get('customer')
  
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [customers, setCustomers] = useState([])
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [formData, setFormData] = useState({
    previousReading: '',
    currentReading: '',
    readingDate: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    fetchCustomers()
  }, [])

  useEffect(() => {
    if (customerIdParam && customers.length > 0) {
      const customer = customers.find(c => c.id === customerIdParam)
      if (customer) {
        setSelectedCustomer(customer)
        // Get the latest meter reading
        fetchLatestReading(customer.id)
      }
    }
  }, [customers, customerIdParam])

  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      const response = await axios.get('/api/officer/customers')
      setCustomers(response.data.data || [])
    } catch (error) {
      console.error('Error fetching customers:', error)
      toast.error('Failed to load customers')
    } finally {
      setLoading(false)
    }
  }

const fetchLatestReading = async (customerId) => {
  try {
    const response = await axios.get(`/api/meter-readings/latest?customerId=${customerId}`)
    if (response.data.success && response.data.data) {
      const latestReading = response.data.data
      setFormData(prev => ({
        ...prev,
        previousReading: latestReading.currentReading
      }))
    } else {
      // No previous reading found, set previous reading to 0
      setFormData(prev => ({
        ...prev,
        previousReading: 0
      }))
    }
  } catch (error) {
    console.error('Error fetching latest reading:', error)
    // If no reading exists, set previous reading to 0
    setFormData(prev => ({
      ...prev,
      previousReading: 0
    }))
  }
}

  const handleCustomerSelect = (customerId) => {
    const customer = customers.find(c => c.id === customerId)
    setSelectedCustomer(customer)
    fetchLatestReading(customerId)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedCustomer) {
      toast.error('Please select a customer')
      return
    }

    setSubmitting(true)
    try {
      const token = localStorage.getItem('token')
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      await axios.post('/api/officer/meter-readings', {
        customerId: selectedCustomer.id,
        previousReading: parseFloat(formData.previousReading),
        currentReading: parseFloat(formData.currentReading),
        readingDate: formData.readingDate
      })
      
      toast.success('Meter reading recorded successfully!')
      router.push('/officer')
    } catch (error) {
      console.error('Error recording reading:', error)
      toast.error(error.response?.data?.message || 'Failed to record reading')
    } finally {
      setSubmitting(false)
    }
  }

  const consumption = formData.previousReading && formData.currentReading
    ? (parseFloat(formData.currentReading) - parseFloat(formData.previousReading)).toFixed(2)
    : 0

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
              <FaHandHoldingWater className="text-2xl text-green-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Record Meter Reading</h1>
              <p className="text-gray-600 mt-1">Enter monthly water meter readings</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg shadow-md p-6"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Customer Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Customer *
              </label>
              <div className="relative">
                <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <select
                  required
                  value={selectedCustomer?.id || ''}
                  onChange={(e) => handleCustomerSelect(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Select a customer</option>
                  {customers.map(customer => (
                    <option key={customer.id} value={customer.id}>
                      {customer.user.name} - {customer.meterNumber}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedCustomer && (
              <>
                {/* Customer Info */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold mb-2">Customer Information</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Name:</span> {selectedCustomer.user.name}
                    </div>
                    <div>
                      <span className="text-gray-500">Meter Number:</span> {selectedCustomer.meterNumber}
                    </div>
                    <div>
                      <span className="text-gray-500">Address:</span> {selectedCustomer.houseNumber}, {selectedCustomer.address}
                    </div>
                  </div>
                </div>

                {/* Reading Form */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Previous Reading (m³)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={formData.previousReading}
                      onChange={(e) => setFormData({ ...formData, previousReading: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="Previous reading"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Current Reading (m³)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={formData.currentReading}
                      onChange={(e) => setFormData({ ...formData, currentReading: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="Current reading"
                    />
                  </div>
                </div>

                {/* Consumption Display */}
                {formData.previousReading && formData.currentReading && (
                  <div className={`p-4 rounded-lg ${consumption > 0 ? 'bg-blue-50' : 'bg-yellow-50'}`}>
                    <p className="text-center">
                      <span className="font-semibold">Monthly Consumption:</span>{' '}
                      <span className="text-2xl font-bold text-blue-600">{consumption} m³</span>
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reading Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.readingDate}
                    onChange={(e) => setFormData({ ...formData, readingDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </>
            )}

            {/* Form Actions */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <Link
                href="/officer"
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center gap-2"
              >
                <FaTimes />
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting || !selectedCustomer}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2 disabled:opacity-50"
              >
                <FaSave />
                {submitting ? 'Recording...' : 'Record Reading'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
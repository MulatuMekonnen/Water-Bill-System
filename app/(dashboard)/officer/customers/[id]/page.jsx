'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  FaArrowLeft, 
  FaUser, 
  FaEnvelope, 
  FaPhone, 
  FaHome, 
  FaIdCard,
  FaFileInvoice,
  FaMoneyBillWave,
  FaTint,
  FaComment,
  FaWater,
  FaCalendarAlt
} from 'react-icons/fa'
import axios from 'axios'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function OfficerCustomerDetailPage({ params }) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [customer, setCustomer] = useState(null)
  const [meterReadings, setMeterReadings] = useState([])
  const [bills, setBills] = useState([])
  const [payments, setPayments] = useState([])

  useEffect(() => {
    fetchCustomerData()
  }, [params.id])

// Update the fetchCustomerData function in the customer detail page
const fetchCustomerData = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    
    // Fetch customer details
    const customerRes = await axios.get(`/api/customers/${params.id}`)
    setCustomer(customerRes.data.data)
    
    // Fetch meter readings (this endpoint exists)
    const readingsRes = await axios.get(`/api/meter-readings?customerId=${params.id}`)
    setMeterReadings(readingsRes.data.data || [])
    
    // Fetch bills with customer filter
    try {
      const billsRes = await axios.get(`/api/bills?customerId=${params.id}`)
      setBills(billsRes.data.data || [])
    } catch (billError) {
      console.log('No bills found for this customer')
      setBills([])
    }
    
    // Fetch payments with customer filter
    try {
      const paymentsRes = await axios.get(`/api/payments?customerId=${params.id}`)
      setPayments(paymentsRes.data.data || [])
    } catch (paymentError) {
      console.log('No payments found for this customer')
      setPayments([])
    }
    
  } catch (error) {
    console.error('Error fetching customer data:', error)
    toast.error('Failed to load customer details')
    router.push('/officer/customers')
  } finally {
    setLoading(false)
  }
}
  const handleAddReading = () => {
    router.push(`/officer/meter-reading?customer=${params.id}`)
  }

  if (loading) return <LoadingSpinner />
  if (!customer) return null

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0)
  const totalBills = bills.reduce((sum, b) => sum + b.totalAmount, 0)
  const balanceDue = totalBills - totalPaid

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/officer/customers" className="text-green-600 hover:text-green-700 flex items-center gap-2 mb-4">
            <FaArrowLeft className="text-sm" />
            Back to Customers
          </Link>
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <FaUser className="text-2xl text-green-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{customer.user.name}</h1>
                <p className="text-gray-600 mt-1">Customer Details</p>
              </div>
            </div>
            <button
              onClick={handleAddReading}
              className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
            >
              <FaWater />
              <span>Add Meter Reading</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Customer Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <FaUser className="text-green-600" />
              Customer Information
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <FaUser className="text-gray-400 w-5" />
                <div>
                  <p className="text-sm text-gray-500">Full Name</p>
                  <p className="font-medium">{customer.user.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FaEnvelope className="text-gray-400 w-5" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{customer.user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FaPhone className="text-gray-400 w-5" />
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-medium">{customer.user.phone || 'N/A'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FaHome className="text-gray-400 w-5" />
                <div>
                  <p className="text-sm text-gray-500">House Number</p>
                  <p className="font-medium">{customer.houseNumber}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FaIdCard className="text-gray-400 w-5" />
                <div>
                  <p className="text-sm text-gray-500">Meter Number</p>
                  <p className="font-mono font-medium">{customer.meterNumber}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FaIdCard className="text-gray-400 w-5" />
                <div>
                  <p className="text-sm text-gray-500">Account Number</p>
                  <p className="font-mono font-medium">{customer.accountNumber}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FaCalendarAlt className="text-gray-400 w-5" />
                <div>
                  <p className="text-sm text-gray-500">Connection Date</p>
                  <p className="font-medium">{new Date(customer.connectionDate).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Account Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <h2 className="text-xl font-semibold mb-4">Account Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Status</span>
                <span className={`px-2 py-1 rounded-full text-sm ${
                  customer.user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {customer.user.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Total Bills</span>
                <span className="font-semibold">${totalBills.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Total Paid</span>
                <span className="font-semibold text-green-600">${totalPaid.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-100 rounded-lg">
                <span className="text-gray-600">Balance Due</span>
                <span className={`font-semibold text-lg ${balanceDue > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  ${balanceDue.toLocaleString()}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <h2 className="text-xl font-semibold mb-4">Quick Stats</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <FaFileInvoice className="text-2xl text-blue-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Total Bills</p>
                <p className="text-2xl font-bold">{bills.length}</p>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <FaMoneyBillWave className="text-2xl text-green-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Payments</p>
                <p className="text-2xl font-bold">{payments.length}</p>
              </div>
              <div className="text-center p-3 bg-cyan-50 rounded-lg">
                <FaTint className="text-2xl text-cyan-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Meter Readings</p>
                <p className="text-2xl font-bold">{meterReadings.length}</p>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <FaComment className="text-2xl text-purple-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Complaints</p>
                <p className="text-2xl font-bold">{customer.complaints?.length || 0}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Recent Meter Readings */}
        {meterReadings.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6 bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Recent Meter Readings</h2>
              <button
                onClick={handleAddReading}
                className="text-sm text-green-600 hover:text-green-700"
              >
                + Add Reading
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium">Reading Date</th>
                    <th className="px-4 py-2 text-left text-sm font-medium">Previous (m³)</th>
                    <th className="px-4 py-2 text-left text-sm font-medium">Current (m³)</th>
                    <th className="px-4 py-2 text-left text-sm font-medium">Consumption (m³)</th>
                    <th className="px-4 py-2 text-left text-sm font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {meterReadings.slice(0, 10).map((reading) => (
                    <tr key={reading.id} className="border-t">
                      <td className="px-4 py-2 text-sm">{new Date(reading.readingDate).toLocaleDateString()}</td>
                      <td className="px-4 py-2 text-sm">{reading.previousReading}</td>
                      <td className="px-4 py-2 text-sm">{reading.currentReading}</td>
                      <td className="px-4 py-2 text-sm font-semibold">{reading.consumption}</td>
                      <td className="px-4 py-2 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          reading.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {reading.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Recent Bills */}
        {bills.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-6 bg-white rounded-lg shadow-md p-6"
          >
            <h2 className="text-xl font-semibold mb-4">Recent Bills</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium">Period</th>
                    <th className="px-4 py-2 text-left text-sm font-medium">Amount</th>
                    <th className="px-4 py-2 text-left text-sm font-medium">Status</th>
                    <th className="px-4 py-2 text-left text-sm font-medium">Due Date</th>
                  </tr>
                </thead>
                <tbody>
                  {bills.slice(0, 10).map((bill) => (
                    <tr key={bill.id} className="border-t">
                      <td className="px-4 py-2 text-sm">{bill.month}/{bill.year}</td>
                      <td className="px-4 py-2 text-sm font-semibold">${bill.totalAmount}</td>
                      <td className="px-4 py-2 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          bill.status === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {bill.status}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-sm">{new Date(bill.dueDate).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Address */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6 bg-white rounded-lg shadow-md p-6"
        >
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <FaHome className="text-green-600" />
            Address Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">House Number</p>
              <p className="font-medium">{customer.houseNumber}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Full Address</p>
              <p className="font-medium">{customer.address}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
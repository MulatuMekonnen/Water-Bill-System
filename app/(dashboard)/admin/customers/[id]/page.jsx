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
  FaEdit,
  FaTrash
} from 'react-icons/fa'
import axios from 'axios'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function CustomerDetailPage({ params }) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [customer, setCustomer] = useState(null)

  useEffect(() => {
    fetchCustomer()
  }, [])

  const fetchCustomer = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      const response = await axios.get(`/api/customers/${params.id}`)
      setCustomer(response.data.data)
    } catch (error) {
      console.error('Error fetching customer:', error)
      toast.error('Failed to load customer details')
      router.push('/admin/customers')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this customer? This action cannot be undone.')) {
      try {
        await axios.delete(`/api/customers/${params.id}`)
        toast.success('Customer deleted successfully')
        router.push('/admin/customers')
      } catch (error) {
        toast.error('Failed to delete customer')
      }
    }
  }

  if (loading) return <LoadingSpinner />
  if (!customer) return null

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/admin/customers" className="text-blue-600 hover:text-blue-700 flex items-center gap-2 mb-4">
            <FaArrowLeft className="text-sm" />
            Back to Customers
          </Link>
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaUser className="text-2xl text-blue-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{customer.user.name}</h1>
                <p className="text-gray-600 mt-1">Customer Details</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => router.push(`/admin/customers/${params.id}/edit`)}
                className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
              >
                <FaEdit />
                <span>Edit</span>
              </button>
              <button
                onClick={handleDelete}
                className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
              >
                <FaTrash />
                <span>Delete</span>
              </button>
            </div>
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
              <FaUser className="text-blue-600" />
              Customer Information
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <FaUser className="text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Full Name</p>
                  <p className="font-medium">{customer.user.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FaEnvelope className="text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{customer.user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FaPhone className="text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-medium">{customer.user.phone || 'N/A'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FaHome className="text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">House Number</p>
                  <p className="font-medium">{customer.houseNumber}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FaIdCard className="text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Meter Number</p>
                  <p className="font-mono font-medium">{customer.meterNumber}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <FaIdCard className="text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Account Number</p>
                  <p className="font-mono font-medium">{customer.accountNumber}</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Account Status */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <h2 className="text-xl font-semibold mb-4">Account Status</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Status</span>
                <span className={`px-2 py-1 rounded-full text-sm ${
                  customer.user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {customer.user.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Connection Date</span>
                <span>{new Date(customer.connectionDate).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Bills</span>
                <span className="font-semibold">{customer._count?.bills || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Payments</span>
                <span className="font-semibold">${customer._count?.payments || 0}</span>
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
                <p className="text-2xl font-bold">{customer.bills?.length || 0}</p>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <FaMoneyBillWave className="text-2xl text-green-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Payments</p>
                <p className="text-2xl font-bold">{customer.payments?.length || 0}</p>
              </div>
              <div className="text-center p-3 bg-cyan-50 rounded-lg">
                <FaTint className="text-2xl text-cyan-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Meter Readings</p>
                <p className="text-2xl font-bold">{customer.meterReadings?.length || 0}</p>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <FaComment className="text-2xl text-purple-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Complaints</p>
                <p className="text-2xl font-bold">{customer.complaints?.length || 0}</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Recent Bills */}
        {customer.bills && customer.bills.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6 bg-white rounded-lg shadow-md p-6"
          >
            <h2 className="text-xl font-semibold mb-4">Recent Bills</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm">Period</th>
                    <th className="px-4 py-2 text-left text-sm">Amount</th>
                    <th className="px-4 py-2 text-left text-sm">Status</th>
                    <th className="px-4 py-2 text-left text-sm">Due Date</th>
                  </tr>
                </thead>
                <tbody>
                  {customer.bills.slice(0, 5).map((bill) => (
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
      </div>
    </div>
  )
}
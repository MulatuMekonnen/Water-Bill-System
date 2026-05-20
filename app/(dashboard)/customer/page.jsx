'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  FaFileInvoice, 
  FaMoneyBillWave, 
  FaChartLine, 
  FaBell,
  FaDownload,
  FaEye,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle
} from 'react-icons/fa'
import axios from 'axios'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Link from 'next/link'

export default function CustomerDashboard() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [dashboardData, setDashboardData] = useState({
    currentBill: null,
    recentPayments: [],
    waterUsage: [],
    notifications: [],
    stats: {
      totalBills: 0,
      totalPaid: 0,
      totalDue: 0,
      averageUsage: 0
    }
  })

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

      // Fetch current bill
      const currentBillRes = await axios.get('/api/bills/current')
      
      // Fetch payment history
      const paymentsRes = await axios.get('/api/payments/history')
      
      // Fetch notifications
      const notificationsRes = await axios.get('/api/notifications')
      
      // Fetch water usage stats
      const usageRes = await axios.get('/api/meter-readings/usage')

      setDashboardData({
        currentBill: currentBillRes.data.data || null,
        recentPayments: paymentsRes.data.data || [],
        notifications: notificationsRes.data.data || [],
        waterUsage: usageRes.data.data || [],
        stats: {
          totalBills: paymentsRes.data.stats?.totalBills || 0,
          totalPaid: paymentsRes.data.stats?.totalPaid || 0,
          totalDue: paymentsRes.data.stats?.totalDue || 0,
          averageUsage: usageRes.data.stats?.averageUsage || 0
        }
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      if (error.response?.status === 401) {
        router.push('/login')
      }
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold">Customer Dashboard</h1>
          <p className="mt-2 text-blue-100">Welcome back! Here's your water billing overview</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaFileInvoice className="text-2xl text-blue-600" />
              </div>
              <span className="text-sm text-gray-500">Total Bills</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{dashboardData.stats.totalBills}</h3>
            <p className="text-sm text-gray-600 mt-2">Bills generated</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <FaMoneyBillWave className="text-2xl text-green-600" />
              </div>
              <span className="text-sm text-gray-500">Total Paid</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">${dashboardData.stats.totalPaid}</h3>
            <p className="text-sm text-gray-600 mt-2">Lifetime payments</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <FaClock className="text-2xl text-yellow-600" />
              </div>
              <span className="text-sm text-gray-500">Due Amount</span>
            </div>
            <h3 className="text-2xl font-bold text-red-600">${dashboardData.stats.totalDue}</h3>
            <p className="text-sm text-gray-600 mt-2">Outstanding balance</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <FaChartLine className="text-2xl text-purple-600" />
              </div>
              <span className="text-sm text-gray-500">Avg. Usage</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{dashboardData.stats.averageUsage} m³</h3>
            <p className="text-sm text-gray-600 mt-2">Monthly average</p>
          </motion.div>
        </div>

        {/* Current Bill Section */}
        {dashboardData.currentBill && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-lg shadow-md p-6 mb-8"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">Current Bill</h2>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                dashboardData.currentBill.status === 'PAID' 
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}>
                {dashboardData.currentBill.status === 'PAID' ? 'Paid' : 'Unpaid'}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-600">Billing Period</p>
                <p className="font-semibold">{dashboardData.currentBill.month}/{dashboardData.currentBill.year}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Due Date</p>
                <p className="font-semibold">{new Date(dashboardData.currentBill.dueDate).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Amount</p>
                <p className="text-2xl font-bold text-blue-600">${dashboardData.currentBill.totalAmount}</p>
              </div>
            </div>
            <div className="flex space-x-4">
              <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                <FaEye />
                <span>View Details</span>
              </button>
              <button className="flex items-center space-x-2 border border-blue-600 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition">
                <FaDownload />
                <span>Download Bill</span>
              </button>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Payments */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Payments</h2>
            {dashboardData.recentPayments.length > 0 ? (
              <div className="space-y-3">
                {dashboardData.recentPayments.map((payment, index) => (
                  <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-semibold">${payment.amount}</p>
                      <p className="text-sm text-gray-600">{new Date(payment.paymentDate).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <FaCheckCircle className="text-green-500" />
                      <span className="text-sm text-gray-600">{payment.method}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No payment history</p>
            )}
            <Link href="/customer/bills" className="block text-center mt-4 text-blue-600 hover:text-blue-700">
              View All Payments →
            </Link>
          </motion.div>

          {/* Notifications */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Notifications</h2>
              <FaBell className="text-gray-400" />
            </div>
            {dashboardData.notifications.length > 0 ? (
              <div className="space-y-3">
                {dashboardData.notifications.slice(0, 5).map((notification, index) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-semibold text-sm">{notification.title}</p>
                    <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(notification.createdAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No notifications</p>
            )}
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          <Link href="/customer/bills" className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white hover:shadow-lg transition">
            <h3 className="font-semibold">View Bills</h3>
            <p className="text-sm text-blue-100 mt-1">Check your billing history</p>
          </Link>
          <Link href="/customer/complaints" className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white hover:shadow-lg transition">
            <h3 className="font-semibold">Submit Complaint</h3>
            <p className="text-sm text-purple-100 mt-1">Report an issue</p>
          </Link>
          <Link href="/customer/profile" className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white hover:shadow-lg transition">
            <h3 className="font-semibold">Update Profile</h3>
            <p className="text-sm text-green-100 mt-1">Manage your account</p>
          </Link>
          <Link href="/customer/usage" className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg p-4 text-white hover:shadow-lg transition">
            <h3 className="font-semibold">Usage Analytics</h3>
            <p className="text-sm text-orange-100 mt-1">Track water consumption</p>
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
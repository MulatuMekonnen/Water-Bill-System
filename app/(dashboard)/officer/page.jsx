'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaUsers, 
  FaFileInvoice, 
  FaMoneyBillWave, 
  FaTachometerAlt,
  FaHandHoldingWater,
  FaClipboardList,
  FaCommentDots,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle
} from 'react-icons/fa'
import axios from 'axios'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function OfficerDashboard() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalCustomers: 0,
    pendingReadings: 0,
    pendingBills: 0,
    pendingComplaints: 0,
    completedReadings: 0,
    totalRevenue: 0,
    recentActivities: []
  })

  useEffect(() => {
    fetchDashboardData()
    // Refresh data every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      // Fetch all data in parallel
      const [
        customersRes,
        readingsRes,
        billsRes,
        complaintsRes,
        statsRes
      ] = await Promise.all([
        axios.get('/api/officer/customers').catch(() => ({ data: { data: [] } })),
        axios.get('/api/officer/meter-readings').catch(() => ({ data: { data: [] } })),
        axios.get('/api/officer/bills').catch(() => ({ data: { data: [] } })),
        axios.get('/api/officer/complaints').catch(() => ({ data: { data: [] } })),
        axios.get('/api/officer/stats').catch(() => ({ data: {} }))
      ])

      const customers = customersRes.data.data || []
      const readings = readingsRes.data.data || []
      const bills = billsRes.data.data || []
      const complaints = complaintsRes.data.data || []

      // Calculate statistics
      const totalCustomers = customers.length
      const pendingReadings = readings.filter(r => r.status === 'PENDING').length
      const completedReadings = readings.filter(r => r.status === 'APPROVED').length
      const pendingBills = bills.filter(b => b.status === 'UNPAID' || b.status === 'PENDING').length
      const pendingComplaints = complaints.filter(c => c.status === 'PENDING' || c.status === 'IN_PROGRESS').length
      
      // Calculate total revenue from paid bills
      const paidBills = bills.filter(b => b.status === 'PAID')
      const totalRevenue = paidBills.reduce((sum, bill) => sum + (bill.totalAmount || 0), 0)

      // Get recent activities
      const recentActivities = [
        ...readings.slice(0, 3).map(r => ({
          id: `reading-${r.id}`,
          message: `Meter reading recorded for customer`,
          time: new Date(r.readingDate).toLocaleDateString(),
          type: 'success'
        })),
        ...bills.slice(0, 3).map(b => ({
          id: `bill-${b.id}`,
          message: `Bill generated - $${b.totalAmount}`,
          time: new Date(b.generatedAt).toLocaleDateString(),
          type: 'info'
        })),
        ...complaints.slice(0, 3).map(c => ({
          id: `complaint-${c.id}`,
          message: `New complaint: ${c.subject}`,
          time: new Date(c.createdAt).toLocaleDateString(),
          type: 'warning'
        }))
      ].slice(0, 5)

      setStats({
        totalCustomers,
        pendingReadings,
        pendingBills,
        pendingComplaints,
        completedReadings,
        totalRevenue,
        recentActivities
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <LoadingSpinner />

  const statCards = [
    {
      title: 'Assigned Customers',
      value: stats.totalCustomers,
      icon: <FaUsers className="text-3xl text-blue-500" />,
      color: 'bg-blue-100',
      link: '/officer/customers',
      detail: 'Active customers'
    },
    {
      title: 'Pending Readings',
      value: stats.pendingReadings,
      icon: <FaHandHoldingWater className="text-3xl text-green-500" />,
      color: 'bg-green-100',
      link: '/officer/meter-reading',
      detail: 'Need attention'
    },
    {
      title: 'Pending Bills',
      value: stats.pendingBills,
      icon: <FaFileInvoice className="text-3xl text-yellow-500" />,
      color: 'bg-yellow-100',
      link: '/officer/generate-bills',
      detail: 'Unpaid bills'
    },
    {
      title: 'Pending Complaints',
      value: stats.pendingComplaints,
      icon: <FaCommentDots className="text-3xl text-purple-500" />,
      color: 'bg-purple-100',
      link: '/officer/complaints',
      detail: 'Awaiting response'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div className="flex items-center space-x-3">
              <FaTachometerAlt className="text-3xl" />
              <div>
                <h1 className="text-3xl font-bold">Water Officer Dashboard</h1>
                <p className="mt-2 text-green-100">Manage meter readings, bills, and customer requests</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <div className="bg-white/20 rounded-lg px-4 py-2 text-center">
                <p className="text-xs text-green-100">Total Revenue</p>
                <p className="text-xl font-bold">${stats.totalRevenue.toLocaleString()}</p>
              </div>
              <div className="bg-white/20 rounded-lg px-4 py-2 text-center">
                <p className="text-xs text-green-100">Completed Readings</p>
                <p className="text-xl font-bold">{stats.completedReadings}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition cursor-pointer"
              onClick={() => window.location.href = stat.link}
            >
              <div className={`p-3 rounded-lg ${stat.color} inline-block mb-4`}>
                {stat.icon}
              </div>
              <h3 className="text-gray-500 text-sm mb-1">{stat.title}</h3>
              <p className="text-2xl font-bold text-gray-900">{stat.value.toLocaleString()}</p>
              <p className="text-xs text-gray-400 mt-2">{stat.detail}</p>
            </motion.div>
          ))}
        </div>

        {/* Recent Activities */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-lg shadow-md p-6 mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold flex items-center">
              <FaClock className="mr-2 text-green-500" />
              Recent Activities
            </h2>
            <button className="text-sm text-green-600 hover:text-green-700">View All</button>
          </div>
          <div className="space-y-4">
            {stats.recentActivities.length > 0 ? (
              stats.recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3 pb-3 border-b last:border-0">
                  <div className="flex-shrink-0">
                    {activity.type === 'success' && <FaCheckCircle className="text-green-500 mt-1" />}
                    {activity.type === 'warning' && <FaExclamationTriangle className="text-yellow-500 mt-1" />}
                    {activity.type === 'info' && <FaClock className="text-blue-500 mt-1" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-800">{activity.message}</p>
                    <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                No recent activities
              </div>
            )}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link href="/officer/meter-reading" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition transform hover:scale-105 border-l-4 border-blue-500">
            <div className="flex items-center space-x-3 mb-3">
              <FaHandHoldingWater className="text-2xl text-blue-500" />
              <h3 className="text-lg font-semibold text-gray-900">Record Meter Reading</h3>
            </div>
            <p className="text-gray-600 text-sm">Enter monthly water meter readings for customers</p>
            {stats.pendingReadings > 0 && (
              <span className="inline-block mt-3 text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full">
                {stats.pendingReadings} pending readings
              </span>
            )}
          </Link>
          
          <Link href="/officer/generate-bills" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition transform hover:scale-105 border-l-4 border-green-500">
            <div className="flex items-center space-x-3 mb-3">
              <FaClipboardList className="text-2xl text-green-500" />
              <h3 className="text-lg font-semibold text-gray-900">Generate Bills</h3>
            </div>
            <p className="text-gray-600 text-sm">Generate monthly bills based on meter readings</p>
            {stats.pendingBills > 0 && (
              <span className="inline-block mt-3 text-xs bg-green-100 text-green-600 px-2 py-1 rounded-full">
                {stats.pendingBills} unpaid bills
              </span>
            )}
          </Link>
          
          <Link href="/officer/customers" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition transform hover:scale-105 border-l-4 border-purple-500">
            <div className="flex items-center space-x-3 mb-3">
              <FaUsers className="text-2xl text-purple-500" />
              <h3 className="text-lg font-semibold text-gray-900">Manage Customers</h3>
            </div>
            <p className="text-gray-600 text-sm">View and manage customer information</p>
            <span className="inline-block mt-3 text-xs bg-purple-100 text-purple-600 px-2 py-1 rounded-full">
              {stats.totalCustomers} total customers
            </span>
          </Link>
          
          <Link href="/officer/complaints" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition transform hover:scale-105 border-l-4 border-yellow-500">
            <div className="flex items-center space-x-3 mb-3">
              <FaCommentDots className="text-2xl text-yellow-500" />
              <h3 className="text-lg font-semibold text-gray-900">Handle Complaints</h3>
            </div>
            <p className="text-gray-600 text-sm">Review and respond to customer complaints</p>
            {stats.pendingComplaints > 0 && (
              <span className="inline-block mt-3 text-xs bg-yellow-100 text-yellow-600 px-2 py-1 rounded-full">
                {stats.pendingComplaints} pending complaints
              </span>
            )}
          </Link>
        </div>
      </div>
    </div>
  )
}
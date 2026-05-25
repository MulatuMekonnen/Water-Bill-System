'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaUsers, 
  FaFileInvoice, 
  FaMoneyBillWave, 
  FaChartLine,
  FaBell,
  FaTachometerAlt,
  FaUserPlus,
  FaFileAlt,
  FaCog,
  FaExclamationTriangle,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaArrowUp,
  FaArrowDown,
  FaWater,
  FaCalendarAlt,
  FaDownload,
  FaEye,
  FaArrowRight,
  FaUserTie,
  FaUserCheck,
  FaUserCog
} from 'react-icons/fa'
import axios from 'axios'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Link from 'next/link'
import toast from 'react-hot-toast'

// Simple chart components using CSS only
const SimpleBarChart = ({ data, title }) => {
  if (!data || data.length === 0) {
    return (
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">{title}</h3>
        </div>
        <div className="h-64 flex items-center justify-center text-gray-500">
          No data available
        </div>
      </div>
    )
  }
  
  const maxRevenue = Math.max(...data.map(d => d.revenue || 0))
  
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">{title}</h3>
        <select className="text-sm border rounded-md px-2 py-1">
          <option>Last 6 months</option>
          <option>Last year</option>
        </select>
      </div>
      <div className="relative h-64">
        <div className="absolute bottom-0 left-0 right-0 top-8 flex items-end space-x-2">
          {data.map((item, index) => (
            <div key={index} className="flex-1 flex flex-col items-center group">
              <div className="relative w-full">
                <div 
                  className="w-full bg-blue-500 rounded-t transition-all duration-500 hover:bg-blue-600 cursor-pointer"
                  style={{ height: `${((item.revenue || 0) / maxRevenue) * 200}px` }}
                >
                  <div className="opacity-0 group-hover:opacity-100 transition absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs rounded px-2 py-1 whitespace-nowrap">
                    ${(item.revenue || 0).toLocaleString()}
                  </div>
                </div>
              </div>
              <span className="text-xs text-gray-600 mt-2">{item.month || `Month ${index + 1}`}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const SimplePieChart = ({ data }) => {
  if (!data || data.length === 0 || data.reduce((sum, item) => sum + (item.value || 0), 0) === 0) {
    return (
      <div>
        <h3 className="text-lg font-semibold mb-4">Bill Status Distribution</h3>
        <div className="h-64 flex items-center justify-center text-gray-500">
          No data available
        </div>
      </div>
    )
  }
  
  const total = data.reduce((sum, item) => sum + (item.value || 0), 0)
  
  const getPercentage = (value) => ((value / total) * 100).toFixed(1)
  
  return (
    <div>
      <h3 className="text-lg font-semibold mb-4">Bill Status Distribution</h3>
      <div className="flex flex-col md:flex-row items-center justify-center gap-8">
        <div className="relative w-48 h-48">
          <svg className="w-full h-full" viewBox="0 0 100 100">
            {(() => {
              let currentAngle = 0
              return data.map((item, index) => {
                const value = item.value || 0
                const percentage = (value / total) * 100
                const angle = (percentage / 100) * 360
                const startAngle = currentAngle
                const endAngle = startAngle + angle
                currentAngle = endAngle
                
                const startRad = (startAngle * Math.PI) / 180
                const endRad = (endAngle * Math.PI) / 180
                
                const x1 = 50 + 40 * Math.cos(startRad)
                const y1 = 50 + 40 * Math.sin(startRad)
                const x2 = 50 + 40 * Math.cos(endRad)
                const y2 = 50 + 40 * Math.sin(endRad)
                
                const largeArc = angle > 180 ? 1 : 0
                
                if (isNaN(x1) || isNaN(y1) || isNaN(x2) || isNaN(y2)) return null
                
                return (
                  <path
                    key={index}
                    d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`}
                    fill={item.color || '#8884d8'}
                    className="transition-opacity duration-300 hover:opacity-80 cursor-pointer"
                  />
                )
              })
            })()}
            <circle cx="50" cy="50" r="25" fill="white" />
          </svg>
        </div>
        <div className="space-y-2">
          {data.map((item, index) => (
            <div key={index} className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color || '#8884d8' }} />
              <span className="text-sm">{item.name || 'Unknown'}:</span>
              <span className="text-sm font-semibold">{(item.value || 0).toLocaleString()}</span>
              <span className="text-xs text-gray-500">({getPercentage(item.value || 0)}%)</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalCustomers: 0,
      totalBills: 0,
      totalPayments: 0,
      revenue: 0,
      pendingBills: 0,
      overdueBills: 0,
      paidBills: 0,
      averageBillAmount: 0
    },
    revenueData: [],
    billStatusData: [],
    recentActivities: [],
    recentBills: [],
    topCustomers: [],
    notifications: []
  })

  useEffect(() => {
    fetchDashboardData()
    const interval = setInterval(fetchDashboardData, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token')
      if (token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      }

      const [
        customersRes,
        billsRes,
        paymentsRes,
        revenueChartRes,
        billStatusRes,
        activitiesRes,
        topCustomersRes,
        notificationsRes
      ] = await Promise.all([
        axios.get('/api/admin/stats/customers').catch(() => ({ data: { total: 0 } })),
        axios.get('/api/admin/stats/bills').catch(() => ({ data: { total: 0, pending: 0, overdue: 0, paid: 0, averageAmount: 0 } })),
        axios.get('/api/admin/stats/payments').catch(() => ({ data: { total: 0, revenue: 0 } })),
        axios.get('/api/admin/revenue-chart').catch(() => ({ data: [] })),
        axios.get('/api/admin/bill-status').catch(() => ({ data: [] })),
        axios.get('/api/admin/activities').catch(() => ({ data: [] })),
        axios.get('/api/admin/top-customers').catch(() => ({ data: [] })),
        axios.get('/api/admin/notifications').catch(() => ({ data: [] }))
      ])

      let recentBills = []
      try {
        const recentBillsRes = await axios.get('/api/bills?limit=5')
        recentBills = recentBillsRes.data.data || []
      } catch (billError) {
        console.log('Could not fetch recent bills, using mock data')
      }

     const activities = (activitiesRes.data || []).map((activity, index) => ({
  ...activity,
  id: activity.id || `activity-${Date.now()}-${index}-${Math.random()}-${index}`
}))
// Also add a fallback for empty activities:
if (activities.length === 0) {
  activities.push({
    id: `welcome-${Date.now()}`,
    message: 'Welcome to Admin Dashboard',
    time: 'Just now',
    type: 'info',
    user: 'System'
  })
}
      setDashboardData({
        stats: {
          totalCustomers: customersRes.data?.total || 0,
          totalBills: billsRes.data?.total || 0,
          totalPayments: paymentsRes.data?.total || 0,
          revenue: paymentsRes.data?.revenue || 0,
          pendingBills: billsRes.data?.pending || 0,
          overdueBills: billsRes.data?.overdue || 0,
          paidBills: billsRes.data?.paid || 0,
          averageBillAmount: billsRes.data?.averageAmount || 0
        },
        revenueData: revenueChartRes.data || [],
        billStatusData: billStatusRes.data || [],
        recentActivities: activities,
        recentBills: recentBills,
        topCustomers: topCustomersRes.data || [],
        notifications: notificationsRes.data || []
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      toast.error('Failed to load some dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      title: 'Total Customers',
      value: dashboardData.stats.totalCustomers.toLocaleString(),
      icon: <FaUsers className="text-3xl text-blue-500" />,
      change: '+12%',
      trend: 'up',
      color: 'bg-blue-100',
      link: '/admin/customers',
      detail: 'Active customers'
    },
    {
      title: 'Total Bills',
      value: dashboardData.stats.totalBills.toLocaleString(),
      icon: <FaFileInvoice className="text-3xl text-green-500" />,
      change: '+8%',
      trend: 'up',
      color: 'bg-green-100',
      link: '/admin/bills',
      detail: `${dashboardData.stats.pendingBills} pending`
    },
    {
      title: 'Revenue',
      value: `$${dashboardData.stats.revenue.toLocaleString()}`,
      icon: <FaMoneyBillWave className="text-3xl text-yellow-500" />,
      change: '+15%',
      trend: 'up',
      color: 'bg-yellow-100',
      link: '/admin/reports',
      detail: 'This month'
    },
    {
      title: 'Avg Bill',
      value: `$${dashboardData.stats.averageBillAmount.toLocaleString()}`,
      icon: <FaChartLine className="text-3xl text-purple-500" />,
      change: '+5%',
      trend: 'up',
      color: 'bg-purple-100',
      link: '/admin/reports',
      detail: 'Per customer'
    }
  ]

  if (loading) return <LoadingSpinner />

  const collectionRate = dashboardData.stats.totalBills > 0 
    ? ((dashboardData.stats.paidBills / dashboardData.stats.totalBills) * 100).toFixed(1)
    : 0

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div className="flex items-center space-x-3">
              <FaTachometerAlt className="text-3xl" />
              <div>
                <h1 className="text-3xl font-bold">Super Admin Dashboard</h1>
                <p className="mt-2 text-blue-100">Welcome back! Here's an overview of your water billing system.</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition flex items-center space-x-2">
                <FaDownload className="text-sm" />
                <span>Export Report</span>
              </button>
              <button className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition flex items-center space-x-2">
                <FaCalendarAlt className="text-sm" />
                <span>Last 30 days</span>
              </button>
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
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  {stat.icon}
                </div>
                <span className={`text-sm font-semibold flex items-center gap-1 ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                  {stat.change}
                  {stat.trend === 'up' ? <FaArrowUp className="text-xs" /> : <FaArrowDown className="text-xs" />}
                </span>
              </div>
              <h3 className="text-gray-500 text-sm mb-1">{stat.title}</h3>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-400 mt-2">{stat.detail}</p>
            </motion.div>
          ))}
        </div>

        {/* Bill Status Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Bill Status</h3>
              <FaFileInvoice className="text-gray-400" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <FaCheckCircle className="text-green-500" />
                  <span>Paid Bills</span>
                </div>
                <span className="font-semibold">{dashboardData.stats.paidBills.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <FaClock className="text-yellow-500" />
                  <span>Pending Bills</span>
                </div>
                <span className="font-semibold">{dashboardData.stats.pendingBills.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <FaTimesCircle className="text-red-500" />
                  <span>Overdue Bills</span>
                </div>
                <span className="font-semibold">{dashboardData.stats.overdueBills.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Collection Rate</h3>
              <FaMoneyBillWave className="text-gray-400" />
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600">{collectionRate}%</div>
              <p className="text-sm text-gray-500 mt-2">Payment collection rate</p>
              <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-600 rounded-full h-2 transition-all duration-500" style={{ width: `${collectionRate}%` }} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Water Usage</h3>
              <FaWater className="text-gray-400" />
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600">
                {(dashboardData.stats.totalBills * 25).toLocaleString()} m³
              </div>
              <p className="text-sm text-gray-500 mt-2">Total water consumption</p>
              <p className="text-xs text-gray-400 mt-1">Average: 25 m³ per bill</p>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <SimpleBarChart data={dashboardData.revenueData} title="Revenue Overview" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <SimplePieChart data={dashboardData.billStatusData} />
          </motion.div>
        </div>

        {/* Recent Bills Table */}
        {dashboardData.recentBills.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-lg shadow-md p-6 mb-8"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Recent Bills</h2>
              <Link href="/admin/bills" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
                View All <FaArrowRight className="text-xs" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bill #</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {dashboardData.recentBills.slice(0, 5).map((bill, index) => (
                    <tr key={bill.id || index}>
                      <td className="px-6 py-4 text-sm text-gray-900">#{typeof bill.id === 'string' ? bill.id.slice(-8) : bill.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {bill.customer?.user?.name || bill.customerName || 'Unknown'}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold">${(bill.totalAmount || bill.amount || 0).toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          bill.status === 'PAID' ? 'bg-green-100 text-green-800' :
                          bill.status === 'OVERDUE' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {bill.status || 'PENDING'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {bill.dueDate ? new Date(bill.dueDate).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4">
                        <button className="text-blue-600 hover:text-blue-800">
                          <FaEye />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Recent Activities */}
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 0.6 }}
  className="bg-white rounded-lg shadow-md p-6 mb-8"
>
  <div className="flex items-center justify-between mb-4">
    <h2 className="text-xl font-semibold flex items-center">
      <FaBell className="mr-2 text-blue-500" />
      Recent Activities
    </h2>
    <button className="text-sm text-blue-600 hover:text-blue-700">View All</button>
  </div>
  <div className="space-y-4">
    {dashboardData.recentActivities.length > 0 ? (
      dashboardData.recentActivities.slice(0, 5).map((activity, idx) => (
        <div key={`activity-${activity.id || idx}-${Date.now()}-${idx}`} className="flex items-start space-x-3 pb-3 border-b last:border-0">
          <div className="flex-shrink-0">
            {activity.type === 'success' && <FaCheckCircle className="text-green-500 mt-1" />}
            {activity.type === 'warning' && <FaExclamationTriangle className="text-yellow-500 mt-1" />}
            {activity.type === 'info' && <FaBell className="text-blue-500 mt-1" />}
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-800">{activity.message}</p>
            <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
            {activity.user && <p className="text-xs text-gray-400 mt-1">User: {activity.user}</p>}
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
        {/* Quick Actions */}
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ delay: 0.7 }}
  className="grid grid-cols-1 md:grid-cols-5 gap-4"
>
  <Link href="/admin/customers/add" className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white hover:shadow-lg transition transform hover:scale-105">
    <div className="flex items-center space-x-3 mb-2">
      <FaUserPlus className="text-2xl" />
      <h3 className="font-semibold">Add Customer</h3>
    </div>
    <p className="text-sm text-blue-100">Register new customer account</p>
  </Link>
  
  <Link href="/admin/officers" className="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-lg p-4 text-white hover:shadow-lg transition transform hover:scale-105">
    <div className="flex items-center space-x-3 mb-2">
      <FaUserTie className="text-2xl" />
      <h3 className="font-semibold">Manage Officers</h3>
    </div>
    <p className="text-sm text-indigo-100">Add or manage water officers</p>
  </Link>
  
  <Link href="/admin/bills/generate" className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white hover:shadow-lg transition transform hover:scale-105">
    <div className="flex items-center space-x-3 mb-2">
      <FaFileAlt className="text-2xl" />
      <h3 className="font-semibold">Generate Bills</h3>
    </div>
    <p className="text-sm text-green-100">Generate monthly bills</p>
  </Link>

  <Link href="/admin/reports" className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white hover:shadow-lg transition transform hover:scale-105">
    <div className="flex items-center space-x-3 mb-2">
      <FaChartLine className="text-2xl" />
      <h3 className="font-semibold">View Reports</h3>
    </div>
    <p className="text-sm text-purple-100">Analytics & insights</p>
  </Link>
  
  <Link href="/admin/settings" className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg p-4 text-white hover:shadow-lg transition transform hover:scale-105">
    <div className="flex items-center space-x-3 mb-2">
      <FaCog className="text-2xl" />
      <h3 className="font-semibold">Settings</h3>
    </div>
    <p className="text-sm text-orange-100">Configure tariffs & preferences</p>
  </Link>
</motion.div>
      </div>
    </div>
  )
}
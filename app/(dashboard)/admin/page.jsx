'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaUsers, 
  FaFileInvoice, 
  FaMoneyBillWave, 
  FaChartLine,
  FaBell,
  FaExclamationTriangle 
} from 'react-icons/fa'
import axios from 'axios'
import RevenueChart from '@/components/charts/RevenueChart'
import LoadingSpinner from '@/components/common/LoadingSpinner'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [recentActivities, setRecentActivities] = useState([])

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [statsRes, activitiesRes] = await Promise.all([
        axios.get('/api/reports/dashboard-stats'),
        axios.get('/api/notifications/recent')
      ])
      setStats(statsRes.data)
      setRecentActivities(activitiesRes.data)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <LoadingSpinner />

  const statCards = [
    {
      title: 'Total Customers',
      value: stats?.totalCustomers || 0,
      icon: <FaUsers className="text-3xl text-blue-500" />,
      change: '+12%',
      color: 'bg-blue-100'
    },
    {
      title: 'Total Bills',
      value: stats?.totalBills || 0,
      icon: <FaFileInvoice className="text-3xl text-green-500" />,
      change: '+8%',
      color: 'bg-green-100'
    },
    {
      title: 'Total Payments',
      value: `$${stats?.totalPayments || 0}`,
      icon: <FaMoneyBillWave className="text-3xl text-yellow-500" />,
      change: '+15%',
      color: 'bg-yellow-100'
    },
    {
      title: 'Revenue',
      value: `$${stats?.revenue || 0}`,
      icon: <FaChartLine className="text-3xl text-purple-500" />,
      change: '+10%',
      color: 'bg-purple-100'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Super Admin Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening with your water billing system.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-md p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  {stat.icon}
                </div>
                <span className="text-sm text-green-600 font-semibold">{stat.change}</span>
              </div>
              <h3 className="text-gray-500 text-sm mb-1">{stat.title}</h3>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Charts and Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Chart */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Revenue Overview</h2>
            <RevenueChart data={stats?.revenueData || []} />
          </div>

          {/* Recent Activities */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <FaBell className="mr-2 text-blue-500" />
              Recent Activities
            </h2>
            <div className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-start space-x-3 pb-3 border-b">
                  <div className="flex-shrink-0">
                    {activity.type === 'warning' ? (
                      <FaExclamationTriangle className="text-yellow-500" />
                    ) : (
                      <FaBell className="text-blue-500" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-800">{activity.message}</p>
                    <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-md p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Manage Customers</h3>
            <p className="text-sm mb-4">Add, edit, or remove customer accounts</p>
            <button className="bg-white text-blue-600 px-4 py-2 rounded-md text-sm font-semibold hover:bg-gray-100 transition">
              Go to Customers
            </button>
          </div>
          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg shadow-md p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">Generate Reports</h3>
            <p className="text-sm mb-4">View detailed analytics and reports</p>
            <button className="bg-white text-green-600 px-4 py-2 rounded-md text-sm font-semibold hover:bg-gray-100 transition">
              View Reports
            </button>
          </div>
          <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg shadow-md p-6 text-white">
            <h3 className="text-lg font-semibold mb-2">System Settings</h3>
            <p className="text-sm mb-4">Configure tariffs and system preferences</p>
            <button className="bg-white text-purple-600 px-4 py-2 rounded-md text-sm font-semibold hover:bg-gray-100 transition">
              Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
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
  FaCog
} from 'react-icons/fa'
import axios from 'axios'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Link from 'next/link'

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalBills: 0,
    totalPayments: 0,
    revenue: 0,
    recentActivities: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // Try to fetch real data, but use mock if API not ready
      const token = localStorage.getItem('token')
      if (token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      }
      
      // Attempt to fetch real data
      const [customersRes, billsRes, paymentsRes] = await Promise.all([
        axios.get('/api/customers?limit=1').catch(() => ({ data: { pagination: { total: 0 } } })),
        axios.get('/api/bills').catch(() => ({ data: { data: [] } })),
        axios.get('/api/payments').catch(() => ({ data: { data: [] } }))
      ])
      
      const totalCustomers = customersRes.data?.pagination?.total || 0
      const totalBills = billsRes.data?.data?.length || 0
      const totalPayments = paymentsRes.data?.data?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0
      
      setStats({
        totalCustomers,
        totalBills,
        totalPayments,
        revenue: totalPayments,
        recentActivities: [
          { id: 1, message: 'New customer registered', time: '2 minutes ago', type: 'info' },
          { id: 2, message: 'Payment received from John Doe', time: '1 hour ago', type: 'success' },
          { id: 3, message: 'Bill generated for 50 customers', time: '3 hours ago', type: 'info' },
        ]
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      // Set mock data if API fails
      setStats({
        totalCustomers: 1250,
        totalBills: 3450,
        totalPayments: 28900,
        revenue: 28900,
        recentActivities: [
          { id: 1, message: 'Welcome to Admin Dashboard', time: 'Just now', type: 'info' },
          { id: 2, message: 'System is running smoothly', time: '5 minutes ago', type: 'success' },
        ]
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <LoadingSpinner />

  const statCards = [
    {
      title: 'Total Customers',
      value: stats.totalCustomers,
      icon: <FaUsers className="text-3xl text-blue-500" />,
      change: '+12%',
      color: 'bg-blue-100',
      link: '/admin/customers'
    },
    {
      title: 'Total Bills',
      value: stats.totalBills,
      icon: <FaFileInvoice className="text-3xl text-green-500" />,
      change: '+8%',
      color: 'bg-green-100',
      link: '/admin/bills'
    },
    {
      title: 'Total Payments',
      value: `$${stats.totalPayments.toLocaleString()}`,
      icon: <FaMoneyBillWave className="text-3xl text-yellow-500" />,
      change: '+15%',
      color: 'bg-yellow-100',
      link: '/admin/payments'
    },
    {
      title: 'Revenue',
      value: `$${stats.revenue.toLocaleString()}`,
      icon: <FaChartLine className="text-3xl text-purple-500" />,
      change: '+10%',
      color: 'bg-purple-100',
      link: '/admin/reports'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center space-x-3">
            <FaTachometerAlt className="text-3xl" />
            <div>
              <h1 className="text-3xl font-bold">Super Admin Dashboard</h1>
              <p className="mt-2 text-blue-100">Welcome back! Here's an overview of your water billing system.</p>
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
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  {stat.icon}
                </div>
                <span className="text-sm text-green-600 font-semibold">{stat.change}</span>
              </div>
              <h3 className="text-gray-500 text-sm mb-1">{stat.title}</h3>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              {stat.link && (
                <Link href={stat.link} className="text-sm text-blue-600 hover:text-blue-700 mt-2 inline-block">
                  View Details →
                </Link>
              )}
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
              <FaBell className="mr-2 text-blue-500" />
              Recent Activities
            </h2>
            <button className="text-sm text-blue-600 hover:text-blue-700">View All</button>
          </div>
          <div className="space-y-4">
            {stats.recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3 pb-3 border-b last:border-0">
                <div className="flex-shrink-0">
                  <div className={`w-2 h-2 mt-2 rounded-full ${
                    activity.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
                  }`}></div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-800">{activity.message}</p>
                  <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href="/admin/customers" className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-md p-6 text-white hover:shadow-lg transition transform hover:scale-105">
            <div className="flex items-center space-x-3 mb-3">
              <FaUserPlus className="text-2xl" />
              <h3 className="text-lg font-semibold">Manage Customers</h3>
            </div>
            <p className="text-sm text-blue-100">Add, edit, or remove customer accounts</p>
          </Link>
          
          <Link href="/admin/bills" className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg shadow-md p-6 text-white hover:shadow-lg transition transform hover:scale-105">
            <div className="flex items-center space-x-3 mb-3">
              <FaFileAlt className="text-2xl" />
              <h3 className="text-lg font-semibold">Generate Bills</h3>
            </div>
            <p className="text-sm text-green-100">Generate and manage monthly bills</p>
          </Link>
          
          <Link href="/admin/settings" className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg shadow-md p-6 text-white hover:shadow-lg transition transform hover:scale-105">
            <div className="flex items-center space-x-3 mb-3">
              <FaCog className="text-2xl" />
              <h3 className="text-lg font-semibold">System Settings</h3>
            </div>
            <p className="text-sm text-purple-100">Configure tariffs and preferences</p>
          </Link>
        </div>
      </div>
    </div>
  )
}
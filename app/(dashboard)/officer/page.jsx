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
  FaCommentDots
} from 'react-icons/fa'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Link from 'next/link'

export default function OfficerDashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalCustomers: 0,
    pendingReadings: 0,
    pendingBills: 0,
    pendingComplaints: 0
  })

  useEffect(() => {
    // Simulate loading data
    setTimeout(() => {
      setStats({
        totalCustomers: 45,
        pendingReadings: 12,
        pendingBills: 8,
        pendingComplaints: 5
      })
      setLoading(false)
    }, 1000)
  }, [])

  if (loading) return <LoadingSpinner />

  const statCards = [
    {
      title: 'Assigned Customers',
      value: stats.totalCustomers,
      icon: <FaUsers className="text-3xl text-blue-500" />,
      color: 'bg-blue-100',
      link: '/officer/customers'
    },
    {
      title: 'Pending Readings',
      value: stats.pendingReadings,
      icon: <FaHandHoldingWater className="text-3xl text-green-500" />,
      color: 'bg-green-100',
      link: '/officer/meter-reading'
    },
    {
      title: 'Pending Bills',
      value: stats.pendingBills,
      icon: <FaFileInvoice className="text-3xl text-yellow-500" />,
      color: 'bg-yellow-100',
      link: '/officer/generate-bills'
    },
    {
      title: 'Pending Complaints',
      value: stats.pendingComplaints,
      icon: <FaCommentDots className="text-3xl text-purple-500" />,
      color: 'bg-purple-100',
      link: '/officer/complaints'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center space-x-3">
            <FaTachometerAlt className="text-3xl" />
            <div>
              <h1 className="text-3xl font-bold">Water Officer Dashboard</h1>
              <p className="mt-2 text-green-100">Manage meter readings, bills, and customer requests</p>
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
              <div className={`p-3 rounded-lg ${stat.color} inline-block mb-4`}>
                {stat.icon}
              </div>
              <h3 className="text-gray-500 text-sm mb-1">{stat.title}</h3>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              {stat.link && (
                <Link href={stat.link} className="text-sm text-green-600 hover:text-green-700 mt-2 inline-block">
                  Take Action →
                </Link>
              )}
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link href="/officer/meter-reading" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition border-l-4 border-blue-500">
            <div className="flex items-center space-x-3 mb-3">
              <FaHandHoldingWater className="text-2xl text-blue-500" />
              <h3 className="text-lg font-semibold text-gray-900">Record Meter Reading</h3>
            </div>
            <p className="text-gray-600 text-sm">Enter monthly water meter readings for customers</p>
          </Link>
          
          <Link href="/officer/generate-bills" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition border-l-4 border-green-500">
            <div className="flex items-center space-x-3 mb-3">
              <FaClipboardList className="text-2xl text-green-500" />
              <h3 className="text-lg font-semibold text-gray-900">Generate Bills</h3>
            </div>
            <p className="text-gray-600 text-sm">Generate monthly bills based on meter readings</p>
          </Link>
          
          <Link href="/officer/customers" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition border-l-4 border-purple-500">
            <div className="flex items-center space-x-3 mb-3">
              <FaUsers className="text-2xl text-purple-500" />
              <h3 className="text-lg font-semibold text-gray-900">Manage Customers</h3>
            </div>
            <p className="text-gray-600 text-sm">View and manage customer information</p>
          </Link>
          
          <Link href="/officer/complaints" className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition border-l-4 border-yellow-500">
            <div className="flex items-center space-x-3 mb-3">
              <FaCommentDots className="text-2xl text-yellow-500" />
              <h3 className="text-lg font-semibold text-gray-900">Handle Complaints</h3>
            </div>
            <p className="text-gray-600 text-sm">Review and respond to customer complaints</p>
          </Link>
        </div>
      </div>
    </div>
  )
}
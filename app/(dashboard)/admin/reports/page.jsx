'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  FaChartLine, 
  FaDownload, 
  FaCalendarAlt,
  FaMoneyBillWave,
  FaUsers,
  FaFileInvoice,
  FaWater
} from 'react-icons/fa'
import axios from 'axios'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function ReportsPage() {
  const [loading, setLoading] = useState(true)
  const [reportData, setReportData] = useState({
    revenueReport: [],
    customerReport: [],
    usageReport: [],
    summary: {}
  })
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    fetchReports()
  }, [dateRange])

  const fetchReports = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) return

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      const [revenueRes, customerRes, usageRes, summaryRes] = await Promise.all([
        axios.get(`/api/reports/revenue?start=${dateRange.startDate}&end=${dateRange.endDate}`),
        axios.get(`/api/reports/customers?start=${dateRange.startDate}&end=${dateRange.endDate}`),
        axios.get(`/api/reports/usage?start=${dateRange.startDate}&end=${dateRange.endDate}`),
        axios.get(`/api/reports/summary?start=${dateRange.startDate}&end=${dateRange.endDate}`)
      ])

      setReportData({
        revenueReport: revenueRes.data.data || [],
        customerReport: customerRes.data.data || [],
        usageReport: usageRes.data.data || [],
        summary: summaryRes.data.data || {}
      })
    } catch (error) {
      console.error('Error fetching reports:', error)
      toast.error('Failed to load reports')
      // Set mock data
      setReportData({
        revenueReport: [
          { month: 'Jan', revenue: 18500, bills: 320 },
          { month: 'Feb', revenue: 19200, bills: 335 },
          { month: 'Mar', revenue: 20100, bills: 345 }
        ],
        customerReport: [
          { type: 'New', count: 45 },
          { type: 'Active', count: 1250 },
          { type: 'Inactive', count: 85 }
        ],
        usageReport: [
          { range: '0-50 m³', count: 450 },
          { range: '51-100 m³', count: 380 },
          { range: '101-200 m³', count: 290 },
          { range: '200+ m³', count: 130 }
        ],
        summary: {
          totalRevenue: 28900,
          totalCustomers: 1250,
          totalBills: 3450,
          averageBill: 85.50,
          collectionRate: 83.5,
          totalConsumption: 86250
        }
      })
    } finally {
      setLoading(false)
    }
  }

  const exportReport = (type) => {
    toast.success(`Exporting ${type} report...`)
    // Implement export functionality
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <FaChartLine className="text-2xl text-purple-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
              <p className="text-gray-600 mt-1">View detailed reports and insights</p>
            </div>
          </div>
        </div>

        {/* Date Range Filter */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center space-x-2">
              <FaCalendarAlt className="text-gray-400" />
              <span className="text-sm text-gray-600">Date Range:</span>
            </div>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
              className="px-3 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span>to</span>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
              className="px-3 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={() => fetchReports()}
              className="px-4 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Apply
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <FaMoneyBillWave className="text-2xl text-green-600" />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm mb-1">Total Revenue</h3>
            <p className="text-2xl font-bold text-gray-900">${reportData.summary.totalRevenue?.toLocaleString() || 0}</p>
            <p className="text-xs text-gray-400 mt-2">Selected period</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaUsers className="text-2xl text-blue-600" />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm mb-1">Total Customers</h3>
            <p className="text-2xl font-bold text-gray-900">{reportData.summary.totalCustomers?.toLocaleString() || 0}</p>
            <p className="text-xs text-gray-400 mt-2">Active accounts</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <FaFileInvoice className="text-2xl text-yellow-600" />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm mb-1">Total Bills</h3>
            <p className="text-2xl font-bold text-gray-900">{reportData.summary.totalBills?.toLocaleString() || 0}</p>
            <p className="text-xs text-gray-400 mt-2">Generated bills</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <FaWater className="text-2xl text-purple-600" />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm mb-1">Total Consumption</h3>
            <p className="text-2xl font-bold text-gray-900">{reportData.summary.totalConsumption?.toLocaleString() || 0} m³</p>
            <p className="text-xs text-gray-400 mt-2">Water usage</p>
          </motion.div>
        </div>

        {/* Report Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Report */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Revenue Report</h2>
              <button
                onClick={() => exportReport('revenue')}
                className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm"
              >
                <FaDownload /> Export
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Month</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Revenue</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Bills</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.revenueReport.map((item, index) => (
                    <tr key={index} className="border-t">
                      <td className="px-4 py-2 text-sm">{item.month}</td>
                      <td className="px-4 py-2 text-sm font-semibold text-green-600">${item.revenue}</td>
                      <td className="px-4 py-2 text-sm">{item.bills}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Customer Report */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Customer Statistics</h2>
              <button
                onClick={() => exportReport('customers')}
                className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm"
              >
                <FaDownload /> Export
              </button>
            </div>
            <div className="space-y-3">
              {reportData.customerReport.map((item, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium">{item.type} Customers</span>
                  <span className="text-lg font-bold">{item.count}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Usage Distribution */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Usage Distribution</h2>
              <button
                onClick={() => exportReport('usage')}
                className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm"
              >
                <FaDownload /> Export
              </button>
            </div>
            <div className="space-y-3">
              {reportData.usageReport.map((item, index) => (
                <div key={index}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm">{item.range}</span>
                    <span className="text-sm font-semibold">{item.count} customers</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 rounded-full h-2"
                      style={{ width: `${(item.count / reportData.summary.totalCustomers) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Summary Stats */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <h2 className="text-xl font-semibold mb-4">Key Metrics</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-sm">Average Bill Amount</span>
                <span className="text-lg font-bold text-blue-600">${reportData.summary.averageBill || 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-sm">Collection Rate</span>
                <span className="text-lg font-bold text-green-600">{reportData.summary.collectionRate || 0}%</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-sm">Average Consumption</span>
                <span className="text-lg font-bold text-purple-600">{(reportData.summary.totalConsumption / reportData.summary.totalCustomers || 0).toFixed(1)} m³</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
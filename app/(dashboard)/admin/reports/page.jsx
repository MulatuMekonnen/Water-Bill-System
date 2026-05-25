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
  FaWater,
  FaSpinner
} from 'react-icons/fa'
import axios from 'axios'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import toast from 'react-hot-toast'

export default function ReportsPage() {
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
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
      if (!token) {
        toast.error('Please login to view reports')
        return
      }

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
    } finally {
      setLoading(false)
    }
  }

  const exportReport = async (type) => {
    setExporting(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        toast.error('Please login to export reports')
        return
      }

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      const response = await axios.post('/api/reports/export', {
        type,
        startDate: dateRange.startDate,
        endDate: dateRange.endDate
      })
      
      if (response.data.success) {
        // Create and download JSON file
        const dataStr = JSON.stringify(response.data.data, null, 2)
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr)
        const exportFileDefaultName = response.data.filename || `${type}_report_${dateRange.startDate}_to_${dateRange.endDate}.json`
        
        const linkElement = document.createElement('a')
        linkElement.setAttribute('href', dataUri)
        linkElement.setAttribute('download', exportFileDefaultName)
        linkElement.click()
        
        toast.success(`${type.toUpperCase()} report exported successfully!`)
      }
    } catch (error) {
      console.error('Error exporting report:', error)
      toast.error('Failed to export report')
    } finally {
      setExporting(false)
    }
  }

  if (loading) return <LoadingSpinner />

  // Filter customer report for display
  const displayCustomerReport = reportData.customerReport.filter(item => 
    item.type === 'New' || item.type === 'Active' || item.type === 'Inactive'
  )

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
            <p className="text-2xl font-bold text-gray-900">
              ${reportData.summary.totalRevenue?.toLocaleString() || 0}
            </p>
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
            <p className="text-2xl font-bold text-gray-900">
              {reportData.summary.totalCustomers?.toLocaleString() || 0}
            </p>
            <p className="text-xs text-gray-400 mt-2">Registered accounts</p>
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
            <p className="text-2xl font-bold text-gray-900">
              {reportData.summary.totalBills?.toLocaleString() || 0}
            </p>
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
            <p className="text-2xl font-bold text-gray-900">
              {reportData.summary.totalConsumption?.toLocaleString() || 0} m³
            </p>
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
                disabled={exporting}
                className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm disabled:opacity-50"
              >
                {exporting ? <FaSpinner className="animate-spin" /> : <FaDownload />}
                Export
              </button>
            </div>
            {reportData.revenueReport.length > 0 ? (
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
                        <td className="px-4 py-2 text-sm font-semibold text-green-600">
                          ${item.revenue?.toLocaleString() || 0}
                        </td>
                        <td className="px-4 py-2 text-sm">{item.bills || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">No revenue data available</p>
            )}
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
                disabled={exporting}
                className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm disabled:opacity-50"
              >
                {exporting ? <FaSpinner className="animate-spin" /> : <FaDownload />}
                Export
              </button>
            </div>
            <div className="space-y-3">
              {displayCustomerReport.map((item, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium">{item.type} Customers</span>
                  <span className="text-lg font-bold">{item.count?.toLocaleString() || 0}</span>
                </div>
              ))}
              <div className="flex justify-between items-center p-3 bg-gray-100 rounded-lg">
                <span className="text-sm font-medium">Total Customers</span>
                <span className="text-lg font-bold text-blue-600">
                  {reportData.summary.totalCustomers?.toLocaleString() || 0}
                </span>
              </div>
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
                disabled={exporting}
                className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-sm disabled:opacity-50"
              >
                {exporting ? <FaSpinner className="animate-spin" /> : <FaDownload />}
                Export
              </button>
            </div>
            {reportData.usageReport.length > 0 ? (
              <div className="space-y-3">
                {reportData.usageReport.map((item, index) => {
                  const percentage = reportData.summary.totalCustomers 
                    ? (item.count / reportData.summary.totalCustomers) * 100 
                    : 0
                  return (
                    <div key={index}>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">{item.range}</span>
                        <span className="text-sm font-semibold">{item.count?.toLocaleString() || 0} customers</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 rounded-full h-2 transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">No usage data available</p>
            )}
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
                <span className="text-lg font-bold text-blue-600">
                  ${reportData.summary.averageBill?.toLocaleString() || 0}
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-sm">Collection Rate</span>
                <span className="text-lg font-bold text-green-600">
                  {reportData.summary.collectionRate || 0}%
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-sm">Average Consumption</span>
                <span className="text-lg font-bold text-purple-600">
                  {reportData.summary.totalCustomers 
                    ? (reportData.summary.totalConsumption / reportData.summary.totalCustomers).toFixed(1) 
                    : 0} m³
                </span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-100 rounded-lg">
                <span className="text-sm font-medium">Collection Efficiency</span>
                <div className="flex items-center gap-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 rounded-full h-2 transition-all duration-500"
                      style={{ width: `${reportData.summary.collectionRate || 0}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold">{reportData.summary.collectionRate || 0}%</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
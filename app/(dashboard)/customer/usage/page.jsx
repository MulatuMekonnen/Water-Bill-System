'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  FaChartLine, 
  FaTint, 
  FaCalendarAlt, 
  FaArrowLeft,
  FaDownload,
  FaInfoCircle
} from 'react-icons/fa'
import axios from 'axios'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function CustomerUsagePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [usageData, setUsageData] = useState({
    readings: [],
    stats: {
      totalConsumption: 0,
      averageUsage: 0,
      highestUsage: 0,
      lowestUsage: 0,
      readingsCount: 0
    }
  })

  useEffect(() => {
    fetchUsageData()
  }, [])

  const fetchUsageData = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      const response = await axios.get('/api/meter-readings/usage')
      
      setUsageData({
        readings: response.data.data || [],
        stats: response.data.stats || {
          totalConsumption: 0,
          averageUsage: 0,
          highestUsage: 0,
          lowestUsage: 0,
          readingsCount: 0
        }
      })
    } catch (error) {
      console.error('Error fetching usage data:', error)
      toast.error('Failed to load usage data')
    } finally {
      setLoading(false)
    }
  }

  const exportData = () => {
    const data = usageData.readings.map(reading => ({
      Date: new Date(reading.readingDate).toLocaleDateString(),
      'Previous Reading (m³)': reading.previousReading,
      'Current Reading (m³)': reading.currentReading,
      'Consumption (m³)': reading.consumption
    }))
    
    const csv = [
      ['Date', 'Previous Reading (m³)', 'Current Reading (m³)', 'Consumption (m³)'],
      ...data.map(row => [row.Date, row['Previous Reading (m³)'], row['Current Reading (m³)'], row['Consumption (m³)']])
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `water_usage_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
    toast.success('Data exported successfully!')
  }

  if (loading) return <LoadingSpinner />

  // Simple bar chart using CSS
  const maxConsumption = Math.max(...usageData.readings.map(r => r.consumption), 0)

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/customer" className="text-blue-600 hover:text-blue-700 flex items-center gap-2 mb-4">
            <FaArrowLeft className="text-sm" />
            Back to Dashboard
          </Link>
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaChartLine className="text-2xl text-blue-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Water Usage Analytics</h1>
                <p className="text-gray-600 mt-1">Track your water consumption history</p>
              </div>
            </div>
            <button
              onClick={exportData}
              className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
            >
              <FaDownload />
              <span>Export Data</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaTint className="text-2xl text-blue-600" />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm mb-1">Total Consumption</h3>
            <p className="text-2xl font-bold text-gray-900">{usageData.stats.totalConsumption} m³</p>
            <p className="text-xs text-gray-400 mt-2">Overall water usage</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <FaChartLine className="text-2xl text-green-600" />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm mb-1">Average Monthly Usage</h3>
            <p className="text-2xl font-bold text-gray-900">{usageData.stats.averageUsage} m³</p>
            <p className="text-xs text-gray-400 mt-2">Per reading</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-red-100 rounded-lg">
                <FaChartLine className="text-2xl text-red-600" />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm mb-1">Highest Usage</h3>
            <p className="text-2xl font-bold text-gray-900">{usageData.stats.highestUsage} m³</p>
            <p className="text-xs text-gray-400 mt-2">Peak consumption</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <FaCalendarAlt className="text-2xl text-purple-600" />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm mb-1">Total Readings</h3>
            <p className="text-2xl font-bold text-gray-900">{usageData.stats.readingsCount}</p>
            <p className="text-xs text-gray-400 mt-2">Meter readings recorded</p>
          </motion.div>
        </div>

        {/* Usage Chart */}
        {usageData.readings.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-lg shadow-md p-6 mb-8"
          >
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <FaChartLine className="text-blue-600" />
              Consumption History
            </h2>
            <div className="relative h-80">
              <div className="absolute bottom-0 left-0 right-0 top-8 flex items-end space-x-2">
                {usageData.readings.slice(0, 12).map((reading, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center group">
                    <div className="relative w-full">
                      <div 
                        className="w-full bg-blue-500 rounded-t transition-all duration-500 hover:bg-blue-600 cursor-pointer"
                        style={{ height: `${(reading.consumption / maxConsumption) * 250}px` }}
                      >
                        <div className="opacity-0 group-hover:opacity-100 transition absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs rounded px-2 py-1 whitespace-nowrap">
                          {reading.consumption} m³
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-gray-600 mt-2">
                      {new Date(reading.readingDate).toLocaleString('default', { month: 'short', year: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Usage Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-lg shadow-md p-6"
        >
          <h2 className="text-xl font-semibold mb-4">Detailed History</h2>
          {usageData.readings.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Reading Date</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Previous (m³)</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Current (m³)</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Consumption (m³)</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {usageData.readings.map((reading, index) => (
                    <tr key={index} className="border-t">
                      <td className="px-4 py-2 text-sm">{new Date(reading.readingDate).toLocaleDateString()}</td>
                      <td className="px-4 py-2 text-sm">{reading.previousReading}</td>
                      <td className="px-4 py-2 text-sm">{reading.currentReading}</td>
                      <td className="px-4 py-2 text-sm font-semibold text-blue-600">{reading.consumption} m³</td>
                      <td className="px-4 py-2 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          reading.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {reading.status || 'APPROVED'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <FaInfoCircle className="mx-auto text-4xl text-gray-400 mb-3" />
              <p className="text-gray-500">No water usage data available yet</p>
              <p className="text-sm text-gray-400 mt-2">Meter readings will appear here once recorded</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaDownload, FaEye, FaSearch } from 'react-icons/fa'
import axios from 'axios'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Link from 'next/link'

export default function CustomerBills() {
  const [loading, setLoading] = useState(true)
  const [bills, setBills] = useState([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchBills()
  }, [])

  const fetchBills = async () => {
    try {
      const response = await axios.get('/api/bills')
      setBills(response.data.data || [])
    } catch (error) {
      console.error('Error fetching bills:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredBills = bills.filter(bill => {
    if (filter === 'all') return true
    return bill.status === filter.toUpperCase()
  })

  if (loading) return <LoadingSpinner />

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Bills</h1>
          <p className="text-gray-600 mt-2">View and download your water bills</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex space-x-4">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg transition ${
                filter === 'all' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              All Bills
            </button>
            <button
              onClick={() => setFilter('unpaid')}
              className={`px-4 py-2 rounded-lg transition ${
                filter === 'unpaid' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Unpaid
            </button>
            <button
              onClick={() => setFilter('paid')}
              className={`px-4 py-2 rounded-lg transition ${
                filter === 'paid' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Paid
            </button>
          </div>
        </div>

        {/* Bills List */}
        <div className="space-y-4">
          {filteredBills.length > 0 ? (
            filteredBills.map((bill, index) => (
              <motion.div
                key={bill.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Bill #{bill.id.slice(-8)}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Period: {bill.month}/{bill.year}
                    </p>
                    <p className="text-sm text-gray-600">
                      Due Date: {new Date(bill.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-600">${bill.totalAmount}</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mt-2 ${
                      bill.status === 'PAID' 
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {bill.status}
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex space-x-3">
                  <button className="flex items-center space-x-2 text-blue-600 hover:text-blue-700">
                    <FaEye />
                    <span>View Details</span>
                  </button>
                  <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-700">
                    <FaDownload />
                    <span>Download PDF</span>
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <p className="text-gray-500">No bills found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaDownload, FaEye, FaSearch, FaFilter } from 'react-icons/fa'
import axios from 'axios'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Modal from '@/components/ui/Modal'

export default function CustomerBills() {
  const [loading, setLoading] = useState(true)
  const [bills, setBills] = useState([])
  const [filter, setFilter] = useState('all')
  const [selectedBill, setSelectedBill] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    fetchBills()
  }, [])

  const fetchBills = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) return
      
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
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
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Bills</h1>
          <p className="text-gray-600 mt-2">View and download your water bills</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex flex-wrap gap-4">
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
                  ? 'bg-yellow-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Unpaid
            </button>
            <button
              onClick={() => setFilter('paid')}
              className={`px-4 py-2 rounded-lg transition ${
                filter === 'paid' 
                  ? 'bg-green-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Paid
            </button>
            <button
              onClick={() => setFilter('overdue')}
              className={`px-4 py-2 rounded-lg transition ${
                filter === 'overdue' 
                  ? 'bg-red-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Overdue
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
                <div className="flex justify-between items-start flex-wrap gap-4">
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
                    <p className="text-sm text-gray-600">
                      Consumption: {bill.meterReading?.consumption || 0} m³
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-600">${bill.totalAmount}</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mt-2 ${
                      bill.status === 'PAID' 
                        ? 'bg-green-100 text-green-800'
                        : bill.status === 'OVERDUE'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {bill.status}
                    </span>
                  </div>
                </div>
                
                {/* Bill Details */}
                <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-3 p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-xs text-gray-500">Water Charges</p>
                    <p className="font-semibold">${bill.waterCharges}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Sewer Charges</p>
                    <p className="font-semibold">${bill.sewerCharges}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Taxes</p>
                    <p className="font-semibold">${bill.taxes}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Penalties</p>
                    <p className="font-semibold">${bill.penalties}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Total</p>
                    <p className="font-semibold text-blue-600">${bill.totalAmount}</p>
                  </div>
                </div>
                
                <div className="mt-4 flex space-x-3">
                  <button
                    onClick={() => {
                      setSelectedBill(bill)
                      setIsModalOpen(true)
                    }}
                    className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
                  >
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

      {/* Bill Details Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Bill Details"
        size="lg"
      >
        {selectedBill && (
          <div className="space-y-4">
            <div className="border-b pb-4">
              <h3 className="font-semibold text-lg">Bill Information</h3>
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div>
                  <p className="text-sm text-gray-500">Bill Number</p>
                  <p className="font-medium">{selectedBill.id.slice(-12)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                    selectedBill.status === 'PAID' 
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {selectedBill.status}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Period</p>
                  <p>{selectedBill.month}/{selectedBill.year}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Due Date</p>
                  <p>{new Date(selectedBill.dueDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Generated On</p>
                  <p>{new Date(selectedBill.generatedAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
            
            <div className="border-b pb-4">
              <h3 className="font-semibold text-lg">Charge Breakdown</h3>
              <div className="space-y-2 mt-2">
                <div className="flex justify-between">
                  <span>Water Charges ({selectedBill.meterReading?.consumption || 0} m³)</span>
                  <span>${selectedBill.waterCharges}</span>
                </div>
                <div className="flex justify-between">
                  <span>Sewer Charges</span>
                  <span>${selectedBill.sewerCharges}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes</span>
                  <span>${selectedBill.taxes}</span>
                </div>
                {selectedBill.penalties > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span>Late Penalty</span>
                    <span>${selectedBill.penalties}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold pt-2 border-t">
                  <span>Total Amount</span>
                  <span>${selectedBill.totalAmount}</span>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Close
              </button>
              {selectedBill.status !== 'PAID' && (
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Pay Now
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
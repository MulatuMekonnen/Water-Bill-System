'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaPlus, FaCommentDots, FaCheckCircle, FaClock } from 'react-icons/fa'
import axios from 'axios'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Modal from '@/components/ui/Modal'
import ComplaintForm from '@/components/forms/ComplaintForm'
import toast from 'react-hot-toast'

export default function CustomerComplaints() {
  const [loading, setLoading] = useState(true)
  const [complaints, setComplaints] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    fetchComplaints()
  }, [])

  const fetchComplaints = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) return
      
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      const response = await axios.get('/api/complaints')
      setComplaints(response.data.data || [])
    } catch (error) {
      console.error('Error fetching complaints:', error)
      toast.error('Failed to load complaints')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'RESOLVED':
        return 'bg-green-100 text-green-800'
      case 'IN_PROGRESS':
        return 'bg-blue-100 text-blue-800'
      case 'REJECTED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-yellow-100 text-yellow-800'
    }
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case 'RESOLVED':
        return <FaCheckCircle className="text-green-500" />
      case 'IN_PROGRESS':
        return <FaClock className="text-blue-500" />
      default:
        return <FaCommentDots className="text-yellow-500" />
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Complaints</h1>
            <p className="text-gray-600 mt-2">Track and manage your support requests</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition"
          >
            <FaPlus />
            <span>Submit Complaint</span>
          </button>
        </div>

        {/* Complaints List */}
        <div className="space-y-4">
          {complaints.length > 0 ? (
            complaints.map((complaint, index) => (
              <motion.div
                key={complaint.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
              >
                <div className="flex justify-between items-start flex-wrap gap-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      {getStatusIcon(complaint.status)}
                      <h3 className="text-lg font-semibold text-gray-900">{complaint.subject}</h3>
                    </div>
                    <p className="text-gray-600 mt-2">{complaint.description}</p>
                    <p className="text-xs text-gray-400 mt-2">
                      Submitted: {new Date(complaint.createdAt).toLocaleDateString()}
                    </p>
                    {complaint.response && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm font-semibold text-gray-700">Response:</p>
                        <p className="text-sm text-gray-600 mt-1">{complaint.response}</p>
                      </div>
                    )}
                  </div>
                  <div>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(complaint.status)}`}>
                      {complaint.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <FaCommentDots className="mx-auto text-5xl text-gray-400 mb-4" />
              <p className="text-gray-500">No complaints submitted yet</p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="mt-4 text-purple-600 hover:text-purple-700 font-semibold"
              >
                Submit your first complaint →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Submit Complaint Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Submit a Complaint"
        size="md"
      >
        <ComplaintForm
          onSuccess={() => {
            setIsModalOpen(false)
            fetchComplaints()
            toast.success('Complaint submitted successfully')
          }}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  )
}
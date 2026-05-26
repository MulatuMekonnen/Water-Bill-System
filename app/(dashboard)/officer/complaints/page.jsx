'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaCommentDots, FaCheckCircle, FaClock, FaReply, FaEye } from 'react-icons/fa'
import axios from 'axios'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Modal from '@/components/ui/Modal'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function OfficerComplaints() {
  const [loading, setLoading] = useState(true)
  const [complaints, setComplaints] = useState([])
  const [selectedComplaint, setSelectedComplaint] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [responseText, setResponseText] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    fetchComplaints()
  }, [])

  const fetchComplaints = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) return

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      const response = await axios.get('/api/officer/complaints')
      setComplaints(response.data.data || [])
    } catch (error) {
      console.error('Error fetching complaints:', error)
      toast.error('Failed to load complaints')
    } finally {
      setLoading(false)
    }
  }

  const handleRespond = async () => {
    if (!responseText.trim()) {
      toast.error('Please enter a response')
      return
    }

    try {
      await axios.put('/api/officer/complaints', {
        complaintId: selectedComplaint.id,
        response: responseText,
        status: status || 'RESOLVED'
      })
      
      toast.success('Response sent successfully!')
      setIsModalOpen(false)
      setResponseText('')
      fetchComplaints()
    } catch (error) {
      console.error('Error responding to complaint:', error)
      toast.error('Failed to send response')
    }
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'RESOLVED': return 'bg-green-100 text-green-800'
      case 'IN_PROGRESS': return 'bg-blue-100 text-blue-800'
      case 'REJECTED': return 'bg-red-100 text-red-800'
      default: return 'bg-yellow-100 text-yellow-800'
    }
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case 'RESOLVED': return <FaCheckCircle className="text-green-500" />
      case 'IN_PROGRESS': return <FaClock className="text-blue-500" />
      default: return <FaCommentDots className="text-yellow-500" />
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/officer" className="text-green-600 hover:text-green-700 flex items-center gap-2 mb-4">
            ← Back to Dashboard
          </Link>
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-purple-100 rounded-lg">
              <FaCommentDots className="text-2xl text-purple-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Customer Complaints</h1>
              <p className="text-gray-600 mt-1">Review and respond to customer complaints</p>
            </div>
          </div>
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
                    <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-500">
                      <span>Customer: {complaint.customer?.user?.name}</span>
                      <span>Email: {complaint.customer?.user?.email}</span>
                      <span>Submitted: {new Date(complaint.createdAt).toLocaleDateString()}</span>
                    </div>
                    {complaint.response && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm font-semibold text-gray-700">Response:</p>
                        <p className="text-sm text-gray-600 mt-1">{complaint.response}</p>
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(complaint.status)}`}>
                      {complaint.status.replace('_', ' ')}
                    </span>
                    {complaint.status !== 'RESOLVED' && (
                      <button
                        onClick={() => {
                          setSelectedComplaint(complaint)
                          setStatus('RESOLVED')
                          setIsModalOpen(true)
                        }}
                        className="mt-2 flex items-center gap-1 text-purple-600 hover:text-purple-700 text-sm"
                      >
                        <FaReply />
                        Respond
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <FaCommentDots className="mx-auto text-5xl text-gray-400 mb-4" />
              <p className="text-gray-500">No complaints found</p>
            </div>
          )}
        </div>
      </div>

      {/* Response Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Respond to Complaint"
        size="md"
      >
        {selectedComplaint && (
          <div className="space-y-4">
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-sm font-semibold">Customer Complaint:</p>
              <p className="text-sm text-gray-600 mt-1">{selectedComplaint.description}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Response *
              </label>
              <textarea
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
                rows="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Enter your response to this complaint..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="RESOLVED">Resolved</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleRespond}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Send Response
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  FaUserTie, 
  FaPlus, 
  FaEdit, 
  FaTrash, 
  FaEye, 
  FaSearch,
  FaCheckCircle,
  FaTimesCircle,
  FaEnvelope,
  FaPhone,
  FaBuilding,
  FaKey,
  FaCopy
} from 'react-icons/fa'
import axios from 'axios'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import Modal from '@/components/ui/Modal'
import toast from 'react-hot-toast'
import Link from 'next/link'

export default function OfficersPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [officers, setOfficers] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState('add')
  const [selectedOfficer, setSelectedOfficer] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    employeeId: '',
    department: ''
  })

  useEffect(() => {
    fetchOfficers()
  }, [])

  const fetchOfficers = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      const response = await axios.get('/api/officers')
      setOfficers(response.data.data || [])
    } catch (error) {
      console.error('Error fetching officers:', error)
      toast.error('Failed to fetch officers')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('token')
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

      if (modalMode === 'add') {
        await axios.post('/api/officers', formData)
        toast.success('Water officer registered successfully!')
      } else {
        await axios.put(`/api/officers/${selectedOfficer.id}`, formData)
        toast.success('Officer updated successfully!')
      }
      setIsModalOpen(false)
      fetchOfficers()
      resetForm()
    } catch (error) {
      console.error('Error saving officer:', error)
      toast.error(error.response?.data?.message || 'Failed to save officer')
    }
  }

  const handleDelete = async (id, hasRelatedRecords = true) => {
  if (hasRelatedRecords) {
    // If officer has related records, suggest deactivation instead
    if (window.confirm('This officer has existing records (meter readings, notifications, etc.).\n\nWould you like to deactivate them instead of deleting? Click OK to deactivate, Cancel to force delete.')) {
      // Deactivate instead of delete
      await handleToggleStatus(id, true)
      return
    }
  }
  
  if (window.confirm('Are you sure you want to permanently delete this officer? This action cannot be undone.')) {
    try {
      const token = localStorage.getItem('token')
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      await axios.delete(`/api/officers/${id}`)
      toast.success('Officer deleted successfully')
      fetchOfficers()
    } catch (error) {
      console.error('Error deleting officer:', error)
      toast.error(error.response?.data?.message || 'Failed to delete officer. Please deactivate instead.')
    }
  }
}

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      const token = localStorage.getItem('token')
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      await axios.patch(`/api/officers/${id}/status`, { isActive: !currentStatus })
      toast.success(`Officer ${!currentStatus ? 'activated' : 'deactivated'} successfully`)
      fetchOfficers()
    } catch (error) {
      console.error('Error toggling status:', error)
      toast.error('Failed to update officer status')
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      employeeId: '',
      department: ''
    })
    setSelectedOfficer(null)
  }

  const openEditModal = (officer) => {
    setSelectedOfficer(officer)
    setFormData({
      name: officer.user.name,
      email: officer.user.email,
      phone: officer.user.phone || '',
      employeeId: officer.employeeId,
      department: officer.department
    })
    setModalMode('edit')
    setIsModalOpen(true)
  }

  const copyCredentials = (email, password) => {
    const credentials = `Email: ${email}\nPassword: ${password}`
    navigator.clipboard.writeText(credentials)
    toast.success('Credentials copied to clipboard!')
  }

  const filteredOfficers = officers.filter(officer =>
    officer.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    officer.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    officer.employeeId.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) return <LoadingSpinner />

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Water Officers Management</h1>
            <p className="text-gray-600 mt-2">Manage water officers and their permissions</p>
          </div>
          <button
            onClick={() => {
              resetForm()
              setModalMode('add')
              setIsModalOpen(true)
            }}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            <FaPlus />
            <span>Register Officer</span>
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaUserTie className="text-2xl text-blue-600" />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm mb-1">Total Officers</h3>
            <p className="text-2xl font-bold text-gray-900">{officers.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <FaCheckCircle className="text-2xl text-green-600" />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm mb-1">Active Officers</h3>
            <p className="text-2xl font-bold text-gray-900">
              {officers.filter(o => o.user.isActive).length}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <FaBuilding className="text-2xl text-yellow-600" />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm mb-1">Departments</h3>
            <p className="text-2xl font-bold text-gray-900">
              {[...new Set(officers.map(o => o.department))].length}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <FaKey className="text-2xl text-purple-600" />
              </div>
            </div>
            <h3 className="text-gray-500 text-sm mb-1">Default Password</h3>
            <p className="text-lg font-bold text-gray-900 font-mono">officer123</p>
            <p className="text-xs text-gray-400 mt-1">Change on first login</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or employee ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Officers Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Officer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredOfficers.map((officer, index) => (
                  <motion.tr
                    key={officer.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <FaUserTie className="text-blue-600" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{officer.user.name}</div>
                          <div className="text-sm text-gray-500">{officer.user.phone || 'No phone'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{officer.user.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-mono text-gray-900">{officer.employeeId}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{officer.department}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        officer.user.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {officer.user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(officer.user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-3">
                        <button
                          onClick={() => openEditModal(officer)}
                          className="text-green-600 hover:text-green-900"
                          title="Edit Officer"
                        >
                          <FaEdit />
                        </button>
                        <button
                          onClick={() => copyCredentials(officer.user.email, 'officer123')}
                          className="text-purple-600 hover:text-purple-900"
                          title="Copy Credentials"
                        >
                          <FaCopy />
                        </button>
                        <button
                          onClick={() => handleToggleStatus(officer.id, officer.user.isActive)}
                          className={`${officer.user.isActive ? 'text-red-600' : 'text-green-600'} hover:opacity-80`}
                          title={officer.user.isActive ? 'Deactivate' : 'Activate'}
                        >
                          {officer.user.isActive ? <FaTimesCircle /> : <FaCheckCircle />}
                        </button>
                        <button
                          onClick={() => handleDelete(officer.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete Officer"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filteredOfficers.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No officers found</p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="mt-4 text-blue-600 hover:text-blue-700"
              >
                Register your first officer →
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Officer Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalMode === 'add' ? 'Register New Water Officer' : 'Edit Officer'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address *
            </label>
            <div className="relative">
              <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="officer@waterbill.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number
            </label>
            <div className="relative">
              <FaPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="+1 234 567 8900"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Employee ID *
            </label>
            <input
              type="text"
              required
              value={formData.employeeId}
              onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="EMP001"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Department *
            </label>
            <select
              required
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Department</option>
              <option value="Billing Department">Billing Department</option>
              <option value="Meter Reading Department">Meter Reading Department</option>
              <option value="Customer Service">Customer Service</option>
              <option value="Field Operations">Field Operations</option>
              <option value="Compliance">Compliance</option>
            </select>
          </div>

          {modalMode === 'add' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                <strong>Default Login Credentials:</strong><br />
                Email: {formData.email || 'officer@example.com'}<br />
                Password: officer123
              </p>
              <p className="text-xs text-blue-600 mt-2">
                The officer can change their password after first login.
              </p>
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              {modalMode === 'add' ? 'Register Officer' : 'Update Officer'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
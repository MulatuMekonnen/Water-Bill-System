'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import axios from 'axios'
import toast from 'react-hot-toast'

export default function MeterReadingForm({ customerId, onSuccess, onCancel }) {
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const previousReading = watch('previousReading')

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      await axios.post('/api/meter-readings', {
        ...data,
        customerId,
        consumption: data.currentReading - data.previousReading
      })
      toast.success('Meter reading recorded successfully')
      onSuccess()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to record reading')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Previous Reading
        </label>
        <input
          {...register('previousReading', { 
            required: 'Previous reading is required',
            min: 0
          })}
          type="number"
          step="0.01"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter previous meter reading"
        />
        {errors.previousReading && (
          <p className="mt-1 text-sm text-red-600">{errors.previousReading.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Current Reading
        </label>
        <input
          {...register('currentReading', { 
            required: 'Current reading is required',
            min: 0,
            validate: value => value > previousReading || 'Current reading must be greater than previous reading'
          })}
          type="number"
          step="0.01"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter current meter reading"
        />
        {errors.currentReading && (
          <p className="mt-1 text-sm text-red-600">{errors.currentReading.message}</p>
        )}
      </div>

      {previousReading && watch('currentReading') && (
        <div className="bg-blue-50 p-3 rounded-lg">
          <p className="text-sm text-blue-800">
            Consumption: {(watch('currentReading') - previousReading).toFixed(2)} m³
          </p>
        </div>
      )}

      <div className="flex justify-end space-x-3 mt-6">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
        >
          {loading ? 'Recording...' : 'Record Reading'}
        </button>
      </div>
    </form>
  )
}
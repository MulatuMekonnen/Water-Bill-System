'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import axios from 'axios'
import toast from 'react-hot-toast'
import Link from 'next/link'
import { 
  FaWater, 
  FaEnvelope, 
  FaLock, 
  FaEye, 
  FaEyeSlash,
  FaUserShield,
  FaUserTie,
  FaUser,
  FaArrowRight
} from 'react-icons/fa'
import { useAuth } from '@/hooks/useAuth'

export default function LoginPage() {
  const router = useRouter()
  const { login, user, isAuthenticated } = useAuth()
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [selectedDemo, setSelectedDemo] = useState(null)
  const { register, handleSubmit, setValue, formState: { errors } } = useForm()

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated && user) {
      const redirectTo = user.role === 'SUPER_ADMIN' ? '/admin' : 
                        user.role === 'OFFICER' ? '/officer' : '/customer'
      router.push(redirectTo)
    }
  }, [isAuthenticated, user, router])

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const result = await login(data.email, data.password)
      if (result.success) {
        toast.success('Login successful!')
        // Redirect based on role
        if (result.role === 'SUPER_ADMIN') {
          router.push('/admin')
        } else if (result.role === 'OFFICER') {
          router.push('/officer')
        } else {
          router.push('/customer')
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const fillDemoCredentials = (demo) => {
    setValue('email', demo.email)
    setValue('password', demo.password)
    setSelectedDemo(demo.role)
    toast.success(`${demo.role} demo credentials filled! Click Sign in to continue.`)
  }

  const demoAccounts = [
    {
      role: 'Super Admin',
      email: 'admin@waterbill.com',
      password: 'admin123',
      icon: <FaUserShield className="text-2xl" />,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-gradient-to-r from-blue-50 to-blue-100',
      borderColor: 'border-blue-200',
      hoverColor: 'hover:from-blue-100 hover:to-blue-200',
      description: 'Full system access & control'
    },
    {
      role: 'Water Officer',
      email: 'officer@waterbill.com',
      password: 'officer123',
      icon: <FaUserTie className="text-2xl" />,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-gradient-to-r from-green-50 to-green-100',
      borderColor: 'border-green-200',
      hoverColor: 'hover:from-green-100 hover:to-green-200',
      description: 'Manage meter readings & bills'
    },
    {
      role: 'Customer',
      email: 'customer@example.com',
      password: 'customer123',
      icon: <FaUser className="text-2xl" />,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-gradient-to-r from-purple-50 to-purple-100',
      borderColor: 'border-purple-200',
      hoverColor: 'hover:from-purple-100 hover:to-purple-200',
      description: 'View bills & track usage'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6">
            <div className="text-center">
              <FaWater className="mx-auto h-12 w-12 text-white mb-4" />
              <h2 className="text-3xl font-extrabold text-white">
                Welcome Back
              </h2>
              <p className="mt-2 text-blue-100">
                Sign in to your account
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="px-8 py-8">
            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
              {/* Email Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaEnvelope className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    {...register('email', { 
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address'
                      }
                    })}
                    type="email"
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your email"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>

              {/* Password Field with Show/Hide */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaLock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    {...register('password', { required: 'Password is required' })}
                    type={showPassword ? 'text' : 'password'}
                    className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showPassword ? (
                      <FaEyeSlash className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    ) : (
                      <FaEye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
                )}
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                    Remember me
                  </label>
                </div>

                <div className="text-sm">
                  <Link href="/forgot-password" className="font-medium text-blue-600 hover:text-blue-500">
                    Forgot password?
                  </Link>
                </div>
              </div>

              {/* Sign In Button */}
              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  {loading ? (
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    'Sign in'
                  )}
                </button>
              </div>
            </form>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or</span>
              </div>
            </div>

            {/* Sign Up Link - Now above demo accounts */}
            <div className="text-center mb-6">
              <p className="text-sm text-gray-600">
                Don't have an account?{' '}
                <Link href="/register" className="font-semibold text-blue-600 hover:text-blue-500 transition-colors inline-flex items-center gap-1">
                  Create new account
                  <FaArrowRight className="text-xs" />
                </Link>
              </p>
            </div>

            {/* Demo Accounts Section - Clickable Cards */}
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-gray-700">
                  Quick Demo Access
                </p>
                <span className="text-xs text-gray-500">Click to select</span>
              </div>
              
              <div className="grid grid-cols-1 gap-3">
                {demoAccounts.map((demo, index) => (
                  <motion.button
                    key={demo.role}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => fillDemoCredentials(demo)}
                    className={`relative w-full text-left p-4 rounded-xl transition-all duration-300 transform hover:scale-102 ${demo.bgColor} border-2 ${
                      selectedDemo === demo.role 
                        ? `${demo.borderColor} shadow-lg ring-2 ring-offset-2 ${demo.color.replace('from', 'ring').replace('to', '')}`
                        : 'border-gray-200 hover:border-gray-300'
                    } ${demo.hoverColor}`}
                  >
                    <div className="flex items-start space-x-4">
                      <div className={`p-3 rounded-full bg-gradient-to-r ${demo.color} text-white shadow-md`}>
                        {demo.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-gray-800">{demo.role}</h3>
                          {selectedDemo === demo.role && (
                            <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700">
                              Selected
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{demo.description}</p>
                        <p className="text-xs text-gray-400 mt-2 font-mono">{demo.email}</p>
                      </div>
                      <FaArrowRight className={`text-gray-400 mt-3 transition-transform duration-300 ${
                        selectedDemo === demo.role ? 'translate-x-1' : ''
                      }`} />
                    </div>
                    
                    {/* Selection indicator */}
                    {selectedDemo === demo.role && (
                      <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gradient-to-r ${demo.color}`} />
                    )}
                  </motion.button>
                ))}
              </div>
              
              {/* Helper text */}
              <p className="text-xs text-gray-400 text-center mt-3">
                Click any demo account to auto-fill credentials, then click Sign in
              </p>
            </div>
          </div>
        </motion.div>

        {/* Footer Note */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 text-center text-xs text-gray-500"
        >
          By signing in, you agree to our Terms of Service and Privacy Policy
        </motion.p>
      </div>
    </div>
  )
}
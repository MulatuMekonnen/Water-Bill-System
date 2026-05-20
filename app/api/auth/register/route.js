import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { hashPassword } from '@/lib/auth'

export async function POST(request) {
  try {
    const { name, email, password, phone, address, houseNumber } = await request.json()
    
    // Validate input
    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, message: 'Name, email and password are required' },
        { status: 400 }
      )
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Invalid email format' },
        { status: 400 }
      )
    }
    
    // Validate password strength
    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters long' },
        { status: 400 }
      )
    }
    
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })
    
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: 'Email already registered' },
        { status: 400 }
      )
    }
    
    // Hash password
    const hashedPassword = await hashPassword(password)
    
    // Generate unique meter and account numbers
    const timestamp = Date.now()
    const randomNum = Math.floor(Math.random() * 10000)
    const meterNumber = `MTR${timestamp}${randomNum}`
    const accountNumber = `ACC${timestamp}${randomNum}`
    
    // Create user and customer in transaction
    const result = await prisma.$transaction(async (prisma) => {
      // Create user
      const user = await prisma.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          phone: phone || null,
          role: 'CUSTOMER',
          isActive: true
        }
      })
      
      // Create customer profile
      const customer = await prisma.customer.create({
        data: {
          userId: user.id,
          meterNumber,
          houseNumber: houseNumber || 'N/A',
          address: address || 'N/A',
          accountNumber,
          connectionDate: new Date()
        }
      })
      
      // Create welcome notification
      await prisma.notification.create({
        data: {
          userId: user.id,
          title: 'Welcome to WaterBill System',
          message: 'Thank you for registering with WaterBill Management System. Your account has been created successfully.',
          type: 'SYSTEM_ANNOUNCEMENT',
          isRead: false
        }
      })
      
      return { user, customer }
    })
    
    // Return success response (without sensitive data)
    return NextResponse.json({
      success: true,
      message: 'Registration successful',
      data: {
        name: result.user.name,
        email: result.user.email,
        meterNumber: result.customer.meterNumber,
        accountNumber: result.customer.accountNumber
      }
    })
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error. Please try again later.' },
      { status: 500 }
    )
  }
}
import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser, hashPassword } from '@/lib/auth'

// GET all customers (Admin & Officer only)
export async function GET(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || (user.role !== 'SUPER_ADMIN' && user.role !== 'OFFICER')) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page')) || 1
    const limit = parseInt(searchParams.get('limit')) || 10
    const skip = (page - 1) * limit
    
    let where = {}
    
    if (search) {
      where = {
        OR: [
          { user: { name: { contains: search, mode: 'insensitive' } } },
          { user: { email: { contains: search, mode: 'insensitive' } } },
          { meterNumber: { contains: search, mode: 'insensitive' } }
        ]
      }
    }
    
    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              isActive: true
            }
          },
          _count: {
            select: {
              bills: true,
              payments: true
            }
          }
        },
        skip,
        take: limit,
        orderBy: {
          user: {
            name: 'asc'
          }
        }
      }),
      prisma.customer.count({ where })
    ])
    
    return NextResponse.json({
      success: true,
      data: customers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Get customers error:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST create new customer (Admin & Officer only)
export async function POST(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || (user.role !== 'SUPER_ADMIN' && user.role !== 'OFFICER')) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { name, email, phone, address, houseNumber } = await request.json()
    
    // Validate required fields
    if (!name || !email || !houseNumber || !address) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields: name, email, houseNumber, and address are required' },
        { status: 400 }
      )
    }
    
    // Check if email exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })
    
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: 'Email already exists' },
        { status: 400 }
      )
    }
    
    // Generate unique identifiers
    const timestamp = Date.now()
    const randomNum = Math.floor(Math.random() * 10000)
    const meterNumber = `MTR${timestamp}${randomNum}`
    const accountNumber = `ACC${timestamp}${randomNum}`
    
    // Hash default password
    const defaultPassword = await hashPassword('password123')
    
    // Create user and customer in transaction
    const customer = await prisma.$transaction(async (prisma) => {
      const newUser = await prisma.user.create({
        data: {
          name,
          email,
          password: defaultPassword,
          phone: phone || null,
          role: 'CUSTOMER',
          isActive: true
        }
      })
      
      const newCustomer = await prisma.customer.create({
        data: {
          userId: newUser.id,
          meterNumber,
          houseNumber,
          address,
          accountNumber,
          connectionDate: new Date()
        },
        include: {
          user: true
        }
      })
      
      // Create welcome notification
      await prisma.notification.create({
        data: {
          userId: newUser.id,
          title: 'Welcome to WaterBill System',
          message: `Welcome ${name}! Your account has been created successfully. Your meter number is ${meterNumber}. Default password: password123`,
          type: 'SYSTEM_ANNOUNCEMENT',
          isRead: false
        }
      })
      
      return newCustomer
    })
    
    return NextResponse.json({
      success: true,
      message: 'Customer created successfully',
      data: {
        id: customer.id,
        name: customer.user.name,
        email: customer.user.email,
        meterNumber: customer.meterNumber,
        accountNumber: customer.accountNumber
      }
    })
  } catch (error) {
    console.error('Create customer error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser, hashPassword } from '@/lib/auth'

// GET all officers
export async function GET(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const officers = await prisma.officer.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            isActive: true,
            createdAt: true
          }
        }
      },
      orderBy: {
        user: {
          name: 'asc'
        }
      }
    })
    
    return NextResponse.json({
      success: true,
      data: officers
    })
  } catch (error) {
    console.error('Error fetching officers:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST create new officer
export async function POST(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { name, email, phone, employeeId, department } = await request.json()
    
    // Validate required fields
    if (!name || !email || !employeeId || !department) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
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
    
    // Check if employee ID exists
    const existingOfficer = await prisma.officer.findUnique({
      where: { employeeId }
    })
    
    if (existingOfficer) {
      return NextResponse.json(
        { success: false, message: 'Employee ID already exists' },
        { status: 400 }
      )
    }
    
    // Hash default password
    const defaultPassword = await hashPassword('officer123')
    
    // Create user and officer
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: defaultPassword,
        phone: phone || null,
        role: 'OFFICER',
        isActive: true
      }
    })
    
    const newOfficer = await prisma.officer.create({
      data: {
        userId: newUser.id,
        employeeId,
        department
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
        message: `Welcome ${name}! Your water officer account has been created. Default password: officer123. Please change your password after first login.`,
        type: 'SYSTEM_ANNOUNCEMENT',
        isRead: false
      }
    })
    
    return NextResponse.json({
      success: true,
      message: 'Officer created successfully',
      data: newOfficer
    })
  } catch (error) {
    console.error('Error creating officer:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
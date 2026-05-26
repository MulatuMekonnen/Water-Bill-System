import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser } from '@/lib/auth'

export async function GET(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { searchParams } = new URL(request.url)
    const customerId = searchParams.get('customerId')
    const limit = parseInt(searchParams.get('limit') || '10')
    
    let where = {}
    if (customerId) {
      where.customerId = customerId
    }
    
    const readings = await prisma.meterReading.findMany({
      where,
      include: {
        customer: {
          include: {
            user: {
              select: {
                name: true,
                email: true
              }
            }
          }
        }
      },
      orderBy: { readingDate: 'desc' },
      take: limit
    })
    
    return NextResponse.json({
      success: true,
      data: readings
    })
  } catch (error) {
    console.error('Error fetching meter readings:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || (user.role !== 'OFFICER' && user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { customerId, previousReading, currentReading, readingDate } = await request.json()
    
    if (!customerId || previousReading === undefined || currentReading === undefined) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    if (currentReading < previousReading) {
      return NextResponse.json(
        { success: false, message: 'Current reading cannot be less than previous reading' },
        { status: 400 }
      )
    }
    
    const consumption = currentReading - previousReading
    
    let officerId = null
    if (user.role === 'OFFICER' && user.officer) {
      officerId = user.officer.id
    }
    
    const reading = await prisma.meterReading.create({
      data: {
        customerId,
        previousReading,
        currentReading,
        consumption,
        readingDate: readingDate ? new Date(readingDate) : new Date(),
        status: 'APPROVED',
        officerId
      }
    })
    
    // Create notification for customer
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
      select: { userId: true }
    })
    
    if (customer) {
      await prisma.notification.create({
        data: {
          userId: customer.userId,
          title: 'Meter Reading Recorded',
          message: `Your meter reading has been recorded. Current reading: ${currentReading} m³, Consumption: ${consumption} m³`,
          type: 'SYSTEM_ANNOUNCEMENT',
          isRead: false
        }
      })
    }
    
    return NextResponse.json({
      success: true,
      message: 'Meter reading recorded successfully',
      data: reading
    })
  } catch (error) {
    console.error('Error creating meter reading:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
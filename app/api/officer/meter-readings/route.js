import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser } from '@/lib/auth'

export async function GET(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || user.role !== 'OFFICER') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const readings = await prisma.meterReading.findMany({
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
      orderBy: {
        readingDate: 'desc'
      }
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
    
    if (!user || user.role !== 'OFFICER') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { customerId, previousReading, currentReading, readingDate } = await request.json()
    
    const consumption = currentReading - previousReading
    
    const reading = await prisma.meterReading.create({
      data: {
        customerId,
        previousReading,
        currentReading,
        consumption,
        readingDate: readingDate ? new Date(readingDate) : new Date(),
        status: 'APPROVED',
        officerId: user.officer?.id
      }
    })
    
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
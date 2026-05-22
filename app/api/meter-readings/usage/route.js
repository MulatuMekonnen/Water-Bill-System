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
    
    // Get customer profile
    const customer = await prisma.customer.findUnique({
      where: { userId: user.id }
    })
    
    if (!customer) {
      return NextResponse.json(
        { success: false, message: 'Customer not found' },
        { status: 404 }
      )
    }
    
    // Get meter readings
    const readings = await prisma.meterReading.findMany({
      where: { customerId: customer.id },
      orderBy: { readingDate: 'asc' },
      take: 12
    })
    
    // Calculate average usage
    const totalConsumption = readings.reduce((sum, r) => sum + r.consumption, 0)
    const averageUsage = readings.length > 0 ? (totalConsumption / readings.length).toFixed(2) : 0
    
    // Format data for chart
    const usageData = readings.map(reading => ({
      month: reading.readingDate.toLocaleString('default', { month: 'short' }),
      usage: reading.consumption,
      date: reading.readingDate
    }))
    
    return NextResponse.json({
      success: true,
      data: usageData,
      stats: {
        averageUsage: parseFloat(averageUsage),
        totalConsumption,
        readingsCount: readings.length
      }
    })
  } catch (error) {
    console.error('Error fetching usage data:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
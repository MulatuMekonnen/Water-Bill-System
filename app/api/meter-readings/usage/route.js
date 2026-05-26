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
    let customer = user.customer
    
    if (!customer) {
      customer = await prisma.customer.findUnique({
        where: { userId: user.id }
      })
    }
    
    if (!customer) {
      return NextResponse.json({
        success: true,
        data: [],
        stats: {
          totalConsumption: 0,
          averageUsage: 0,
          highestUsage: 0,
          lowestUsage: 0,
          readingsCount: 0
        }
      })
    }
    
    // Get all meter readings for this customer
    const readings = await prisma.meterReading.findMany({
      where: { customerId: customer.id },
      orderBy: { readingDate: 'desc' }
    })
    
    // Calculate statistics
    const consumptions = readings.map(r => r.consumption)
    const totalConsumption = consumptions.reduce((sum, c) => sum + c, 0)
    const averageUsage = readings.length > 0 ? (totalConsumption / readings.length).toFixed(2) : 0
    const highestUsage = readings.length > 0 ? Math.max(...consumptions) : 0
    const lowestUsage = readings.length > 0 ? Math.min(...consumptions) : 0
    
    return NextResponse.json({
      success: true,
      data: readings,
      stats: {
        totalConsumption,
        averageUsage: parseFloat(averageUsage),
        highestUsage,
        lowestUsage,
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
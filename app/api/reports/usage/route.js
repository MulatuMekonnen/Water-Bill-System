import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser } from '@/lib/auth'

export async function GET(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const meterReadings = await prisma.meterReading.findMany({
      include: {
        customer: true
      }
    })
    
    // Group customers by consumption range
    const usageRanges = {
      '0-50 m³': 0,
      '51-100 m³': 0,
      '101-200 m³': 0,
      '200+ m³': 0
    }
    
    // Get latest reading per customer
    const customerReadings = new Map()
    meterReadings.forEach(reading => {
      const existing = customerReadings.get(reading.customerId)
      if (!existing || reading.readingDate > existing.readingDate) {
        customerReadings.set(reading.customerId, reading)
      }
    })
    
    // Count customers in each range
    customerReadings.forEach(reading => {
      const consumption = reading.consumption || 0
      if (consumption <= 50) usageRanges['0-50 m³']++
      else if (consumption <= 100) usageRanges['51-100 m³']++
      else if (consumption <= 200) usageRanges['101-200 m³']++
      else usageRanges['200+ m³']++
    })
    
    const usageReport = Object.entries(usageRanges).map(([range, count]) => ({
      range,
      count
    }))
    
    return NextResponse.json({ success: true, data: usageReport })
  } catch (error) {
    console.error('Error fetching usage report:', error)
    return NextResponse.json({ success: true, data: [] })
  }
}
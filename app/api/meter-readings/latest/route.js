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
    
    if (!customerId) {
      return NextResponse.json(
        { success: false, message: 'Customer ID is required' },
        { status: 400 }
      )
    }
    
    // Get the latest meter reading for the customer
    const latestReading = await prisma.meterReading.findFirst({
      where: { customerId },
      orderBy: { readingDate: 'desc' }
    })
    
    return NextResponse.json({
      success: true,
      data: latestReading
    })
  } catch (error) {
    console.error('Error fetching latest meter reading:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
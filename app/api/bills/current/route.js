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
    
    // Check if user has customer profile
    let customer = user.customer
    
    if (!customer) {
      // Try to find customer profile
      customer = await prisma.customer.findUnique({
        where: { userId: user.id }
      })
    }
    
    if (!customer) {
      // Return empty data instead of error for customers without profile
      return NextResponse.json({
        success: true,
        data: null,
        message: 'No customer profile found'
      })
    }
    
    const currentBill = await prisma.bill.findFirst({
      where: {
        customerId: customer.id,
        status: 'UNPAID'
      },
      orderBy: {
        dueDate: 'asc'
      },
      include: {
        meterReading: true
      }
    })
    
    return NextResponse.json({
      success: true,
      data: currentBill
    })
  } catch (error) {
    console.error('Error fetching current bill:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
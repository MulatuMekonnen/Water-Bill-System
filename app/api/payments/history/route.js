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
    
    // Get payment history
    const payments = await prisma.payment.findMany({
      where: { customerId: customer.id },
      orderBy: { paymentDate: 'desc' },
      take: 10,
      include: {
        bill: {
          select: {
            month: true,
            year: true,
            totalAmount: true
          }
        }
      }
    })
    
    // Get stats
    const allPayments = await prisma.payment.findMany({
      where: { customerId: customer.id }
    })
    
    const totalPaid = allPayments.reduce((sum, p) => sum + p.amount, 0)
    const totalBills = await prisma.bill.count({
      where: { customerId: customer.id }
    })
    
    const unpaidBills = await prisma.bill.findMany({
      where: {
        customerId: customer.id,
        status: 'UNPAID'
      }
    })
    
    const totalDue = unpaidBills.reduce((sum, b) => sum + b.totalAmount, 0)
    
    return NextResponse.json({
      success: true,
      data: payments,
      stats: {
        totalPaid,
        totalBills,
        totalDue
      }
    })
  } catch (error) {
    console.error('Error fetching payment history:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
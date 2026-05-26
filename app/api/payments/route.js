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
    
    // Filter by customer if provided
    if (customerId) {
      where.customerId = customerId
    } else if (user.role === 'CUSTOMER' && user.customer) {
      where.customerId = user.customer.id
    }
    
    const payments = await prisma.payment.findMany({
      where,
      take: limit,
      orderBy: { paymentDate: 'desc' },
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
        },
        bill: true
      }
    })
    
    return NextResponse.json({
      success: true,
      data: payments
    })
  } catch (error) {
    console.error('Error fetching payments:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const body = await request.json()
    const { billId, amount, method, customerId } = body
    
    // Generate receipt number
    const receiptNo = `RCPT${Date.now()}${Math.floor(Math.random() * 1000)}`
    
    const payment = await prisma.payment.create({
      data: {
        billId,
        customerId: customerId || user.customer?.id,
        amount,
        method,
        receiptNo,
        status: 'COMPLETED',
        paymentDate: new Date()
      }
    })
    
    // Update bill status to PAID if full amount is paid
    const bill = await prisma.bill.findUnique({
      where: { id: billId },
      include: { payments: true }
    })
    
    const totalPaid = bill.payments.reduce((sum, p) => sum + p.amount, 0) + amount
    if (totalPaid >= bill.totalAmount) {
      await prisma.bill.update({
        where: { id: billId },
        data: { status: 'PAID' }
      })
    } else if (totalPaid > 0) {
      await prisma.bill.update({
        where: { id: billId },
        data: { status: 'PARTIAL' }
      })
    }
    
    // Create notification
    await prisma.notification.create({
      data: {
        userId: user.id,
        title: 'Payment Received',
        message: `Payment of $${amount} has been received. Receipt: ${receiptNo}`,
        type: 'PAYMENT_CONFIRMATION',
        isRead: false
      }
    })
    
    return NextResponse.json({
      success: true,
      message: 'Payment recorded successfully',
      data: payment
    })
  } catch (error) {
    console.error('Error creating payment:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
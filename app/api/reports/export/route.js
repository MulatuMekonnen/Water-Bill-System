import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getAuthUser } from '@/lib/auth'

export async function POST(request) {
  try {
    const user = await getAuthUser(request)
    
    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { type, startDate, endDate } = await request.json()
    
    const start = startDate ? new Date(startDate) : new Date(new Date().setMonth(new Date().getMonth() - 12))
    const end = endDate ? new Date(endDate) : new Date()
    
    let data = []
    let filename = ''
    
    switch (type) {
      case 'revenue':
        const payments = await prisma.payment.findMany({
          where: {
            paymentDate: { gte: start, lte: end }
          },
          include: {
            customer: {
              include: {
                user: { select: { name: true } }
              }
            }
          }
        })
        data = payments.map(p => ({
          Date: new Date(p.paymentDate).toLocaleDateString(),
          Customer: p.customer?.user?.name || 'Unknown',
          Amount: p.amount,
          Method: p.method,
          ReceiptNo: p.receiptNo
        }))
        filename = `revenue_report_${startDate}_to_${endDate}.json`
        break
        
      case 'customers':
        const customers = await prisma.customer.findMany({
          include: {
            user: true,
            bills: true,
            payments: true
          }
        })
        data = customers.map(c => ({
          Name: c.user.name,
          Email: c.user.email,
          Phone: c.user.phone,
          MeterNumber: c.meterNumber,
          Address: c.address,
          TotalBills: c.bills.length,
          TotalPaid: c.payments.reduce((sum, p) => sum + p.amount, 0)
        }))
        filename = `customer_report_${startDate}_to_${endDate}.json`
        break
        
      case 'bills':
        const bills = await prisma.bill.findMany({
          where: {
            generatedAt: { gte: start, lte: end }
          },
          include: {
            customer: {
              include: { user: true }
            }
          }
        })
        data = bills.map(b => ({
          BillNumber: b.id.slice(-8),
          Customer: b.customer?.user?.name || 'Unknown',
          Amount: b.totalAmount,
          Status: b.status,
          DueDate: new Date(b.dueDate).toLocaleDateString(),
          GeneratedAt: new Date(b.generatedAt).toLocaleDateString()
        }))
        filename = `bills_report_${startDate}_to_${endDate}.json`
        break
        
      default:
        return NextResponse.json(
          { success: false, message: 'Invalid report type' },
          { status: 400 }
        )
    }
    
    return NextResponse.json({
      success: true,
      data,
      filename
    })
  } catch (error) {
    console.error('Error exporting report:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
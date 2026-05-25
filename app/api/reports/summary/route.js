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
    
    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('start')
    const endDate = searchParams.get('end')
    
    const start = startDate ? new Date(startDate) : new Date(new Date().setMonth(new Date().getMonth() - 12))
    const end = endDate ? new Date(endDate) : new Date()
    
    // Get payments within date range
    const payments = await prisma.payment.findMany({
      where: {
        paymentDate: {
          gte: start,
          lte: end
        }
      },
      select: { amount: true }
    })
    
    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0)
    
    // Get bills within date range
    const bills = await prisma.bill.findMany({
      where: {
        generatedAt: {
          gte: start,
          lte: end
        }
      },
      select: { totalAmount: true, status: true }
    })
    
    const totalBills = bills.length
    const averageBill = totalBills > 0 ? bills.reduce((sum, b) => sum + b.totalAmount, 0) / totalBills : 0
    const paidBills = bills.filter(b => b.status === 'PAID').length
    const collectionRate = totalBills > 0 ? (paidBills / totalBills) * 100 : 0
    
    // Get total customers
    const totalCustomers = await prisma.customer.count()
    
    // Get total consumption
    const meterReadings = await prisma.meterReading.findMany({
      select: { consumption: true }
    })
    
    const totalConsumption = meterReadings.reduce((sum, r) => sum + (r.consumption || 0), 0)
    
    const summary = {
      totalRevenue,
      totalCustomers,
      totalBills,
      averageBill: parseFloat(averageBill.toFixed(2)),
      collectionRate: parseFloat(collectionRate.toFixed(1)),
      totalConsumption
    }
    
    return NextResponse.json({ success: true, data: summary })
  } catch (error) {
    console.error('Error fetching summary report:', error)
    return NextResponse.json({ success: true, data: {} })
  }
}
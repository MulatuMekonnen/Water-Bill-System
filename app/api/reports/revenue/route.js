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
    
    // Get all payments within date range
    const payments = await prisma.payment.findMany({
      where: {
        paymentDate: {
          gte: start,
          lte: end
        }
      },
      include: {
        bill: true
      }
    })
    
    // Group by month
    const revenueByMonth = {}
    
    payments.forEach(payment => {
      const date = new Date(payment.paymentDate)
      const monthYear = date.toLocaleString('default', { month: 'short', year: 'numeric' })
      const month = date.toLocaleString('default', { month: 'short' })
      
      if (!revenueByMonth[monthYear]) {
        revenueByMonth[monthYear] = {
          month,
          revenue: 0,
          bills: 0
        }
      }
      revenueByMonth[monthYear].revenue += payment.amount
      revenueByMonth[monthYear].bills += 1
    })
    
    // Convert to array and sort by date
    const revenueReport = Object.values(revenueByMonth)
    // Keep only last 6 months for chart
    const last6Months = revenueReport.slice(-6)
    
    return NextResponse.json({ success: true, data: last6Months })
  } catch (error) {
    console.error('Error fetching revenue report:', error)
    return NextResponse.json({ success: true, data: [] })
  }
}
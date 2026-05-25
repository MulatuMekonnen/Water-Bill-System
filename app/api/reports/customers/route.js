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
    
    // Get date filters
    const start = startDate ? new Date(startDate) : new Date(new Date().setMonth(new Date().getMonth() - 12))
    const end = endDate ? new Date(endDate) : new Date()
    
    // Count new customers (registered within date range)
    const newCustomers = await prisma.user.count({
      where: {
        role: 'CUSTOMER',
        createdAt: {
          gte: start,
          lte: end
        }
      }
    })
    
    // Count active customers (have made at least one payment)
    const activeCustomers = await prisma.customer.count({
      where: {
        payments: {
          some: {}
        }
      }
    })
    
    // Count total customers
    const totalCustomers = await prisma.customer.count()
    
    // Count inactive customers (no payments in last 6 months)
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)
    
    const inactiveCustomers = await prisma.customer.count({
      where: {
        payments: {
          none: {
            paymentDate: {
              gte: sixMonthsAgo
            }
          }
        }
      }
    })
    
    const customerReport = [
      { type: 'New', count: newCustomers, color: '#10B981' },
      { type: 'Active', count: activeCustomers, color: '#3B82F6' },
      { type: 'Total', count: totalCustomers, color: '#8B5CF6' },
      { type: 'Inactive', count: inactiveCustomers, color: '#EF4444' }
    ]
    
    return NextResponse.json({ success: true, data: customerReport })
  } catch (error) {
    console.error('Error fetching customer report:', error)
    return NextResponse.json({ success: true, data: [] })
  }
}
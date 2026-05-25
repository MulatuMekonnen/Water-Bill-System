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
    
    const customers = await prisma.customer.findMany({
      include: {
        user: {
          select: { name: true }
        },
        meterReadings: {
          select: { consumption: true }
        },
        payments: {
          select: { amount: true }
        }
      },
      take: 5
    })
    
    const topCustomers = customers.map(customer => ({
      name: customer.user.name,
      consumption: customer.meterReadings.reduce((sum, r) => sum + r.consumption, 0),
      amount: customer.payments.reduce((sum, p) => sum + p.amount, 0)
    })).sort((a, b) => b.consumption - a.consumption)
    
    return NextResponse.json(topCustomers)
  } catch (error) {
    console.error('Error fetching top customers:', error)
    return NextResponse.json([])
  }
}
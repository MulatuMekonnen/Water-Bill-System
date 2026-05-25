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
    
    const payments = await prisma.payment.findMany({
      select: { amount: true }
    })
    
    const total = payments.reduce((sum, p) => sum + p.amount, 0)
    const revenue = total
    
    return NextResponse.json({ 
      success: true, 
      total,
      revenue
    })
  } catch (error) {
    console.error('Error fetching payment stats:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
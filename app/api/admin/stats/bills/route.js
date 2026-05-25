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
    
    const total = await prisma.bill.count()
    const pending = await prisma.bill.count({ where: { status: 'UNPAID' } })
    const overdue = await prisma.bill.count({ 
      where: { 
        status: 'UNPAID',
        dueDate: { lt: new Date() }
      } 
    })
    const paid = await prisma.bill.count({ where: { status: 'PAID' } })
    
    const bills = await prisma.bill.findMany({
      select: { totalAmount: true }
    })
    
    const averageAmount = bills.length > 0 
      ? bills.reduce((sum, b) => sum + b.totalAmount, 0) / bills.length 
      : 0
    
    return NextResponse.json({ 
      success: true, 
      total,
      pending,
      overdue,
      paid,
      averageAmount: parseFloat(averageAmount.toFixed(2))
    })
  } catch (error) {
    console.error('Error fetching bill stats:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    )
  }
}
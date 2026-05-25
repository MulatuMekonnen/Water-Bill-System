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
    
    const paid = await prisma.bill.count({ where: { status: 'PAID' } })
    const pending = await prisma.bill.count({ where: { status: 'UNPAID' } })
    const overdue = await prisma.bill.count({ 
      where: { 
        status: 'UNPAID',
        dueDate: { lt: new Date() }
      } 
    })
    
    return NextResponse.json([
      { name: 'Paid', value: paid, color: '#10B981' },
      { name: 'Pending', value: pending, color: '#F59E0B' },
      { name: 'Overdue', value: overdue, color: '#EF4444' }
    ])
  } catch (error) {
    console.error('Error fetching bill status:', error)
    return NextResponse.json([])
  }
}
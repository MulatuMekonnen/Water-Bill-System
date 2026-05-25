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
    const months = parseInt(searchParams.get('months') || '6')
    
    const revenueData = []
    const currentDate = new Date()
    
    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1)
      const nextDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - i + 1, 1)
      
      const payments = await prisma.payment.findMany({
        where: {
          paymentDate: {
            gte: date,
            lt: nextDate
          }
        },
        select: { amount: true }
      })
      
      const revenue = payments.reduce((sum, p) => sum + p.amount, 0)
      
      revenueData.push({
        month: date.toLocaleString('default', { month: 'short' }),
        revenue,
        expenses: revenue * 0.4 // Assuming 40% expenses for demo
      })
    }
    
    return NextResponse.json(revenueData)
  } catch (error) {
    console.error('Error fetching revenue chart:', error)
    return NextResponse.json([])
  }
}